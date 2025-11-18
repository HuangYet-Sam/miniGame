'use client';

import { Suspense, lazy, ComponentType, useRef, useEffect } from 'react';
import { Skeleton } from './skeleton';

interface LazyModuleProps {
  moduleId: string;
  isLoaded: boolean;
  fallback?: React.ReactNode;
  onRegister?: (element: HTMLElement | null, moduleId: string) => void;
  className?: string;
  children: React.ReactNode;
}

export function LazyModule({ 
  moduleId, 
  isLoaded, 
  fallback, 
  onRegister, 
  className = '',
  children 
}: LazyModuleProps) {
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (onRegister && elementRef.current) {
      onRegister(elementRef.current, moduleId);
    }
  }, [onRegister, moduleId]);

  return (
    <div ref={elementRef} id={moduleId} className={className}>
      {isLoaded ? (
        <Suspense fallback={fallback || <ModuleLoadingSkeleton moduleId={moduleId} />}>
          {children}
        </Suspense>
      ) : (
        fallback || <ModuleLoadingSkeleton moduleId={moduleId} />
      )}
    </div>
  );
}

// 根据模块ID返回对应的骨架屏
function ModuleLoadingSkeleton({ moduleId }: { moduleId: string }) {
  switch (moduleId) {
    case 'hero':
      return (
        <div className="relative w-full h-[60vh] md:h-[70vh] lg:h-[80vh] bg-gradient-to-br from-academy-blue-50 to-academy-blue-100">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center space-y-4 px-4">
              <Skeleton className="h-8 md:h-12 w-64 md:w-96 mx-auto" />
              <Skeleton className="h-4 md:h-6 w-48 md:w-72 mx-auto" />
              <Skeleton className="h-10 w-32 mx-auto mt-6" />
            </div>
          </div>
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="w-3 h-3 rounded-full" />
            ))}
          </div>
        </div>
      );
    
    case 'contest':
      return (
        <div className="py-8 md:py-12 lg:py-16">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              <div className="space-y-6">
                <Skeleton className="h-8 w-48" />
                <div className="space-y-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              </div>
              <div className="space-y-6">
                <Skeleton className="h-8 w-32" />
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="text-center space-y-2">
                      <Skeleton className="w-16 h-16 rounded-full mx-auto" />
                      <Skeleton className="h-4 w-20 mx-auto" />
                      <Skeleton className="h-3 w-16 mx-auto" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    
    case 'voting':
      return (
        <div className="space-y-8">
          <div className="text-center space-y-4">
            <Skeleton className="h-10 w-48 mx-auto" />
            <Skeleton className="h-4 w-64 mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg p-4 space-y-4">
                <Skeleton className="w-full h-48 rounded-lg" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex justify-between items-center">
                  <Skeleton className="h-8 w-20" />
                  <Skeleton className="h-8 w-16" />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    
    case 'gallery':
      return (
        <div className="space-y-8">
          <div className="text-center space-y-4">
            <Skeleton className="h-10 w-56 mx-auto" />
            <Skeleton className="h-4 w-72 mx-auto" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-lg overflow-hidden shadow-sm">
                <Skeleton className="w-full h-48" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    
    case 'about':
      return (
        <div className="py-8 md:py-12 lg:py-16">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="text-center space-y-4 mb-12">
              <Skeleton className="h-10 w-48 mx-auto" />
              <Skeleton className="h-4 w-96 mx-auto" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="text-center space-y-4">
                  <Skeleton className="w-16 h-16 rounded-full mx-auto" />
                  <Skeleton className="h-6 w-32 mx-auto" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6 mx-auto" />
                    <Skeleton className="h-4 w-4/5 mx-auto" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    
    case 'organizers':
      return (
        <div className="py-8 md:py-12 lg:py-16">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="text-center space-y-4 mb-12">
              <Skeleton className="h-10 w-40 mx-auto" />
              <Skeleton className="h-4 w-80 mx-auto" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="text-center space-y-4">
                  <Skeleton className="w-20 h-20 mx-auto" />
                  <Skeleton className="h-4 w-16 mx-auto" />
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    
    default:
      return (
        <div className="py-8">
          <div className="container mx-auto px-4">
            <div className="space-y-4">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          </div>
        </div>
      );
  }
}

// 懒加载组件工厂
export function createLazyComponent<T extends ComponentType<any>>(
  importFn: () => Promise<{ default: T }>
) {
  return lazy(importFn);
}