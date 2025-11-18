import { useState, useEffect, useCallback } from 'react';
// 需要先安装 swr 依赖: npm install swr
import useSWR from 'swr';
import type { Locale } from '@/lib/i18n';

// 翻译内容获取 Hook
export function useTranslatedContent<T>(
  modelName: string,
  data: T,
  locale: Locale,
  sourceLocale: Locale = 'zh'
) {
  const [translatedData, setTranslatedData] = useState<T>(data);
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 如果是源语言，直接返回原数据
  const shouldTranslate = locale !== sourceLocale && data;

  // 翻译函数
  const translateContent = useCallback(async () => {
    if (!shouldTranslate) {
      setTranslatedData(data);
      return;
    }

    setIsTranslating(true);
    setError(null);

    try {
      const response = await fetch('/api/translation/content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          modelName,
          data,
          targetLocale: locale,
          sourceLocale,
        }),
      });

      if (!response.ok) {
        throw new Error(`翻译请求失败: ${response.status}`);
      }

      const result = await response.json();
      setTranslatedData(result.data);
    } catch (err) {
      console.error('翻译内容失败:', err);
      setError(err instanceof Error ? err.message : '翻译失败');
      setTranslatedData(data); // 翻译失败时使用原数据
    } finally {
      setIsTranslating(false);
    }
  }, [modelName, data, locale, sourceLocale, shouldTranslate]);

  // 当数据或语言变化时重新翻译
  useEffect(() => {
    translateContent();
  }, [translateContent]);

  return {
    data: translatedData,
    isTranslating,
    error,
    refetch: translateContent,
  };
}

// 批量翻译 Hook
export function useBatchTranslatedContent(
  items: Array<{
    modelName: string;
    data: any;
    id?: string;
  }>,
  locale: Locale,
  sourceLocale: Locale = 'zh'
) {
  const [translatedItems, setTranslatedItems] = useState(items);
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const shouldTranslate = locale !== sourceLocale && items.length > 0;

  const translateBatch = useCallback(async () => {
    if (!shouldTranslate) {
      setTranslatedItems(items);
      return;
    }

    setIsTranslating(true);
    setError(null);

    try {
      const translationItems = items.map(item => ({
        ...item,
        targetLocale: locale,
        sourceLocale,
      }));

      const response = await fetch('/api/translation/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ items: translationItems }),
      });

      if (!response.ok) {
        throw new Error(`批量翻译请求失败: ${response.status}`);
      }

      const result = await response.json();
      const translatedData = result.data.map((item: any, index: number) => ({
        ...items[index],
        data: item.translatedData,
        translationSuccess: item.success,
      }));

      setTranslatedItems(translatedData);
    } catch (err) {
      console.error('批量翻译失败:', err);
      setError(err instanceof Error ? err.message : '批量翻译失败');
      setTranslatedItems(items); // 翻译失败时使用原数据
    } finally {
      setIsTranslating(false);
    }
  }, [items, locale, sourceLocale, shouldTranslate]);

  useEffect(() => {
    translateBatch();
  }, [translateBatch]);

  return {
    data: translatedItems,
    isTranslating,
    error,
    refetch: translateBatch,
  };
}

// SWR 版本的翻译 Hook（带缓存）
export function useTranslatedContentSWR<T>(
  modelName: string,
  data: T,
  locale: Locale,
  sourceLocale: Locale = 'zh'
) {
  const shouldTranslate = locale !== sourceLocale && data;
  
  // 生成缓存键
  const cacheKey = shouldTranslate 
    ? `translation:${modelName}:${JSON.stringify(data)}:${sourceLocale}:${locale}`
    : null;

  const { data: translatedData, error, isLoading, mutate } = useSWR(
    cacheKey,
    async () => {
      const response = await fetch('/api/translation/content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          modelName,
          data,
          targetLocale: locale,
          sourceLocale,
        }),
      });

      if (!response.ok) {
        throw new Error(`翻译请求失败: ${response.status}`);
      }

      const result = await response.json();
      return result.data;
    },
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: 60000, // 1分钟内相同请求去重
    }
  );

  return {
    data: shouldTranslate ? (translatedData || data) : data,
    isTranslating: isLoading,
    error: error?.message || null,
    refetch: mutate,
  };
}

// 实时更新监听 Hook
export function useRealtimeTranslation() {
  const [lastUpdate, setLastUpdate] = useState<number>(Date.now());

  useEffect(() => {
    // 这里可以实现 WebSocket 连接或 Server-Sent Events
    // 暂时使用轮询方式检查更新
    const checkForUpdates = () => {
      setLastUpdate(Date.now());
    };

    // 监听自定义事件
    const handleContentUpdate = (event: CustomEvent) => {
      console.log('内容更新事件:', event.detail);
      setLastUpdate(Date.now());
    };

    window.addEventListener('contentUpdated', handleContentUpdate as EventListener);

    return () => {
      window.removeEventListener('contentUpdated', handleContentUpdate as EventListener);
    };
  }, []);

  return { lastUpdate };
}

// 触发内容更新事件的工具函数
export function triggerContentUpdate(modelName: string, data?: any) {
  const event = new CustomEvent('contentUpdated', {
    detail: {
      modelName,
      data,
      timestamp: Date.now(),
    },
  });
  window.dispatchEvent(event);
}