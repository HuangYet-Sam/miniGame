import { NextResponse } from 'next/server';
import { getSystemConfig } from '@/lib/system-config';

// 获取公共系统配置（不需要管理员权限）
export async function GET() {
  try {
    const config = await getSystemConfig();
    
    // 只返回前端需要的配置项
    const publicConfig = {
      enableRegistration: config.enableRegistration,
      enableVoting: config.enableVoting,
      enableWorkSubmission: config.enableWorkSubmission,
      maxImageSize: config.maxImageSize,
      maxVideoSize: config.maxVideoSize,
      maxGameSize: config.maxGameSize,
      allowedImageTypes: config.allowedImageTypes,
      allowedVideoTypes: config.allowedVideoTypes,
      allowedGameExtensions: config.allowedGameExtensions,
    };
    
    return NextResponse.json({
      success: true,
      data: publicConfig
    }, {
      headers: {
        'Cache-Control': 'public, max-age=60, stale-while-revalidate=30'
      }
    });
  } catch (error) {
    console.error('获取系统配置失败:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: '获取系统配置失败' 
      },
      { status: 500 }
    );
  }
}