/**
 * 增强版翻译服务
 * 支持多引擎翻译、自动故障转移、负载均衡
 */

import type { Locale } from './i18n';
import { translationCache } from './translation-cache';
import {
  type TranslationEngine,
  type TranslationResult,
  TranslationError,
  getAvailableEngines,
  getPreferredEngine,
  createEngine,
  type ITranslationEngine,
} from './translation-engines';

// 翻译策略
export type TranslationStrategy = 'failover' | 'load-balance' | 'preferred-only';

// 翻译选项
export interface TranslationOptions {
  strategy?: TranslationStrategy; // 翻译策略
  preferredEngine?: TranslationEngine; // 首选引擎
  maxRetries?: number; // 最大重试次数
  timeout?: number; // 超时时间（毫秒）
  useCache?: boolean; // 是否使用缓存
}

// 引擎性能统计
interface EngineStats {
  engine: TranslationEngine;
  successCount: number;
  failureCount: number;
  totalDuration: number;
  lastUsed: number;
}

// 全局引擎统计
const engineStats = new Map<TranslationEngine, EngineStats>();

/**
 * 获取引擎统计信息
 */
export function getEngineStats(): EngineStats[] {
  return Array.from(engineStats.values());
}

/**
 * 重置引擎统计
 */
export function resetEngineStats(): void {
  engineStats.clear();
}

/**
 * 更新引擎统计
 */
function updateEngineStats(
  engine: TranslationEngine,
  success: boolean,
  duration: number
): void {
  let stats = engineStats.get(engine);
  
  if (!stats) {
    stats = {
      engine,
      successCount: 0,
      failureCount: 0,
      totalDuration: 0,
      lastUsed: 0,
    };
    engineStats.set(engine, stats);
  }

  if (success) {
    stats.successCount++;
  } else {
    stats.failureCount++;
  }
  
  stats.totalDuration += duration;
  stats.lastUsed = Date.now();
}

/**
 * 使用特定引擎翻译文本
 */
async function translateWithEngine(
  engine: ITranslationEngine,
  text: string,
  from: Locale,
  to: Locale,
  timeout: number = 10000
): Promise<TranslationResult> {
  const startTime = Date.now();
  const engineName = engine.getName();

  try {
    // 使用 Promise.race 实现超时控制
    const translationPromise = engine.translate(text, from, to);
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('Translation timeout')), timeout);
    });

    const translatedText = await Promise.race([translationPromise, timeoutPromise]);
    const duration = Date.now() - startTime;

    updateEngineStats(engineName, true, duration);

    return {
      text: translatedText,
      engine: engineName,
      fromCache: false,
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    updateEngineStats(engineName, false, duration);
    
    throw new TranslationError(
      `Translation with ${engineName} failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      engineName,
      error instanceof Error ? error : undefined
    );
  }
}

/**
 * 故障转移策略：依次尝试所有可用引擎
 */
async function translateWithFailover(
  text: string,
  from: Locale,
  to: Locale,
  options: TranslationOptions
): Promise<TranslationResult> {
  const availableEngines = getAvailableEngines();
  const errors: TranslationError[] = [];

  // 如果指定了首选引擎，先尝试首选引擎
  if (options.preferredEngine) {
    const preferredIndex = availableEngines.findIndex(
      e => e.name === options.preferredEngine
    );
    if (preferredIndex > 0) {
      // 将首选引擎移到第一位
      const [preferred] = availableEngines.splice(preferredIndex, 1);
      availableEngines.unshift(preferred);
    }
  }

  for (const engineConfig of availableEngines) {
    try {
      const engine = createEngine(engineConfig.name);
      if (!engine) {
        continue;
      }

      console.log(`[Translation] Trying ${engineConfig.name} engine...`);
      const result = await translateWithEngine(
        engine,
        text,
        from,
        to,
        options.timeout
      );
      
      console.log(`[Translation] ✅ Success with ${engineConfig.name} (${result.duration}ms)`);
      return result;
    } catch (error) {
      if (error instanceof TranslationError) {
        errors.push(error);
        console.warn(`[Translation] ❌ ${error.message}`);
      }
    }
  }

  // 所有引擎都失败了
  throw new Error(
    `All translation engines failed. Errors: ${errors.map(e => e.message).join('; ')}`
  );
}

/**
 * 负载均衡策略：选择性能最好的引擎
 */
async function translateWithLoadBalance(
  text: string,
  from: Locale,
  to: Locale,
  options: TranslationOptions
): Promise<TranslationResult> {
  const availableEngines = getAvailableEngines();
  
  // 选择成功率最高且平均响应时间最短的引擎
  let selectedEngine = options.preferredEngine || getPreferredEngine();
  
  if (engineStats.size > 0) {
    const sortedEngines = Array.from(engineStats.values())
      .filter(stats => {
        // 只考虑可用的引擎
        return availableEngines.some(e => e.name === stats.engine);
      })
      .sort((a, b) => {
        const aSuccessRate = a.successCount / (a.successCount + a.failureCount);
        const bSuccessRate = b.successCount / (b.successCount + b.failureCount);
        const aAvgDuration = a.totalDuration / a.successCount || Infinity;
        const bAvgDuration = b.totalDuration / b.successCount || Infinity;
        
        // 综合考虑成功率和响应时间
        const aScore = aSuccessRate * 0.7 + (1 / aAvgDuration) * 0.3;
        const bScore = bSuccessRate * 0.7 + (1 / bAvgDuration) * 0.3;
        
        return bScore - aScore; // 降序
      });
    
    if (sortedEngines.length > 0) {
      selectedEngine = sortedEngines[0].engine;
    }
  }

  const engine = createEngine(selectedEngine);
  if (!engine) {
    throw new Error(`Failed to create ${selectedEngine} engine`);
  }

  try {
    console.log(`[Translation] Using ${selectedEngine} engine (load-balanced)`);
    return await translateWithEngine(engine, text, from, to, options.timeout);
  } catch (error) {
    // 如果首选引擎失败，回退到故障转移策略
    console.warn(`[Translation] Load-balanced engine failed, falling back to failover`);
    return translateWithFailover(text, from, to, options);
  }
}

/**
 * 仅使用首选引擎
 */
async function translateWithPreferredOnly(
  text: string,
  from: Locale,
  to: Locale,
  options: TranslationOptions
): Promise<TranslationResult> {
  const engineName = options.preferredEngine || getPreferredEngine();
  const engine = createEngine(engineName);
  
  if (!engine) {
    throw new Error(`Failed to create ${engineName} engine`);
  }

  console.log(`[Translation] Using ${engineName} engine (preferred-only)`);
  return await translateWithEngine(engine, text, from, to, options.timeout);
}

/**
 * 翻译文本（主函数）
 * @param text 要翻译的文本
 * @param sourceLocale 源语言
 * @param targetLocale 目标语言
 * @param options 翻译选项
 * @returns 翻译结果
 */
export async function translateText(
  text: string,
  sourceLocale: Locale,
  targetLocale: Locale,
  options: TranslationOptions = {}
): Promise<string> {
  // 默认选项
  const {
    strategy = 'failover',
    useCache = true,
    timeout = 10000,
    maxRetries = 3,
  } = options;

  // 基本验证
  if (!text || text.trim() === '') {
    return text;
  }

  if (sourceLocale === targetLocale) {
    return text;
  }

  // 检查缓存
  if (useCache) {
    const cachedResult = await translationCache.get(text, sourceLocale, targetLocale);
    if (cachedResult) {
      console.log(`[Translation] ✅ Cache hit for "${text.substring(0, 30)}..."`);
      return cachedResult;
    }
  }

  // 重试逻辑
  let lastError: Error | null = null;
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      let result: TranslationResult;

      // 根据策略选择翻译方法
      switch (strategy) {
        case 'failover':
          result = await translateWithFailover(text, sourceLocale, targetLocale, options);
          break;
        case 'load-balance':
          result = await translateWithLoadBalance(text, sourceLocale, targetLocale, options);
          break;
        case 'preferred-only':
          result = await translateWithPreferredOnly(text, sourceLocale, targetLocale, options);
          break;
        default:
          throw new Error(`Unknown strategy: ${strategy}`);
      }

      // 保存到缓存
      if (useCache && result.text) {
        await translationCache.set(text, result.text, sourceLocale, targetLocale);
      }

      return result.text;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error');
      console.error(`[Translation] Attempt ${attempt}/${maxRetries} failed:`, lastError.message);
      
      if (attempt < maxRetries) {
        // 等待后重试（指数退避）
        const delay = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
        console.log(`[Translation] Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  // 所有重试都失败
  console.error(`[Translation] All ${maxRetries} attempts failed, returning original text`);
  return text; // 降级返回原文
}

/**
 * 批量翻译文本
 */
export async function translateTexts(
  texts: string[],
  sourceLocale: Locale,
  targetLocale: Locale,
  options: TranslationOptions = {}
): Promise<string[]> {
  const results: string[] = [];

  for (const text of texts) {
    const translatedText = await translateText(text, sourceLocale, targetLocale, options);
    results.push(translatedText);
    // 添加小延迟避免过于频繁的请求
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  return results;
}

/**
 * 翻译对象数组中的指定字段
 */
export async function translateObjects<T extends Record<string, any>>(
  objects: T[],
  fields: (keyof T)[],
  sourceLocale: Locale,
  targetLocale: Locale,
  options: TranslationOptions = {}
): Promise<T[]> {
  const translatedObjects: T[] = [];

  for (const obj of objects) {
    const translatedObj = { ...obj };

    for (const field of fields) {
      const value = obj[field];
      if (typeof value === 'string' && value.trim()) {
        translatedObj[field] = (await translateText(
          value,
          sourceLocale,
          targetLocale,
          options
        )) as T[keyof T];
      }
    }

    translatedObjects.push(translatedObj);
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  return translatedObjects;
}

/**
 * 长文本翻译（自动分块）
 */
export async function translateLongText(
  text: string,
  sourceLocale: Locale,
  targetLocale: Locale,
  maxLength: number = 5000,
  options: TranslationOptions = {}
): Promise<string> {
  if (text.length <= maxLength) {
    return translateText(text, sourceLocale, targetLocale, options);
  }

  try {
    // 按句子分割文本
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
          // 单个句子超长，强制分割
          const forcedChunks =
            sentence.match(new RegExp(`.{1,${maxLength}}`, 'g')) || [sentence];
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
        const translatedChunk = await translateText(
          chunk,
          sourceLocale,
          targetLocale,
          options
        );
        translatedChunks.push(translatedChunk);
      } else {
        translatedChunks.push(chunk);
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }

    const result = translatedChunks.join('');

    // 缓存完整翻译结果
    if (options.useCache !== false) {
      await translationCache.set(text, result, sourceLocale, targetLocale);
    }

    return result;
  } catch (error) {
    console.error('Long text translation failed:', error);
    return text;
  }
}

/**
 * 导出类型
 */
export type { Locale };
