import { useState, useEffect, useCallback, useRef } from 'react';

export interface SystemConfig {
  enableRegistration: boolean;
  enableVoting: boolean;
  enableWorkSubmission: boolean;
  maxImageSize: number;
  maxVideoSize: number;
  maxGameSize: number;
  allowedImageTypes: string[];
  allowedVideoTypes: string[];
  allowedGameExtensions: string[];
}

export function useSystemConfig(autoRefresh = true, refreshInterval = 30000) {
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchConfig = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/system-config');
      
      if (!response.ok) {
        throw new Error('获取系统配置失败');
      }
      
      const data = await response.json();
      
      if (data.success) {
        setConfig(data.data);
      } else {
        throw new Error(data.error || '获取系统配置失败');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取系统配置失败');
      console.error('获取系统配置失败:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig();
    
    // 如果启用自动刷新，设置定时器
    if (autoRefresh) {
      intervalRef.current = setInterval(() => {
        fetchConfig();
      }, refreshInterval);
    }
    
    // 清理函数
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchConfig, autoRefresh, refreshInterval]);

  const refetch = useCallback(() => {
    fetchConfig();
  }, [fetchConfig]);
  
  // 停止自动刷新
  const stopAutoRefresh = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);
  
  // 重新启动自动刷新
  const startAutoRefresh = useCallback(() => {
    if (autoRefresh && !intervalRef.current) {
      intervalRef.current = setInterval(() => {
        fetchConfig();
      }, refreshInterval);
    }
  }, [autoRefresh, refreshInterval, fetchConfig]);

  const isFeatureEnabled = useCallback((feature: 'registration' | 'voting' | 'workSubmission') => {
    if (!config) return false;
    switch (feature) {
      case 'registration':
        return config.enableRegistration;
      case 'voting':
        return config.enableVoting;
      case 'workSubmission':
        return config.enableWorkSubmission;
      default:
        return false;
    }
  }, [config]);

  return {
    config,
    loading,
    error,
    refetch,
    stopAutoRefresh,
    startAutoRefresh,
    isFeatureEnabled
  };
}