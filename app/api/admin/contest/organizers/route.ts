import { NextResponse } from 'next/server';
import { ContestService } from '@/lib/contest-service';

// GET - 获取组织机构配置
export async function GET() {
  try {
    const organizersSection = await ContestService.getConfig('organizersSection');
    return NextResponse.json({
      success: true,
      data: organizersSection
    });
  } catch (error) {
    console.error('获取组织机构配置失败:', error);
    return NextResponse.json(
      { success: false, error: '获取组织机构配置失败' },
      { status: 500 }
    );
  }
}