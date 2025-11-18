import { useEffect, useRef } from 'react';
import { triggerGlobalRefresh } from './useContestConfig';

// 配置同步Hook - 用于检测后台配置更新
export function useConfigSync() {
  const lastCheckRef = useRef<number>(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  useEffect(() => {
    // 检查配置是否有更新
    const checkForUpdates = async () => {
      try {
        const response = await fetch('/api/contest/config/version', {
          method: 'GET',
          headers: {
            'Cache-Control': 'no-cache'
          }
        });
        
        if (response.ok) {
          const { lastModified } = await response.json();
          const lastModifiedTime = new Date(lastModified).getTime();
          
          // 如果配置有更新，触发全局刷新
          if (lastCheckRef.current > 0 && lastModifiedTime > lastCheckRef.current) {
            console.log('检测到配置更新，刷新数据...');
            triggerGlobalRefresh();
          }
          
          lastCheckRef.current = lastModifiedTime;
        }
      } catch (error) {
        console.warn('检查配置更新失败:', error);
      }
    };
    
    // 立即检查一次
    checkForUpdates();
    
    // 每30秒检查一次配置更新
    intervalRef.current = setInterval(checkForUpdates, 30000);
    
    // 页面获得焦点时也检查一次
    const handleFocus = () => {
      checkForUpdates();
    };
    
    window.addEventListener('focus', handleFocus);
    
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      window.removeEventListener('focus', handleFocus);
    };
  }, []);
}

// 手动触发配置同步检查
export function checkConfigUpdates() {
  return fetch('/api/contest/config/version', {
    method: 'GET',
    headers: {
      'Cache-Control': 'no-cache'
    }
  })
  .then(response => response.json())
  .then(({ lastModified }) => {
    triggerGlobalRefresh();
    return lastModified;
  })
  .catch(error => {
    console.warn('手动检查配置更新失败:', error);
    throw error;
  });
}