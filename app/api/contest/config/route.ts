import { NextResponse } from 'next/server';
import { ContestService } from '@/lib/contest-service';
import { translateResponseData } from '@/lib/auto-translation-middleware';
import type { Locale } from '@/lib/i18n';
import type { ContestConfigData } from '@/lib/contest-service';

// GET - 获取活动配置（公共接口）
export async function GET(request: Request) {
  try {
    // 获取用户语言偏好
    const url = new URL(request.url);
    const locale = url.searchParams.get('locale') as Locale || 'zh';
    
    const config = await ContestService.getAllConfigs();
    
    // 根据语言偏好处理数据
    let responseConfig = config;
    if (locale !== 'zh') {
      try {
        // 非中文时进行翻译
        responseConfig = await translateResponseData(config, locale, 'zh') as ContestConfigData;
      } catch (translationError) {
        console.error('翻译失败，返回原始数据:', translationError);
        // 翻译失败时返回原始数据
        responseConfig = config;
      }
    }
    // 中文时直接返回原始数据，无需翻译
    
    return NextResponse.json({
      success: true,
      data: responseConfig
    }, {
      headers: {
        // 性能优化：增加缓存时间至 5 分钟，同时允许后台验证刷新
        // 配置数据不常变化，可以使用更长的缓存时间
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
        'ETag': `"${JSON.stringify(responseConfig).length}-${locale}"`,
        'Vary': 'Accept-Language'
      }
    });
  } catch (error) {
    console.error('获取活动配置失败:', error);
    // 如果获取失败，返回空配置
    return NextResponse.json({
      success: true,
      data: {
        heroSlides: [],
        eventInfo: null,
        judges: [],
        aboutSection: null,
        organizersSection: null
      }
    }, {
      headers: {
        'Cache-Control': 'public, max-age=30' // 错误响应缓存时间更短
      }
    });
  }
}