import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-server";

// 获取管理控制台仪表板数据
export async function GET(request: NextRequest) {
  try {
    // 验证管理员身份
    const user = await requireAdmin();
    if (!user) {
      return NextResponse.json({ error: '权限不足' }, { status: 403 });
    }

    // 获取时间范围参数
    const { searchParams } = new URL(request.url);
    const range = searchParams.get('range') || '30d';
    
    // 计算时间范围
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    let periodStart: Date;
    let previousPeriodStart: Date;
    
    switch (range) {
      case '7d':
        periodStart = new Date(today);
        periodStart.setDate(periodStart.getDate() - 7);
        previousPeriodStart = new Date(periodStart);
        previousPeriodStart.setDate(previousPeriodStart.getDate() - 7);
        break;
      case '90d':
        periodStart = new Date(today);
        periodStart.setDate(periodStart.getDate() - 90);
        previousPeriodStart = new Date(periodStart);
        previousPeriodStart.setDate(previousPeriodStart.getDate() - 90);
        break;
      case '365d':
        periodStart = new Date(today);
        periodStart.setDate(periodStart.getDate() - 365);
        previousPeriodStart = new Date(periodStart);
        previousPeriodStart.setDate(previousPeriodStart.getDate() - 365);
        break;
      case 'all':
        // 全部时间，从最早的数据开始
        periodStart = new Date('2020-01-01'); // 设置一个足够早的时间
        previousPeriodStart = new Date('2020-01-01');
        break;
      default: // 30d
        periodStart = new Date(today);
        periodStart.setDate(periodStart.getDate() - 30);
        previousPeriodStart = new Date(periodStart);
        previousPeriodStart.setDate(previousPeriodStart.getDate() - 30);
        break;
    }

    // === 期间统计数据 ===
    
    // 1. 新增作品统计
    const newWorksCount = await prisma.work.count({
      where: { createdAt: { gte: periodStart } }
    });
    const previousNewWorksCount = await prisma.work.count({
      where: { 
        createdAt: { 
          gte: previousPeriodStart, 
          lt: periodStart 
        } 
      }
    });

    // 2. 新增用户统计
    const newUsersCount = await prisma.user.count({
      where: { createdAt: { gte: periodStart } }
    });
    const previousNewUsersCount = await prisma.user.count({
      where: { 
        createdAt: { 
          gte: previousPeriodStart, 
          lt: periodStart 
        } 
      }
    });

    // 3. 新增投票统计
    const newVotesCount = await prisma.voteRecord.count({
      where: { voteDate: { gte: periodStart } }
    });
    const previousNewVotesCount = await prisma.voteRecord.count({
      where: { 
        voteDate: { 
          gte: previousPeriodStart, 
          lt: periodStart 
        } 
      }
    });

    // 4. 新增浏览量统计（暂时设为0，等数据表稳定后再启用）
    let newViews = 0;
    let previousNewViews = 0;
    
    try {
      // @ts-ignore - 新表可能还未完全同步
      newViews = await prisma.viewRecord.count({
        where: { viewDate: { gte: periodStart } }
      });
      // @ts-ignore
      previousNewViews = await prisma.viewRecord.count({
        where: { 
          viewDate: { 
            gte: previousPeriodStart, 
            lt: periodStart 
          } 
        }
      });
    } catch (error) {
      console.log('ViewRecord表查询失败，使用默认值0:', error);
    }

    // 5. 新增播放量统计（暂时设为0，等数据表稳定后再启用）
    let newPlays = 0;
    let previousNewPlays = 0;
    
    try {
      // @ts-ignore - 新表可能还未完全同步
      newPlays = await prisma.playRecord.count({
        where: { playDate: { gte: periodStart } }
      });
      // @ts-ignore
      previousNewPlays = await prisma.playRecord.count({
        where: { 
          playDate: { 
            gte: previousPeriodStart, 
            lt: periodStart 
          } 
        }
      });
    } catch (error) {
      console.log('PlayRecord表查询失败，使用默认值0:', error);
    }

    // === 系统总数据 ===
    
    // 1. 作品总数
    const totalWorks = await prisma.work.count();
    
    // 2. 待审核作品
    const pendingWorks = await prisma.work.count({
      where: { status: "pending" }
    });

    // 3. 用户总数
    const totalUsers = await prisma.user.count();

    // 4. 投票总数
    const totalVotes = await prisma.voteRecord.count();

    // 5. 总浏览量
    const totalViewsResult = await prisma.work.aggregate({
      _sum: { views: true }
    });
    const totalViews = totalViewsResult._sum.views || 0;

    // 6. 总播放量
    const totalPlaysResult = await prisma.work.aggregate({
      _sum: { plays: true }
    });
    const totalPlays = totalPlaysResult._sum.plays || 0;

    // 计算变化百分比
    const calculateChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? "+100%" : "0%";
      const change = ((current - previous) / previous) * 100;
      return change >= 0 ? `+${change.toFixed(1)}%` : `${change.toFixed(1)}%`;
    };

    // 构建期间统计数据
    const periodStats = [
      {
        label: "新增作品",
        value: newWorksCount.toString(),
        change: calculateChange(newWorksCount, previousNewWorksCount),
        trend: newWorksCount >= previousNewWorksCount ? "up" : "down",
        link: "/admin/works"
      },
      {
        label: "新增用户",
        value: newUsersCount.toString(),
        change: calculateChange(newUsersCount, previousNewUsersCount),
        trend: newUsersCount >= previousNewUsersCount ? "up" : "down",
        link: "/admin/users"
      },
      {
        label: "新增投票",
        value: newVotesCount.toString(),
        change: calculateChange(newVotesCount, previousNewVotesCount),
        trend: newVotesCount >= previousNewVotesCount ? "up" : "down",
        link: "/admin/voting"
      },
      {
        label: "新增浏览",
        value: newViews.toString(),
        change: calculateChange(newViews, previousNewViews),
        trend: newViews >= previousNewViews ? "up" : "down",
        link: "/admin/analytics"
      },
      {
        label: "新增播放",
        value: newPlays.toString(),
        change: calculateChange(newPlays, previousNewPlays),
        trend: newPlays >= previousNewPlays ? "up" : "down",
        link: "/admin/analytics"
      },
      {
        label: "待审核作品",
        value: pendingWorks.toString(),
        change: pendingWorks > 5 ? "高" : pendingWorks > 0 ? "正常" : "无",
        trend: pendingWorks > 5 ? "down" : "neutral",
        link: "/admin/works/pending"
      }
    ];

    // 计算总数的历史对比（前一个周期的总数）
    const previousTotalWorks = await prisma.work.count({
      where: { createdAt: { lt: periodStart } }
    });
    const previousTotalUsers = await prisma.user.count({
      where: { createdAt: { lt: periodStart } }
    });
    const previousTotalVotes = await prisma.voteRecord.count({
      where: { voteDate: { lt: periodStart } }
    });

    // 构建总数统计数据（包含变化趋势）
    const totalStats = [
      {
        label: "作品总数",
        value: totalWorks.toString(),
        change: calculateChange(totalWorks, previousTotalWorks),
        trend: totalWorks >= previousTotalWorks ? "up" : "down",
        link: "/admin/works"
      },
      {
        label: "待审核作品",
        value: pendingWorks.toString(),
        change: pendingWorks > 5 ? "高" : pendingWorks > 0 ? "正常" : "无",
        trend: pendingWorks > 5 ? "down" : "neutral",
        link: "/admin/works/pending"
      },
      {
        label: "用户总数",
        value: totalUsers.toString(),
        change: calculateChange(totalUsers, previousTotalUsers),
        trend: totalUsers >= previousTotalUsers ? "up" : "down",
        link: "/admin/users"
      },
      {
        label: "投票总数",
        value: totalVotes.toString(),
        change: calculateChange(totalVotes, previousTotalVotes),
        trend: totalVotes >= previousTotalVotes ? "up" : "down",
        link: "/admin/voting"
      },
      {
        label: "总浏览量",
        value: totalViews.toString(),
        change: "无历史记录",
        trend: "neutral",
        link: "/admin/analytics"
      },
      {
        label: "总播放量",
        value: totalPlays.toString(),
        change: "无历史记录",
        trend: "neutral",
        link: "/admin/analytics"
      }
    ];

    // === 最近活动记录 ===
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const recentActivities: Array<{
      action: string;
      detail: string;
      time: string;
      type: string;
      urgent: boolean;
      createdAt: Date;
    }> = [];

    // 最近的作品提交
    const recentWorks = await prisma.work.findMany({
      where: {
        createdAt: { gte: weekAgo }
      },
      include: {
        user: { select: { name: true } }
      },
      orderBy: { createdAt: "desc" },
      take: 5
    });

    recentWorks.forEach(work => {
      const timeAgo = getTimeAgo(work.createdAt);
      recentActivities.push({
        action: "新作品提交",
        detail: `《${work.title}》${work.status === "pending" ? "等待审核" : "已处理"}`,
        time: timeAgo,
        type: "work",
        urgent: work.status === "pending",
        createdAt: work.createdAt
      });
    });

    // 最近的用户注册
    const recentUsers = await prisma.user.findMany({
      where: {
        createdAt: { gte: weekAgo }
      },
      orderBy: { createdAt: "desc" },
      take: 3
    });

    recentUsers.forEach(user => {
      const timeAgo = getTimeAgo(user.createdAt);
      recentActivities.push({
        action: "用户注册",
        detail: `${user.name || "新用户"}加入平台`,
        time: timeAgo,
        type: "user",
        urgent: false,
        createdAt: user.createdAt
      });
    });

    // 最近的投票活动
    const recentVotes = await prisma.voteRecord.findMany({
      where: {
        voteDate: { gte: weekAgo }
      },
      include: {
        work: { select: { title: true } }
      },
      orderBy: { voteDate: "desc" },
      take: 3
    });

    recentVotes.forEach(vote => {
      const timeAgo = getTimeAgo(vote.voteDate);
      recentActivities.push({
        action: "投票活动",
        detail: `《${vote.work.title}》获得新投票`,
        time: timeAgo,
        type: "vote",
        urgent: false,
        createdAt: vote.voteDate
      });
    });

    // 最近的作品审核
    const recentReviews = await prisma.workReview.findMany({
      where: {
        reviewDate: { gte: weekAgo }
      },
      include: {
        work: { select: { title: true } }
      },
      orderBy: { reviewDate: "desc" },
      take: 3
    });

    recentReviews.forEach(review => {
      const timeAgo = getTimeAgo(review.reviewDate);
      recentActivities.push({
        action: "作品审核",
        detail: `《${review.work.title}》审核${review.status === "approved" ? "通过" : "未通过"}`,
        time: timeAgo,
        type: "work",
        urgent: false,
        createdAt: review.reviewDate
      });
    });

    // 按时间排序活动
    recentActivities.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    // 系统状态
    const systemStatus = {
      uptime: "99.9%",
      security: "良好",
      lastUpdate: now.toISOString()
    };

    // === 作品类型分布 ===
    // 根据时间范围过滤作品
    const workCategoryWhereClause = range === 'all' ? {} : { createdAt: { gte: periodStart } };
    const workCategoryStats = await prisma.work.groupBy({
      by: ['category'],
      where: workCategoryWhereClause,
      _count: { _all: true }
    });

    // === 作品Top榜 ===
    // 根据时间范围过滤作品（显示所有作品，不限制isActive状态）
    const topWorksWhereClause = range === 'all' 
      ? {} 
      : { createdAt: { gte: periodStart } };
    const topWorks = await prisma.work.findMany({
      where: topWorksWhereClause,
      orderBy: { votes: 'desc' },
      take: 10,
      select: { 
        id: true, 
        title: true, 
        votes: true, 
        views: true, 
        plays: true, 
        category: true, 
        image: true, 
        user: { select: { name: true, avatar: true } } 
      }
    });

    // === 投票Top榜 ===
    const topVotedWorks = await prisma.work.findMany({
      where: topWorksWhereClause,
      orderBy: { votes: 'desc' },
      take: 10,
      select: { 
        id: true, 
        title: true, 
        votes: true, 
        views: true, 
        plays: true, 
        category: true, 
        image: true, 
        user: { select: { name: true, avatar: true } } 
      }
    });

    // === 作品审核效率 ===
    const reviewStatusStats = await prisma.work.groupBy({
      by: ['status'],
      where: workCategoryWhereClause,
      _count: { _all: true }
    });

    // === 投票日历热力 ===
    const voteHeatRaw = await prisma.voteRecord.findMany({
      where: { voteDate: { gte: new Date(Date.now() - 1000*60*60*24*30) } },
      select: { voteDate: true }
    });
    // 统计每天投票数
    const voteHeatMap: Record<string, number> = {};
    voteHeatRaw.forEach(v => {
      const d = v.voteDate.toISOString().slice(0,10);
      voteHeatMap[d] = (voteHeatMap[d]||0)+1;
    });

    // 处理作品数据，确保有默认值
    const processedTopWorks = topWorks.map(work => ({
      ...work,
      votes: work.votes || 0,
      views: work.views || 0,
      plays: work.plays || 0,
      category: work.category || '未分类'
    }));

    const processedTopVotedWorks = topVotedWorks.map(work => ({
      ...work,
      votes: work.votes || 0,
      views: work.views || 0,
      plays: work.plays || 0,
      category: work.category || '未分类'
    }));

    return NextResponse.json({
      periodStats,
      totalStats,
      recentActivities: recentActivities.slice(0, 10), // 只返回最近10条
      systemStatus,
      workCategoryStats,
      topWorks: processedTopWorks,
      topVotedWorks: processedTopVotedWorks,
      reviewStatusStats,
      voteHeatMap
    });

  } catch (error) {
    console.error("获取仪表板数据失败:", error);
    return NextResponse.json(
      { error: "服务器内部错误" },
      { status: 500 }
    );
  }
}

// 辅助函数：计算相对时间
function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return "刚刚";
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}分钟前`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours}小时前`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    if (days < 7) {
      return `${days}天前`;
    } else {
      return date.toLocaleDateString('zh-CN', { 
        month: 'short', 
        day: 'numeric' 
      });
    }
  }
}