import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { verifyJwtToken } from "@/lib/jwt";
import { Prisma } from "@prisma/client";

// 强制动态渲染，避免构建时预渲染
export const dynamic = "force-dynamic";
export const runtime = 'nodejs';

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
    const searchParams = request.nextUrl.searchParams;
    const analysisType = searchParams.get('type') || 'overview';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const category = searchParams.get('category');
    const workId = searchParams.get('workId') ? parseInt(searchParams.get('workId')!) : undefined;
    
    // 构建日期过滤条件
    const dateFilter: any = {};
    if (startDate) {
      dateFilter.gte = new Date(startDate);
    }
    if (endDate) {
      dateFilter.lte = new Date(endDate);
    }
    
    // 根据分析类型返回不同的数据
    switch (analysisType) {
      case 'overview':
        return await getOverviewAnalysis(dateFilter, category);
      
      case 'time':
        return await getTimeAnalysis(dateFilter, category);
      
      case 'user':
        return await getUserAnalysis(dateFilter, category);
      
      case 'work':
        return await getWorkAnalysis(dateFilter, category, workId);
      
      case 'comparison':
        return await getComparisonAnalysis(dateFilter, category);
      
      default:
        return NextResponse.json(
          { error: "不支持的分析类型" },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('获取投票分析数据失败:', error);
    return NextResponse.json(
      { error: "获取投票分析数据失败" },
      { status: 500 }
    );
  }
}

// 获取概览分析
async function getOverviewAnalysis(dateFilter: any, category?: string | null) {
  // 构建查询条件
  const whereClause: any = {};
  if (Object.keys(dateFilter).length > 0) {
    whereClause.voteDate = dateFilter;
  }
  
  // 如果指定了类别，添加作品类别过滤
  let workFilter = {};
  if (category) {
    workFilter = {
      category
    };
  }
  
  // 获取总投票数
  const totalVotes = await prisma.voteRecord.count({
    where: whereClause
  });
  
  // 获取唯一投票用户数
  const uniqueVoters = await prisma.voteRecord.groupBy({
    by: ['ip'],
    where: whereClause,
    _count: {
      ip: true
    }
  });
  
  // 获取投票作品数
  const votedWorks = await prisma.voteRecord.groupBy({
    by: ['workId'],
    where: whereClause,
    _count: {
      workId: true
    }
  });
  
  // 获取总作品数
  const totalWorks = await prisma.work.count({
    where: workFilter
  });
  
  // 获取平均每个作品的投票数
  const avgVotesPerWork = totalVotes / (votedWorks.length || 1);
  
  // 获取平均每个用户的投票数
  const avgVotesPerUser = totalVotes / (uniqueVoters.length || 1);
  
  // 获取投票率（有投票的作品占总作品的比例）
  const votingRate = (votedWorks.length / totalWorks) * 100;
  
  // 获取最近的投票趋势（按天统计）
  const recentTrend = await getVotesByDay(dateFilter, 7);
  
  return NextResponse.json({
    success: true,
    data: {
      totalVotes,
      uniqueVoters: uniqueVoters.length,
      votedWorks: votedWorks.length,
      totalWorks,
      avgVotesPerWork,
      avgVotesPerUser,
      votingRate,
      recentTrend
    }
  });
}

// 获取时间分析
async function getTimeAnalysis(dateFilter: any, category?: string | null) {
  // 获取按天统计的投票数据
  const votesByDay = await getVotesByDay(dateFilter);
  
  // 获取按小时统计的投票数据
  const votesByHour = await getVotesByHour(dateFilter);
  
  // 获取按周几统计的投票数据
  const votesByDayOfWeek = await getVotesByDayOfWeek(dateFilter);
  
  // 获取高峰期分析
  const peakTimes = analyzePeakTimes(
    votesByHour as {hour: number, vote_count: number}[], 
    votesByDay as {date: string, vote_count: number}[], 
    votesByDayOfWeek as {day_of_week: number, vote_count: number}[]
  );
  
  return NextResponse.json({
    success: true,
    data: {
      votesByDay,
      votesByHour,
      votesByDayOfWeek,
      peakTimes
    }
  });
}

// 获取用户分析
async function getUserAnalysis(dateFilter: any, category?: string | null) {
  // 构建查询条件
  const whereClause: any = {};
  if (Object.keys(dateFilter).length > 0) {
    whereClause.voteDate = dateFilter;
  }
  
  // 获取投票用户分布（按投票次数分组）
  const userDistribution = await prisma.$queryRaw<any[]>`
    SELECT 
      vote_count, 
      COUNT(*) as user_count
    FROM (
      SELECT 
        ip, 
        COUNT(*) as vote_count
      FROM VoteRecord
      ${Object.keys(dateFilter).length > 0 ? Prisma.sql`WHERE voteDate >= ${dateFilter.gte} AND voteDate <= ${dateFilter.lte}` : Prisma.sql``}
      GROUP BY ip
    ) as user_votes
    GROUP BY vote_count
    ORDER BY vote_count
  `;
  
  // 获取登录用户与匿名用户的投票比例
  const loginVsAnonymous = await prisma.$queryRaw`
    SELECT 
      CASE WHEN userId IS NULL THEN 'anonymous' ELSE 'logged_in' END as user_type,
      COUNT(*) as vote_count
    FROM VoteRecord
    ${Object.keys(dateFilter).length > 0 ? Prisma.sql`WHERE voteDate >= ${dateFilter.gte} AND voteDate <= ${dateFilter.lte}` : Prisma.sql``}
    GROUP BY user_type
  `;
  
  // 获取最活跃的用户（按IP分组）
  const mostActiveUsers = await prisma.$queryRaw`
    SELECT 
      ip, 
      COUNT(*) as vote_count,
      COUNT(DISTINCT workId) as unique_works,
      MIN(voteDate) as first_vote,
      MAX(voteDate) as last_vote
    FROM VoteRecord
    ${Object.keys(dateFilter).length > 0 ? Prisma.sql`WHERE voteDate >= ${dateFilter.gte} AND voteDate <= ${dateFilter.lte}` : Prisma.sql``}
    GROUP BY ip
    ORDER BY vote_count DESC
    LIMIT 20
  `;
  
  // 获取用户留存分析（连续几天都有投票的用户）
  const userRetention = await getUserRetention(dateFilter);
  
  return NextResponse.json({
    success: true,
    data: {
      userDistribution,
      loginVsAnonymous,
      mostActiveUsers,
      userRetention
    }
  });
}

// 获取作品分析
async function getWorkAnalysis(dateFilter: any, category?: string | null, workId?: number) {
  // 构建查询条件
  const whereClause: any = {};
  if (Object.keys(dateFilter).length > 0) {
    whereClause.voteDate = dateFilter;
  }
  
  // 如果指定了作品ID，只分析该作品
  if (workId) {
    whereClause.workId = workId;
    
    // 获取该作品的投票时间趋势
    const voteTrend = await getVotesByDay(dateFilter, undefined, workId);
    
    // 获取该作品的投票用户分析
    const voterAnalysis = await prisma.$queryRaw<Array<{ unique_voters: bigint, logged_in_voters: bigint, total_votes: bigint }>>`
      SELECT 
        COUNT(DISTINCT ip) as unique_voters,
        COUNT(DISTINCT userId) as logged_in_voters,
        COUNT(*) as total_votes
      FROM VoteRecord
      WHERE workId = ${workId}
      ${Object.keys(dateFilter).length > 0 ? Prisma.sql`AND voteDate >= ${dateFilter.gte} AND voteDate <= ${dateFilter.lte}` : Prisma.sql``}
    `;
    
    // 获取作品详情
    const workDetails = await prisma.work.findUnique({
      where: { id: workId },
      select: {
        id: true,
        title: true,
        authors: true,
        category: true,
        votes: true,
        submitDate: true,
        status: true,
        isActive: true
      }
    });
    
    return NextResponse.json({
      success: true,
      data: {
        workDetails,
        voteTrend,
        voterAnalysis: voterAnalysis[0] as { unique_voters: bigint, logged_in_voters: bigint, total_votes: bigint }
      }
    });
  }
  
  // 如果指定了类别，添加作品类别过滤
  if (category) {
    whereClause.work = {
      category
    };
  }
  
  // 获取投票分布（按作品分组）
  const voteDistribution = await prisma.$queryRaw`
    SELECT 
      w.id,
      w.title,
      w.author,
      w.category,
      w.votes,
      COUNT(vr.id) as vote_count
    FROM Work w
    LEFT JOIN VoteRecord vr ON w.id = vr.workId
    ${Object.keys(dateFilter).length > 0 ? Prisma.sql`AND vr.voteDate >= ${dateFilter.gte} AND vr.voteDate <= ${dateFilter.lte}` : Prisma.sql``}
    ${category ? Prisma.sql`WHERE w.category = ${category}` : Prisma.sql``}
    GROUP BY w.id
    ORDER BY vote_count DESC
  `;
  
  // 获取各类别作品的投票情况
  const votesByCategory = await prisma.$queryRaw`
    SELECT 
      w.category,
      COUNT(DISTINCT w.id) as work_count,
      COUNT(vr.id) as vote_count,
      AVG(w.votes) as avg_votes
    FROM Work w
    LEFT JOIN VoteRecord vr ON w.id = vr.workId
    ${Object.keys(dateFilter).length > 0 ? Prisma.sql`AND vr.voteDate >= ${dateFilter.gte} AND vr.voteDate <= ${dateFilter.lte}` : Prisma.sql``}
    GROUP BY w.category
    ORDER BY vote_count DESC
  `;
  
  // 获取投票率最高和最低的作品
  const topAndBottomWorks = await getTopAndBottomWorks(dateFilter, category);
  
  return NextResponse.json({
    success: true,
    data: {
      voteDistribution,
      votesByCategory,
      topWorks: topAndBottomWorks.topWorks,
      bottomWorks: topAndBottomWorks.bottomWorks
    }
  });
}

// 获取比较分析
async function getComparisonAnalysis(dateFilter: any, category?: string | null) {
  // 获取不同类别作品的投票对比
  const categoryComparison = await prisma.$queryRaw`
    SELECT 
      w.category,
      COUNT(DISTINCT w.id) as work_count,
      COUNT(vr.id) as vote_count,
      COUNT(DISTINCT vr.ip) as unique_voters,
      AVG(w.votes) as avg_votes_per_work,
      COUNT(vr.id) / COUNT(DISTINCT w.id) as votes_per_work_ratio
    FROM Work w
    LEFT JOIN VoteRecord vr ON w.id = vr.workId
    ${Object.keys(dateFilter).length > 0 ? Prisma.sql`AND vr.voteDate >= ${dateFilter.gte} AND vr.voteDate <= ${dateFilter.lte}` : Prisma.sql``}
    GROUP BY w.category
    ORDER BY votes_per_work_ratio DESC
  `;
  
  // 获取不同时间段的投票对比
  const timeComparison = await getTimeComparison(dateFilter);
  
  // 获取登录用户与匿名用户的投票行为对比
  const userTypeComparison = await prisma.$queryRaw`
    SELECT 
      CASE WHEN userId IS NULL THEN 'anonymous' ELSE 'logged_in' END as user_type,
      COUNT(*) as vote_count,
      COUNT(DISTINCT ip) as unique_voters,
      COUNT(DISTINCT workId) as voted_works,
      COUNT(*) / COUNT(DISTINCT ip) as votes_per_user
    FROM VoteRecord
    ${Object.keys(dateFilter).length > 0 ? Prisma.sql`WHERE voteDate >= ${dateFilter.gte} AND voteDate <= ${dateFilter.lte}` : Prisma.sql``}
    GROUP BY user_type
  `;
  
  return NextResponse.json({
    success: true,
    data: {
      categoryComparison,
      timeComparison,
      userTypeComparison
    }
  });
}

// 辅助函数：获取按天统计的投票数据
async function getVotesByDay(dateFilter: any, limit?: number, workId?: number) {
  // 构建查询条件
  const whereClause: any = {};
  if (Object.keys(dateFilter).length > 0) {
    whereClause.voteDate = dateFilter;
  }
  if (workId) {
    whereClause.workId = workId;
  }
  
  // 获取每天的投票数据
  const votesByDay = await prisma.$queryRaw`
    SELECT 
      DATE(voteDate) as date,
      COUNT(*) as vote_count
    FROM VoteRecord
    ${Object.keys(whereClause).length > 0 ? 
      Prisma.sql`WHERE ${Object.entries(whereClause).map(([key, value]: [string, any]) => {
        if (key === 'voteDate') {
          const conditions = [];
          if (value.gte) conditions.push(Prisma.sql`voteDate >= ${value.gte}`);
          if (value.lte) conditions.push(Prisma.sql`voteDate <= ${value.lte}`);
          return Prisma.sql`(${Prisma.join(conditions, ' AND ')})`;
        } else if (key === 'workId') {
          return Prisma.sql`workId = ${value}`;
        }
        return Prisma.sql``;
      }).filter(sql => sql.sql !== '')}` : 
      Prisma.sql``
    }
    GROUP BY date
    ORDER BY date
    ${limit ? Prisma.sql`LIMIT ${limit}` : Prisma.sql``}
  `;
  
  return votesByDay;
}

// 辅助函数：获取按小时统计的投票数据
async function getVotesByHour(dateFilter: any) {
  // 构建查询条件
  const whereClause: any = {};
  if (Object.keys(dateFilter).length > 0) {
    whereClause.voteDate = dateFilter;
  }
  
  // 获取每小时的投票数据
  const votesByHour = await prisma.$queryRaw`
    SELECT 
      HOUR(voteDate) as hour,
      COUNT(*) as vote_count
    FROM VoteRecord
    ${Object.keys(dateFilter).length > 0 ? Prisma.sql`WHERE voteDate >= ${dateFilter.gte} AND voteDate <= ${dateFilter.lte}` : Prisma.sql``}
    GROUP BY hour
    ORDER BY hour
  `;
  
  return votesByHour;
}

// 辅助函数：获取按周几统计的投票数据
async function getVotesByDayOfWeek(dateFilter: any) {
  // 构建查询条件
  const whereClause: any = {};
  if (Object.keys(dateFilter).length > 0) {
    whereClause.voteDate = dateFilter;
  }
  
  // 获取每周几的投票数据
  const votesByDayOfWeek = await prisma.$queryRaw`
    SELECT 
      DAYOFWEEK(voteDate) as day_of_week,
      COUNT(*) as vote_count
    FROM VoteRecord
    ${Object.keys(dateFilter).length > 0 ? Prisma.sql`WHERE voteDate >= ${dateFilter.gte} AND voteDate <= ${dateFilter.lte}` : Prisma.sql``}
    GROUP BY day_of_week
    ORDER BY day_of_week
  `;
  
  return votesByDayOfWeek;
}

// 辅助函数：分析高峰期
function analyzePeakTimes(votesByHour: {hour: number, vote_count: number}[], votesByDay: {date: string, vote_count: number}[], votesByDayOfWeek: {day_of_week: number, vote_count: number}[]) {
  // 找出投票最多的小时
  const peakHours = [...votesByHour].sort((a, b) => b.vote_count - a.vote_count).slice(0, 3);
  
  // 找出投票最多的日期
  const peakDays = [...votesByDay].sort((a, b) => b.vote_count - a.vote_count).slice(0, 3);
  
  // 找出投票最多的周几
  const peakDaysOfWeek = [...votesByDayOfWeek].sort((a, b) => b.vote_count - a.vote_count).slice(0, 3);
  
  // 将周几的数字转换为名称
  const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const namedPeakDaysOfWeek = peakDaysOfWeek.map(day => ({
    day_of_week: day.day_of_week,
    day_name: dayNames[day.day_of_week - 1],
    vote_count: day.vote_count
  }));
  
  return {
    peakHours,
    peakDays,
    peakDaysOfWeek: namedPeakDaysOfWeek
  };
}

// 辅助函数：获取用户留存分析
async function getUserRetention(dateFilter: any) {
  // 构建查询条件
  const whereClause: any = {};
  if (Object.keys(dateFilter).length > 0) {
    whereClause.voteDate = dateFilter;
  }
  
  // 获取所有投票记录，按IP和日期分组
  const votes = await prisma.voteRecord.findMany({
    where: whereClause,
    select: {
      ip: true,
      voteDate: true
    },
    orderBy: {
      voteDate: 'asc'
    }
  });
  
  // 按IP分组，记录每个IP的投票日期
  const userVoteDates: Record<string, Set<string>> = {};
  votes.forEach(vote => {
    const dateStr = vote.voteDate.toISOString().split('T')[0];
    if (!userVoteDates[vote.ip]) {
      userVoteDates[vote.ip] = new Set();
    }
    userVoteDates[vote.ip].add(dateStr);
  });
  
  // 计算连续几天都有投票的用户数量
  const retention: Record<string | number, number> = {
    1: 0, // 只投票了1天的用户数
    2: 0, // 连续投票了2天的用户数
    3: 0, // 连续投票了3天的用户数
    4: 0, // 连续投票了4天的用户数
    5: 0, // 连续投票了5天的用户数
    '6+': 0 // 连续投票了6天或以上的用户数
  };
  
  // 统计每个用户的投票天数
  Object.values(userVoteDates).forEach(dates => {
    const dayCount = dates.size;
    if (dayCount >= 6) {
      retention['6+']++;
    } else if (dayCount >= 1 && dayCount <= 5) {
      retention[dayCount]++;
    }
  });
  
  return retention;
}

// 辅助函数：获取投票率最高和最低的作品
async function getTopAndBottomWorks(dateFilter: any, category?: string | null) {
  // 构建查询条件
  const workFilter: any = {};
  if (category) {
    workFilter.category = category;
  }
  
  // 获取所有作品
  const works = await prisma.work.findMany({
    where: workFilter,
    select: {
      id: true,
      title: true,
      authors: true,
      category: true,
      votes: true,
      submitDate: true
    }
  });
  
  // 获取在指定时间范围内的投票记录
  const voteFilter: any = {};
  if (Object.keys(dateFilter).length > 0) {
    voteFilter.voteDate = dateFilter;
  }
  
  const votesByWork = await prisma.voteRecord.groupBy({
    by: ['workId'],
    where: voteFilter,
    _count: {
      id: true
    }
  });
  
  // 将投票数据与作品数据合并
  const worksWithVotes = works.map(work => {
    const voteRecord = votesByWork.find(v => v.workId === work.id);
    return {
      ...work,
      periodVotes: voteRecord ? voteRecord._count.id : 0
    };
  });
  
  // 按时间段内的投票数排序
  const sortedWorks = [...worksWithVotes].sort((a, b) => b.periodVotes - a.periodVotes);
  
  // 获取投票率最高的10个作品
  const topWorks = sortedWorks.slice(0, 10);
  
  // 获取有投票的作品中投票率最低的10个作品
  const worksWithVotes2 = sortedWorks.filter(w => w.periodVotes > 0);
  const bottomWorks = [...worksWithVotes2].sort((a, b) => a.periodVotes - b.periodVotes).slice(0, 10);
  
  return {
    topWorks,
    bottomWorks
  };
}

// 辅助函数：获取不同时间段的投票对比
async function getTimeComparison(dateFilter: any) {
  // 如果没有指定日期范围，使用最近30天
  if (Object.keys(dateFilter).length === 0) {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30);
    
    dateFilter.gte = startDate;
    dateFilter.lte = endDate;
  }
  
  // 计算日期范围的中点，将时间段分为前半段和后半段
  const startDate = new Date(dateFilter.gte);
  const endDate = new Date(dateFilter.lte);
  const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  const midDate = new Date(startDate);
  midDate.setDate(startDate.getDate() + Math.floor(totalDays / 2));
  
  // 获取前半段的投票数据
  const firstHalfVotes = await prisma.voteRecord.count({
    where: {
      voteDate: {
        gte: startDate,
        lt: midDate
      }
    }
  });
  
  // 获取后半段的投票数据
  const secondHalfVotes = await prisma.voteRecord.count({
    where: {
      voteDate: {
        gte: midDate,
        lte: endDate
      }
    }
  });
  
  // 获取前半段的唯一投票用户数
  const firstHalfUsers = await prisma.voteRecord.groupBy({
    by: ['ip'],
    where: {
      voteDate: {
        gte: startDate,
        lt: midDate
      }
    }
  });
  
  // 获取后半段的唯一投票用户数
  const secondHalfUsers = await prisma.voteRecord.groupBy({
    by: ['ip'],
    where: {
      voteDate: {
        gte: midDate,
        lte: endDate
      }
    }
  });
  
  // 计算增长率
  const voteGrowthRate = firstHalfVotes > 0 ? ((secondHalfVotes - firstHalfVotes) / firstHalfVotes) * 100 : 0;
  const userGrowthRate = firstHalfUsers.length > 0 ? ((secondHalfUsers.length - firstHalfUsers.length) / firstHalfUsers.length) * 100 : 0;
  
  return {
    firstHalf: {
      startDate,
      endDate: midDate,
      votes: firstHalfVotes,
      uniqueUsers: firstHalfUsers.length
    },
    secondHalf: {
      startDate: midDate,
      endDate,
      votes: secondHalfVotes,
      uniqueUsers: secondHalfUsers.length
    },
    comparison: {
      voteGrowthRate,
      userGrowthRate
    }
  };
}