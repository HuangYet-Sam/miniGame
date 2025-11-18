import { NextRequest, NextResponse } from 'next/server';
import { signOut } from '@/auth';

export async function POST(request: NextRequest) {
  try {
    // 执行NextAuth的signOut
    await signOut({ redirect: false });
    
    // 创建响应
    const response = NextResponse.json({ success: true, message: '退出登录成功' });
    
    // 手动清除所有认证相关的cookies
    const cookiesToClear = [
      'next-auth.session-token',
      '__Secure-next-auth.session-token',
      'next-auth.callback-url', 
      '__Secure-next-auth.callback-url',
      'next-auth.csrf-token',
      '__Secure-next-auth.csrf-token'
    ];
    
    cookiesToClear.forEach(cookieName => {
      // 清除带域名的cookie（如果配置了域名）
      if (process.env.COOKIE_DOMAIN) {
        response.cookies.set(cookieName, '', {
          expires: new Date(0),
          path: '/',
          domain: process.env.COOKIE_DOMAIN,
          secure: true,
          sameSite: 'lax',
          httpOnly: cookieName.includes('session-token') || cookieName.includes('csrf-token')
        });
      }
      
      // 清除不带域名的cookie
      response.cookies.set(cookieName, '', {
        expires: new Date(0),
        path: '/',
        secure: true,
        sameSite: 'lax',
        httpOnly: cookieName.includes('session-token') || cookieName.includes('csrf-token')
      });
    });
    
    return response;
  } catch (error) {
    console.error('退出登录失败:', error);
    return NextResponse.json(
      { success: false, error: '退出登录失败' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  // 支持GET请求的退出登录
  return POST(request);
}

// 确保在服务器端运行
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';