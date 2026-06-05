import { translateText, translateObjects } from './translation-service';
import type { Locale } from './i18n';
import { translationCache } from './translation-cache';
import type { Prisma } from '@prisma/client';

// 需要自动翻译的字段配置
interface TranslationConfig {
  model: string;
  fields: string[];
  sourceLocale: Locale;
  targetLocales: Locale[];
}

// 翻译配置映射
const TRANSLATION_CONFIGS: TranslationConfig[] = [
  {
    model: 'Work',
    fields: ['title', 'description', 'tech', 'reviewFeedback'],
    sourceLocale: 'zh',
    targetLocales: ['en']
  },
  {
    model: 'Author',
    fields: ['name', 'role', 'college', 'className'],
    sourceLocale: 'zh',
    targetLocales: ['en']
  },
  {
    model: 'WorkReview',
    fields: ['feedback'],
    sourceLocale: 'zh',
    targetLocales: ['en']
  },
  {
    model: 'SystemSettings',
    fields: ['settingValue', 'description'],
    sourceLocale: 'zh',
    targetLocales: ['en']
  },
  {
    model: 'ContestConfig',
    fields: [], // 动态处理JSON内容
    sourceLocale: 'zh',
    targetLocales: ['en']
  },
  {
    model: 'SiteSettings',
    fields: ['siteName', 'siteDescription', 'footerText', 'footerDescription', 'organizerName', 'contactEmail', 'contactPhone', 'contactAddress'],
    sourceLocale: 'zh',
    targetLocales: ['en']
  },
  {
    model: 'VotingSettings',
    fields: ['description', 'rules', 'announcementTitle', 'announcementContent'],
    sourceLocale: 'zh',
    targetLocales: ['en']
  }
];

// 获取模型的翻译配置
function getTranslationConfig(modelName: string): TranslationConfig | null {
  return TRANSLATION_CONFIGS.find(config => config.model === modelName) || null;
}

// 检查字段是否需要翻译
function shouldTranslateField(modelName: string, fieldName: string): boolean {
  const config = getTranslationConfig(modelName);
  return config ? config.fields.includes(fieldName) : false;
}

// 翻译JSON配置内容
async function translateJsonConfig(configData: any, sourceLocale: Locale, targetLocale: Locale): Promise<any> {
  if (!configData || typeof configData !== 'object') {
    return configData;
  }

  const result = Array.isArray(configData) ? [] : {};

  for (const [key, value] of Object.entries(configData)) {
    if (typeof value === 'string' && value.trim() !== '') {
      // 翻译字符串值
      try {
        (result as any)[key] = await translateText(value, sourceLocale, targetLocale);
      } catch (error) {
        console.error(`翻译配置字段 ${key} 失败:`, error);
        (result as any)[key] = value;
      }
    } else if (typeof value === 'object' && value !== null) {
      // 递归翻译嵌套对象
      (result as any)[key] = await translateJsonConfig(value, sourceLocale, targetLocale);
    } else {
      // 保持其他类型的值不变
      (result as any)[key] = value;
    }
  }

  return result;
}

// 自动翻译数据
export async function autoTranslateData<T extends Record<string, any>>(
  modelName: string,
  data: T,
  operation: 'create' | 'update' = 'create'
): Promise<T> {
  const config = getTranslationConfig(modelName);
  if (!config) {
    return data;
  }

  try {
    const translatedData = { ...data };

    // 特殊处理 ContestConfig
    if (modelName === 'ContestConfig' && data.configData) {
      try {
        const configData = typeof data.configData === 'string' 
          ? JSON.parse(data.configData) 
          : data.configData;
        
        // 为每个目标语言创建翻译版本
        for (const targetLocale of config.targetLocales) {
          const translatedConfig = await translateJsonConfig(
            configData, 
            config.sourceLocale, 
            targetLocale
          );
          
          // 可以选择存储翻译版本或在运行时翻译
          // 这里我们选择在运行时翻译，所以不修改原始数据
        }
      } catch (error) {
        console.error('翻译配置数据失败:', error);
      }
    } else {
      // 普通字段翻译
      for (const targetLocale of config.targetLocales) {
        const fieldsToTranslate = config.fields.filter(field => 
          data[field] && typeof data[field] === 'string'
        );
        
        if (fieldsToTranslate.length > 0) {
          // 预翻译并缓存，但不修改原始数据
          const textsToTranslate = fieldsToTranslate.map(field => data[field]);
          await translateObjects(
            [data], 
            fieldsToTranslate as (keyof T)[], 
            config.sourceLocale, 
            targetLocale
          );
        }
      }
    }

    return translatedData;
  } catch (error) {
    console.error(`自动翻译 ${modelName} 数据失败:`, error);
    return data;
  }
}

// 批量自动翻译数据
export async function autoTranslateBatchData<T extends Record<string, any>>(
  modelName: string,
  dataArray: T[]
): Promise<T[]> {
  const config = getTranslationConfig(modelName);
  if (!config || dataArray.length === 0) {
    return dataArray;
  }

  try {
    // 为每个目标语言预翻译数据
    for (const targetLocale of config.targetLocales) {
      if (modelName === 'ContestConfig') {
        // 特殊处理配置数据
        for (const item of dataArray) {
          if (item.configData) {
            try {
              const configData = typeof item.configData === 'string' 
                ? JSON.parse(item.configData) 
                : item.configData;
              
              await translateJsonConfig(
                configData, 
                config.sourceLocale, 
                targetLocale
              );
            } catch (error) {
              console.error('批量翻译配置数据失败:', error);
            }
          }
        }
      } else {
        // 普通字段批量翻译
        const fieldsToTranslate = config.fields.filter(field => 
          dataArray.some(item => item[field] && typeof item[field] === 'string')
        );
        
        if (fieldsToTranslate.length > 0) {
          await translateObjects(
            dataArray, 
            fieldsToTranslate as (keyof T)[], 
            config.sourceLocale, 
            targetLocale
          );
        }
      }
    }

    return dataArray;
  } catch (error) {
    console.error(`批量自动翻译 ${modelName} 数据失败:`, error);
    return dataArray;
  }
}

// 清理翻译缓存
export async function cleanupTranslationCache(): Promise<void> {
  try {
    await translationCache.cleanupExpiredCache();
    console.log('Translation cache cleanup completed');
  } catch (error) {
    console.error('清理翻译缓存失败:', error);
  }
}

// 获取翻译统计信息
export function getTranslationStats() {
  return {
    cacheStats: translationCache.getCacheStats(),
    supportedModels: TRANSLATION_CONFIGS.map(config => ({
      model: config.model,
      fields: config.fields,
      sourceLocale: config.sourceLocale,
      targetLocales: config.targetLocales
    }))
  };
}

// Prisma 中间件工厂函数
export function createTranslationMiddleware(): (params: any, next: (params: any) => Promise<any>) => Promise<any> {
  return async (params: any, next: (params: any) => Promise<any>) => {
    const result = await next(params);
    
    // 在数据创建或更新后触发自动翻译
    if (['create', 'update', 'upsert'].includes(params.action) && params.model) {
      const modelName = params.model;
      
      if (params.action === 'create' || params.action === 'upsert') {
        // 异步执行翻译，不阻塞主流程
        autoTranslateData(modelName, result, 'create').catch(error => {
          console.error(`异步翻译 ${modelName} 数据失败:`, error);
        });
      } else if (params.action === 'update') {
        autoTranslateData(modelName, result, 'update').catch(error => {
          console.error(`异步翻译 ${modelName} 数据失败:`, error);
        });
      }
    }
    
    // 批量操作
    if (['createMany', 'updateMany'].includes(params.action) && params.model) {
      const modelName = params.model;
      
      // 异步执行批量翻译
      if (Array.isArray(result)) {
        autoTranslateBatchData(modelName, result).catch(error => {
          console.error(`异步批量翻译 ${modelName} 数据失败:`, error);
        });
      }
    }
    
    return result;
  };
}

// 检查字段是否应该跳过翻译
function shouldSkipTranslation(key: string, value: string): boolean {
  // 跳过图片路径、URL、文件路径等
  const skipPatterns = [
    /^image$/i,
    /^avatar$/i,
    /^logo$/i,
    /^icon$/i,
    /url$/i,
    /path$/i,
    /src$/i
  ];
  
  // 检查字段名是否匹配跳过模式
  if (skipPatterns.some(pattern => pattern.test(key))) {
    return true;
  }
  
  // 检查值是否是路径或URL
  if (typeof value === 'string') {
    const pathPatterns = [
      /^\//,  // 以/开头的路径
      /^https?:\/\//,  // HTTP/HTTPS URL
      /^data:/,  // data URL
      /\.(jpg|jpeg|png|gif|svg|webp|ico)$/i,  // 图片文件扩展名
      /\.(css|js|json|xml|pdf)$/i  // 其他文件扩展名
    ];
    
    if (pathPatterns.some(pattern => pattern.test(value))) {
      return true;
    }
  }
  
  return false;
}

// 运行时翻译响应数据
export async function translateResponseData(
  data: any,
  targetLocale: Locale,
  sourceLocale: Locale = 'zh'
): Promise<any> {
  if (!data || targetLocale === sourceLocale) {
    return data;
  }

  try {
    // 如果是数组，递归翻译每个元素
    if (Array.isArray(data)) {
      return await Promise.all(
        data.map(item => translateResponseData(item, targetLocale, sourceLocale))
      );
    }

    // 如果是对象，递归翻译所有字符串字段
    if (typeof data === 'object' && data !== null) {
      const result: any = {};
      
      for (const [key, value] of Object.entries(data)) {
        if (typeof value === 'string' && value.trim() !== '') {
          // 检查是否应该跳过翻译
          if (shouldSkipTranslation(key, value)) {
            result[key] = value;
          } else {
            // 翻译字符串值
            try {
              result[key] = await translateText(value, sourceLocale, targetLocale);
            } catch (error) {
              console.error(`翻译字段 ${key} 失败:`, error);
              result[key] = value;
            }
          }
        } else if (typeof value === 'object' && value !== null) {
          // 递归翻译嵌套对象
          result[key] = await translateResponseData(value, targetLocale, sourceLocale);
        } else {
          // 保持其他类型的值不变
          result[key] = value;
        }
      }
      
      return result;
    }

    // 如果是字符串，直接翻译
    if (typeof data === 'string' && data.trim() !== '') {
      return await translateText(data, sourceLocale, targetLocale);
    }

    // 其他类型直接返回
    return data;
  } catch (error) {
    console.error('翻译响应数据失败:', error);
    return data;
  }
}

// 导出翻译配置
export { TRANSLATION_CONFIGS };