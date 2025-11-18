import type { Locale } from './i18n';
import { translationCache } from './translation-cache';

// 腾讯云翻译SDK
import * as tencentcloud from 'tencentcloud-sdk-nodejs';

// 翻译API限流配置
const API_RATE_LIMIT = {
  maxRequestsPerSecond: 5, // 每秒最大请求数
  maxRequestsPerMinute: 100, // 每分钟最大请求数
  requestQueue: [] as Array<{ timestamp: number }>,
};

// 检查API限流
function checkRateLimit(): boolean {
  const now = Date.now();
  const oneSecondAgo = now - 1000;
  const oneMinuteAgo = now - 60000;
  
  // 清理过期的请求记录
  API_RATE_LIMIT.requestQueue = API_RATE_LIMIT.requestQueue.filter(
    req => req.timestamp > oneMinuteAgo
  );
  
  const recentRequests = API_RATE_LIMIT.requestQueue.filter(
    req => req.timestamp > oneSecondAgo
  );
  
  // 检查是否超过限制
  if (recentRequests.length >= API_RATE_LIMIT.maxRequestsPerSecond) {
    return false;
  }
  
  if (API_RATE_LIMIT.requestQueue.length >= API_RATE_LIMIT.maxRequestsPerMinute) {
    return false;
  }
  
  return true;
}

// 记录API请求
function recordApiRequest(): void {
  API_RATE_LIMIT.requestQueue.push({ timestamp: Date.now() });
}

// 等待直到可以发送请求
async function waitForRateLimit(): Promise<void> {
  while (!checkRateLimit()) {
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

/**
 * 初始化腾讯云翻译客户端
 */
const initTencentClient = () => {
  const TmtClient = tencentcloud.tmt.v20180321.Client;
  
  // 实例化客户端
  const client = new TmtClient({
    credential: {
      secretId: process.env.TENCENT_SECRET_ID || '',
      secretKey: process.env.TENCENT_SECRET_KEY || ''
    },
    region: 'ap-guangzhou',
    profile: {
      httpProfile: {
        endpoint: 'tmt.tencentcloudapi.com'
      }
    }
  });
  
  return client;
};

/**
 * 翻译文本
 * @param text 要翻译的文本
 * @param sourceLocale 源语言
 * @param targetLocale 目标语言
 * @returns 翻译后的文本
 */
export async function translateText(text: string, sourceLocale: Locale, targetLocale: Locale): Promise<string> {
  // 如果文本为空，直接返回
  if (!text || text.trim() === '') {
    return text;
  }
  
  // 如果源语言和目标语言相同，无需翻译
  if (sourceLocale === targetLocale) {
    return text;
  }
  
  // 检查缓存
  const cachedResult = await translationCache.get(text, sourceLocale, targetLocale);
  if (cachedResult) {
    return cachedResult;
  }
  
  // 如果文本太长（超过5000字符），分块处理
  const MAX_LENGTH = 5000;
  if (text.length > MAX_LENGTH) {
    return await translateLongText(text, sourceLocale, targetLocale, MAX_LENGTH);
  }
  
  try {
    // 等待API限流
    await waitForRateLimit();
    
    // 初始化客户端
    const client = initTencentClient();
    
    // 设置请求参数
    const params = {
      SourceText: text,
      Source: sourceLocale === 'en' ? 'en' : 'zh', // 源语言
      Target: targetLocale === 'en' ? 'en' : 'zh', // 目标语言
      ProjectId: 0
    };
    
    // 记录API请求
    recordApiRequest();
    
    // 调用API
    const response = await client.TextTranslate(params);
    
    // 更新缓存
    const translatedText = response.TargetText || text;
    await translationCache.set(text, translatedText, sourceLocale, targetLocale);
    
    return translatedText;
  } catch (error) {
    console.error('翻译失败:', error);
    // 翻译失败时返回原文本
    return text;
  }
}

/**
 * 翻译长文本（分块处理）
 * @param text 要翻译的长文本
 * @param sourceLocale 源语言
 * @param targetLocale 目标语言
 * @param maxLength 每块的最大长度
 * @returns 翻译后的文本
 */
async function translateLongText(text: string, sourceLocale: Locale, targetLocale: Locale, maxLength: number): Promise<string> {
  try {
    // 按句子分割文本，尽量保持语义完整
    const sentences = text.split(/([。！？.!?]\s*)/);
    const chunks: string[] = [];
    let currentChunk = '';
    
    for (const sentence of sentences) {
      if ((currentChunk + sentence).length <= maxLength) {
        currentChunk += sentence;
      } else {
        if (currentChunk) {
          chunks.push(currentChunk);
          currentChunk = sentence;
        } else {
          // 如果单个句子就超过长度限制，强制分割
          const forcedChunks = sentence.match(new RegExp(`.{1,${maxLength}}`, 'g')) || [sentence];
          chunks.push(...forcedChunks.slice(0, -1));
          currentChunk = forcedChunks[forcedChunks.length - 1];
        }
      }
    }
    
    if (currentChunk) {
      chunks.push(currentChunk);
    }
    
    // 翻译每个块
    const translatedChunks: string[] = [];
    for (const chunk of chunks) {
      if (chunk.trim()) {
        const translatedChunk = await translateText(chunk, sourceLocale, targetLocale);
        translatedChunks.push(translatedChunk);
      } else {
        translatedChunks.push(chunk);
      }
      // 添加延迟避免API限流
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    const result = translatedChunks.join('');
    
    // 缓存完整的翻译结果
    await translationCache.set(text, result, sourceLocale, targetLocale);
    
    return result;
  } catch (error) {
    console.error('长文本翻译失败:', error);
    return text;
  }
}

/**
 * 批量翻译文本
 * @param texts 要翻译的文本数组
 * @param sourceLocale 源语言
 * @param targetLocale 目标语言
 * @returns 翻译后的文本数组
 */
export async function translateTexts(texts: string[], sourceLocale: Locale, targetLocale: Locale): Promise<string[]> {
  const results: string[] = [];
  
  for (const text of texts) {
    const translatedText = await translateText(text, sourceLocale, targetLocale);
    results.push(translatedText);
    // 添加延迟避免API限流
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  
  return results;
}

/**
 * 翻译对象数组中的指定字段
 * @param objects 要翻译的对象数组
 * @param fields 要翻译的字段名数组
 * @param sourceLocale 源语言
 * @param targetLocale 目标语言
 * @returns 翻译后的对象数组
 */
export async function translateObjects<T extends Record<string, any>>(
  objects: T[],
  fields: (keyof T)[],
  sourceLocale: Locale,
  targetLocale: Locale
): Promise<T[]> {
  const translatedObjects: T[] = [];
  
  for (const obj of objects) {
    const translatedObj = { ...obj };
    
    for (const field of fields) {
      const value = obj[field];
      if (typeof value === 'string' && value.trim()) {
        translatedObj[field] = await translateText(value, sourceLocale, targetLocale) as T[keyof T];
      }
    }
    
    translatedObjects.push(translatedObj);
    // 添加延迟避免API限流
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  return translatedObjects;
}

/**
 * 导出Locale类型以供其他模块使用
 */
export type { Locale };