import { createHash } from 'crypto';
import { prisma } from '@/lib/prisma';

// 从TranslationCache获取翻译
export async function getTranslationFromCache(key: string, language: string): Promise<string | null> {
  try {
    const contentHash = createHash('md5')
      .update(`${key}_${language}`)
      .digest('hex');

    const translation = await prisma.translationCache.findUnique({
      where: {
        cacheKey: contentHash
      }
    });

    if (translation) {
      // 更新使用统计
      await prisma.translationCache.update({
        where: {
          cacheKey: contentHash
        },
        data: {
          hitCount: {
            increment: 1
          },
          lastUsedAt: new Date()
        }
      });

      return translation.translatedText;
    }

    return null;
  } catch (error) {
    console.error('获取翻译缓存失败:', error);
    return null;
  }
}

// 批量获取翻译
export async function getBatchTranslationsFromCache(
  keys: string[], 
  language: string
): Promise<Record<string, string>> {
  const translations: Record<string, string> = {};
  
  try {
    const contentHashes = keys.map(key => ({
      key,
      hash: createHash('md5').update(`${key}_${language}`).digest('hex')
    }));

    const cacheEntries = await prisma.translationCache.findMany({
      where: {
        cacheKey: {
          in: contentHashes.map(item => item.hash)
        }
      }
    });

    // 创建哈希到键的映射
    const hashToKey = contentHashes.reduce((acc, item) => {
      acc[item.hash] = item.key;
      return acc;
    }, {} as Record<string, string>);

    // 构建翻译结果
    cacheEntries.forEach(entry => {
      const key = hashToKey[entry.cacheKey];
      if (key) {
        translations[key] = entry.translatedText;
      }
    });

    // 批量更新使用统计
    if (cacheEntries.length > 0) {
      await prisma.translationCache.updateMany({
        where: {
          cacheKey: {
            in: cacheEntries.map(entry => entry.cacheKey)
          }
        },
        data: {
          hitCount: {
            increment: 1
          },
          lastUsedAt: new Date()
        }
      });
    }

    return translations;
  } catch (error) {
    console.error('批量获取翻译缓存失败:', error);
    return translations;
  }
}

// 保存翻译到缓存
export async function saveTranslationToCache(
  key: string, 
  value: string, 
  language: string
): Promise<boolean> {
  try {
    const contentHash = createHash('md5')
      .update(`${key}_${language}`)
      .digest('hex');

    await prisma.translationCache.upsert({
      where: {
        cacheKey: contentHash
      },
      update: {
        translatedText: value,
        hitCount: {
          increment: 1
        },
        lastUsedAt: new Date()
      },
      create: {
        cacheKey: contentHash,
        sourceText: key,
        translatedText: value,
        sourceLocale: 'key',
        targetLocale: language,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30天后过期
        hitCount: 1,
        lastUsedAt: new Date()
      }
    });

    return true;
  } catch (error) {
    console.error('保存翻译缓存失败:', error);
    return false;
  }
}