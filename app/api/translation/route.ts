import { NextRequest, NextResponse } from 'next/server';
import { translateText, translateObjects } from '@/lib/translation-service';
import { autoTranslateData, getTranslationStats, cleanupTranslationCache } from '@/lib/auto-translation-middleware';
import type { Locale } from '@/lib/i18n';
import { auth } from '@/auth';

// POST - 翻译文本或对象
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { type, data, sourceLocale, targetLocale, fields } = body;

    // 验证参数
    if (!type || !data || !sourceLocale || !targetLocale) {
      return NextResponse.json(
        { error: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 验证语言代码
    if (!['zh', 'en'].includes(sourceLocale) || !['zh', 'en'].includes(targetLocale)) {
      return NextResponse.json(
        { error: '不支持的语言代码' },
        { status: 400 }
      );
    }

    let result;

    switch (type) {
      case 'text':
        if (typeof data !== 'string') {
          return NextResponse.json(
            { error: '文本翻译需要字符串数据' },
            { status: 400 }
          );
        }
        result = await translateText(data, sourceLocale as Locale, targetLocale as Locale);
        break;

      case 'object':
        if (typeof data !== 'object' || !fields || !Array.isArray(fields)) {
          return NextResponse.json(
            { error: '对象翻译需要对象数据和字段数组' },
            { status: 400 }
          );
        }
        result = (await translateObjects(
          [data],
          fields,
          sourceLocale as Locale,
          targetLocale as Locale
        ))[0];
        break;

      case 'array':
        if (!Array.isArray(data) || !fields || !Array.isArray(fields)) {
          return NextResponse.json(
            { error: '数组翻译需要数组数据和字段数组' },
            { status: 400 }
          );
        }
        result = await translateObjects(
          data,
          fields,
          sourceLocale as Locale,
          targetLocale as Locale
        );
        break;

      default:
        return NextResponse.json(
          { error: '不支持的翻译类型' },
          { status: 400 }
        );
    }

    return NextResponse.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('翻译API错误:', error);
    return NextResponse.json(
      { error: '翻译服务暂时不可用' },
      { status: 500 }
    );
  }
}

// GET - 获取翻译统计信息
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

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (action === 'stats') {
      const stats = getTranslationStats();
      return NextResponse.json({
        success: true,
        data: stats
      });
    }

    if (action === 'cleanup') {
      await cleanupTranslationCache();
      return NextResponse.json({
        success: true,
        message: '缓存清理完成'
      });
    }

    return NextResponse.json(
      { error: '无效的操作' },
      { status: 400 }
    );
  } catch (error) {
    console.error('获取翻译信息错误:', error);
    return NextResponse.json(
      { error: '服务器内部错误' },
      { status: 500 }
    );
  }
}

// PUT - 批量预翻译内容
export async function PUT(request: NextRequest) {
  try {
    // 验证管理员权限
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: '未授权访问' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { modelName, data } = body;

    if (!modelName || !data) {
      return NextResponse.json(
        { error: '缺少必要参数' },
        { status: 400 }
      );
    }

    let result;
    if (Array.isArray(data)) {
      result = await Promise.all(
        data.map(item => autoTranslateData(modelName, item))
      );
    } else {
      result = await autoTranslateData(modelName, data);
    }

    return NextResponse.json({
      success: true,
      message: '预翻译完成',
      data: result
    });
  } catch (error) {
    console.error('批量预翻译错误:', error);
    return NextResponse.json(
      { error: '预翻译服务暂时不可用' },
      { status: 500 }
    );
  }
}