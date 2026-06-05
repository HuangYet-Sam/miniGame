"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { locales, Locale } from './index';
import { parseApiError } from './error-messages';

type LanguageContextType = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
  // 获取API请求的URL，自动添加locale参数
  getApiUrl: (url: string) => string;
  // 封装的API请求方法，自动添加locale参数
  fetchWithLocale: <T>(url: string, options?: RequestInit) => Promise<T>;
};

const defaultGetText = (key: string) => key;

const LanguageContext = createContext<LanguageContextType>({
  locale: 'zh',
  setLocale: () => {},
  t: defaultGetText,
  getApiUrl: (url) => url,
  fetchWithLocale: async () => Promise.resolve({} as never),
});

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [locale, setLocale] = useState<Locale>('zh');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // 从localStorage加载语言设置
    const savedLocale = localStorage.getItem('language') as Locale;
    if (savedLocale && Object.keys(locales).includes(savedLocale)) {
      setLocale(savedLocale);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    // 保存语言设置到localStorage
    if (mounted) {
      localStorage.setItem('language', locale);
    }
  }, [locale, mounted]);

  const getNestedValue = (obj: Record<string, unknown>, path: string): string => {
    const keys = path.split('.');
    let result: unknown = obj;

    for (const key of keys) {
      if (result === undefined || result === null || typeof result !== 'object') return path;
      result = (result as Record<string, unknown>)[key];
    }

    return typeof result === 'string' ? result : path;
  };

  const t = (key: string): string => {
    const currentLocale = locales[locale];
    return getNestedValue(currentLocale, key) || key;
  };
  
  // 获取带有语言参数的API URL
  const getApiUrl = useCallback((url: string) => {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}locale=${locale}`;
  }, [locale]);
  
  // 封装的API请求方法，自动添加语言参数
  const fetchWithLocale = useCallback(async <T,>(url: string, options?: RequestInit): Promise<T> => {
    const response = await fetch(getApiUrl(url), {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });
    
    if (!response.ok) {
      // 使用友好的错误消息
      const friendlyError = await parseApiError(response);
      throw new Error(friendlyError);
    }
    
    return response.json() as Promise<T>;
  }, [getApiUrl]);

  const value = {
    locale,
    setLocale,
    t,
    getApiUrl,
    fetchWithLocale
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};