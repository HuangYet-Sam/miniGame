import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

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

// 上传头像
export async function POST(request: NextRequest) {
  try {
    const userData = await getUserFromRequest(request);
    
    if (!userData) {
      return NextResponse.json(
        { error: '未授权访问' },
        { status: 401 }
      );
    }
    
    const formData = await request.formData();
    const file = formData.get('avatar') as File | null;
    
    if (!file) {
      return NextResponse.json(
        { error: '未提供头像文件' },
        { status: 400 }
      );
    }
    
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: '文件类型必须是图片' },
        { status: 400 }
      );
    }
    
    // 验证文件大小（2MB）
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json(
        { error: '图片大小不能超过2MB' },
        { status: 400 }
      );
    }
    
    // 读取文件内容
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // 生成唯一文件名
    const fileName = `${uuidv4()}-${file.name.replace(/\s/g, '_')}`;
    
    // 确保目录存在
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'avatars');
    
    // 写入文件
    const filePath = join(uploadDir, fileName);
    await writeFile(filePath, buffer);
    
    // 文件URL
    const avatarUrl = `/uploads/avatars/${fileName}`;
    
    // 更新用户头像
    const updatedUser = await prisma.user.update({
      where: { email: userData.email },
      data: {
        avatar: avatarUrl
      },
      select: {
        id: true,
        name: true,
        email: true,
        avatar: true,
        createdAt: true,
        updatedAt: true
      }
    });
    
    return NextResponse.json({ 
      message: '头像上传成功', 
      user: updatedUser 
    });
  } catch (error) {
    console.error('上传头像失败:', error);
    return NextResponse.json(
      { error: '上传头像失败', details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
} 