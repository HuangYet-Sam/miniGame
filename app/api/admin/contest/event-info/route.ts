import { NextResponse } from 'next/server';
import { ContestService } from '@/lib/contest-service';

// GET - 获取活动信息配置
export async function GET() {
  try {
    const eventInfo = await ContestService.getConfig('eventInfo');
    return NextResponse.json({
      success: true,
      data: eventInfo
    });
  } catch (error) {
    console.error('获取活动信息配置失败:', error);
    return NextResponse.json(
      { success: false, error: '获取活动信息配置失败' },
      { status: 500 }
    );
  }
}

// POST - 保存活动信息配置
export async function POST(request: Request) {
  try {
    const data = await request.json();
    const success = await ContestService.saveConfig('eventInfo', data, 'admin', '活动信息配置');
    
    if (success) {
      return NextResponse.json({
        success: true,
        message: '活动信息配置保存成功'
      });
    } else {
      return NextResponse.json(
        { success: false, error: '活动信息配置保存失败' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('保存活动信息配置失败:', error);
    return NextResponse.json(
      { success: false, error: '保存活动信息配置失败' },
      { status: 500 }
    );
  }
}