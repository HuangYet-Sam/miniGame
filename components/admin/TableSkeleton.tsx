import React from 'react';
import { TableRow, TableCell } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';

interface TableSkeletonProps {
  rowCount?: number;
  columnCount?: number;
  cellWidths?: string[];
}

export function TableSkeleton({ 
  rowCount = 5, 
  columnCount = 5,
  cellWidths
}: TableSkeletonProps) {
  return (
    <>
      {Array.from({ length: rowCount }).map((_, i) => (
        <TableRow key={i}>
          {Array.from({ length: columnCount }).map((_, j) => (
            <TableCell key={j}>
              <Skeleton 
                className={`h-4 ${cellWidths?.[j] || 'w-full'}`} 
              />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
} 