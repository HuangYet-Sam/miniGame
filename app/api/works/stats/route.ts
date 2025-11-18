import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-server';

export async function GET(request: NextRequest) {
  try {
    // 验证管理员身份
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }
    
    // 获取用户ID
    const userId = Number(session.user.id);
    
    // 获取用户作品总数
    const totalWorks = await prisma.work.count({
      where: {
        userId: userId
      }
    });
    
    // 获取已通过审核的作品数量
    const approvedWorks = await prisma.work.count({
      where: {
        userId: userId,
        status: "approved"
      }
    });
    
    // 获取待审核的作品数量
    const pendingWorks = await prisma.work.count({
      where: {
        userId: userId,
        status: "pending"
      }
    });
    
    // 获取被拒绝的作品数量
    const rejectedWorks = await prisma.work.count({
      where: {
        userId: userId,
        status: "rejected"
      }
    });
    
    // 获取草稿作品数量
    const draftWorks = await prisma.work.count({
      where: {
        userId: userId,
        status: "draft"
      }
    });
    
    // 获取总浏览量
    const totalViews = await prisma.work.aggregate({
      where: {
        userId: userId
      },
      _sum: {
        views: true
      }
    });
    
    // 获取总投票数
    const totalVotes = await prisma.work.aggregate({
      where: {
        userId: userId
      },
      _sum: {
        votes: true
      }
    });
    
    // 返回统计数据
    return NextResponse.json({
      totalWorks,
      approvedWorks,
      pendingWorks,
      rejectedWorks,
      draftWorks,
      totalViews: totalViews._sum.views || 0,
      totalVotes: totalVotes._sum.votes || 0
    });
  } catch (error) {
    console.error("获取统计数据失败:", error);
    return NextResponse.json(
      { error: "获取统计数据失败", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}