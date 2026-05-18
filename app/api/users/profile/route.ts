import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';

// 默认头像配置
const DEFAULT_AVATARS = [
  '/images/avatars/default-1.svg',
  '/images/avatars/default-2.svg',
  '/images/avatars/default-3.svg',
  '/images/avatars/default-4.svg',
  '/images/avatars/default-5.svg'
];

// 获取随机默认头像
function getRandomDefaultAvatar() {
  const randomIndex = Math.floor(Math.random() * DEFAULT_AVATARS.length);
  return DEFAULT_AVATARS[randomIndex];
}

// 获取当前用户资料
export async function GET(request: NextRequest) {
  try {
    // 权限验证：检查用户是否已登录
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: '未授权访问' },
        { status: 401 }
      );
    }
    const userId = parseInt(session.user.id);
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
        // 不返回密码
      }
    });
    
    if (!user) {
      return NextResponse.json(
        { error: '用户不存在' },
        { status: 404 }
      );
    }
    
    // 如果用户没有头像，分配一个默认头像
    if (!user.avatar) {
      const defaultAvatar = getRandomDefaultAvatar();
      
      // 更新用户的默认头像
      await prisma.user.update({
        where: { id: user.id },
        data: { avatar: defaultAvatar }
      });
      
      // 更新返回数据中的头像
      user.avatar = defaultAvatar;
    }
    
    return NextResponse.json({ user });
  } catch (error) {
    console.error('获取用户资料失败:', error);
    return NextResponse.json(
      { error: '获取用户资料失败', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

// 更新用户资料
export async function PUT(request: NextRequest) {
  try {
    // 权限验证：检查用户是否已登录
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: '未授权访问' },
        { status: 401 }
      );
    }
    const userId = parseInt(session.user.id);
    
    const body = await request.json();
    const { name, avatar } = body;
    
    // 更新用户资料
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        name,
        avatar: avatar || getRandomDefaultAvatar() // 如果没有提供头像，使用默认头像
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
        // 不返回密码
      }
    });
    
    return NextResponse.json({ 
      message: '用户资料更新成功', 
      user: updatedUser 
    });
  } catch (error) {
    console.error('更新用户资料失败:', error);
    return NextResponse.json(
      { error: '更新用户资料失败', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
} 