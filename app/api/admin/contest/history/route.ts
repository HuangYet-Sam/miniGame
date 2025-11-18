import { NextRequest, NextResponse } from 'next/server';
import { ContestService, ConfigType } from '@/lib/contest-service';

// GET - 获取配置历史
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const configType = searchParams.get('type') as ConfigType;
    const limit = parseInt(searchParams.get('limit') || '10');

    if (!configType || !['heroSlides', 'eventInfo', 'judges'].includes(configType)) {
      return NextResponse.json(
        { success: false, error: '无效的配置类型' },
        { status: 400 }
      );
    }

    const history = await ContestService.getConfigHistory(configType, limit);
    
    return NextResponse.json({
      success: true,
      data: history
    });
  } catch (error) {
    console.error('获取配置历史失败:', error);
    return NextResponse.json(
      { success: false, error: '获取配置历史失败' },
      { status: 500 }
    );
  }
}