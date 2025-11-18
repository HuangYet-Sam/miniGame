import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createHash } from 'crypto';

// POST - 直接保存翻译到缓存
export async function POST(request: NextRequest) {
  try {
    const { key, value, language } = await request.json();

    // 验证参数
    if (!key || !value || !language) {
      return NextResponse.json(
        { error: '缺少必要参数: key, value, language' },
        { status: 400 }
      );
    }

    // 验证语言代码
    if (!['zh', 'en'].includes(language)) {
      return NextResponse.json(
        { error: '不支持的语言代码' },
        { status: 400 }
      );
    }

    // 创建内容哈希
    const cacheKey = createHash('md5')
      .update(`${key}_${language}`)
      .digest('hex');

    // 保存或更新翻译缓存
    const translationCache = await prisma.translationCache.upsert({
      where: {
        cacheKey
      },
      update: {
        translatedText: value,
        hitCount: {
          increment: 1
        },
        lastUsedAt: new Date()
      },
      create: {
        sourceText: key,
        translatedText: value,
        sourceLocale: 'key', // 标识这是一个翻译键
        targetLocale: language,
        cacheKey,
        hitCount: 1,
        lastUsedAt: new Date(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30天后过期
      }
    });

    return NextResponse.json({
      success: true,
      data: translationCache
    });
  } catch (error) {
    console.error('保存翻译缓存错误:', error);
    return NextResponse.json(
      { error: '保存翻译缓存失败' },
      { status: 500 }
    );
  }
}

// GET - 获取翻译缓存
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get('key');
    const language = searchParams.get('language');

    if (!key || !language) {
      return NextResponse.json(
        { error: '缺少必要参数: key, language' },
        { status: 400 }
      );
    }

    // 创建内容哈希
    const cacheKey = createHash('md5')
      .update(`${key}_${language}`)
      .digest('hex');

    // 查找翻译缓存
    const translationCache = await prisma.translationCache.findUnique({
      where: {
        cacheKey
      }
    });

    if (!translationCache) {
      return NextResponse.json(
        { error: '翻译不存在' },
        { status: 404 }
      );
    }

    // 更新使用统计
    await prisma.translationCache.update({
      where: {
        cacheKey
      },
      data: {
        hitCount: {
          increment: 1
        },
        lastUsedAt: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        key: translationCache.sourceText,
        value: translationCache.translatedText,
        language: translationCache.targetLocale
      }
    });
  } catch (error) {
    console.error('获取翻译缓存错误:', error);
    return NextResponse.json(
      { error: '获取翻译缓存失败' },
      { status: 500 }
    );
  }
}