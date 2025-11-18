import React from 'react'
import { cn } from '@/lib/utils'
import { useDeviceInfo } from '@/hooks/use-mobile'

interface ResponsiveContainerProps {
  children: React.ReactNode
  className?: string
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '7xl'
  padding?: 'none' | 'sm' | 'md' | 'lg'
  mobilePadding?: boolean
  centerContent?: boolean
}

const maxWidthClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md', 
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '7xl': 'max-w-7xl'
}

const paddingClasses = {
  none: '',
  sm: 'px-2 sm:px-4',
  md: 'px-4 sm:px-6',
  lg: 'px-6 sm:px-8'
}

export function ResponsiveContainer({
  children,
  className,
  maxWidth = '7xl',
  padding = 'md',
  mobilePadding = true,
  centerContent = true
}: ResponsiveContainerProps) {
  const deviceInfo = useDeviceInfo()
  
  return (
    <div className={cn(
      'w-full',
      centerContent && 'mx-auto',
      maxWidthClasses[maxWidth],
      paddingClasses[padding],
      mobilePadding && 'mobile-padding',
      className
    )}>
      {children}
    </div>
  )
}

interface ResponsiveGridProps {
  children: React.ReactNode
  className?: string
  cols?: {
    xs?: number
    sm?: number
    md?: number
    lg?: number
    xl?: number
    '2xl'?: number
  }
  gap?: 'sm' | 'md' | 'lg' | 'xl'
}

const gapClasses = {
  sm: 'gap-2 sm:gap-3',
  md: 'gap-4 sm:gap-6', 
  lg: 'gap-6 sm:gap-8',
  xl: 'gap-8 sm:gap-10'
}

export function ResponsiveGrid({
  children,
  className,
  cols = { xs: 1, sm: 2, lg: 3 },
  gap = 'md'
}: ResponsiveGridProps) {
  const gridCols = [
    cols.xs && `grid-cols-${cols.xs}`,
    cols.sm && `sm:grid-cols-${cols.sm}`,
    cols.md && `md:grid-cols-${cols.md}`,
    cols.lg && `lg:grid-cols-${cols.lg}`,
    cols.xl && `xl:grid-cols-${cols.xl}`,
    cols['2xl'] && `2xl:grid-cols-${cols['2xl']}`
  ].filter(Boolean).join(' ')
  
  return (
    <div className={cn(
      'grid',
      gridCols,
      gapClasses[gap],
      className
    )}>
      {children}
    </div>
  )
}

interface ResponsiveTextProps {
  children: React.ReactNode
  className?: string
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl'
  responsive?: boolean
}

const textSizeClasses = {
  xs: 'text-responsive-xs',
  sm: 'text-responsive-sm',
  base: 'text-responsive-base',
  lg: 'text-responsive-lg',
  xl: 'text-responsive-xl',
  '2xl': 'text-responsive-2xl'
}

const staticTextSizeClasses = {
  xs: 'text-xs',
  sm: 'text-sm',
  base: 'text-base',
  lg: 'text-lg',
  xl: 'text-xl',
  '2xl': 'text-2xl'
}

export function ResponsiveText({
  children,
  className,
  size = 'base',
  responsive = true
}: ResponsiveTextProps) {
  const sizeClass = responsive ? textSizeClasses[size] : staticTextSizeClasses[size]
  
  return (
    <div className={cn(sizeClass, className)}>
      {children}
    </div>
  )
}

export default ResponsiveContainer