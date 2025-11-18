import { NextRequest, NextResponse } from 'next/server';
import { translateResponseData } from '@/lib/auto-translation-middleware';
import type { Locale } from '@/lib/i18n';

// 获取翻译内容的统一接口
export async function POST(request: NextRequest) {
  try {
    const { modelName, data, targetLocale, sourceLocale = 'zh' } = await request.json();

    // 验证参数
    if (!modelName || !data || !targetLocale) {
      return NextResponse.json(
        { error: '缺少必要参数: modelName, data, targetLocale' },
        { status: 400 }
      );
    }

    // 验证语言代码
    const validLocales: Locale[] = ['zh', 'en'];
    if (!validLocales.includes(targetLocale) || !validLocales.includes(sourceLocale)) {
      return NextResponse.json(
        { error: '不支持的语言代码' },
        { status: 400 }
      );
    }

    // 如果目标语言与源语言相同，直接返回原数据
    if (targetLocale === sourceLocale) {
      return NextResponse.json({ data });
    }

    // 翻译数据
    const translatedData = await translateResponseData(
      data,
      targetLocale as Locale,
      sourceLocale as Locale
    );

    return NextResponse.json({ 
      data: translatedData,
      modelName,
      sourceLocale,
      targetLocale,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('翻译内容失败:', error);
    return NextResponse.json(
      { error: '翻译服务暂时不可用' },
      { status: 500 }
    );
  }
}

// 批量翻译接口
export async function PUT(request: NextRequest) {
  try {
    const { items } = await request.json();

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: '缺少有效的翻译项目列表' },
        { status: 400 }
      );
    }

    // 批量翻译
    const translatedItems = await Promise.all(
      items.map(async (item) => {
        const { modelName, data, targetLocale, sourceLocale = 'zh' } = item;
        
        try {
          if (targetLocale === sourceLocale) {
            return { ...item, translatedData: data };
          }

          const translatedData = await translateResponseData(
            data,
            targetLocale as Locale,
            sourceLocale as Locale
          );

          return {
            ...item,
            translatedData,
            success: true
          };
        } catch (error) {
          console.error(`翻译项目失败 (${modelName}):`, error);
          return {
            ...item,
            translatedData: data, // 翻译失败时返回原数据
            success: false,
            error: '翻译失败'
          };
        }
      })
    );

    return NextResponse.json({ 
      data: translatedItems,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('批量翻译失败:', error);
    return NextResponse.json(
      { error: '批量翻译服务暂时不可用' },
      { status: 500 }
    );
  }
}