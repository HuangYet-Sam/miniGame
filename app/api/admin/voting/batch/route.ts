import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { verifyJwtToken } from "@/lib/jwt";

// 统一的权限验证函数
async function verifyAdminPermission(request: NextRequest) {
  try {
    // 首先尝试NextAuth会话验证
    const session = await auth();
    if (session?.user?.role === 'admin') {
      return { success: true, user: session.user };
    }
    
    // 如果NextAuth验证失败，尝试自定义JWT验证
    const sessionToken = request.cookies.get('next-auth.session-token');
    if (sessionToken) {
      const decoded = await verifyJwtToken(sessionToken.value);
      
      // 验证用户是否为管理员
      const user = await prisma.user.findUnique({
        where: { id: parseInt(decoded.id) },
        select: { id: true, email: true, name: true, role: true }
      });
      
      if (user?.role === 'admin') {
        return { success: true, user: user as any };
      }
    }
    
    return { success: false, error: "需要管理员权限" };
  } catch (error) {
    console.error('权限验证失败:', error);
    return { success: false, error: "权限验证失败" };
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await verifyAdminPermission(request);
    
    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: 403 }
      );
    }

    const body = await request.json();
    
    // 验证请求数据
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: "无效的请求数据" },
        { status: 400 }
      );
    }

    const { action, workIds, filters } = body;
    
    if (!action) {
      return NextResponse.json(
        { error: "缺少操作类型" },
        { status: 400 }
      );
    }
    
    // 根据不同的操作执行相应的功能
    switch (action) {
      case 'enableVoting':
        return await updateWorksVotingStatus(workIds, filters, true);
      
      case 'disableVoting':
        return await updateWorksVotingStatus(workIds, filters, false);
      
      case 'resetVotes':
        return await resetWorksVotes(workIds, filters);
      
      default:
        return NextResponse.json(
          { error: "不支持的操作" },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('执行批量操作失败:', error);
    return NextResponse.json(
      { error: "执行批量操作失败" },
      { status: 500 }
    );
  }
}

// 批量更新作品投票状态
async function updateWorksVotingStatus(workIds: number[], filters: any, isActive: boolean) {
  try {
    // 构建查询条件
    const where = buildWhereClause(workIds, filters);
    
    // 更新作品状态
    const result = await prisma.work.updateMany({
      where,
      data: { isActive }
    });
    
    return NextResponse.json({
      success: true,
      message: `已${isActive ? '启用' : '禁用'}${result.count}个作品的投票功能`,
      count: result.count
    });
  } catch (error) {
    console.error('批量更新作品投票状态失败:', error);
    return NextResponse.json(
      { error: "批量更新作品投票状态失败" },
      { status: 500 }
    );
  }
}

// 批量重置作品投票数
async function resetWorksVotes(workIds: number[], filters: any) {
  try {
    // 构建查询条件
    const where = buildWhereClause(workIds, filters);
    
    // 使用事务进行批量操作
    const result = await prisma.$transaction(async (tx) => {
      // 获取符合条件的作品ID列表
      const works = await tx.work.findMany({
        where,
        select: { id: true }
      });
      
      const workIdList = works.map(w => w.id);
      
      // 删除这些作品的投票记录
      const deletedVotes = await tx.voteRecord.deleteMany({
        where: {
          workId: { in: workIdList }
        }
      });
      
      // 重置这些作品的投票数
      const updatedWorks = await tx.work.updateMany({
        where: {
          id: { in: workIdList }
        },
        data: { votes: 0 }
      });
      
      return {
        workCount: updatedWorks.count,
        voteCount: deletedVotes.count
      };
    });
    
    return NextResponse.json({
      success: true,
      message: `已重置${result.workCount}个作品的投票数据，共删除${result.voteCount}条投票记录`,
      workCount: result.workCount,
      voteCount: result.voteCount
    });
  } catch (error) {
    console.error('批量重置作品投票数失败:', error);
    return NextResponse.json(
      { error: "批量重置作品投票数失败" },
      { status: 500 }
    );
  }
}

// 构建查询条件
function buildWhereClause(workIds: number[], filters: any) {
  const where: any = {};
  
  // 如果提供了作品ID列表，优先使用
  if (Array.isArray(workIds) && workIds.length > 0) {
    where.id = { in: workIds };
    return where;
  }
  
  // 否则使用过滤条件
  if (filters) {
    // 作品状态过滤
    if (filters.status) {
      where.status = filters.status;
    }
    
    // 作品类别过滤
    if (filters.category) {
      where.category = filters.category;
    }
    
    // 作品年份过滤
    if (filters.year) {
      where.year = filters.year;
    }
    
    // 投票状态过滤
    if (filters.isActive !== undefined) {
      where.isActive = filters.isActive;
    }
    
    // 投票数范围过滤
    if (filters.minVotes !== undefined) {
      where.votes = { ...where.votes, gte: filters.minVotes };
    }
    
    if (filters.maxVotes !== undefined) {
      where.votes = { ...where.votes, lte: filters.maxVotes };
    }
    
    // 提交日期范围过滤
    if (filters.submitDateStart) {
      where.submitDate = { ...where.submitDate, gte: filters.submitDateStart };
    }
    
    if (filters.submitDateEnd) {
      where.submitDate = { ...where.submitDate, lte: filters.submitDateEnd };
    }
  }
  
  return where;
}