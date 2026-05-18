import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

// GET - 获取翻译数据库统计信息
export async function GET(request: NextRequest) {
  try {
    // 验证管理员权限
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: '未授权访问' },
        { status: 401 }
      );
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: '需要管理员权限' },
        { status: 403 }
      );
    }

    // 获取总缓存条目数
    const totalCacheEntries = await prisma.translationCache.count();

    // 获取缓存命中率（基于hitCount）
    const cacheStats = await prisma.translationCache.aggregate({
      _avg: {
        hitCount: true
      },
      _sum: {
        hitCount: true
      }
    });

    // 计算缓存命中率（简化计算）
    const avgHitCount = cacheStats._avg.hitCount || 0;
    const cacheHitRate = Math.min(avgHitCount * 10, 100); // 简化的命中率计算

    // 获取最常翻译的内容（按hitCount排序）
    const mostTranslatedTexts = await prisma.translationCache.findMany({
      select: {
        sourceText: true,
        hitCount: true,
        sourceLocale: true,
        targetLocale: true
      },
      orderBy: {
        hitCount: 'desc'
      },
      take: 10
    });

    // 获取过期缓存数量
    const expiredCacheCount = await prisma.translationCache.count({
      where: {
        expiresAt: {
          lt: new Date()
        }
      }
    });

    // 获取语言分布统计
    const languageStats = await prisma.translationCache.groupBy({
      by: ['sourceLocale', 'targetLocale'],
      _count: {
        id: true
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      }
    });

    // 获取最近的翻译活动
    const recentTranslations = await prisma.translationCache.findMany({
      select: {
        sourceText: true,
        translatedText: true,
        sourceLocale: true,
        targetLocale: true,
        createdAt: true,
        lastUsedAt: true
      },
      orderBy: {
        lastUsedAt: 'desc'
      },
      take: 5
    });

    // 获取缓存大小统计
    const cacheSizeStats = await prisma.translationCache.aggregate({
      _count: {
        id: true
      }
    });

    const stats = {
      totalCacheEntries,
      cacheHitRate,
      expiredCacheCount,
      mostTranslatedTexts: mostTranslatedTexts.map(item => ({
        sourceText: item.sourceText.length > 100 
          ? item.sourceText.substring(0, 100) + '...' 
          : item.sourceText,
        hitCount: item.hitCount,
        sourceLocale: item.sourceLocale,
        targetLocale: item.targetLocale
      })),
      languageStats: languageStats.map(stat => ({
        sourceLocale: stat.sourceLocale,
        targetLocale: stat.targetLocale,
        count: stat._count.id
      })),
      recentTranslations: recentTranslations.map(item => ({
        sourceText: item.sourceText.length > 50 
          ? item.sourceText.substring(0, 50) + '...' 
          : item.sourceText,
        translatedText: item.translatedText.length > 50 
          ? item.translatedText.substring(0, 50) + '...' 
          : item.translatedText,
        sourceLocale: item.sourceLocale,
        targetLocale: item.targetLocale,
        createdAt: item.createdAt,
        lastUsedAt: item.lastUsedAt
      })),
      summary: {
        totalEntries: totalCacheEntries,
        expiredEntries: expiredCacheCount,
        activeEntries: totalCacheEntries - expiredCacheCount,
        avgHitCount: avgHitCount,
        totalHits: cacheStats._sum.hitCount || 0
      }
    };

    return NextResponse.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('获取翻译数据库统计信息错误:', error);
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    );
  }
}

// DELETE - 清理过期缓存
export async function DELETE(request: NextRequest) {
  try {
    // 验证管理员权限
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: '未授权访问' },
        { status: 401 }
      );
    }

    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: '需要管理员权限' },
        { status: 403 }
      );
    }

    // 删除过期缓存
    const result = await prisma.translationCache.deleteMany({
      where: {
        expiresAt: {
          lt: new Date()
        }
      }
    });

    // 删除使用频率很低的旧缓存（hitCount <= 1 且超过30天）
    const oldCacheResult = await prisma.translationCache.deleteMany({
      where: {
        AND: [
          {
            hitCount: {
              lte: 1
            }
          },
          {
            createdAt: {
              lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) // 30天前
            }
          }
        ]
      }
    });

    return NextResponse.json({
      success: true,
      message: `清理完成：删除了 ${result.count} 条过期缓存和 ${oldCacheResult.count} 条低频旧缓存`,
      data: {
        expiredDeleted: result.count,
        oldCacheDeleted: oldCacheResult.count,
        totalDeleted: result.count + oldCacheResult.count
      }
    });
  } catch (error) {
    console.error('清理翻译缓存错误:', error);
    return NextResponse.json(
      { error: '清理缓存失败' },
      { status: 500 }
    );
  }
}