import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import { verifyJwtToken } from '@/lib/jwt';

// 默认分类配置
const DEFAULT_CATEGORIES = [
  { key: 'all', label: '全部分类', labelEn: 'All Categories', order: 0 },
  { key: 'shooting', label: '射击游戏', labelEn: 'Shooting', order: 1 },
  { key: 'action', label: '动作游戏', labelEn: 'Action', order: 2 },
  { key: 'casual', label: '休闲游戏', labelEn: 'Casual', order: 3 },
  { key: 'survival', label: '生存游戏', labelEn: 'Survival', order: 4 },
  { key: 'puzzle', label: '解谜游戏', labelEn: 'Puzzle', order: 5 },
  { key: 'story', label: '剧情游戏', labelEn: 'Story', order: 6 },
  { key: 'simulation', label: '模拟游戏', labelEn: 'Simulation', order: 7 },
  { key: 'strategy', label: '策略游戏', labelEn: 'Strategy', order: 8 },
  { key: 'other', label: '其他', labelEn: 'Other', order: 9 }
];

// 获取分类配置
export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAdminPermission(request);
    
    if (!authResult.success) {
      return NextResponse.json(
        { success: false, error: authResult.error },
        { status: 403 }
      );
    }

    // 从数据库获取分类配置
    const categoriesConfig = await prisma.systemSettings.findUnique({
      where: { settingKey: 'workCategories' }
    });

    let categories = DEFAULT_CATEGORIES;
    
    if (categoriesConfig?.settingValue) {
      try {
        categories = JSON.parse(categoriesConfig.settingValue);
      } catch (error) {
        console.error('解析分类配置失败:', error);
        // 如果解析失败，使用默认配置
        categories = DEFAULT_CATEGORIES;
      }
    }

    return NextResponse.json({
      success: true,
      data: categories.sort((a, b) => a.order - b.order)
    });
  } catch (error) {
    console.error('获取分类配置失败:', error);
    return NextResponse.json(
      { success: false, error: '获取分类配置失败' },
      { status: 500 }
    );
  }
}

// 权限验证函数
async function verifyAdminPermission(request: NextRequest) {
  try {
    // 首先尝试NextAuth会话验证
    const session = await auth();
    if (session?.user?.role === 'admin') {
      return { success: true, user: session.user };
    }
    
    // 如果NextAuth验证失败，尝试自定义JWT验证
    const sessionToken = request.cookies.get('next-auth.session-token');
    if (sessionToken) {
      const decoded = await verifyJwtToken(sessionToken.value);
      
      // 验证用户是否为管理员
      const user = await prisma.user.findUnique({
        where: { id: parseInt(decoded.id) },
        select: { id: true, email: true, name: true, role: true }
      });
      
      if (user?.role === 'admin') {
        return { success: true, user: user as any };
      }
    }
    
    return { success: false, error: "需要管理员权限" };
  } catch (error) {
    console.error('权限验证失败:', error);
    return { success: false, error: "权限验证失败" };
  }
}

// 更新分类配置
export async function PUT(request: NextRequest) {
  try {
    const authResult = await verifyAdminPermission(request);
    
    if (!authResult.success) {
      return NextResponse.json(
        { success: false, error: authResult.error },
        { status: 403 }
      );
    }

    const { categories } = await request.json();

    if (!Array.isArray(categories)) {
      return NextResponse.json(
        { success: false, error: '分类数据格式错误' },
        { status: 400 }
      );
    }

    // 验证分类数据格式
    for (const category of categories) {
      if (!category.key || !category.label || typeof category.order !== 'number') {
        return NextResponse.json(
          { success: false, error: '分类数据格式错误：缺少必要字段' },
          { status: 400 }
        );
      }
    }

    // 保存到数据库
    await prisma.systemSettings.upsert({
      where: { settingKey: 'workCategories' },
      update: {
        settingValue: JSON.stringify(categories),
        updatedAt: new Date()
      },
      create: {
        settingKey: 'workCategories',
        settingValue: JSON.stringify(categories),
        category: 'system',
        description: '作品分类配置'
      }
    });

    return NextResponse.json({
      success: true,
      message: '分类配置已更新'
    });
  } catch (error) {
    console.error('更新分类配置失败:', error);
    return NextResponse.json(
      { success: false, error: '更新分类配置失败' },
      { status: 500 }
    );
  }
}

// 重置为默认分类
export async function POST(request: NextRequest) {
  try {
    const authResult = await verifyAdminPermission(request);
    
    if (!authResult.success) {
      return NextResponse.json(
        { success: false, error: authResult.error },
        { status: 403 }
      );
    }

    // 重置为默认配置
    await prisma.systemSettings.upsert({
      where: { settingKey: 'workCategories' },
      update: {
        settingValue: JSON.stringify(DEFAULT_CATEGORIES),
        updatedAt: new Date()
      },
      create: {
        settingKey: 'workCategories',
        settingValue: JSON.stringify(DEFAULT_CATEGORIES),
        category: 'system',
        description: '作品分类配置'
      }
    });

    return NextResponse.json({
      success: true,
      message: '已重置为默认分类配置',
      data: DEFAULT_CATEGORIES
    });
  } catch (error) {
    console.error('重置分类配置失败:', error);
    return NextResponse.json(
      { success: false, error: '重置分类配置失败' },
      { status: 500 }
    );
  }
}