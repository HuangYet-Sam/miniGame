import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth-server';
import { revalidateTag, revalidatePath } from 'next/cache';

// POST - 清除缓存（管理员专用）
export async function POST(request: NextRequest) {
  try {
    // 验证管理员权限
    const user = await requireAdmin();
    if (!user) {
      return NextResponse.json(
        { error: '权限不足' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';

    // 根据类型清除不同的缓存
    switch (type) {
      case 'contest':
        // 清除竞赛配置相关缓存
        revalidatePath('/api/contest/config');
        revalidatePath('/api/contest/config/version');
        break;
        
      case 'settings':
        // 清除系统设置相关缓存
        revalidatePath('/api/settings/site');
        revalidatePath('/api/admin/settings/system');
        break;
        
      case 'translation':
        // 清除翻译缓存
        revalidatePath('/api/translation-cache');
        break;
        
      case 'all':
      default:
        // 清除所有缓存
        revalidatePath('/api/contest/config');
        revalidatePath('/api/contest/config/version');
        revalidatePath('/api/settings/site');
        revalidatePath('/api/admin/settings/system');
        revalidatePath('/api/translation-cache');
        revalidatePath('/api/admin/dashboard');
        break;
    }

    return NextResponse.json({
      success: true,
      message: `缓存清除成功 (类型: ${type})`,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('清除缓存失败:', error);
    return NextResponse.json(
      { 
        success: false,
        error: '清除缓存失败',
        details: error instanceof Error ? error.message : '未知错误'
      },
      { status: 500 }
    );
  }
}

// GET - 获取缓存状态信息
export async function GET(request: NextRequest) {
  try {
    // 验证管理员权限
    const user = await requireAdmin();
    if (!user) {
      return NextResponse.json(
        { error: '权限不足' },
        { status: 403 }
      );
    }

    // 返回缓存相关信息
    return NextResponse.json({
      success: true,
      cacheInfo: {
        contestConfig: {
          path: '/api/contest/config',
          ttl: '60秒',
          description: '竞赛配置缓存'
        },
        siteSettings: {
          path: '/api/settings/site',
          ttl: '30分钟',
          description: '网站设置缓存'
        },
        systemConfig: {
          internal: true,
          ttl: '30分钟',
          description: '系统配置内存缓存'
        },
        translationCache: {
          database: true,
          ttl: '7天',
          description: '翻译结果数据库缓存'
        }
      },
      lastUpdated: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('获取缓存信息失败:', error);
    return NextResponse.json(
      { 
        success: false,
        error: '获取缓存信息失败'
      },
      { status: 500 }
    );
  }
}