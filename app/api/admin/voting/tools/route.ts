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
    if (!body || typeof body !== 'object' || !body.action) {
      return NextResponse.json(
        { error: "无效的请求数据" },
        { status: 400 }
      );
    }

    // 根据不同的操作执行相应的功能
    switch (body.action) {
      case 'resetVotes':
        return await resetVotes(body);
      
      case 'exportVotes':
        return await exportVotes(body);
      
      case 'detectAbnormal':
        return await detectAbnormalVotes(body);
      
      case 'updateWorkStatus':
        return await updateWorkStatus(body);
      
      default:
        return NextResponse.json(
          { error: "不支持的操作" },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('执行投票工具操作失败:', error);
    return NextResponse.json(
      { error: "执行操作失败" },
      { status: 500 }
    );
  }
}

// 重置投票数据
async function resetVotes(data: any) {
  try {
    const { workId, resetAll, confirmCode } = data;
    
    // 安全检查：需要确认码
    if (confirmCode !== 'CONFIRM_RESET_VOTES') {
      return NextResponse.json(
        { error: "确认码不正确，操作已取消" },
        { status: 400 }
      );
    }
    
    if (resetAll) {
      // 重置所有投票
      await prisma.$transaction([
        // 删除所有投票记录
        prisma.voteRecord.deleteMany({}),
        
        // 重置所有作品的投票数
        prisma.work.updateMany({
          data: { votes: 0 }
        })
      ]);
      
      return NextResponse.json({
        success: true,
        message: "已重置所有投票数据"
      });
    } else if (workId) {
      // 重置特定作品的投票
      await prisma.$transaction([
        // 删除该作品的投票记录
        prisma.voteRecord.deleteMany({
          where: { workId: parseInt(workId) }
        }),
        
        // 重置该作品的投票数
        prisma.work.update({
          where: { id: parseInt(workId) },
          data: { votes: 0 }
        })
      ]);
      
      return NextResponse.json({
        success: true,
        message: `已重置作品ID ${workId} 的投票数据`
      });
    } else {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('重置投票数据失败:', error);
    return NextResponse.json(
      { error: "重置投票数据失败" },
      { status: 500 }
    );
  }
}

// 导出投票记录
async function exportVotes(data: any) {
  try {
    const { format, dateRange } = data;
    
    // 构建查询条件
    let dateFilter = {};
    
    if (dateRange) {
      const { startDate, endDate } = dateRange;
      
      if (startDate && endDate) {
        dateFilter = {
          voteDate: {
            gte: new Date(startDate),
            lte: new Date(endDate)
          }
        };
      } else if (startDate) {
        dateFilter = {
          voteDate: {
            gte: new Date(startDate)
          }
        };
      } else if (endDate) {
        dateFilter = {
          voteDate: {
            lte: new Date(endDate)
          }
        };
      }
    }
    
    // 获取投票记录
    const votes = await prisma.voteRecord.findMany({
      where: dateFilter,
      include: {
        work: {
          select: {
            id: true,
            title: true,
            category: true,
            authors: {
              select: {
                name: true,
                role: true
              }
            }
          }
        }
      },
      orderBy: {
        voteDate: 'desc'
      }
    });
    
    // 格式化数据
    const formattedVotes = votes.map(vote => ({
      id: vote.id,
      ip: vote.ip,
      workId: vote.workId,
      workTitle: vote.work.title,
      category: vote.work.category,
      authors: vote.work.authors.map(a => `${a.name} (${a.role})`).join(', '),
      voteDate: vote.voteDate.toISOString(),
      userId: vote.userId
    }));
    
    return NextResponse.json({
      success: true,
      data: formattedVotes,
      format: format || 'json',
      count: formattedVotes.length
    });
  } catch (error) {
    console.error('导出投票记录失败:', error);
    return NextResponse.json(
      { error: "导出投票记录失败" },
      { status: 500 }
    );
  }
}

// 检测异常投票
async function detectAbnormalVotes(data: any) {
  try {
    const { threshold = 5, timeWindow = 60 } = data; // 默认：5票/60分钟
    
    // 查找同一IP在短时间内投票超过阈值的记录
    const suspiciousIps = await prisma.$queryRaw`
      SELECT 
        ip, 
        COUNT(*) as voteCount,
        MIN(voteDate) as firstVote,
        MAX(voteDate) as lastVote,
        GROUP_CONCAT(DISTINCT workId) as votedWorks
      FROM VoteRecord 
      GROUP BY ip 
      HAVING 
        voteCount >= ${threshold} AND 
        TIMESTAMPDIFF(MINUTE, firstVote, lastVote) <= ${timeWindow}
      ORDER BY voteCount DESC
    `;
    
    // 获取可疑IP的详细投票记录
    const suspiciousRecords = [];
    
    for (const ip of suspiciousIps as any[]) {
      const votes = await prisma.voteRecord.findMany({
        where: { ip: ip.ip },
        include: {
          work: {
            select: {
              id: true,
              title: true
            }
          }
        },
        orderBy: {
          voteDate: 'asc'
        }
      });
      
      suspiciousRecords.push({
        ip: ip.ip,
        voteCount: Number(ip.voteCount),
        timeSpan: `${Math.round((new Date(ip.lastVote).getTime() - new Date(ip.firstVote).getTime()) / 60000)}分钟`,
        firstVote: new Date(ip.firstVote).toISOString(),
        lastVote: new Date(ip.lastVote).toISOString(),
        votes: votes.map(v => ({
          id: v.id,
          workId: v.workId,
          workTitle: v.work.title,
          voteDate: v.voteDate.toISOString()
        }))
      });
    }
    
    return NextResponse.json({
      success: true,
      suspiciousRecords,
      count: suspiciousRecords.length,
      threshold,
      timeWindow
    });
  } catch (error) {
    console.error('检测异常投票失败:', error);
    return NextResponse.json(
      { error: "检测异常投票失败" },
      { status: 500 }
    );
  }
}

// 更新作品投票状态
async function updateWorkStatus(data: any) {
  try {
    const { workId, isActive } = data;
    
    if (!workId || isActive === undefined) {
      return NextResponse.json(
        { error: "缺少必要参数" },
        { status: 400 }
      );
    }
    
    // 更新作品状态
    const updatedWork = await prisma.work.update({
      where: { id: parseInt(workId) },
      data: { isActive: Boolean(isActive) },
      include: { authors: true }
    });
    
    return NextResponse.json({
      success: true,
      message: `已${isActive ? '启用' : '禁用'}作品ID ${workId} 的投票功能`,
      work: updatedWork
    });
  } catch (error) {
    console.error('更新作品投票状态失败:', error);
    return NextResponse.json(
      { error: "更新作品投票状态失败" },
      { status: 500 }
    );
  }
}