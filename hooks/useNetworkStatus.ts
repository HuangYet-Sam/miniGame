'use client'

import { useState, useEffect, useCallback } from 'react'
import { toast } from 'sonner'

interface NetworkStatus {
  isOnline: boolean
  isSlowConnection: boolean
  connectionType: string
  effectiveType: string
}

interface NetworkConnection extends EventTarget {
  effectiveType: '2g' | '3g' | '4g' | 'slow-2g'
  type: 'bluetooth' | 'cellular' | 'ethernet' | 'none' | 'wifi' | 'wimax' | 'other' | 'unknown'
  downlink: number
  rtt: number
  saveData: boolean
}

declare global {
  interface Navigator {
    connection?: NetworkConnection
    mozConnection?: NetworkConnection
    webkitConnection?: NetworkConnection
  }
}

export const useNetworkStatus = () => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>({
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    isSlowConnection: false,
    connectionType: 'unknown',
    effectiveType: 'unknown',
  })

  const [hasShownOfflineToast, setHasShownOfflineToast] = useState(false)
  const [hasShownOnlineToast, setHasShownOnlineToast] = useState(false)

  // 获取网络连接信息
  const getConnectionInfo = useCallback((): Partial<NetworkStatus> => {
    if (typeof navigator === 'undefined') {
      return {
        connectionType: 'unknown',
        effectiveType: 'unknown',
        isSlowConnection: false,
      }
    }

    const connection = 
      navigator.connection || 
      navigator.mozConnection || 
      navigator.webkitConnection

    if (!connection) {
      return {
        connectionType: 'unknown',
        effectiveType: 'unknown',
        isSlowConnection: false,
      }
    }

    const isSlowConnection = 
      connection.effectiveType === 'slow-2g' || 
      connection.effectiveType === '2g' ||
      !!(connection.downlink && connection.downlink < 1.5) ||
      !!(connection.rtt && connection.rtt > 300)

    return {
      connectionType: connection.type || 'unknown',
      effectiveType: connection.effectiveType || 'unknown',
      isSlowConnection,
    }
  }, [])

  // 更新网络状态
  const updateNetworkStatus = useCallback(() => {
    const isOnline = navigator.onLine
    const connectionInfo = getConnectionInfo()

    setNetworkStatus(prev => ({
      ...prev,
      isOnline,
      ...connectionInfo,
    }))

    // 显示网络状态变化提示
    if (!isOnline && !hasShownOfflineToast) {
      toast.error('网络连接已断开，请检查网络设置', {
        duration: 5000,
        id: 'network-offline',
      })
      setHasShownOfflineToast(true)
      setHasShownOnlineToast(false)
    } else if (isOnline && hasShownOfflineToast && !hasShownOnlineToast) {
      toast.success('网络连接已恢复', {
        duration: 3000,
        id: 'network-online',
      })
      setHasShownOnlineToast(true)
      setHasShownOfflineToast(false)
    }

    // 慢网络提示
    if (isOnline && connectionInfo.isSlowConnection) {
      toast.warning('网络连接较慢，可能影响使用体验', {
        duration: 4000,
        id: 'network-slow',
      })
    }
  }, [getConnectionInfo, hasShownOfflineToast, hasShownOnlineToast])

  // 网络质量检测
  const checkNetworkQuality = useCallback(async (): Promise<{
    latency: number
    downloadSpeed: number
    quality: 'excellent' | 'good' | 'fair' | 'poor'
  }> => {
    const startTime = performance.now()
    
    try {
      // 使用一个小的图片来测试网络延迟和速度
      const testUrl = '/favicon.ico?t=' + Date.now()
      const response = await fetch(testUrl, {
        method: 'GET',
        cache: 'no-cache',
      })
      
      const endTime = performance.now()
      const latency = endTime - startTime
      
      // 估算下载速度（这里是简化的计算）
      const contentLength = parseInt(response.headers.get('content-length') || '0')
      const downloadSpeed = contentLength > 0 ? (contentLength * 8) / (latency / 1000) : 0
      
      let quality: 'excellent' | 'good' | 'fair' | 'poor'
      if (latency < 100 && downloadSpeed > 1000000) {
        quality = 'excellent'
      } else if (latency < 300 && downloadSpeed > 500000) {
        quality = 'good'
      } else if (latency < 1000 && downloadSpeed > 100000) {
        quality = 'fair'
      } else {
        quality = 'poor'
      }
      
      return {
        latency,
        downloadSpeed,
        quality,
      }
    } catch (error) {
      console.error('Network quality check failed:', error)
      return {
        latency: 9999,
        downloadSpeed: 0,
        quality: 'poor',
      }
    }
  }, [])

  // 重试网络请求的辅助函数
  const retryWithBackoff = useCallback(async <T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000,
    context?: string
  ): Promise<T> => {
    let lastError: Error = new Error('Unknown error')
    const startTime = Date.now()
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const result = await fn()
        
        // 如果之前有重试，记录成功恢复
        if (attempt > 0) {
          console.log(`[Network] Retry succeeded after ${attempt} attempts in ${context || 'unknown context'}`)
        }
        
        return result
      } catch (error) {
        lastError = error as Error
        
        // 记录重试尝试（但不作为错误追踪）
        if (attempt < maxRetries) {
          console.warn(`[Network] Retry attempt ${attempt + 1}/${maxRetries + 1} failed in ${context || 'unknown context'}:`, lastError.message)
        }
        
        if (attempt === maxRetries) {
          break
        }
        
        // 如果是网络错误且当前离线，等待网络恢复
        if (!networkStatus.isOnline) {
          toast.info('等待网络连接恢复...', {
            duration: 2000,
          })
          
          // 等待网络恢复
          await new Promise<void>((resolve) => {
            const checkOnline = () => {
              if (navigator.onLine) {
                resolve()
              } else {
                setTimeout(checkOnline, 1000)
              }
            }
            checkOnline()
          })
        }
        
        // 指数退避延迟
        const delay = baseDelay * Math.pow(2, attempt)
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
    
    // 记录最终失败
    const totalTime = Date.now() - startTime
    console.error(`[Network] All retry attempts failed after ${totalTime}ms in ${context || 'unknown context'}:`, lastError!.message)
    
    // 创建一个带有重试标识的错误
    const retryError = new Error(`Network request failed after ${maxRetries + 1} attempts: ${lastError!.message}`)
    retryError.name = 'RetryError'
    ;(retryError as any).originalError = lastError
    ;(retryError as any).isRetryFailure = true
    ;(retryError as any).context = context
    ;(retryError as any).attempts = maxRetries + 1
    ;(retryError as any).totalTime = totalTime
    throw retryError
  }, [networkStatus.isOnline])

  useEffect(() => {
    // 初始化网络状态
    updateNetworkStatus()

    // 监听网络状态变化
    const handleOnline = () => updateNetworkStatus()
    const handleOffline = () => updateNetworkStatus()
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // 监听网络连接变化
    const connection = 
      navigator.connection || 
      navigator.mozConnection || 
      navigator.webkitConnection

    if (connection) {
      const handleConnectionChange = () => updateNetworkStatus()
      connection.addEventListener('change', handleConnectionChange)
      
      return () => {
        window.removeEventListener('online', handleOnline)
        window.removeEventListener('offline', handleOffline)
        connection.removeEventListener('change', handleConnectionChange)
      }
    }

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [updateNetworkStatus])

  return {
    ...networkStatus,
    checkNetworkQuality,
    retryWithBackoff,
    refresh: updateNetworkStatus,
  }
}

export default useNetworkStatus