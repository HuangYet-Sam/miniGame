import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSystemConfigValue } from '@/lib/system-config';

// 默认设置值
const DEFAULT_SETTINGS = {
  siteName: 'Mini Game 开发大赛',
  siteDescription: '一个专注于小型游戏开发的比赛平台',
  contactEmail: 'contact@minigame.example.com',
  contactPhone: '123-456-7890',
  logoUrl: '/icon.svg',
  faviconUrl: '/favicon.ico',
  footerText: '© 2025 Mini Game 开发大赛. 保留所有权利.',
  socialLinks: {
    weixin: 'minigame_official',
    weibo: 'minigame_official',
    bilibili: 'minigame_official'
  },
  seoSettings: {
    metaTitle: 'Mini Game 开发大赛 - 展示你的创意',
    metaDescription: '参加Mini Game开发大赛，展示你的游戏创意和开发技能',
    metaKeywords: '游戏开发,比赛,mini game,创意,编程'
  }
};

// 获取网站设置（公共接口，无需认证）
export async function GET() {
  try {
    // 获取所有设置
    const settings = await prisma.systemSettings.findMany({
      where: {
        category: 'site'
      }
    });

    // 构建设置对象
    const siteSettings = { ...DEFAULT_SETTINGS };
    
    settings.forEach((setting: any) => {
      const keys = setting.settingKey.split('.');
      let current = siteSettings as any;
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }
      
      const lastKey = keys[keys.length - 1];
      try {
        current[lastKey] = setting.settingValue ? JSON.parse(setting.settingValue) : setting.settingValue;
      } catch {
        current[lastKey] = setting.settingValue;
      }
    });

    // 获取API缓存配置，延长缓存时间
    const cacheTime = await getSystemConfigValue('apiCacheTime', 1800); // 默认30分钟
    
    return NextResponse.json(siteSettings, {
      headers: {
        'Cache-Control': `public, max-age=${cacheTime}, stale-while-revalidate=3600`
      }
    });
  } catch (error) {
    console.error('获取网站设置失败:', error);
    // 如果数据库查询失败，返回默认设置，不设置缓存
    return NextResponse.json(DEFAULT_SETTINGS);
  }
}