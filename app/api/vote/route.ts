import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { isFeatureEnabled } from '@/lib/system-config'
import { auth } from '@/auth'
import { errorMessages } from '@/lib/i18n/error-messages'
import type { Locale } from '@/lib/i18n'

// 数据库限流器 - 检查最近1分钟内该IP的投票数
async function isRateLimited(ip: string): Promise<boolean> {
  const oneMinuteAgo = new Date(Date.now() - 60000)
  const recentVotes = await prisma.voteRecord.count({
    where: {
      ip,
      voteDate: { gte: oneMinuteAgo }
    }
  })
  return recentVotes >= 5
}

// 获取投票配置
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
            // 日期字段可能是直接的字符串，不是 JSON
            if (value && value !== 'null') {
              try {
                config.startDate = new Date(JSON.parse(value))
              } catch {
                config.startDate = new Date(value)
              }
            }
            break
          case 'endDate':
            // 日期字段可能是直接的字符串，不是 JSON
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

export async function POST(request: Request) {
  // 获取语言环境（在 try 外部，以便 catch 块可以访问）
  const url = new URL(request.url)
  const locale = (url.searchParams.get('locale') || 'zh') as Locale
  const messages = errorMessages[locale]

  try {
    // 检查投票功能是否开启
    const votingEnabled = await isFeatureEnabled('voting');
    if (!votingEnabled) {
      return NextResponse.json(
        { error: messages.vote.votingDisabled },
        { status: 403 }
      );
    }

    // 获取投票配置
    const votingConfig = await getVotingSettings()
    console.log('投票配置:', votingConfig)

    // 检查投票时间范围
    const now = new Date()
    if (votingConfig.startDate && now < votingConfig.startDate) {
      return NextResponse.json(
        { error: messages.vote.votingNotStarted },
        { status: 403 }
      )
    }
    if (votingConfig.endDate && now > votingConfig.endDate) {
      return NextResponse.json(
        { error: messages.vote.votingClosed },
        { status: 403 }
      )
    }

    // 检查是否需要登录
    let userId: number | null = null
    if (votingConfig.requireLogin) {
      const session = await auth()
      if (!session || !session.user) {
        return NextResponse.json(
          { error: messages.vote.unauthorized },
          { status: 401 }
        )
      }
      userId = parseInt(session.user.id)
      console.log('已登录用户投票:', userId)
    }

    // 获取IP地址
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    
    // 检查请求限流
    if (await isRateLimited(ip)) {
      console.log(`IP ${ip} 请求频率过高，已限流`)
      return NextResponse.json(
        { error: messages.vote.rateLimited },
        { status: 429 }
      )
    }
    
    console.log('投票请求来自IP:', ip)
    
    const today = new Date()
    today.setHours(0, 0, 0, 0) // 设置为当天的开始时间
    const todayStr = new Date().toISOString().split('T')[0]
    
    // 获取请求体中的作品ID
    const { workId } = await request.json()
    console.log('投票作品ID:', workId)
    
    // 使用事务处理投票过程
    return await prisma.$transaction(async (tx: any) => {
      // 检查该IP/用户今天的投票次数
      const whereCondition: any = {
        voteDay: todayStr
      }

      // 如果需要登录，按用户ID统计；否则按IP统计
      if (votingConfig.requireLogin && userId) {
        whereCondition.userId = userId
      } else {
        whereCondition.ip = ip
      }

      const todayVotes = await tx.voteRecord.count({
        where: whereCondition
      })
      
      console.log('今日已投票次数:', todayVotes, '最大允许:', votingConfig.maxVotesPerUser)
      
      // 检查是否超过每日限制（使用配置的值）
      if (todayVotes >= votingConfig.maxVotesPerUser) {
        console.log('投票失败: 超过每日限制')
        const limitMsg = locale === 'zh'
          ? `今日投票次数已达上限(${todayVotes}/${votingConfig.maxVotesPerUser})，请明天再来投票`
          : `Daily vote limit reached (${todayVotes}/${votingConfig.maxVotesPerUser}), please come back tomorrow`
        return NextResponse.json(
          { error: limitMsg },
          { status: 429 }
        )
      }

      // 如果不允许多次投票，检查是否已为该作品投票
      if (!votingConfig.allowMultipleVotes) {
        const alreadyVoted = await tx.voteRecord.findFirst({
          where: {
            ...whereCondition,
            workId
          }
        })

        if (alreadyVoted) {
          console.log('投票失败: 已为该作品投票')
          return NextResponse.json(
            { error: messages.vote.alreadyVoted },
            { status: 400 }
          )
        }
      }
      
      // 检查作品是否存在
      const work = await tx.work.findUnique({
        where: { id: workId },
        include: { authors: true }
      })
      
      if (!work) {
        console.log('投票失败: 作品不存在')
        return NextResponse.json(
          { error: messages.vote.workNotFound },
          { status: 404 }
        )
      }
      
      // 创建投票记录
      await tx.voteRecord.create({
        data: {
          ip,
          workId,
          userId: userId || undefined,
          voteDay: todayStr,
          isGuest: !userId // 如果没有userId，标记为游客投票
        }
      })
      
      // 更新作品投票数 (直接更新数据库)
      const updatedWork = await tx.work.update({
        where: { id: workId },
        data: { votes: { increment: 1 } },
        include: { authors: true }
      })
      
      console.log('投票成功, 更新后票数:', updatedWork.votes)
      
      // 返回成功响应
      const successMsg = locale === 'zh' ? '投票成功' : 'Vote successful'
      return NextResponse.json({
        success: true,
        message: successMsg,
        remainingVotes: votingConfig.maxVotesPerUser - (todayVotes + 1),
        currentVotes: todayVotes + 1,
        maxVotes: votingConfig.maxVotesPerUser,
        work: updatedWork
      })
    }, {
      maxWait: 5000, // 最长等待5秒
      timeout: 10000 // 事务超时10秒
    })
    
  } catch (error) {
    console.error('投票失败:', error)
    return NextResponse.json(
      { error: messages.vote.failed },
      { status: 500 }
    )
  }
}