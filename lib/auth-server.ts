import { auth } from '@/auth';
import { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

/**
 * 服务器端认证工具函数
 * 用于API路由中验证用户会话
 */
export async function getServerSession() {
  try {
    const session = await auth();
    return session;
  } catch (error) {
    console.error('获取会话失败:', error);
    return null;
  }
}

/**
 * 验证用户是否已登录
 */
export async function requireAuth() {
  const session = await getServerSession();
  if (!session?.user) {
    throw new Error('未授权访问');
  }
  return session;
}

/**
 * 验证用户是否为管理员
 */
export async function requireAdmin() {
  const session = await requireAuth();
  if (session.user.role !== 'admin') {
    throw new Error('需要管理员权限');
  }
  return session;
}

/**
 * 从请求中获取用户信息
 * 使用NextAuth JWT token进行认证
 */
export async function getUserFromRequest(request: NextRequest) {
  try {
    // 从请求中获取JWT token，使用正确的cookie名称
    const token = await getToken({ 
      req: request,
      secret: "d5c7e5f3c9b8a2e4d6c7b8a9e5f3c2d1b4e7a9c6d3f2b5e8a7c4d1f6e3b9a2",
      cookieName: process.env.NODE_ENV === 'production' ? '__Secure-next-auth.session-token' : 'next-auth.session-token'
    });
    
    console.log('获取到的token:', token ? '存在' : '不存在');
    
    if (token?.sub) {
      return {
        id: token.sub,
        email: token.email!,
        name: token.name,
        role: token.role || 'user',
        image: token.picture
      };
    }
  } catch (error) {
    console.error('从请求获取用户信息失败:', error);
  }

  return null;
}