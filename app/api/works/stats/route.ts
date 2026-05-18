import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth-server';

export async function GET(request: NextRequest) {
  try {
    // 验证用户已登录
    const session = await requireAuth();
    
    const userId = Number(session.user.id);
    const isAdmin = session.user.role === 'admin';
    const query = request.nextUrl.searchParams;
    
    // 如果是普通用户或请求参数 user=true，只统计用户自己的作品
    const userFilter = (!isAdmin || query.get('user') === 'true') ? { userId } : {};
    
    // 获取作品总数
    const totalWorks = await prisma.work.count({
      where: userFilter
    });
    
    // 获取已通过审核的作品数量
    const approvedWorks = await prisma.work.count({
      where: {
        ...userFilter,
        status: "approved"
      }
    });
    
    // 获取待审核的作品数量
    const pendingWorks = await prisma.work.count({
      where: {
        ...userFilter,
        status: "pending"
      }
    });
    
    // 获取被拒绝的作品数量
    const rejectedWorks = await prisma.work.count({
      where: {
        ...userFilter,
        status: "rejected"
      }
    });
    
    // 获取草稿作品数量
    const draftWorks = await prisma.work.count({
      where: {
        ...userFilter,
        status: "draft"
      }
    });
    
    // 获取总浏览量
    const totalViews = await prisma.work.aggregate({
      where: userFilter,
      _sum: {
        views: true
      }
    });
    
    // 获取总投票数
    const totalVotes = await prisma.work.aggregate({
      where: userFilter,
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
    if (error instanceof Error && error.message === '未授权访问') {
      return NextResponse.json({ error: '未授权' }, { status: 401 });
    }
    return NextResponse.json(
      { error: "获取统计数据失败", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
