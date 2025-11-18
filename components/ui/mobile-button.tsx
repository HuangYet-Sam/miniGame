import React from 'react'
import { Button, ButtonProps } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useDeviceInfo } from '@/hooks/use-mobile'

interface MobileButtonProps extends ButtonProps {
  touchOptimized?: boolean
  mobileSize?: 'sm' | 'md' | 'lg'
  fullWidthOnMobile?: boolean
}

const mobileSizeClasses = {
  sm: 'min-h-[40px] px-3 py-2 text-sm',
  md: 'min-h-[44px] px-4 py-3 text-base',
  lg: 'min-h-[48px] px-6 py-4 text-lg'
}

export function MobileButton({
  children,
  className,
  touchOptimized = true,
  mobileSize = 'md',
  fullWidthOnMobile = false,
  ...props
}: MobileButtonProps) {
  const deviceInfo = useDeviceInfo()
  
  const mobileClasses = cn(
    // 基础触控优化
    touchOptimized && 'touch-target-larger',
    // 移动端尺寸
    deviceInfo.isMobile && mobileSizeClasses[mobileSize],
    // 移动端全宽
    fullWidthOnMobile && deviceInfo.isMobile && 'w-full',
    // 触控友好的间距
    deviceInfo.touchSupported && 'touch-friendly'
  )
  
  return (
    <Button
      className={cn(mobileClasses, className)}
      {...props}
    >
      {children}
    </Button>
  )
}

export default MobileButton