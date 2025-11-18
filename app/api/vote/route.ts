import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { isFeatureEnabled } from '@/lib/system-config'

// 简单的内存限流器
const rateLimiter = {
  // 存储IP及其请求时间戳
  requests: new Map<string, number[]>(),
  
  // 清理过期请求记录
  cleanup() {
    const now = Date.now()
    for (const [ip, timestamps] of this.requests.entries()) {
      const validTimestamps = timestamps.filter(ts => now - ts < 60000) // 保留1分钟内的记录
      if (validTimestamps.length === 0) {
        this.requests.delete(ip)
      } else {
        this.requests.set(ip, validTimestamps)
      }
    }
  },
  
  // 检查是否超出限制 (每IP每分钟最多5次请求)
  isRateLimited(ip: string): boolean {
    const now = Date.now()
    this.cleanup()
    
    const timestamps = this.requests.get(ip) || []
    const recentRequests = timestamps.filter(ts => now - ts < 60000)
    
    if (recentRequests.length >= 5) {
      return true
    }
    
    this.requests.set(ip, [...recentRequests, now])
    return false
  }
}



export async function POST(request: Request) {
  try {
    // 检查投票功能是否开启
    const votingEnabled = await isFeatureEnabled('voting');
    if (!votingEnabled) {
      return NextResponse.json(
        { error: '投票功能暂时关闭' },
        { status: 403 }
      );
    }

    // 获取IP地址
    const ip = request.headers.get('x-forwarded-for') || 'unknown'
    
    // 检查请求限流
    if (rateLimiter.isRateLimited(ip)) {
      console.log(`IP ${ip} 请求频率过高，已限流`)
      return NextResponse.json(
        { error: '投票过于频繁，请等待1分钟后再试' },
        { status: 429 }
      )
    }
    
    console.log('投票请求来自IP:', ip)
    
    const today = new Date()
    today.setHours(0, 0, 0, 0) // 设置为当天的开始时间
    
    // 获取请求体中的作品ID
    const { workId } = await request.json()
    console.log('投票作品ID:', workId)
    
    // 使用事务处理投票过程
    return await prisma.$transaction(async (tx: any) => {
      // 检查该IP今天的投票次数
      const todayVotes = await tx.voteRecord.count({
        where: {
          ip,
          voteDate: {
            gte: today
          }
        }
      })
      
      console.log('今日已投票次数:', todayVotes)
      
      // 检查是否超过每日限制
      if (todayVotes >= 10) {
        console.log('投票失败: 超过每日限制')
        return NextResponse.json(
          { error: `今日投票次数已达上限(${todayVotes}/10)，请明天再来投票` },
          { status: 429 }
        )
      }
      
      // 检查作品是否存在
      const work = await tx.work.findUnique({
        where: { id: workId },
        include: { authors: true }
      })
      
      if (!work) {
        console.log('投票失败: 作品不存在')
        return NextResponse.json(
          { error: '作品不存在' },
          { status: 404 }
        )
      }
      
      // 创建投票记录
      await tx.voteRecord.create({
        data: {
          ip,
          workId
        }
      })
      
      // 更新作品投票数 (直接更新数据库)
      const updatedWork = await tx.work.update({
        where: { id: workId },
        data: { votes: { increment: 1 } },
        include: { authors: true }
      })
      
      console.log('投票成功, 更新后票数:', updatedWork.votes)
      
      // 获取总投票数
      const totalVotes = await tx.voteRecord.count()
      
      // 返回成功响应
      return NextResponse.json({ 
        success: true,
        message: '投票成功',
        remainingVotes: 10 - (todayVotes + 1),
        work: updatedWork
      })
    }, {
      maxWait: 5000, // 最长等待5秒
      timeout: 10000 // 事务超时10秒
    })
    
  } catch (error) {
    console.error('投票失败:', error)
    return NextResponse.json(
      { error: '投票失败' },
      { status: 500 }
    )
  }
}