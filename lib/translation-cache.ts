import { PrismaClient } from '@prisma/client';
import { prisma } from './prisma';
import type { Locale } from './i18n';

// 翻译缓存表结构（需要添加到 Prisma schema）
// model TranslationCache {
//   id          Int      @id @default(autoincrement())
//   sourceText  String   @db.Text
//   targetText  String   @db.Text
//   sourceLocale String
//   targetLocale String
//   contentHash String   @unique // MD5 hash of sourceText + sourceLocale + targetLocale
//   createdAt   DateTime @default(now())
//   updatedAt   DateTime @updatedAt
//   hitCount    Int      @default(1)
//   lastUsed    DateTime @default(now())
// }

// 内存缓存，用于快速访问
type MemoryCache = {
  [key: string]: {
    text: string;
    timestamp: number;
    hitCount: number;
  };
};

// 缓存过期时间（7天）
const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000;
// 内存缓存最大条目数
const MAX_MEMORY_CACHE_SIZE = 2000; // 增加内存缓存容量
// 内存缓存TTL（30分钟）
const MEMORY_CACHE_TTL = 30 * 60 * 1000;

class TranslationCacheService {
  private memoryCache: MemoryCache = {};
  private memoryCacheSize = 0;
  private initialized = false;

  /**
   * 生成缓存键
   */
  private generateCacheKey(sourceText: string, sourceLocale: Locale, targetLocale: Locale): string {
    return `${sourceLocale}-${targetLocale}-${this.hashString(sourceText)}`;
  }

  /**
   * 简单的字符串哈希函数
   */
  private hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * 从内存缓存获取翻译
   */
  private getFromMemoryCache(cacheKey: string): string | null {
    const cached = this.memoryCache[cacheKey];
    if (cached && Date.now() - cached.timestamp < MEMORY_CACHE_TTL) {
      cached.hitCount++;
      return cached.text;
    }
    if (cached) {
      delete this.memoryCache[cacheKey];
      this.memoryCacheSize--;
    }
    return null;
  }

  /**
   * 存储到内存缓存
   */
  private setToMemoryCache(cacheKey: string, text: string): void {
    // 如果缓存已满，清理最少使用的条目
    if (this.memoryCacheSize >= MAX_MEMORY_CACHE_SIZE) {
      this.cleanupMemoryCache();
    }

    this.memoryCache[cacheKey] = {
      text,
      timestamp: Date.now(),
      hitCount: 1
    };
    this.memoryCacheSize++;
  }

  /**
   * 清理内存缓存
   */
  private cleanupMemoryCache(): void {
    const entries = Object.entries(this.memoryCache);
    // 按命中次数和时间排序，删除最少使用的一半
    entries.sort((a, b) => {
      const scoreA = a[1].hitCount * (Date.now() - a[1].timestamp);
      const scoreB = b[1].hitCount * (Date.now() - b[1].timestamp);
      return scoreA - scoreB;
    });

    const toDelete = Math.floor(entries.length / 2);
    for (let i = 0; i < toDelete; i++) {
      delete this.memoryCache[entries[i][0]];
      this.memoryCacheSize--;
    }
  }

  /**
   * 清理过期的内存缓存
   */
  private cleanupExpiredMemoryCache(): void {
    const now = Date.now();
    for (const [key, value] of Object.entries(this.memoryCache)) {
      if (now - value.timestamp > MEMORY_CACHE_TTL) {
        delete this.memoryCache[key];
        this.memoryCacheSize--;
      }
    }
  }

  /**
   * 从数据库获取翻译缓存
   */
  private async getFromDatabase(sourceText: string, sourceLocale: Locale, targetLocale: Locale): Promise<string | null> {
    try {
      const contentHash = this.generateCacheKey(sourceText, sourceLocale, targetLocale);
      
      const cached = await prisma.translationCache.findUnique({
        where: { cacheKey: contentHash }
      });

      if (cached && Date.now() - cached.lastUsedAt.getTime() < CACHE_EXPIRY) {
        // 更新使用统计
        await prisma.translationCache.update({
          where: { id: cached.id },
          data: {
            hitCount: { increment: 1 },
            lastUsedAt: new Date()
          }
        });

        return cached.translatedText;
      }
      
      return null;
    } catch (error) {
      console.error('从数据库获取翻译缓存失败:', error);
      return null;
    }
  }

  /**
   * 保存翻译到数据库
   */
  private async saveToDatabase(sourceText: string, targetText: string, sourceLocale: Locale, targetLocale: Locale): Promise<void> {
    try {
      const contentHash = this.generateCacheKey(sourceText, sourceLocale, targetLocale);
      
      await prisma.translationCache.upsert({
        where: { cacheKey: contentHash },
        update: {
          translatedText: targetText,
          hitCount: { increment: 1 },
          lastUsedAt: new Date()
        },
        create: {
          cacheKey: contentHash,
          sourceText,
          translatedText: targetText,
          sourceLocale,
          targetLocale,
          expiresAt: new Date(Date.now() + CACHE_EXPIRY)
        }
      });
    } catch (error) {
      console.error('保存翻译缓存到数据库失败:', error);
    }
  }

  /**
   * 获取翻译缓存
   */
  async get(sourceText: string, sourceLocale: Locale, targetLocale: Locale): Promise<string | null> {
    if (!sourceText || sourceText.trim() === '') {
      return null;
    }

    if (sourceLocale === targetLocale) {
      return sourceText;
    }

    const cacheKey = this.generateCacheKey(sourceText, sourceLocale, targetLocale);
    
    // 首先检查内存缓存
    const memoryResult = this.getFromMemoryCache(cacheKey);
    if (memoryResult) {
      return memoryResult;
    }

    // 然后检查数据库缓存
    const dbResult = await this.getFromDatabase(sourceText, sourceLocale, targetLocale);
    if (dbResult) {
      // 将数据库结果存入内存缓存
      this.setToMemoryCache(cacheKey, dbResult);
      return dbResult;
    }

    return null;
  }

  /**
   * 设置翻译缓存
   */
  async set(sourceText: string, targetText: string, sourceLocale: Locale, targetLocale: Locale): Promise<void> {
    if (!sourceText || sourceText.trim() === '' || !targetText) {
      return;
    }

    if (sourceLocale === targetLocale) {
      return;
    }

    const cacheKey = this.generateCacheKey(sourceText, sourceLocale, targetLocale);
    
    // 存储到内存缓存
    this.setToMemoryCache(cacheKey, targetText);
    
    // 异步存储到数据库
    this.saveToDatabase(sourceText, targetText, sourceLocale, targetLocale).catch(error => {
      console.error('异步保存翻译缓存失败:', error);
    });
  }

  /**
   * 批量获取翻译缓存
   */
  async getBatch(texts: string[], sourceLocale: Locale, targetLocale: Locale): Promise<Map<string, string>> {
    const results = new Map<string, string>();
    
    for (const text of texts) {
      const cached = await this.get(text, sourceLocale, targetLocale);
      if (cached) {
        results.set(text, cached);
      }
    }
    
    return results;
  }

  /**
   * 批量设置翻译缓存
   */
  async setBatch(translations: Map<string, string>, sourceLocale: Locale, targetLocale: Locale): Promise<void> {
    const promises: Promise<void>[] = [];
    
    for (const [sourceText, targetText] of translations) {
      promises.push(this.set(sourceText, targetText, sourceLocale, targetLocale));
    }
    
    await Promise.all(promises);
  }

  /**
   * 清理过期缓存
   */
  async cleanupExpiredCache(): Promise<void> {
    try {
      // 清理内存缓存
      this.cleanupExpiredMemoryCache();

      // 清理数据库缓存
      const expiredDate = new Date(Date.now() - CACHE_EXPIRY);
      const result = await prisma.translationCache.deleteMany({
        where: {
          expiresAt: {
            lt: new Date()
          }
        }
      });
      console.log(`Cleaned up ${result.count} expired translation cache records`);
    } catch (error) {
      console.error('清理过期缓存失败:', error);
    }
  }

  /**
   * 预热缓存：从数据库预加载高频翻译到内存
   */
  async warmup(): Promise<void> {
    if (this.initialized) return

    try {
      const warmupSize = parseInt(
        process.env.TRANSLATION_CACHE_WARMUP_SIZE || '500',
        10
      )
      const clampedSize = Math.min(Math.max(warmupSize, 0), MAX_MEMORY_CACHE_SIZE)

      // 查询命中次数最高的翻译缓存
      const topCaches = await prisma.translationCache.findMany({
        where: {
          expiresAt: { gt: new Date() },
        },
        orderBy: [
          { hitCount: 'desc' },
          { lastUsedAt: 'desc' },
        ],
        take: clampedSize,
      })

      let loaded = 0
      for (const cache of topCaches) {
        if (this.memoryCacheSize >= MAX_MEMORY_CACHE_SIZE) break

        const cacheKey = `${cache.sourceLocale}-${cache.targetLocale}-${this.hashString(cache.sourceText)}`
        // 仅在内存中不存在时才预加载
        if (!this.memoryCache[cacheKey]) {
          this.memoryCache[cacheKey] = {
            text: cache.translatedText,
            timestamp: Date.now(),
            hitCount: cache.hitCount,
          }
          this.memoryCacheSize++
          loaded++
        }
      }

      this.initialized = true
      console.log(
        `✅ Translation cache warmup completed: ${loaded}/${topCaches.length} entries loaded (target: ${clampedSize})`
      )
    } catch (error) {
      // 预热失败不阻塞启动
      console.error('⚠️ Translation cache warmup failed (non-blocking):', error)
      this.initialized = true // 标记为已初始化，避免反复重试
    }
  }

  /**
   * 获取缓存统计信息
   */
  getCacheStats(): { memorySize: number; maxSize: number } {
    return {
      memorySize: this.memoryCacheSize,
      maxSize: MAX_MEMORY_CACHE_SIZE
    };
  }
}

// 导出单例实例
export const translationCache = new TranslationCacheService();
export default translationCache;