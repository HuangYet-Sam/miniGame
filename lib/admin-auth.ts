import { auth } from '@/auth';
import { NextResponse } from 'next/server';

/**
 * 统一的管理员权限验证函数
 * 用于所有 /api/admin/* 路由
 */
export async function verifyAdmin() {
  const session = await auth();
  
  if (!session?.user) {
    return { error: NextResponse.json({ error: '未授权访问' }, { status: 401 }) };
  }
  
  if (session.user.role !== 'admin') {
    return { error: NextResponse.json({ error: '需要管理员权限' }, { status: 403 }) };
  }
  
  return { session, user: session.user };
}
