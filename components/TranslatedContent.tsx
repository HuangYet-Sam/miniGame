'use client';

import { useTranslatedContentSWR, useRealtimeTranslation } from '@/hooks/useTranslatedContent';
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Languages, Loader2, AlertCircle } from 'lucide-react';
import type { Locale } from '@/lib/i18n';

interface TranslatedContentProps {
  modelName: string;
  data: any;
  locale: Locale;
  children: (translatedData: any, isTranslating: boolean) => React.ReactNode;
  fallback?: React.ReactNode;
  showTranslationStatus?: boolean;
}

/**
 * 通用翻译内容组件
 * 用于包装需要翻译的动态内容
 */
export function TranslatedContent({
  modelName,
  data,
  locale,
  children,
  fallback,
  showTranslationStatus = false
}: TranslatedContentProps) {
  const { lastUpdate } = useRealtimeTranslation();
  
  const {
    data: translatedData,
    isTranslating,
    error,
    refetch
  } = useTranslatedContentSWR(modelName, data, locale);

  // 监听实时更新
  useEffect(() => {
    if (lastUpdate && data) {
      refetch();
    }
  }, [lastUpdate, data, refetch]);

  // 如果没有数据，显示后备内容
  if (!data) {
    return fallback || <div>暂无内容</div>;
  }

  // 如果翻译出错，显示原始内容
  if (error) {
    return (
      <div>
        {showTranslationStatus && (
          <Alert className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              翻译服务暂时不可用，显示原始内容
            </AlertDescription>
          </Alert>
        )}
        {children(data, false)}
      </div>
    );
  }

  return (
    <div>
      {showTranslationStatus && isTranslating && (
        <div className="mb-4 flex items-center space-x-2">
          <Badge variant="secondary" className="flex items-center space-x-1">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>翻译中</span>
          </Badge>
        </div>
      )}
      {children(translatedData || data, isTranslating)}
    </div>
  );
}

/**
 * 网站设置翻译组件
 */
interface SiteSettingsDisplayProps {
  locale: Locale;
  showTranslationStatus?: boolean;
}

export function SiteSettingsDisplay({ locale, showTranslationStatus }: SiteSettingsDisplayProps) {
  const { lastUpdate } = useRealtimeTranslation();
  
  const {
    data: siteSettings,
    isTranslating,
    error,
    refetch
  } = useTranslatedContentSWR('SiteSettings', null, locale);

  // 监听实时更新
  useEffect(() => {
    if (lastUpdate) {
      refetch();
    }
  }, [lastUpdate, refetch]);

  // 获取网站设置
  useEffect(() => {
    const fetchSiteSettings = async () => {
      try {
        const res = await fetch('/api/admin/settings/site');
        if (res.ok) {
          const data = await res.json();
          // 触发翻译
          refetch();
        }
      } catch (error) {
        console.error('获取网站设置失败:', error);
      }
    };

    fetchSiteSettings();
  }, [refetch]);

  if (!siteSettings) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    );
  }

  return (
    <div>
      {showTranslationStatus && (
        <div className="mb-4 flex items-center space-x-2">
          <Languages className="h-4 w-4" />
          <span className="text-sm text-gray-600">
            当前语言: {locale === 'zh' ? '中文' : 'English'}
          </span>
          {isTranslating && (
            <Badge variant="secondary" className="flex items-center space-x-1">
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>翻译中</span>
            </Badge>
          )}
        </div>
      )}
      
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">{siteSettings.siteName}</h1>
        <p className="text-lg text-gray-600">{siteSettings.siteDescription}</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div>
            <h3 className="font-semibold mb-2">联系信息</h3>
            <div className="space-y-1 text-sm">
              <p>邮箱: {siteSettings.contactEmail}</p>
              <p>电话: {siteSettings.contactPhone}</p>
              {siteSettings.contactAddress && (
                <p>地址: {siteSettings.contactAddress}</p>
              )}
            </div>
          </div>
          
          <div>
            <h3 className="font-semibold mb-2">主办方</h3>
            <div className="space-y-1 text-sm">
              <p>{siteSettings.organizerName}</p>
              {siteSettings.organizerWebsite && (
                <a 
                  href={siteSettings.organizerWebsite} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  官方网站
                </a>
              )}
            </div>
          </div>
        </div>
        
        <footer className="mt-8 pt-4 border-t text-sm text-gray-500">
          <p>{siteSettings.footerText}</p>
          {siteSettings.footerDescription && (
            <p className="mt-1">{siteSettings.footerDescription}</p>
          )}
        </footer>
      </div>
    </div>
  );
}

/**
 * 比赛配置翻译组件
 */
interface ContestConfigDisplayProps {
  locale: Locale;
  showTranslationStatus?: boolean;
}

export function ContestConfigDisplay({ locale, showTranslationStatus }: ContestConfigDisplayProps) {
  const { lastUpdate } = useRealtimeTranslation();
  
  const {
    data: contestConfig,
    isTranslating,
    error,
    refetch
  } = useTranslatedContentSWR('ContestConfig', null, locale);

  // 监听实时更新
  useEffect(() => {
    if (lastUpdate) {
      refetch();
    }
  }, [lastUpdate, refetch]);

  // 获取比赛配置
  useEffect(() => {
    const fetchContestConfig = async () => {
      try {
        const res = await fetch('/api/admin/contest');
        if (res.ok) {
          const result = await res.json();
          if (result.success) {
            // 触发翻译
            refetch();
          }
        }
      } catch (error) {
        console.error('获取比赛配置失败:', error);
      }
    };

    fetchContestConfig();
  }, [refetch]);

  if (!contestConfig) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    );
  }

  return (
    <div>
      {showTranslationStatus && (
        <div className="mb-4 flex items-center space-x-2">
          <Languages className="h-4 w-4" />
          <span className="text-sm text-gray-600">
            当前语言: {locale === 'zh' ? '中文' : 'English'}
          </span>
          {isTranslating && (
            <Badge variant="secondary" className="flex items-center space-x-1">
              <Loader2 className="h-3 w-3 animate-spin" />
              <span>翻译中</span>
            </Badge>
          )}
        </div>
      )}
      
      <div className="space-y-6">
        {/* 轮播图 */}
        {contestConfig.heroSlides && contestConfig.heroSlides.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold mb-4">活动亮点</h2>
            <div className="grid gap-4">
              {contestConfig.heroSlides.map((slide: any, index: number) => (
                <div key={index} className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-xl font-semibold mb-2">{slide.title}</h3>
                  <p className="text-gray-600 mb-2">{slide.subtitle}</p>
                  <p className="text-sm text-gray-500">{slide.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        
        {/* 活动信息 */}
        {contestConfig.eventInfo && (
          <section>
            <h2 className="text-2xl font-bold mb-4">活动信息</h2>
            <div className="bg-blue-50 p-6 rounded-lg">
              <p className="text-gray-700">{contestConfig.eventInfo.description}</p>
            </div>
          </section>
        )}
        
        {/* 评委介绍 */}
        {contestConfig.judges && contestConfig.judges.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold mb-4">评委团队</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {contestConfig.judges.map((judge: any, index: number) => (
                <div key={index} className="bg-white p-4 rounded-lg shadow">
                  <h3 className="font-semibold">{judge.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">{judge.title}</p>
                  <p className="text-xs text-gray-500">{judge.bio}</p>
                </div>
              ))}
            </div>
          </section>
        )}
        
        {/* 关于赛事 */}
        {contestConfig.aboutSection && (
          <section>
            <h2 className="text-2xl font-bold mb-4">关于赛事</h2>
            <div className="prose max-w-none">
              <p className="text-gray-700 mb-4">{contestConfig.aboutSection.description}</p>
              {contestConfig.aboutSection.goals && (
                <div>
                  <h3 className="text-lg font-semibold mb-2">比赛目标</h3>
                  <ul className="list-disc list-inside space-y-1">
                    {contestConfig.aboutSection.goals.map((goal: string, index: number) => (
                      <li key={index} className="text-gray-600">{goal}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>
        )}
        
        {/* 组织机构 */}
        {contestConfig.organizersSection && (
          <section>
            <h2 className="text-2xl font-bold mb-4">组织机构</h2>
            <div className="bg-gray-50 p-6 rounded-lg">
              <p className="text-gray-700">{contestConfig.organizersSection.description}</p>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}