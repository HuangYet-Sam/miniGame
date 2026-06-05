import type { Locale } from './i18n';

/**
 * 翻译服务 - 多引擎支持版本
 * 
 * 🎯 功能特性:
 * - ✅ 支持多个翻译引擎（腾讯云、Google、Bing、有道、百度）
 * - ✅ 自动故障转移
 * - ✅ 负载均衡
 * - ✅ 智能缓存
 * - ✅ 性能统计
 * 
 * 📖 使用方法:
 * 1. 基本翻译: translateText(text, 'zh', 'en')
 * 2. 批量翻译: translateTexts(texts, 'zh', 'en')
 * 3. 对象翻译: translateObjects(objects, ['title'], 'zh', 'en')
 * 4. 长文本翻译: translateLongText(longText, 'zh', 'en')
 * 
 * 🔧 配置引擎:
 * - 在 .env 中配置各引擎的 API 密钥
 * - 设置 TRANSLATION_STRATEGY (failover/load-balance/preferred-only)
 */

// 导入增强版翻译服务
import {
  translateText as translateTextEnhanced,
  translateTexts as translateTextsEnhanced,
  translateObjects as translateObjectsEnhanced,
  translateLongText as translateLongTextEnhanced,
  getEngineStats,
  resetEngineStats,
  type TranslationOptions,
} from './translation-service-enhanced';

// 获取翻译策略配置
const getTranslationStrategy = (): TranslationOptions['strategy'] => {
  const strategy = process.env.TRANSLATION_STRATEGY;
  if (strategy === 'load-balance' || strategy === 'preferred-only') {
    return strategy;
  }
  return 'failover'; // 默认使用故障转移策略
};

// 默认翻译选项
const DEFAULT_OPTIONS: TranslationOptions = {
  strategy: getTranslationStrategy(),
  useCache: true,
  timeout: 10000,
  maxRetries: 3,
};

/**
 * 翻译文本
 * @param text 要翻译的文本
 * @param sourceLocale 源语言
 * @param targetLocale 目标语言
 * @param options 翻译选项（可选）
 * @returns 翻译后的文本
 */
export async function translateText(
  text: string,
  sourceLocale: Locale,
  targetLocale: Locale,
  options?: TranslationOptions
): Promise<string> {
  return translateTextEnhanced(
    text,
    sourceLocale,
    targetLocale,
    { ...DEFAULT_OPTIONS, ...options }
  );
}

/**
 * 翻译长文本（自动分块处理）
 * @param text 要翻译的长文本
 * @param sourceLocale 源语言
 * @param targetLocale 目标语言
 * @param maxLength 每块的最大长度（默认 5000）
 * @param options 翻译选项（可选）
 * @returns 翻译后的文本
 */
export async function translateLongText(
  text: string,
  sourceLocale: Locale,
  targetLocale: Locale,
  maxLength: number = 5000,
  options?: TranslationOptions
): Promise<string> {
  return translateLongTextEnhanced(
    text,
    sourceLocale,
    targetLocale,
    maxLength,
    { ...DEFAULT_OPTIONS, ...options }
  );
}

/**
 * 批量翻译文本
 * @param texts 要翻译的文本数组
 * @param sourceLocale 源语言
 * @param targetLocale 目标语言
 * @param options 翻译选项（可选）
 * @returns 翻译后的文本数组
 */
export async function translateTexts(
  texts: string[],
  sourceLocale: Locale,
  targetLocale: Locale,
  options?: TranslationOptions
): Promise<string[]> {
  return translateTextsEnhanced(
    texts,
    sourceLocale,
    targetLocale,
    { ...DEFAULT_OPTIONS, ...options }
  );
}

/**
 * 翻译对象数组中的指定字段
 * @param objects 要翻译的对象数组
 * @param fields 要翻译的字段名数组
 * @param sourceLocale 源语言
 * @param targetLocale 目标语言
 * @param options 翻译选项（可选）
 * @returns 翻译后的对象数组
 */
export async function translateObjects<T extends Record<string, unknown>>(
  objects: T[],
  fields: (keyof T)[],
  sourceLocale: Locale,
  targetLocale: Locale,
  options?: TranslationOptions
): Promise<T[]> {
  return translateObjectsEnhanced(
    objects,
    fields,
    sourceLocale,
    targetLocale,
    { ...DEFAULT_OPTIONS, ...options }
  );
}

/**
 * 获取翻译引擎性能统计
 * @returns 引擎统计信息数组
 */
export function getTranslationStats() {
  return getEngineStats();
}

/**
 * 重置翻译引擎统计
 */
export function resetTranslationStats() {
  return resetEngineStats();
}

/**
 * 导出类型
 */
export type { Locale, TranslationOptions };
