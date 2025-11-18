import { useState, useEffect, useCallback } from 'react';

interface LoadingState {
  [key: string]: boolean;
}

interface ProgressiveLoadingConfig {
  modules: string[];
  delays: number[];
  enableIntersectionObserver?: boolean;
}

export function useProgressiveLoading(config: ProgressiveLoadingConfig) {
  const { modules, delays, enableIntersectionObserver = true } = config;
  const [loadingStates, setLoadingStates] = useState<LoadingState>(() => {
    const initial: LoadingState = {};
    modules.forEach(module => {
      initial[module] = false;
    });
    return initial;
  });
  
  const [visibleModules, setVisibleModules] = useState<Set<string>>(new Set());
  const [intersectionObserver, setIntersectionObserver] = useState<IntersectionObserver | null>(null);

  // 标记模块为已加载
  const markAsLoaded = useCallback((module: string) => {
    setLoadingStates(prev => ({
      ...prev,
      [module]: true
    }));
  }, []);

  // 检查模块是否应该加载
  const shouldLoad = useCallback((module: string) => {
    if (!enableIntersectionObserver) return true;
    return visibleModules.has(module) || loadingStates[module];
  }, [enableIntersectionObserver, visibleModules, loadingStates]);

  // 初始化交叉观察器
  useEffect(() => {
    if (!enableIntersectionObserver) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const moduleId = entry.target.id;
          if (entry.isIntersecting) {
            setVisibleModules(prev => new Set([...prev, moduleId]));
          }
        });
      },
      {
        rootMargin: '100px 0px', // 提前100px开始加载
        threshold: 0.1
      }
    );

    setIntersectionObserver(observer);

    return () => {
      observer.disconnect();
    };
  }, [enableIntersectionObserver]);

  // 注册模块元素到观察器
  const registerModule = useCallback((element: HTMLElement | null, moduleId: string) => {
    if (!element || !intersectionObserver || !enableIntersectionObserver) return;
    
    element.id = moduleId;
    intersectionObserver.observe(element);
    
    return () => {
      intersectionObserver.unobserve(element);
    };
  }, [intersectionObserver, enableIntersectionObserver]);

  // 渐进式加载逻辑
  useEffect(() => {
    if (enableIntersectionObserver) return;

    // 如果不使用交叉观察器，则按延迟顺序加载
    modules.forEach((module, index) => {
      const delay = delays[index] || 0;
      
      setTimeout(() => {
        markAsLoaded(module);
      }, delay);
    });
  }, [modules, delays, enableIntersectionObserver, markAsLoaded]);

  // 当模块变为可见时，按延迟加载
  useEffect(() => {
    if (!enableIntersectionObserver) return;

    visibleModules.forEach((module) => {
      if (!loadingStates[module]) {
        const moduleIndex = modules.indexOf(module);
        const delay = delays[moduleIndex] || 0;
        
        setTimeout(() => {
          markAsLoaded(module);
        }, delay);
      }
    });
  }, [visibleModules, loadingStates, modules, delays, enableIntersectionObserver, markAsLoaded]);

  return {
    loadingStates,
    shouldLoad,
    markAsLoaded,
    registerModule,
    isLoaded: (module: string) => loadingStates[module],
    allLoaded: modules.every(module => loadingStates[module])
  };
}

// 预设配置
export const HOMEPAGE_LOADING_CONFIG: ProgressiveLoadingConfig = {
  modules: ['hero', 'contest', 'voting', 'gallery', 'about', 'organizers'],
  delays: [0, 300, 600, 900, 1200, 1500], // 每个模块间隔300ms
  enableIntersectionObserver: true
};

export const FAST_LOADING_CONFIG: ProgressiveLoadingConfig = {
  modules: ['hero', 'contest', 'voting', 'gallery', 'about', 'organizers'],
  delays: [0, 100, 200, 300, 400, 500], // 快速加载模式
  enableIntersectionObserver: true
};

export const SEQUENTIAL_LOADING_CONFIG: ProgressiveLoadingConfig = {
  modules: ['hero', 'contest', 'voting', 'gallery', 'about', 'organizers'],
  delays: [0, 500, 1000, 1500, 2000, 2500], // 顺序加载模式
  enableIntersectionObserver: false
};