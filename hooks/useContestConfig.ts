import { useState, useEffect, useCallback } from 'react';
import { useLanguage } from '@/lib/i18n/language-context';

// 定义接口
interface HeroSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image?: string; // 旧版海报图片，已废弃
  backgroundImage: string; // 全尺寸背景图
  backgroundPosition?: string; // 背景定位，默认 'center'
  backgroundSize?: string; // 背景尺寸，默认 'cover'
  cta: string;
  secondaryCta?: string;
  stats?: Record<string, string>; // 已废弃
  theme?: string; // 已废弃，使用背景图代替
  features?: string[]; // 已废弃
  highlights?: string[]; // 已废弃
  sponsors?: string[]; // 已废弃
}

interface Judge {
  id: number;
  name: string;
  title: string;
  avatar: string;
  company: string;
  rating: string;
  bio?: string;
  achievements?: string[];
  expertise?: string[];
  isRevealed?: boolean;
}

interface EventInfo {
  date: string;
  location: string;
  description: string;
  countdownTarget: string;
  importantNotice?: string;
  timeline: {
    phase: string;
    date: string;
    status: 'current' | 'upcoming' | 'completed';
    description?: string;
    icon?: string;
  }[];
}

interface ContestConfigResponse {
  success: boolean;
  data: {
    heroSlides?: HeroSlide[];
    judges?: Judge[];
    eventInfo?: EventInfo;
    aboutSection?: any;
    organizersSection?: any;
  };
}

// 全局缓存
const globalCache = new Map<string, { data: ContestConfigResponse; timestamp: number; version?: string }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5分钟
const STALE_WHILE_REVALIDATE = 60 * 60 * 1000; // 1小时

// 正在进行的请求
const ongoingRequests = new Map<string, Promise<ContestConfigResponse>>();

// 全局刷新事件
const refreshCallbacks = new Set<() => void>();

// 添加全局刷新监听器
export function addRefreshListener(callback: () => void) {
  refreshCallbacks.add(callback);
  return () => {
    refreshCallbacks.delete(callback);
  };
}

// 触发全局刷新
export function triggerGlobalRefresh() {
  // 清除所有缓存
  globalCache.clear();
  try {
    // 清除sessionStorage中的所有相关缓存
    const keys = Object.keys(sessionStorage);
    keys.forEach(key => {
      if (key.startsWith('contest-config-')) {
        sessionStorage.removeItem(key);
      }
    });
  } catch (e) {
    console.warn('Failed to clear sessionStorage:', e);
  }
  
  // 通知所有组件刷新
  refreshCallbacks.forEach(callback => {
    try {
      callback();
    } catch (e) {
      console.error('Error in refresh callback:', e);
    }
  });
}

export function useContestConfig() {
  const { locale, fetchWithLocale } = useLanguage();
  const [data, setData] = useState<ContestConfigResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [forceRefresh, setForceRefresh] = useState(0);

  const fetchData = useCallback(async (skipCache = false): Promise<ContestConfigResponse> => {
    const cacheKey = `contest-config-${locale}`;
    const now = Date.now();
    
    if (!skipCache) {
      // 检查内存缓存
      const cached = globalCache.get(cacheKey);
      if (cached && (now - cached.timestamp) < CACHE_DURATION) {
        return cached.data;
      }
      
      // 检查sessionStorage缓存
      try {
        const sessionCached = sessionStorage.getItem(cacheKey);
        const sessionCacheTime = sessionStorage.getItem(`${cacheKey}-time`);
        
        if (sessionCached && sessionCacheTime) {
          const cacheAge = now - parseInt(sessionCacheTime);
          if (cacheAge < CACHE_DURATION) {
            const cachedData = JSON.parse(sessionCached);
            // 更新内存缓存
            globalCache.set(cacheKey, { data: cachedData, timestamp: now });
            return cachedData;
          } else if (cacheAge < STALE_WHILE_REVALIDATE) {
            // 使用过期缓存，但在后台重新验证
            const cachedData = JSON.parse(sessionCached);
            globalCache.set(cacheKey, { data: cachedData, timestamp: now });
            
            // 后台重新验证（不等待结果）
            setTimeout(() => {
              fetchData(true).catch(console.error);
            }, 0);
            
            return cachedData;
          }
        }
      } catch (e) {
        console.warn('Failed to read from sessionStorage:', e);
      }
    }
    
    // 检查是否有正在进行的请求
    if (ongoingRequests.has(cacheKey)) {
      return ongoingRequests.get(cacheKey)!;
    }
    
    // 发起新请求
    const requestPromise = fetchWithLocale<ContestConfigResponse>('/api/contest/config')
      .then(result => {
        // 缓存结果
        globalCache.set(cacheKey, { data: result, timestamp: now });
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(result));
          sessionStorage.setItem(`${cacheKey}-time`, now.toString());
        } catch (e) {
          console.warn('Failed to write to sessionStorage:', e);
        }
        return result;
      })
      .finally(() => {
        // 清理正在进行的请求
        ongoingRequests.delete(cacheKey);
      });
    
    ongoingRequests.set(cacheKey, requestPromise);
    return requestPromise;
  }, [locale, fetchWithLocale]);

  useEffect(() => {
    let isMounted = true;
    
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const result = await fetchData();
        
        if (isMounted) {
          setData(result);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err : new Error('Unknown error'));
          console.error('Failed to fetch contest config:', err);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();
    
    return () => {
      isMounted = false;
    };
  }, [fetchData, forceRefresh]);
  
  // 监听全局刷新事件
  useEffect(() => {
    const handleGlobalRefresh = () => {
      setForceRefresh(prev => prev + 1);
    };
    
    const unsubscribe = addRefreshListener(handleGlobalRefresh);
    return unsubscribe;
  }, []);

  // 手动刷新数据
  const refresh = useCallback(async () => {
    const cacheKey = `contest-config-${locale}`;
    
    // 清除缓存
    globalCache.delete(cacheKey);
    try {
      sessionStorage.removeItem(cacheKey);
      sessionStorage.removeItem(`${cacheKey}-time`);
    } catch (e) {
      console.warn('Failed to clear sessionStorage:', e);
    }
    
    // 重新获取数据
    try {
      setLoading(true);
      setError(null);
      const result = await fetchData();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, [fetchData, locale]);

  return {
    data,
    loading,
    error,
    refresh,
    // 便捷访问器
    heroSlides: data?.data?.heroSlides || [],
    judges: data?.data?.judges || [],
    eventInfo: data?.data?.eventInfo || null,
    aboutSection: data?.data?.aboutSection || null,
    organizersSection: data?.data?.organizersSection || null
  };
}

// 预加载数据的工具函数
export function preloadContestConfig(locale: string) {
  const cacheKey = `contest-config-${locale}`;
  
  if (!globalCache.has(cacheKey) && !ongoingRequests.has(cacheKey)) {
    const requestPromise = fetch(`/api/contest/config${locale !== 'zh' ? `?locale=${locale}` : ''}`)
      .then(res => res.json())
      .then(result => {
        const now = Date.now();
        globalCache.set(cacheKey, { data: result, timestamp: now });
        try {
          sessionStorage.setItem(cacheKey, JSON.stringify(result));
          sessionStorage.setItem(`${cacheKey}-time`, now.toString());
        } catch (e) {
          console.warn('Failed to write to sessionStorage:', e);
        }
        return result;
      })
      .finally(() => {
        ongoingRequests.delete(cacheKey);
      });
    
    ongoingRequests.set(cacheKey, requestPromise);
  }
}