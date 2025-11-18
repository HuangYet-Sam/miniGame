import React from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { useDeviceInfo } from '@/hooks/use-mobile'

interface MobileInputProps extends React.ComponentProps<"input"> {
  touchOptimized?: boolean
  preventZoom?: boolean
  mobileSize?: 'sm' | 'md' | 'lg'
}

const mobileSizeClasses = {
  sm: 'min-h-[40px] px-3 py-2 text-sm',
  md: 'min-h-[44px] px-4 py-3 text-base',
  lg: 'min-h-[48px] px-6 py-4 text-lg'
}

export function MobileInput({
  className,
  touchOptimized = true,
  preventZoom = true,
  mobileSize = 'md',
  style,
  ...props
}: MobileInputProps) {
  const deviceInfo = useDeviceInfo()
  
  const mobileClasses = cn(
    // 基础触控优化
    touchOptimized && 'touch-target-larger',
    // 移动端尺寸
    deviceInfo.isMobile && mobileSizeClasses[mobileSize]
  )
  
  // 防止iOS缩放的样式
  const mobileStyle = {
    ...style,
    ...(preventZoom && deviceInfo.isMobile && {
      fontSize: '16px' // 防止iOS自动缩放
    })
  }
  
  return (
    <Input
      className={cn(mobileClasses, className)}
      style={mobileStyle}
      {...props}
    />
  )
}

export default MobileInput