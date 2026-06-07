'use client';

import { useEffect, useState } from 'react';
import { Progress } from './progress';
import { cn } from '@/lib/utils';

interface LoadingProgressProps {
  modules: string[];
  loadingStates: { [key: string]: boolean };
  className?: string;
  showPercentage?: boolean;
  autoHide?: boolean;
  hideDelay?: number;
}

export function LoadingProgress({ 
  modules, 
  loadingStates, 
  className,
  showPercentage = true,
  autoHide = true,
  hideDelay = 1000
}: LoadingProgressProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [shouldRender, setShouldRender] = useState(true);
  
  const loadedCount = modules.filter(module => loadingStates[module]).length;
  const totalCount = modules.length;
  const progress = totalCount > 0 ? (loadedCount / totalCount) * 100 : 0;
  const isComplete = progress === 100;

  useEffect(() => {
    if (isComplete && autoHide) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        // 延迟移除DOM元素以允许动画完成
        setTimeout(() => setShouldRender(false), 300);
      }, hideDelay);
      
      return () => clearTimeout(timer);
    }
  }, [isComplete, autoHide, hideDelay]);

  if (!shouldRender) return null;

  return (
    <div className={cn(
      "fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b transition-all duration-300",
      isVisible ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0",
      className
    )}>
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-academy-blue-500 rounded-full animate-pulse" />
            <span className="text-sm font-medium text-gray-700">
              正在加载页面内容...
            </span>
          </div>
          
          {showPercentage && (
            <span className="text-sm font-mono text-gray-500">
              {Math.round(progress)}%
            </span>
          )}
        </div>
        
        <Progress 
          value={progress} 
          className="h-1.5"
        />
      </div>
    </div>
  );
}

// 简化版进度条
export function SimpleLoadingProgress({ 
  progress, 
  className 
}: { 
  progress: number; 
  className?: string; 
}) {
  const [isVisible, setIsVisible] = useState(true);
  
  useEffect(() => {
    if (progress >= 100) {
      const timer = setTimeout(() => setIsVisible(false), 500);
      return () => clearTimeout(timer);
    }
  }, [progress]);

  if (!isVisible) return null;

  return (
    <div className={cn(
      "fixed top-0 left-0 right-0 z-50 h-1 bg-gray-200",
      className
    )}>
      <div 
        className="h-full bg-gradient-to-r from-academy-blue-500 to-academy-blue-600 transition-all duration-300 ease-out"
        style={{ width: `${Math.min(progress, 100)}%` }}
      />
    </div>
  );
}

// 模块加载状态指示器
export function ModuleLoadingIndicator({ 
  modules, 
  loadingStates, 
  className 
}: {
  modules: string[];
  loadingStates: { [key: string]: boolean };
  className?: string;
}) {
  const moduleNames: { [key: string]: string } = {
    hero: 'Hero',
    contest: 'Contest',
    voting: 'Voting',
    gallery: 'Gallery',
    about: 'About',
    organizers: 'Organizers'
  };

  return (
    <div className={cn("space-y-2", className)}>
      {modules.map((module) => {
        const isLoaded = loadingStates[module];
        const name = moduleNames[module] || module;
        
        return (
          <div key={module} className="flex items-center space-x-3">
            <div className={cn(
              "w-3 h-3 rounded-full transition-colors duration-300",
              isLoaded ? "bg-green-500" : "bg-gray-300 animate-pulse"
            )} />
            <span className={cn(
              "text-sm transition-colors duration-300",
              isLoaded ? "text-gray-900" : "text-gray-500"
            )}>
              {name}
            </span>
            {isLoaded && (
              <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            )}
          </div>
        );
      })}
    </div>
  );
}