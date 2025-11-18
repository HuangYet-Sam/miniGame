import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-server";

// 获取全部活动记录
export async function GET(request: NextRequest) {
  try {
    // 验证管理员身份
    const user = await requireAdmin();
    if (!user) {
      return NextResponse.json(
        { error: "权限不足" },
        { status: 403 }
      );
    }

    // 获取查询参数
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const type = searchParams.get('type');
    const offset = (page - 1) * limit;

    // 计算时间范围（默认获取最近30天的活动）
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activities: Array<{
      action: string;
      detail: string;
      time: string;
      type: string;
      urgent: boolean;
      createdAt: Date;
    }> = [];

    // 获取作品相关活动
    const workActivities = await prisma.work.findMany({
      where: {
        createdAt: { gte: thirtyDaysAgo }
      },
      include: {
        user: { select: { name: true } }
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset
    });

    workActivities.forEach(work => {
      activities.push({
        action: "新作品提交",
        detail: `用户 ${work.user?.name || '匿名'} 提交了作品《${work.title}》，状态：${
          work.status === 'pending' ? '等待审核' : 
          work.status === 'approved' ? '已通过' : 
          work.status === 'rejected' ? '已拒绝' : '未知'
        }`,
        time: getTimeAgo(work.createdAt),
        type: "work",
        urgent: work.status === "pending",
        createdAt: work.createdAt
      });
    });

    // 获取用户注册活动
    const userActivities = await prisma.user.findMany({
      where: {
        createdAt: { gte: thirtyDaysAgo }
      },
      orderBy: { createdAt: "desc" },
      take: Math.floor(limit / 4) // 限制用户活动数量
    });

    userActivities.forEach(user => {
      activities.push({
        action: "用户注册",
        detail: `新用户 ${user.name || user.email} 注册加入平台`,
        time: getTimeAgo(user.createdAt),
        type: "user",
        urgent: false,
        createdAt: user.createdAt
      });
    });

    // 获取投票活动
    const voteActivities = await prisma.voteRecord.findMany({
      where: {
        voteDate: { gte: thirtyDaysAgo }
      },
      include: {
        work: { select: { title: true } }
      },
      orderBy: { voteDate: "desc" },
      take: Math.floor(limit / 4) // 限制投票活动数量
    });

    voteActivities.forEach(vote => {
      activities.push({
        action: "投票活动",
        detail: `有用户为作品《${vote.work.title}》投票`,
        time: getTimeAgo(vote.voteDate),
        type: "vote",
        urgent: false,
        createdAt: vote.voteDate
      });
    });

    // 获取作品审核活动
    const reviewActivities = await prisma.workReview.findMany({
      where: {
        reviewDate: { gte: thirtyDaysAgo }
      },
      include: {
        work: { select: { title: true } },
        reviewer: { select: { name: true } }
      },
      orderBy: { reviewDate: "desc" },
      take: Math.floor(limit / 4) // 限制审核活动数量
    });

    reviewActivities.forEach(review => {
      activities.push({
        action: "作品审核",
        detail: `管理员 ${review.reviewer.name || '未知'} 审核了作品《${review.work.title}》，结果：${
          review.status === 'approved' ? '通过' : 
          review.status === 'rejected' ? '拒绝' : '待定'
        }${review.feedback ? `，评语：${review.feedback}` : ''}`,
        time: getTimeAgo(review.reviewDate),
        type: "work",
        urgent: false,
        createdAt: review.reviewDate
      });
    });

    // 按时间排序
    activities.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    // 根据类型过滤
    let filteredActivities = activities;
    if (type && type !== 'all') {
      filteredActivities = activities.filter(activity => activity.type === type);
    }

    // 移除 createdAt 字段
    const responseActivities = filteredActivities.map(({ createdAt, ...activity }) => activity);

    return NextResponse.json({
      activities: responseActivities,
      total: activities.length,
      page,
      limit,
      hasMore: activities.length === limit
    });

  } catch (error) {
    console.error("获取活动数据失败:", error);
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
    } else if (days < 30) {
      const weeks = Math.floor(days / 7);
      return `${weeks}周前`;
    } else {
      return date.toLocaleDateString('zh-CN', { 
        month: 'short', 
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  }
}