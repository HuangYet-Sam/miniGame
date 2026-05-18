import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const startTime = Date.now()
  
  try {
    // 数据库连接检查
    await prisma.$queryRaw`SELECT 1`
    const dbLatency = Date.now() - startTime
    
    return NextResponse.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      checks: {
        database: {
          status: 'healthy',
          latency: `${dbLatency}ms`
        }
      },
      uptime: process.uptime(),
      version: process.env.npm_package_version || '0.1.0'
    })
  } catch (error) {
    const dbLatency = Date.now() - startTime
    return NextResponse.json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      checks: {
        database: {
          status: 'unhealthy',
          latency: `${dbLatency}ms`,
          error: error instanceof Error ? error.message : 'Unknown error'
        }
      }
    }, { status: 503 })
  }
}
