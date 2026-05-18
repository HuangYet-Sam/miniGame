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

export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAdminPermission(request);
    
    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: 403 }
      );
    }

    // 获取查询参数
    const searchParams = new URL(request.url).searchParams;
    const period = searchParams.get('period') || 'all'; // 'day', 'week', 'month', 'all'
    
    // 计算时间范围
    const now = new Date();
    let startDate: Date | null = null;
    
    if (period === 'day') {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 1);
    } else if (period === 'week') {
      startDate = new Date(now);
      startDate.setDate(now.getDate() - 7);
    } else if (period === 'month') {
      startDate = new Date(now);
      startDate.setMonth(now.getMonth() - 1);
    }
    
    // 构建查询条件
    const dateFilter = startDate ? {
      voteDate: {
        gte: startDate
      }
    } : {};
    
    // 获取总投票数
    const totalVotes = await prisma.voteRecord.count({
      where: dateFilter
    });
    
    // 获取唯一投票用户数（基于IP）
    const uniqueIps = await prisma.voteRecord.groupBy({
      by: ['ip'],
      where: dateFilter,
      _count: {
        ip: true
      }
    });
    
    const totalVoters = uniqueIps.length;
    
    // 获取投票率（相对于注册用户）
    const totalUsers = await prisma.user.count({
      where: {
        status: 'active'
      }
    });
    
    const votingRate = totalUsers > 0 ? (totalVoters / totalUsers) * 100 : 0;
    
    // 获取排名前10的作品
    const topWorks = await prisma.work.findMany({
      where: {
        isActive: true,
        status: 'approved'
      },
      orderBy: {
        votes: 'desc'
      },
      take: 10,
      include: {
        authors: true
      }
    });
    
    // 获取按天统计的投票数据
    const votesByDay = await getVotesByDay(startDate);
    
    // 获取按小时统计的投票数据
    const votesByHour = await getVotesByHour();
    
    // 获取可能的异常投票（同一IP短时间内多次投票）
    const abnormalVotes = await getAbnormalVotes();
    
    // 获取按地区统计的投票数据（简化版，实际可能需要IP地理位置服务）
    const votesByRegion = await getVotesByRegion();
    
    // 为 topWorks 添加 percentage 字段
    const topWorksTotalVotes = topWorks.reduce((sum: number, item: any) => sum + item.votes, 0);
    const topWorksWithPercentage = topWorks.map((item: any) => ({
      ...item,
      percentage: topWorksTotalVotes > 0 ? ((item.votes / topWorksTotalVotes) * 100).toFixed(1) + '%' : '0%'
    }));
    
    return NextResponse.json({
      totalVotes,
      totalVoters,
      topWorks: topWorksWithPercentage,
      votesByDay,
      votesByHour,
      votesByRegion,
      abnormalVotes,
      votingRate
    });

  } catch (error) {
    console.error('获取投票统计数据失败:', error);
    return NextResponse.json(
      { error: "获取投票统计数据失败" },
      { status: 500 }
    );
  }
}

// 获取按天统计的投票数据
async function getVotesByDay(startDate: Date | null) {
  // 确定查询的起始日期
  const queryStartDate = startDate || new Date(new Date().setDate(new Date().getDate() - 30));
  
  // 获取每天的投票记录
  const votesPerDay = await prisma.$queryRaw`
    SELECT 
      DATE(voteDate) as date, 
      COUNT(*) as count 
    FROM VoteRecord 
    WHERE voteDate >= ${queryStartDate}
    GROUP BY DATE(voteDate) 
    ORDER BY date ASC
  `;
  
  // 格式化结果，并计算累计投票数
  let cumulative = 0;
  return (votesPerDay as any[]).map(item => {
    cumulative += Number(item.count);
    return {
      date: item.date.toISOString().split('T')[0],
      votes: Number(item.count),
      cumulative
    };
  });
}

// 获取按小时统计的投票数据
async function getVotesByHour() {
  // 获取过去24小时内每小时的投票记录
  const yesterday = new Date(new Date().setDate(new Date().getDate() - 1));
  
  const votesPerHour = await prisma.$queryRaw`
    SELECT 
      HOUR(voteDate) as hour, 
      COUNT(*) as count 
    FROM VoteRecord 
    WHERE voteDate >= ${yesterday}
    GROUP BY HOUR(voteDate) 
    ORDER BY hour ASC
  `;
  
  // 格式化结果
  return (votesPerHour as any[]).map(item => ({
    hour: Number(item.hour),
    votes: Number(item.count)
  }));
}

// 获取可能的异常投票
async function getAbnormalVotes() {
  // 查找同一IP在短时间内（如1小时内）投票超过5次的记录
  const suspiciousIps = await prisma.$queryRaw`
    SELECT 
      ip, 
      COUNT(*) as voteCount,
      MIN(voteDate) as firstVote,
      MAX(voteDate) as lastVote
    FROM VoteRecord 
    GROUP BY ip 
    HAVING 
      voteCount > 5 AND 
      TIMESTAMPDIFF(HOUR, firstVote, lastVote) <= 1
  `;
  
  // 计算异常投票总数
  return (suspiciousIps as any[]).reduce((total, ip) => total + Number(ip.voteCount), 0);
}

// 获取按地区统计的投票数据（简化版）
async function getVotesByRegion() {
  // 注意：实际实现可能需要IP地理位置服务
  // 这里仅返回示例数据
  return [
    { region: '北京', votes: 120 },
    { region: '上海', votes: 98 },
    { region: '广州', votes: 86 },
    { region: '深圳', votes: 72 },
    { region: '其他', votes: 145 }
  ];
}