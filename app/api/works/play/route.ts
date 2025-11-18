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
    
    // 使用事务同时更新播放次数和创建播放记录
    const result = await prisma.$transaction(async (tx) => {
      // 检查作品是否存在
      const work = await tx.work.findUnique({
        where: { id: Number(workId) }
      })
      
      if (!work) {
        throw new Error('作品不存在')
      }
      
      // 创建播放记录
      await tx.playRecord.create({
        data: {
          ip,
          workId: Number(workId)
        }
      })
      
      // 更新作品的播放次数
      const updatedWork = await tx.work.update({
        where: { id: Number(workId) },
        data: {
          plays: { increment: 1 }
        }
      })
      
      return updatedWork
    })
    
    return NextResponse.json({
      success: true,
      plays: result.plays
    })
    
  } catch (error) {
    console.error('记录试玩失败:', error)
    return NextResponse.json({ error: '记录试玩失败' }, { status: 500 })
  }
} 