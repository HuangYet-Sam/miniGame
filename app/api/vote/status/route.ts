import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { prisma } from '@/lib/prisma'

// 获取客户端IP地址
async function getClientIP(): Promise<string> {
  const headersList = await headers()
  const forwarded = headersList.get('x-forwarded-for')
  const realIP = headersList.get('x-real-ip')
  
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  if (realIP) {
    return realIP
  }
  return '127.0.0.1'
}

export async function GET(request: Request) {
  try {
    const ip = await getClientIP()
    
    // 获取今日投票记录
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    
    const todayVotes = await prisma.voteRecord.count({
      where: {
        ip,
        voteDate: {
          gte: today,
          lt: tomorrow
        }
      }
    })
    
    const maxVotesPerDay = 10
    const remainingVotes = Math.max(0, maxVotesPerDay - todayVotes)
    
    return NextResponse.json({
      success: true,
      data: {
        todayVotes,
        remainingVotes,
        maxVotesPerDay,
        canVote: remainingVotes > 0
      }
    })
    
  } catch (error) {
    console.error('获取投票状态失败:', error)
    return NextResponse.json(
      { error: '获取投票状态失败' },
      { status: 500 }
    )
  }
}