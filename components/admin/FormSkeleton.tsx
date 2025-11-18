import React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

interface FormSkeletonProps {
  rows?: number;
  includeTextarea?: boolean;
}

export function FormSkeleton({ rows = 4, includeTextarea = false }: FormSkeletonProps) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          {includeTextarea && i === rows - 1 ? (
            <Skeleton className="h-24 w-full" />
          ) : (
            <Skeleton className="h-8 w-full" />
          )}
        </div>
      ))}
    </div>
  );
} 