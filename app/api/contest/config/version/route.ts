import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET - 获取配置最后修改时间
export async function GET() {
  try {
    // 查询所有活动配置的最新修改时间
    const latestConfig = await prisma.contestConfig.findFirst({
      where: {
        isActive: true
      },
      orderBy: {
        updatedAt: 'desc'
      },
      select: {
        updatedAt: true
      }
    });
    
    const lastModified = latestConfig?.updatedAt || new Date();
    
    return NextResponse.json({
      success: true,
      lastModified: lastModified.toISOString()
    }, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      }
    });
  } catch (error) {
    console.error('获取配置版本失败:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to get config version'
    }, {
      status: 500,
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate'
      }
    });
  }
}