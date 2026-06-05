import { Metadata } from 'next';
import { prisma } from '@/lib/prisma';

// 默认metadata
const DEFAULT_METADATA = {
  title: "Mini Game Plus+++挑战赛 - Global AI Game Innovation Contest",
  description: "A platform for showcasing innovative game projects, featuring voting, galleries, and information about the Mini Game Plus+++挑战赛 contest.",
  keywords: "game, contest, voting, gallery, AI, innovation, Mini Game Plus+++, 挑战赛",
};

// 默认设置值
interface SiteSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  contactPhone: string;
  logoUrl: string;
  faviconUrl: string;
  footerText: string;
  socialLinks: {
    weixin: string;
    weibo: string;
    bilibili: string;
  };
  seoSettings: {
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string;
  };
  [key: string]: unknown;
}

const DEFAULT_SETTINGS: SiteSettings = {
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

// 获取网站设置的函数
async function getSiteSettings() {
  try {
    // 直接从数据库获取设置，避免在服务器端渲染时的HTTP请求问题
    const settings = await prisma.systemSettings.findMany({
      where: {
        category: 'site'
      }
    });

    // 构建设置对象
    const siteSettings: SiteSettings = { ...DEFAULT_SETTINGS };
    
    settings.forEach(setting => {
      const keys = setting.settingKey.split('.');
      let current: Record<string, unknown> = siteSettings;

      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]] as Record<string, unknown>;
      }
      
      const lastKey = keys[keys.length - 1];
      const value = setting.settingValue || '';
      try {
        current[lastKey] = JSON.parse(value);
      } catch {
        current[lastKey] = value;
      }
    });

    return siteSettings;
  } catch (error) {
    console.error('Error fetching site settings for metadata:', error);
    return DEFAULT_SETTINGS;
  }
}

// 生成动态metadata
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  
  const title = settings?.seoSettings?.metaTitle || DEFAULT_METADATA.title;
  const description = settings?.seoSettings?.metaDescription || DEFAULT_METADATA.description;
  
  return {
    title,
    description,
    keywords: settings?.seoSettings?.metaKeywords || DEFAULT_METADATA.keywords,
    generator: 'v0.dev',
    icons: {
      icon: [
        { url: settings?.faviconUrl || '/favicon.ico' },
        { url: settings?.logoUrl || '/icon.svg', type: 'image/svg+xml' },
      ],
      apple: { url: '/favicon/apple-touch-icon.svg', type: 'image/svg+xml' },
    },
    manifest: '/api/manifest',
    openGraph: {
      title,
      description,
      type: 'website',
      locale: 'zh_CN',
      alternateLocale: 'en_US',
      siteName: settings?.siteName || DEFAULT_SETTINGS.siteName,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}