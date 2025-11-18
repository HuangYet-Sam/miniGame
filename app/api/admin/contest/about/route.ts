import { NextResponse } from 'next/server';
import { ContestService } from '@/lib/contest-service';

// GET - 获取关于赛事配置
export async function GET() {
  try {
    const aboutSection = await ContestService.getConfig('aboutSection');
    return NextResponse.json({
      success: true,
      data: aboutSection
    });
  } catch (error) {
    console.error('获取关于赛事配置失败:', error);
    return NextResponse.json(
      { success: false, error: '获取关于赛事配置失败' },
      { status: 500 }
    );
  }
}