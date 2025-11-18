import { NextRequest, NextResponse } from 'next/server';
import { getBatchTranslationsFromCache } from '@/lib/translation-utils';

// POST - 批量获取翻译缓存
export async function POST(request: NextRequest) {
  try {
    const { keys, language } = await request.json();

    // 验证参数
    if (!keys || !Array.isArray(keys) || !language) {
      return NextResponse.json(
        { error: '缺少必要参数: keys (array), language' },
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

    // 批量获取翻译
    const translations = await getBatchTranslationsFromCache(keys, language);

    return NextResponse.json({
      success: true,
      data: translations
    });
  } catch (error) {
    console.error('批量获取翻译缓存错误:', error);
    return NextResponse.json(
      { error: '批量获取翻译缓存失败' },
      { status: 500 }
    );
  }
}