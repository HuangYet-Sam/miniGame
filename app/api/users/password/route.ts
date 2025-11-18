import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { hash, compare } from 'bcrypt';

// 从请求中获取用户信息
async function getUserFromRequest(request: NextRequest) {
  // 从Authorization头获取用户信息
  const authHeader = request.headers.get('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    // 这里简单处理，实际应该验证token
    const userData = JSON.parse(atob(token));
    
    if (!userData.email) {
      return null;
    }
    
    return userData;
  } catch (e) {
    return null;
  }
}

// 更新用户密码
export async function PUT(request: NextRequest) {
  try {
    const userData = await getUserFromRequest(request);
    
    if (!userData) {
      return NextResponse.json(
        { error: '未授权访问' },
        { status: 401 }
      );
    }
    
    const body = await request.json();
    const { currentPassword, newPassword } = body;
    
    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: '当前密码和新密码不能为空' },
        { status: 400 }
      );
    }
    
    // 获取用户当前密码哈希值
    const user = await prisma.user.findUnique({
      where: { email: userData.email },
      select: {
        id: true,
        password: true
      }
    });
    
    if (!user) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      );
    }
    
    // 验证当前密码
    const isPasswordValid = await compare(currentPassword, user.password);
    
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: '当前密码不正确' },
        { status: 400 }
      );
    }
    
    // 加密新密码
    const hashedPassword = await hash(newPassword, 10);
    
    // 更新密码
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword
      }
    });
    
    return NextResponse.json({ 
      message: '密码更新成功'
    });
  } catch (error) {
    console.error('更新密码失败:', error);
    return NextResponse.json(
      { error: '更新密码失败', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
} 