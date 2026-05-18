import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { writeFile } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { auth } from '@/auth';

// 允许的头像文件类型
const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

// 文件 magic bytes 映射
const MAGIC_BYTES: Record<string, number[]> = {
  'image/jpeg': [0xFF, 0xD8, 0xFF],
  'image/png': [0x89, 0x50, 0x4E, 0x47],
  'image/gif': [0x47, 0x49, 0x46],
  'image/webp': [0x52, 0x49, 0x46, 0x46], // RIFF header (webp container)
};

function validateImageFile(buffer: Buffer, declaredType: string): boolean {
  // 拒绝 SVG
  if (declaredType === 'image/svg+xml') return false;

  const magicBytes = MAGIC_BYTES[declaredType];
  if (!magicBytes) return false;

  for (let i = 0; i < magicBytes.length; i++) {
    if (buffer[i] !== magicBytes[i]) return false;
  }

  return true;
}

// 上传头像
export async function POST(request: NextRequest) {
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
    
    const formData = await request.formData();
    const file = formData.get('avatar') as File | null;
    
    if (!file) {
      return NextResponse.json(
        { error: '未提供头像文件' },
        { status: 400 }
      );
    }
    
    // 验证文件类型（仅允许 jpg/png/gif/webp）
    if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: '文件类型不支持，仅允许 JPG/PNG/GIF/WebP 格式' },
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

    // 验证 magic bytes，防止伪造文件类型
    if (!validateImageFile(buffer, file.type)) {
      return NextResponse.json(
        { error: '文件内容与声明的类型不匹配' },
        { status: 400 }
      );
    }
    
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
      where: { id: userId },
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