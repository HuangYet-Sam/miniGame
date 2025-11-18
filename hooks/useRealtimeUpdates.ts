import { useState, useEffect, useRef } from 'react'
import { Work } from '@/components/works/WorkCard'
import { toast } from 'sonner'

type RealtimeEvent = {
  type: 'vote'
  work: Work
  totalVotes: number
  batchUpdate?: boolean
}

export function useRealtimeUpdates() {
  // 检查是否在浏览器环境中
  const isBrowser = typeof window !== 'undefined' && typeof EventSource !== 'undefined'
  
  const [realtimeData, setRealtimeData] = useState<RealtimeEvent | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [connectionId, setConnectionId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const eventSourceRef = useRef<EventSource | null>(null)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const reconnectCountRef = useRef(0)
  const lastActivityRef = useRef<number>(isBrowser ? Date.now() : 0)
  const heartbeatIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const maxReconnectAttempts = 5

  // 心跳检测函数
  const setupHeartbeat = () => {
    // 清除之前的心跳检测
    if (heartbeatIntervalRef.current) {
      clearInterval(heartbeatIntervalRef.current)
    }

    // 每30秒检查一次连接状态
    heartbeatIntervalRef.current = setInterval(() => {
      const now = Date.now()
      // 如果超过45秒没有活动，认为连接可能已断开
      if (now - lastActivityRef.current > 45000 && isConnected) {
        console.log('检测到连接可能已断开，尝试重新连接')
        setIsConnected(false)
        reconnect()
      }
    }, 30000)
  }

    useEffect(() => {
    // 如果不在浏览器环境中，跳过SSE连接
    if (!isBrowser) {
      console.log('非浏览器环境或不支持EventSource，跳过SSE连接')
      return
    }
    
    const connectSSE = () => {
      try {
        // 清理之前的连接
        if (eventSourceRef.current) {
          eventSourceRef.current.close()
        }

        // 清理之前的重连定时器
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current)
          reconnectTimeoutRef.current = null
        }

        console.log(`正在连接实时更新服务... 尝试次数: ${reconnectCountRef.current + 1}`)
        
        // 创建SSE连接，添加时间戳防止缓存
        const timestamp = new Date().getTime();
        const random = Math.floor(Math.random() * 1000);
        eventSourceRef.current = new EventSource(`/api/realtime?t=${timestamp}&r=${random}`)
          
          // 连接打开
          eventSourceRef.current.onopen = () => {
          console.log('SSE连接已打开')
          setIsConnected(true)
          setError(null)
          reconnectCountRef.current = 0 // 重置重连计数
          lastActivityRef.current = Date.now() // 更新最后活动时间
          setupHeartbeat() // 设置心跳检测
        }

        // 接收消息
        eventSourceRef.current.onmessage = (event) => {
          try {
            console.log('收到SSE消息:', event.data)
            
            // 更新最后活动时间
            lastActivityRef.current = Date.now()
            
            // 忽略ping消息
            if (event.data.trim() === 'ping') {
              console.log('收到ping消息')
              return
            }
            
            const data = JSON.parse(event.data)
            
            if (data.type === 'connected') {
              setConnectionId(data.id)
              console.log('已连接到实时更新服务, ID:', data.id)
            } else if (data.type === 'vote') {
              console.log('收到投票更新:', data)
              setRealtimeData(data)
            }
          } catch (err) {
            console.error('解析SSE消息失败:', err)
          }
        }

        // 错误处理
        eventSourceRef.current.onerror = (err) => {
          console.error('SSE连接错误:', err)
          setIsConnected(false)
          
          // 关闭连接
          if (eventSourceRef.current) {
            eventSourceRef.current.close()
            eventSourceRef.current = null
          }
          
          // 尝试重新连接，减少重连间隔，提高可靠性
          if (reconnectCountRef.current < maxReconnectAttempts) {
            reconnectCountRef.current++
            const reconnectDelay = Math.min(1000 * Math.pow(1.5, reconnectCountRef.current), 10000) // 指数退避，最长10秒
            setError(`实时更新连接失败，${reconnectDelay / 1000}秒后尝试重新连接...`)
            
            reconnectTimeoutRef.current = setTimeout(() => {
              connectSSE()
            }, reconnectDelay)
          } else {
            setError('实时更新连接失败次数过多，请手动重新连接')
          }
        }
      } catch (err) {
        console.error('创建SSE连接失败:', err)
        setError('无法连接到实时更新服务')
      }
    }

    // 初始连接
    connectSSE()

    // 添加页面可见性变化监听器
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        // 页面变为可见时，检查连接状态
        const now = Date.now()
        // 如果超过30秒没有活动或未连接，尝试重新连接
        if (now - lastActivityRef.current > 30000 || !isConnected) {
          console.log('页面变为可见状态，尝试重新连接')
          reconnectCountRef.current = 0 // 重置重连计数
          connectSSE()
        } else {
          console.log('页面变为可见状态，连接正常，无需重连')
        }
      }
    }
    
    document.addEventListener('visibilitychange', handleVisibilityChange)

    // 清理函数
    return () => {
      console.log('清理SSE连接')
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
      
      if (heartbeatIntervalRef.current) {
        clearInterval(heartbeatIntervalRef.current)
      }
      
      if (eventSourceRef.current) {
        eventSourceRef.current.close()
        eventSourceRef.current = null
      }
    }
  }, [])

  // 提供手动重连方法
  const reconnect = () => {
    // 如果不在浏览器环境中，跳过重连
    if (!isBrowser) {
      console.log('非浏览器环境或不支持EventSource，跳过重连')
      return
    }
    
    console.log('手动重新连接SSE')
    reconnectCountRef.current = 0 // 重置重连计数
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }
    
    if (eventSourceRef.current) {
      eventSourceRef.current.close()
      eventSourceRef.current = null
    }
    
    // 使用小延迟，确保之前的连接已完全关闭
    setTimeout(() => {
      // 创建SSE连接，添加时间戳和随机数防止缓存
      const timestamp = new Date().getTime();
      const random = Math.floor(Math.random() * 1000);
      eventSourceRef.current = new EventSource(`/api/realtime?t=${timestamp}&r=${random}`)

      // 连接打开
      eventSourceRef.current.onopen = () => {
        console.log('SSE连接已打开')
        setIsConnected(true)
        setError(null)
        lastActivityRef.current = Date.now() // 更新最后活动时间
        setupHeartbeat() // 设置心跳检测
        toast.success('实时更新已重新连接', { 
          position: 'bottom-right',
          duration: 2000
        });
      }

      // 接收消息
      eventSourceRef.current.onmessage = (event) => {
        try {
          console.log('收到SSE消息:', event.data)
          
          // 更新最后活动时间
          lastActivityRef.current = Date.now()
          
          // 忽略ping消息
          if (event.data.trim() === 'ping') {
            return
          }
          
          const data = JSON.parse(event.data)
          
          if (data.type === 'connected') {
            setConnectionId(data.id)
            console.log('已连接到实时更新服务, ID:', data.id)
          } else if (data.type === 'vote') {
            console.log('收到投票更新:', data)
            setRealtimeData(data)
          }
        } catch (err) {
          console.error('解析SSE消息失败:', err)
        }
      }

      // 错误处理
      eventSourceRef.current.onerror = (err) => {
        console.error('SSE连接错误:', err)
        setIsConnected(false)
        setError('实时更新连接失败，请点击重新连接')
        
        // 关闭连接
        if (eventSourceRef.current) {
          eventSourceRef.current.close()
          eventSourceRef.current = null
        }
      }
    }, 100);
  }

  return { realtimeData, isConnected, connectionId, error, reconnect }
} 