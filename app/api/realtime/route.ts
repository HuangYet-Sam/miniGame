import { NextRequest, NextResponse } from 'next/server'
import { addClient, removeClient } from '@/lib/realtime'

// SSE处理函数
export async function GET(req: NextRequest) {
  const clientId = crypto.randomUUID()
  console.log(`新的SSE连接请求: ${clientId}`)
  
  // 创建一个可读流
  const stream = new ReadableStream({
    start(controller) {
      addClient(clientId, controller)
    },
    cancel() {
      removeClient(clientId)
    }
  })
  
  return new NextResponse(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no' // 禁用Nginx缓冲
    }
  })
}