import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSystemConfigValue } from '@/lib/system-config';

// 默认manifest配置
const DEFAULT_MANIFEST = {
  name: "Mini Game Plus+++挑战赛",
  short_name: "Mini Game",
  description: "Global AI Game Innovation Contest",
  start_url: "/",
  display: "standalone",
  background_color: "#ffffff",
  theme_color: "#1E3A8A",
  icons: [
    {
      src: "/favicon/favicon-16x16.svg",
      sizes: "16x16",
      type: "image/svg+xml"
    },
    {
      src: "/favicon/favicon-32x32.svg",
      sizes: "32x32",
      type: "image/svg+xml"
    },
    {
      src: "/favicon/android-chrome-192x192.svg",
      sizes: "192x192",
      type: "image/svg+xml"
    },
    {
      src: "/favicon/android-chrome-512x512.svg",
      sizes: "512x512",
      type: "image/svg+xml"
    }
  ]
};

export async function GET() {
  try {
    // 获取网站设置
    const settings = await (prisma as any).systemSettings.findMany({
      where: {
        category: 'site'
      }
    });

    // 构建设置对象
    const siteSettings: any = {};
    settings.forEach((setting: any) => {
      const keys = setting.settingKey.split('.');
      let current = siteSettings;
      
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

    // 生成动态manifest
    const manifest = {
      ...DEFAULT_MANIFEST,
      name: siteSettings.siteName || DEFAULT_MANIFEST.name,
      short_name: siteSettings.siteName?.split(' ')[0] || DEFAULT_MANIFEST.short_name,
      description: siteSettings.siteDescription || DEFAULT_MANIFEST.description,
      icons: siteSettings.logoUrl ? [
        ...DEFAULT_MANIFEST.icons,
        {
          src: siteSettings.logoUrl,
          sizes: "192x192",
          type: "image/svg+xml",
          purpose: "any"
        }
      ] : DEFAULT_MANIFEST.icons
    };

    // 获取动态缓存配置
    const cacheTime = await getSystemConfigValue('manifestCacheTime', 3600);
    
    return NextResponse.json(manifest, {
      headers: {
        'Content-Type': 'application/manifest+json',
        'Cache-Control': `public, max-age=${cacheTime}`
      }
    });
  } catch (error) {
    console.error('获取动态manifest失败:', error);
    return NextResponse.json(DEFAULT_MANIFEST, {
      headers: {
        'Content-Type': 'application/manifest+json'
      }
    });
  }
} 