/**
 * 多引擎翻译服务
 * 支持多个翻译引擎，实现故障转移和负载均衡
 */

import crypto from 'crypto';
import type { Locale } from './i18n';

// 翻译引擎类型
export type TranslationEngine = 
  | 'tencent' 
  | 'google' 
  | 'bing' 
  | 'youdao' 
  | 'baidu'
  | 'deepl'      // DeepL 免费版
  | 'mymemory'   // MyMemory 免费 API
  | 'libre'      // LibreTranslate 开源
  | 'papago'     // Naver Papago
  | 'reverso';   // Reverso Context

// 翻译引擎配置
export interface EngineConfig {
  name: TranslationEngine;
  enabled: boolean;
  priority: number; // 优先级，数字越小优先级越高
  rateLimit?: {
    maxRequestsPerSecond: number;
    maxRequestsPerMinute: number;
  };
}

// 翻译结果
export interface TranslationResult {
  text: string;
  engine: TranslationEngine;
  fromCache: boolean;
  duration: number;
}

// 翻译错误
export class TranslationError extends Error {
  constructor(
    message: string,
    public engine: TranslationEngine,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'TranslationError';
  }
}

// 引擎配置（按优先级和可靠性排序）
const ENGINE_CONFIGS: EngineConfig[] = [
  {
    name: 'tencent',
    enabled: !!(process.env.TENCENT_SECRET_ID && process.env.TENCENT_SECRET_KEY),
    priority: 1,
    rateLimit: {
      maxRequestsPerSecond: 5,
      maxRequestsPerMinute: 100,
    },
  },
  {
    name: 'deepl',
    enabled: process.env.ENABLE_DEEPL !== 'false', // 默认启用（免费版）
    priority: 2,
    rateLimit: {
      maxRequestsPerSecond: 1,
      maxRequestsPerMinute: 20,
    },
  },
  {
    name: 'mymemory',
    enabled: process.env.ENABLE_MYMEMORY !== 'false', // 默认启用（完全免费）
    priority: 3,
    rateLimit: {
      maxRequestsPerSecond: 2,
      maxRequestsPerMinute: 100,
    },
  },
  {
    name: 'google',
    enabled: process.env.ENABLE_GOOGLE_TRANSLATE !== 'false',
    priority: 4,
    rateLimit: {
      maxRequestsPerSecond: 2,
      maxRequestsPerMinute: 50,
    },
  },
  {
    name: 'bing',
    enabled: process.env.ENABLE_BING_TRANSLATE !== 'false', // 改为默认启用
    priority: 5,
    rateLimit: {
      maxRequestsPerSecond: 2,
      maxRequestsPerMinute: 60,
    },
  },
  {
    name: 'libre',
    enabled: process.env.ENABLE_LIBRE !== 'false', // LibreTranslate 开源
    priority: 6,
  },
  {
    name: 'papago',
    enabled: !!(process.env.PAPAGO_CLIENT_ID && process.env.PAPAGO_CLIENT_SECRET),
    priority: 7,
  },
  {
    name: 'reverso',
    enabled: process.env.ENABLE_REVERSO !== 'false', // 默认启用
    priority: 8,
  },
  {
    name: 'youdao',
    enabled: !!(process.env.YOUDAO_APP_KEY && process.env.YOUDAO_APP_SECRET),
    priority: 9,
  },
  {
    name: 'baidu',
    enabled: !!(process.env.BAIDU_APP_ID && process.env.BAIDU_APP_KEY),
    priority: 10,
  },
];

/**
 * 获取可用的翻译引擎列表（按优先级排序）
 */
export function getAvailableEngines(): EngineConfig[] {
  return ENGINE_CONFIGS.filter(config => config.enabled).sort(
    (a, b) => a.priority - b.priority
  );
}

/**
 * 获取首选翻译引擎
 */
export function getPreferredEngine(): TranslationEngine {
  const available = getAvailableEngines();
  if (available.length === 0) {
    console.warn('⚠️  No translation engines available, using fallback');
    return 'google'; // 默认使用 Google 作为后备
  }
  return available[0].name;
}

/**
 * 检查特定引擎是否可用
 */
export function isEngineAvailable(engine: TranslationEngine): boolean {
  const config = ENGINE_CONFIGS.find(c => c.name === engine);
  return config?.enabled ?? false;
}

/**
 * 语言代码转换
 * 将我们的 Locale 转换为不同引擎支持的语言代码
 */
export function convertLocaleToEngineCode(locale: Locale, engine: TranslationEngine): string {
  const mapping: Record<TranslationEngine, Record<Locale, string>> = {
    tencent: {
      zh: 'zh',
      en: 'en',
    },
    google: {
      zh: 'zh-CN',
      en: 'en',
    },
    bing: {
      zh: 'zh-Hans',
      en: 'en',
    },
    youdao: {
      zh: 'zh-CHS',
      en: 'en',
    },
    baidu: {
      zh: 'zh',
      en: 'en',
    },
    deepl: {
      zh: 'ZH',
      en: 'EN',
    },
    mymemory: {
      zh: 'zh-CN',
      en: 'en-US',
    },
    libre: {
      zh: 'zh',
      en: 'en',
    },
    papago: {
      zh: 'zh-CN',
      en: 'en',
    },
    reverso: {
      zh: 'chi',
      en: 'eng',
    },
  };

  return mapping[engine]?.[locale] ?? locale;
}

/**
 * 翻译引擎接口
 */
export interface ITranslationEngine {
  translate(text: string, from: Locale, to: Locale): Promise<string>;
  getName(): TranslationEngine;
}

/**
 * 腾讯云翻译引擎
 */
export class TencentTranslationEngine implements ITranslationEngine {
  private client: {
    TextTranslate(params: { Source: string; Target: string; ProjectId: number }): Promise<{ TargetText?: string }>;
  };
  private requestQueue: Array<{ timestamp: number }> = [];
  private readonly rateLimit = {
    maxRequestsPerSecond: 5,
    maxRequestsPerMinute: 100,
  };

  constructor() {
    if (!process.env.TENCENT_SECRET_ID || !process.env.TENCENT_SECRET_KEY) {
      throw new Error('Tencent Cloud credentials not configured');
    }

    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const tencentcloud = require('tencentcloud-sdk-nodejs');
    const TmtClient = tencentcloud.tmt.v20180321.Client;

    this.client = new TmtClient({
      credential: {
        secretId: process.env.TENCENT_SECRET_ID,
        secretKey: process.env.TENCENT_SECRET_KEY,
      },
      region: 'ap-guangzhou',
      profile: {
        httpProfile: {
          endpoint: 'tmt.tencentcloudapi.com',
        },
      },
    });
  }

  getName(): TranslationEngine {
    return 'tencent';
  }

  private async waitForRateLimit(): Promise<void> {
    while (!this.checkRateLimit()) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  private checkRateLimit(): boolean {
    const now = Date.now();
    const oneSecondAgo = now - 1000;
    const oneMinuteAgo = now - 60000;

    this.requestQueue = this.requestQueue.filter(req => req.timestamp > oneMinuteAgo);

    const recentRequests = this.requestQueue.filter(req => req.timestamp > oneSecondAgo);

    if (recentRequests.length >= this.rateLimit.maxRequestsPerSecond) {
      return false;
    }

    if (this.requestQueue.length >= this.rateLimit.maxRequestsPerMinute) {
      return false;
    }

    return true;
  }

  async translate(text: string, from: Locale, to: Locale): Promise<string> {
    await this.waitForRateLimit();

    const params = {
      SourceText: text,
      Source: convertLocaleToEngineCode(from, 'tencent'),
      Target: convertLocaleToEngineCode(to, 'tencent'),
      ProjectId: 0,
    };

    this.requestQueue.push({ timestamp: Date.now() });

    const response = await this.client.TextTranslate(params);
    return response.TargetText || text;
  }
}

/**
 * Google 翻译引擎（使用免费 API）- 改进版
 */
export class GoogleTranslationEngine implements ITranslationEngine {
  private requestQueue: Array<{ timestamp: number }> = [];
  private readonly rateLimit = {
    maxRequestsPerSecond: 2,
    maxRequestsPerMinute: 50,
  };

  getName(): TranslationEngine {
    return 'google';
  }

  private async waitForRateLimit(): Promise<void> {
    while (!this.checkRateLimit()) {
      await new Promise(resolve => setTimeout(resolve, 200));
    }
  }

  private checkRateLimit(): boolean {
    const now = Date.now();
    const oneSecondAgo = now - 1000;
    const oneMinuteAgo = now - 60000;

    this.requestQueue = this.requestQueue.filter(req => req.timestamp > oneMinuteAgo);

    const recentRequests = this.requestQueue.filter(req => req.timestamp > oneSecondAgo);

    if (recentRequests.length >= this.rateLimit.maxRequestsPerSecond) {
      return false;
    }

    if (this.requestQueue.length >= this.rateLimit.maxRequestsPerMinute) {
      return false;
    }

    return true;
  }

  async translate(text: string, from: Locale, to: Locale): Promise<string> {
    await this.waitForRateLimit();

    const sourceLang = convertLocaleToEngineCode(from, 'google');
    const targetLang = convertLocaleToEngineCode(to, 'google');

    // 使用 Google Translate 免费 API（添加超时控制）
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sourceLang}&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`;

    this.requestQueue.push({ timestamp: Date.now() });

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5秒超时

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Google Translate API 返回格式: [[[翻译文本, 原文本, ...]]]
      if (data && data[0] && Array.isArray(data[0])) {
        const translatedText = data[0].map((item: unknown) => Array.isArray(item) ? String(item[0]) : '').join('');
        return translatedText || text;
      }

      return text;
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new TranslationError('Translation timeout', 'google', error);
      }
      throw new TranslationError(
        `Google translation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'google',
        error instanceof Error ? error : undefined
      );
    }
  }
}

/**
 * Bing 翻译引擎
 */
export class BingTranslationEngine implements ITranslationEngine {
  getName(): TranslationEngine {
    return 'bing';
  }

  async translate(text: string, from: Locale, to: Locale): Promise<string> {
    const sourceLang = convertLocaleToEngineCode(from, 'bing');
    const targetLang = convertLocaleToEngineCode(to, 'bing');

    // Bing 翻译免费接口
    const url = `https://www.bing.com/translator/api/Translate/TranslateArray`;

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: sourceLang,
          to: targetLang,
          texts: [text],
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data && data[0] && data[0].translations && data[0].translations[0]) {
        return data[0].translations[0].text || text;
      }

      return text;
    } catch (error) {
      throw new TranslationError(
        `Bing translation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'bing',
        error instanceof Error ? error : undefined
      );
    }
  }
}

/**
 * 有道翻译引擎
 */
export class YoudaoTranslationEngine implements ITranslationEngine {
  private appKey: string;
  private appSecret: string;

  constructor() {
    const appKey = process.env.YOUDAO_APP_KEY;
    const appSecret = process.env.YOUDAO_APP_SECRET;

    if (!appKey || !appSecret) {
      throw new Error('Youdao credentials not configured');
    }

    this.appKey = appKey;
    this.appSecret = appSecret;
  }

  getName(): TranslationEngine {
    return 'youdao';
  }

  private generateSign(q: string, salt: string): string {
    const str = this.appKey + q + salt + this.appSecret;
    return crypto.createHash('md5').update(str).digest('hex');
  }

  async translate(text: string, from: Locale, to: Locale): Promise<string> {
    const salt = Date.now().toString();
    const sign = this.generateSign(text, salt);
    const sourceLang = convertLocaleToEngineCode(from, 'youdao');
    const targetLang = convertLocaleToEngineCode(to, 'youdao');

    const url = 'https://openapi.youdao.com/api';
    const params = new URLSearchParams({
      q: text,
      from: sourceLang,
      to: targetLang,
      appKey: this.appKey,
      salt: salt,
      sign: sign,
    });

    try {
      const response = await fetch(`${url}?${params.toString()}`);
      const data = await response.json();

      if (data.errorCode === '0' && data.translation && data.translation[0]) {
        return data.translation[0];
      }

      throw new Error(`Youdao API error: ${data.errorCode}`);
    } catch (error) {
      throw new TranslationError(
        `Youdao translation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'youdao',
        error instanceof Error ? error : undefined
      );
    }
  }
}

/**
 * 百度翻译引擎
 */
export class BaiduTranslationEngine implements ITranslationEngine {
  private appId: string;
  private appKey: string;

  constructor() {
    const appId = process.env.BAIDU_APP_ID;
    const appKey = process.env.BAIDU_APP_KEY;

    if (!appId || !appKey) {
      throw new Error('Baidu credentials not configured');
    }

    this.appId = appId;
    this.appKey = appKey;
  }

  getName(): TranslationEngine {
    return 'baidu';
  }

  private generateSign(q: string, salt: string): string {
    const str = this.appId + q + salt + this.appKey;
    return crypto.createHash('md5').update(str).digest('hex');
  }

  async translate(text: string, from: Locale, to: Locale): Promise<string> {
    const salt = Date.now().toString();
    const sign = this.generateSign(text, salt);
    const sourceLang = convertLocaleToEngineCode(from, 'baidu');
    const targetLang = convertLocaleToEngineCode(to, 'baidu');

    const url = 'https://fanyi-api.baidu.com/api/trans/vip/translate';
    const params = new URLSearchParams({
      q: text,
      from: sourceLang,
      to: targetLang,
      appid: this.appId,
      salt: salt,
      sign: sign,
    });

    try {
      const response = await fetch(`${url}?${params.toString()}`);
      const data = await response.json();

      if (data.trans_result && data.trans_result[0]) {
        return data.trans_result[0].dst;
      }

      throw new Error(`Baidu API error: ${data.error_code || 'Unknown'}`);
    } catch (error) {
      throw new TranslationError(
        `Baidu translation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'baidu',
        error instanceof Error ? error : undefined
      );
    }
  }
}

/**
 * DeepL 翻译引擎（免费 API）
 */
export class DeepLTranslationEngine implements ITranslationEngine {
  private requestQueue: Array<{ timestamp: number }> = [];
  private readonly rateLimit = {
    maxRequestsPerSecond: 1,
    maxRequestsPerMinute: 20,
  };

  getName(): TranslationEngine {
    return 'deepl';
  }

  private async waitForRateLimit(): Promise<void> {
    while (!this.checkRateLimit()) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }

  private checkRateLimit(): boolean {
    const now = Date.now();
    const oneSecondAgo = now - 1000;
    const oneMinuteAgo = now - 60000;

    this.requestQueue = this.requestQueue.filter(req => req.timestamp > oneMinuteAgo);
    const recentRequests = this.requestQueue.filter(req => req.timestamp > oneSecondAgo);

    return recentRequests.length < this.rateLimit.maxRequestsPerSecond 
        && this.requestQueue.length < this.rateLimit.maxRequestsPerMinute;
  }

  async translate(text: string, from: Locale, to: Locale): Promise<string> {
    await this.waitForRateLimit();

    const sourceLang = convertLocaleToEngineCode(from, 'deepl');
    const targetLang = convertLocaleToEngineCode(to, 'deepl');

    // DeepL 免费 API (通过 jsonRPC)
    const url = 'https://www2.deepl.com/jsonrpc';
    
    this.requestQueue.push({ timestamp: Date.now() });

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'LMT_handle_jobs',
          params: {
            jobs: [{
              kind: 'default',
              raw_en_sentence: text,
              raw_en_context_before: [],
              raw_en_context_after: [],
              preferred_num_beams: 4,
            }],
            lang: {
              source_lang_user_selected: sourceLang,
              target_lang: targetLang,
            },
            priority: -1,
          },
          id: Math.floor(Math.random() * 100000),
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.result?.translations?.[0]?.beams?.[0]?.sentences?.[0]?.text) {
        return data.result.translations[0].beams[0].sentences[0].text;
      }

      return text;
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new TranslationError('Translation timeout', 'deepl', error);
      }
      throw new TranslationError(
        `DeepL translation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'deepl',
        error instanceof Error ? error : undefined
      );
    }
  }
}

/**
 * MyMemory 翻译引擎（完全免费）
 */
export class MyMemoryTranslationEngine implements ITranslationEngine {
  getName(): TranslationEngine {
    return 'mymemory';
  }

  async translate(text: string, from: Locale, to: Locale): Promise<string> {
    const sourceLang = convertLocaleToEngineCode(from, 'mymemory');
    const targetLang = convertLocaleToEngineCode(to, 'mymemory');

    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${sourceLang}|${targetLang}`;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      const response = await fetch(url, {
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.responseData?.translatedText) {
        return data.responseData.translatedText;
      }

      return text;
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new TranslationError('Translation timeout', 'mymemory', error);
      }
      throw new TranslationError(
        `MyMemory translation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'mymemory',
        error instanceof Error ? error : undefined
      );
    }
  }
}

/**
 * LibreTranslate 翻译引擎（开源免费）
 */
export class LibreTranslationEngine implements ITranslationEngine {
  private readonly apiUrl: string;

  constructor() {
    // 默认使用公共实例，也可配置私有实例
    this.apiUrl = process.env.LIBRETRANSLATE_URL || 'https://libretranslate.com/translate';
  }

  getName(): TranslationEngine {
    return 'libre';
  }

  async translate(text: string, from: Locale, to: Locale): Promise<string> {
    const sourceLang = convertLocaleToEngineCode(from, 'libre');
    const targetLang = convertLocaleToEngineCode(to, 'libre');

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          q: text,
          source: sourceLang,
          target: targetLang,
          format: 'text',
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.translatedText) {
        return data.translatedText;
      }

      return text;
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new TranslationError('Translation timeout', 'libre', error);
      }
      throw new TranslationError(
        `LibreTranslate failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'libre',
        error instanceof Error ? error : undefined
      );
    }
  }
}

/**
 * Papago 翻译引擎 (Naver)
 */
export class PapagoTranslationEngine implements ITranslationEngine {
  private clientId: string;
  private clientSecret: string;

  constructor() {
    const clientId = process.env.PAPAGO_CLIENT_ID;
    const clientSecret = process.env.PAPAGO_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new Error('Papago credentials not configured');
    }

    this.clientId = clientId;
    this.clientSecret = clientSecret;
  }

  getName(): TranslationEngine {
    return 'papago';
  }

  async translate(text: string, from: Locale, to: Locale): Promise<string> {
    const sourceLang = convertLocaleToEngineCode(from, 'papago');
    const targetLang = convertLocaleToEngineCode(to, 'papago');

    const url = 'https://openapi.naver.com/v1/papago/n2mt';

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'X-Naver-Client-Id': this.clientId,
          'X-Naver-Client-Secret': this.clientSecret,
        },
        body: new URLSearchParams({
          source: sourceLang,
          target: targetLang,
          text: text,
        }).toString(),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.message?.result?.translatedText) {
        return data.message.result.translatedText;
      }

      return text;
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new TranslationError('Translation timeout', 'papago', error);
      }
      throw new TranslationError(
        `Papago translation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'papago',
        error instanceof Error ? error : undefined
      );
    }
  }
}

/**
 * Reverso 翻译引擎
 */
export class ReversoTranslationEngine implements ITranslationEngine {
  getName(): TranslationEngine {
    return 'reverso';
  }

  async translate(text: string, from: Locale, to: Locale): Promise<string> {
    const sourceLang = convertLocaleToEngineCode(from, 'reverso');
    const targetLang = convertLocaleToEngineCode(to, 'reverso');

    const url = 'https://api.reverso.net/translate/v1/translation';

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Mozilla/5.0',
        },
        body: JSON.stringify({
          input: text,
          from: sourceLang,
          to: targetLang,
          format: 'text',
          options: {
            sentenceSplitter: false,
            origin: 'translation.web',
            contextResults: false,
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.translation?.[0]) {
        return data.translation[0];
      }

      return text;
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new TranslationError('Translation timeout', 'reverso', error);
      }
      throw new TranslationError(
        `Reverso translation failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
        'reverso',
        error instanceof Error ? error : undefined
      );
    }
  }
}

/**
 * 创建翻译引擎实例
 */
export function createEngine(engine: TranslationEngine): ITranslationEngine | null {
  try {
    switch (engine) {
      case 'tencent':
        return new TencentTranslationEngine();
      case 'google':
        return new GoogleTranslationEngine();
      case 'bing':
        return new BingTranslationEngine();
      case 'youdao':
        return new YoudaoTranslationEngine();
      case 'baidu':
        return new BaiduTranslationEngine();
      case 'deepl':
        return new DeepLTranslationEngine();
      case 'mymemory':
        return new MyMemoryTranslationEngine();
      case 'libre':
        return new LibreTranslationEngine();
      case 'papago':
        return new PapagoTranslationEngine();
      case 'reverso':
        return new ReversoTranslationEngine();
      default:
        return null;
    }
  } catch (error) {
    console.error(`Failed to create ${engine} engine:`, error);
    return null;
  }
}
