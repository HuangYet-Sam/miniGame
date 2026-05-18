import { NextResponse } from 'next/server'
import { headers } from 'next/headers'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// GET - 查询当前用户今日投票记录
export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const today = new Date().toISOString().split('T')[0]

    // 查询今日按用户ID投票的作品ID列表
    const votedRecords = await prisma.voteRecord.findMany({
      where: {
        userId: parseInt(session.user.id),
        voteDay: today
      },
      select: { workId: true }
    })

    // 同时按IP查询（用于未登录但通过IP投票的场景）
    const headersList = await headers()
    const ip = headersList.get('x-forwarded-for') || headersList.get('x-real-ip') || 'unknown'

    const ipVotedRecords = await prisma.voteRecord.findMany({
      where: {
        ip,
        voteDay: today,
        userId: null  // 只查匿名投票
      },
      select: { workId: true }
    })

    const votedWorkIds = [...new Set([
      ...votedRecords.map(r => r.workId),
      ...ipVotedRecords.map(r => r.workId)
    ])]

    return NextResponse.json({
      votedWorkIds,
      todayVotes: votedWorkIds.length
    })
  } catch (error) {
    console.error('查询投票记录失败:', error)
    return NextResponse.json({ error: '服务器错误' }, { status: 500 })
  }
}
