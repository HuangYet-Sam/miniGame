// 存储所有连接的客户端
const clients = new Set<{
  id: string
  controller: ReadableStreamDefaultController
  pingInterval?: NodeJS.Timeout
  lastActivity?: number
}>()

// 广播消息给所有连接的客户端
export function broadcast(data: unknown) {
  // 在广播前清理可能断开的连接
  cleanupStaleConnections()

  const message = `data: ${JSON.stringify(data)}\n\n`
  console.log(`广播消息给 ${clients.size} 个客户端:`, (data as { type?: string })?.type || 'unknown')
  
  if (clients.size === 0) {
    console.log('没有活跃的客户端连接，消息将不会被发送')
    return
  }
  
  const disconnectedClients = new Set<string>()
  
  // 添加重试机制
  const broadcastWithRetry = (client: { id: string; controller?: ReadableStreamDefaultController }, retryCount = 0) => {
    try {
      // 检查客户端是否仍然有效
      if (!client || !client.controller) {
        disconnectedClients.add(client.id)
        return false
      }
      
      client.controller.enqueue(new TextEncoder().encode(message))
      // 更新最后活动时间
      if ('lastActivity' in client) {
        (client as { lastActivity: number }).lastActivity = Date.now()
      }
      return true
    } catch (error) {
      console.error(`广播消息到客户端 ${client.id} 失败 (尝试 ${retryCount + 1}/3):`, error)
      
      // 最多重试2次
      if (retryCount < 2) {
        // 短暂延迟后重试
        setTimeout(() => {
          const success = broadcastWithRetry(client, retryCount + 1)
          if (!success && retryCount === 1) { // 最后一次尝试失败
            disconnectedClients.add(client.id)
          }
        }, 50 * (retryCount + 1))
        return true
      }
      
      disconnectedClients.add(client.id)
      return false
    }
  }
  
  clients.forEach(client => {
    broadcastWithRetry(client)
  })
  
  // 清理断开连接的客户端
  if (disconnectedClients.size > 0) {
    console.log(`清理 ${disconnectedClients.size} 个断开连接的客户端`)
    for (const clientId of disconnectedClients) {
      for (const client of clients) {
        if (client.id === clientId) {
          // 清理ping间隔
          if (client.pingInterval) {
            clearInterval(client.pingInterval)
          }
          clients.delete(client)
          break
        }
      }
    }
    console.log(`清理完成，当前连接数: ${clients.size}`)
  }
}

// 清理过期的连接（超过60秒没有活动的连接）
function cleanupStaleConnections() {
  const now = Date.now()
  const staleThreshold = 60000 // 60秒
  const staleClients = new Set<string>()
  
  clients.forEach(client => {
    if (client.lastActivity && now - client.lastActivity > staleThreshold) {
      staleClients.add(client.id)
    }
  })
  
  if (staleClients.size > 0) {
    console.log(`清理 ${staleClients.size} 个过期连接`)
    for (const clientId of staleClients) {
      for (const client of clients) {
        if (client.id === clientId) {
          // 清理ping间隔
          if (client.pingInterval) {
            clearInterval(client.pingInterval)
          }
          clients.delete(client)
          break
        }
      }
    }
    console.log(`清理完成，当前连接数: ${clients.size}`)
  }
}

// 添加客户端连接
export function addClient(clientId: string, controller: ReadableStreamDefaultController) {
  // 每15秒发送一个ping消息保持连接（减少间隔提高稳定性）
  const pingInterval = setInterval(() => {
    try {
      controller.enqueue(new TextEncoder().encode(': ping\n\n'))
    } catch (error) {
      console.error(`向客户端 ${clientId} 发送ping失败:`, error)
      // 清除interval以防止进一步尝试
      clearInterval(pingInterval)
      // 从客户端集合中移除
      removeClient(clientId)
    }
  }, 15000)
  
  clients.add({ 
    id: clientId, 
    controller,
    pingInterval,
    lastActivity: Date.now()
  })
  console.log(`客户端 ${clientId} 已连接，当前连接数: ${clients.size}`)
  
  // 发送连接成功消息
  controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ type: 'connected', id: clientId })}\n\n`))
  
  // 立即发送一次ping确保连接有效
  controller.enqueue(new TextEncoder().encode(': ping\n\n'))
}

// 移除客户端连接
export function removeClient(clientId: string) {
  clients.forEach(client => {
    if (client.id === clientId) {
      // 清理ping间隔
      if (client.pingInterval) {
        clearInterval(client.pingInterval)
      }
      clients.delete(client)
      console.log(`客户端 ${clientId} 已断开连接，当前连接数: ${clients.size}`)
    }
  })
}