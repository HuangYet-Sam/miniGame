import { useState, useEffect, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/lib/i18n/language-context';
import { getBatchTranslationsFromCache } from '@/lib/translation-utils';

export interface Category {
  key: string;
  label: string;
  labelEn: string;
  order: number;
}

export function useCategories() {
  const { data: session } = useSession();
  const { fetchWithLocale, locale } = useLanguage();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [translations, setTranslations] = useState<Record<string, string>>({});

  const fetchCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await fetchWithLocale<any>('/api/categories');
      
      if (data.success) {
        setCategories(data.data);
      } else {
        throw new Error(data.error || '获取分类配置失败');
      }
    } catch (err) {
      console.error('获取分类配置失败:', err);
      setError(err instanceof Error ? err.message : '获取分类配置失败');
    } finally {
      setLoading(false);
    }
  };

  // 获取翻译
  const fetchTranslations = async () => {
    try {
      const categoryKeys = categories.map(cat => 
        `voting.categories.${cat.key}`
      );
      
      const response = await fetch('/api/translation-cache/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          keys: categoryKeys,
          language: locale
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setTranslations(data.data || {});
        }
      }
    } catch (err) {
      console.error('获取翻译失败:', err);
    }
  };

  const updateCategories = async (newCategories: Category[]) => {
    try {
      const data = await fetchWithLocale<any>('/api/categories', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ categories: newCategories })
      });
      
      if (data.success) {
        setCategories(newCategories);
        return true;
      } else {
        throw new Error(data.error || '更新分类配置失败');
      }
    } catch (err) {
      console.error('更新分类配置失败:', err);
      setError(err instanceof Error ? err.message : '更新分类配置失败');
      return false;
    }
  };

  const resetToDefault = async () => {
    try {
      const data = await fetchWithLocale<any>('/api/categories', {
        method: 'POST'
      });
      
      if (data.success) {
        setCategories(data.data);
        return true;
      } else {
        throw new Error(data.error || '重置分类配置失败');
      }
    } catch (err) {
      console.error('重置分类配置失败:', err);
      setError(err instanceof Error ? err.message : '重置分类配置失败');
      return false;
    }
  };

  // 根据 key 获取分类名称（支持国际化）
  const getCategoryName = (key: string): string => {
    const category = categories.find(cat => cat.key === key);
    if (!category) return key;
    
    if (locale === 'en') {
      return category.labelEn;
    }
    
    // 从翻译缓存获取翻译
    const translationKey = `voting.categories.${key}`;
    const translatedLabel = translations[translationKey];
    
    return translatedLabel || category.label;
  };
  
  // 获取本地化的分类选项（用于下拉菜单等）
  const getCategoryOptions = useMemo(() => (currentLocale?: string) => {
    const lang = currentLocale || locale;
    
    if (lang === 'en') {
      return categories.map(category => ({
        value: category.key,
        label: category.labelEn
      }));
    }
    
    return categories.map(category => {
      const translationKey = `voting.categories.${category.key}`;
      const translatedLabel = translations[translationKey];
      
      return {
        value: category.key,
        label: translatedLabel || category.label
      };
    });
  }, [categories, locale, translations]);

  useEffect(() => {
    fetchCategories();
  }, []);

  // 当分类或语言变化时获取翻译
  useEffect(() => {
    if (categories.length > 0) {
      fetchTranslations();
    }
  }, [categories, locale]);

  return {
    categories,
    loading,
    error,
    fetchCategories,
    updateCategories,
    resetToDefault,
    getCategoryOptions,
    getCategoryName
  };
}