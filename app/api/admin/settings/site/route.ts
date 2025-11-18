import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-server';
import { autoTranslateData } from '@/lib/auto-translation-middleware';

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

// 获取网站设置
export async function GET(request: NextRequest) {
  try {
    // 验证管理员身份
    const user = await requireAdmin();
    if (!user) {
      return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }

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

    return NextResponse.json(siteSettings);
  } catch (error) {
    console.error('获取网站设置失败:', error);
    return NextResponse.json({ error: '获取设置失败' }, { status: 500 });
  }
}

// 更新网站设置
export async function PUT(request: NextRequest) {
  try {
    // 验证管理员身份
    const user = await requireAdmin();
    if (!user) {
      return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }

    const data = await request.json();

    // 扁平化设置数据
    const flattenSettings = (obj: any, prefix = ''): Array<{key: string, value: any}> => {
      const result: Array<{key: string, value: any}> = [];
      
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          const newKey = prefix ? `${prefix}.${key}` : key;
          
          if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
            result.push(...flattenSettings(obj[key], newKey));
          } else {
            result.push({ key: newKey, value: obj[key] });
          }
        }
      }
      
      return result;
    };

    const flatSettings = flattenSettings(data);

    // 使用事务更新所有设置
    const savedSettings = await prisma.$transaction(async (tx) => {
      const results = [];
      for (const setting of flatSettings) {
        const result = await tx.systemSettings.upsert({
          where: {
            settingKey: setting.key
          },
          update: {
            settingValue: typeof setting.value === 'string' ? setting.value : JSON.stringify(setting.value),
            category: 'site'
          },
          create: {
            settingKey: setting.key,
            settingValue: typeof setting.value === 'string' ? setting.value : JSON.stringify(setting.value),
            category: 'site',
            description: `网站设置 - ${setting.key}`
          }
        });
        results.push(result);
      }
      return results;
    });

    // 自动翻译网站设置（异步执行，不阻塞响应）
    autoTranslateData('SiteSettings', data, 'update').catch(error => {
      console.error('自动翻译网站设置失败:', error);
    });

    return NextResponse.json({ 
      message: '设置保存成功',
      data,
      timestamp: Date.now()
    });
  } catch (error) {
    console.error('保存网站设置失败:', error);
    return NextResponse.json({ error: '保存设置失败' }, { status: 500 });
  }
}