import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { auth } from '@/auth'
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

// 获取投票配置（与 vote/route.ts 保持一致）
async function getVotingSettings() {
  const settings = await prisma.systemSettings.findMany({
    where: {
      category: 'voting'
    }
  })

  const config = {
    maxVotesPerUser: 10,
    requireLogin: false,
    allowMultipleVotes: false,
    showRealTimeResults: false,
    startDate: null as Date | null,
    endDate: null as Date | null
  }

  settings.forEach(setting => {
    const value = setting.settingValue
    if (value !== null) {
      try {
        switch (setting.settingKey) {
          case 'maxVotesPerUser':
            try {
              const parsedValue = JSON.parse(value)
              config.maxVotesPerUser = typeof parsedValue === 'number' ? parsedValue : parseInt(parsedValue) || 10
            } catch {
              config.maxVotesPerUser = parseInt(value) || 10
            }
            break
          case 'requireLogin':
            try {
              const parsedValue = JSON.parse(value)
              config.requireLogin = Boolean(parsedValue)
            } catch {
              config.requireLogin = value === 'true'
            }
            break
          case 'allowMultipleVotes':
            try {
              const parsedValue = JSON.parse(value)
              config.allowMultipleVotes = Boolean(parsedValue)
            } catch {
              config.allowMultipleVotes = value === 'true'
            }
            break
          case 'showRealTimeResults':
            try {
              const parsedValue = JSON.parse(value)
              config.showRealTimeResults = Boolean(parsedValue)
            } catch {
              config.showRealTimeResults = value === 'true'
            }
            break
          case 'startDate':
            if (value && value !== 'null') {
              try {
                config.startDate = new Date(JSON.parse(value))
              } catch {
                config.startDate = new Date(value)
              }
            }
            break
          case 'endDate':
            if (value && value !== 'null') {
              try {
                config.endDate = new Date(JSON.parse(value))
              } catch {
                config.endDate = new Date(value)
              }
            }
            break
        }
      } catch (error) {
        console.error(`解析配置失败: ${setting.settingKey}`, error)
      }
    }
  })

  return config
}

export async function GET(request: Request) {
  try {
    const ip = await getClientIP()
    
    // 获取投票配置
    const votingConfig = await getVotingSettings()
    
    // 尝试获取用户会话
    const session = await auth()
    
    // 获取今日投票记录
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)
    const todayStr = new Date().toISOString().split('T')[0]
    
    // FUNC-04: 根据 requireLogin 配置决定统计维度
    let todayVotes: number
    if (votingConfig.requireLogin && session?.user?.id) {
      // 需要登录且用户已登录，按用户ID统计
      todayVotes = await prisma.voteRecord.count({
        where: {
          userId: parseInt(session.user.id),
          voteDay: todayStr
        }
      })
    } else {
      // 按IP统计
      todayVotes = await prisma.voteRecord.count({
        where: {
          ip,
          voteDate: {
            gte: today,
            lt: tomorrow
          }
        }
      })
    }
    
    // FUNC-03: 从数据库读取真实的限额，而非硬编码
    const maxVotesPerDay = votingConfig.maxVotesPerUser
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
