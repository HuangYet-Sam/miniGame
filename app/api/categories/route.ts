import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 默认分类配置
const DEFAULT_CATEGORIES = [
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

// 公开获取分类配置（无需认证）
export async function GET() {
  try {
    // 从数据库获取分类配置
    const categoriesConfig = await prisma.systemSettings.findUnique({
      where: { settingKey: 'workCategories' }
    });

    let categories = DEFAULT_CATEGORIES;
    
    if (categoriesConfig?.settingValue) {
      try {
        const parsedCategories = JSON.parse(categoriesConfig.settingValue);
        // 过滤掉 'all' 分类，因为前端会自己添加
        categories = parsedCategories.filter((cat: any) => cat.key !== 'all');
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