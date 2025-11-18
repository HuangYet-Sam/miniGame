import { NextRequest, NextResponse } from 'next/server';
import { ContestService } from '@/lib/contest-service';

// POST - 恢复到指定版本
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { configId } = body;

    if (!configId || typeof configId !== 'number') {
      return NextResponse.json(
        { success: false, error: '无效的配置ID' },
        { status: 400 }
      );
    }

    const success = await ContestService.restoreConfig(configId);
    
    if (success) {
      return NextResponse.json({
        success: true,
        message: '配置恢复成功'
      });
    } else {
      return NextResponse.json(
        { success: false, error: '配置恢复失败' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('恢复配置失败:', error);
    return NextResponse.json(
      { success: false, error: '恢复配置失败' },
      { status: 500 }
    );
  }
}