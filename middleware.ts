import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth-edge';

export const config = {
  matcher: [
    // 需要保护的路由
    '/account/:path*',
    '/profile/:path*',
    // 管理员路由
    '/admin/:path*',
  ],
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // 如果是管理员路径，检查用户权限
  if (pathname.startsWith('/admin')) {
    const session = await auth();
    if (session?.user && session.user.role === 'admin') {
      return NextResponse.next();
    }
    
    // 如果没有管理员权限，重定向到登录页面
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('adminAccess', 'denied');
    return NextResponse.redirect(loginUrl);
  }
  
  // 如果是账户相关路径
  if (pathname.startsWith('/account') || pathname.startsWith('/profile')) {
    const session = await auth();
    if (session?.user) {
      return NextResponse.next();
    }
    
    // 如果没有登录，重定向到登录页面
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }
  
  // 其他路径直接放行
  return NextResponse.next();
}