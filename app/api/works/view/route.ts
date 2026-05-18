import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const { workId } = await request.json()
    
    if (!workId) {
      return NextResponse.json({ error: '缺少作品ID' }, { status: 400 })
    }
    
    // 获取IP地址
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown'
    
    // 检查今日是否已有浏览记录（基于 IP + workId 每日去重）
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const existingView = await prisma.viewRecord.findFirst({
      where: {
        ip,
        workId: Number(workId),
        viewDate: { gte: today, lt: tomorrow }
      }
    })

    if (existingView) {
      // 已有记录，不重复计数，但仍返回成功和当前浏览数
      const work = await prisma.work.findUnique({
        where: { id: Number(workId) },
        select: { views: true }
      })
      return NextResponse.json({ success: true, views: work?.views || 0 })
    }

    // 使用事务同时更新观看次数和创建浏览记录
    const result = await prisma.$transaction(async (tx) => {
      // 检查作品是否存在
      const work = await tx.work.findUnique({
        where: { id: Number(workId) }
      })
      
      if (!work) {
        throw new Error('作品不存在')
      }
      
      // 创建浏览记录
      await tx.viewRecord.create({
        data: {
          ip,
          workId: Number(workId)
        }
      })
      
      // 更新作品的观看次数
      const updatedWork = await tx.work.update({
        where: { id: Number(workId) },
        data: {
          views: { increment: 1 }
        }
      })
      
      return updatedWork
    })
    
    return NextResponse.json({
      success: true,
      views: result.views
    })
    
  } catch (error) {
    console.error('记录观看失败:', error)
    return NextResponse.json({ error: '记录观看失败' }, { status: 500 })
  }
} 