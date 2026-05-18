import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// 获取审核历史记录
export async function GET(request: Request) {
  try {
    // 验证管理员权限
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "未授权访问" },
        { status: 401 }
      );
    }

    if (session.user.role !== "admin") {
      return NextResponse.json(
        { error: "需要管理员权限" },
        { status: 403 }
      );
    }

    // 获取查询参数
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;
    const workId = searchParams.get("workId"); // 可选，按作品ID筛选
    const reviewerId = searchParams.get("reviewerId"); // 可选，按审核者ID筛选
    const status = searchParams.get("status"); // 可选，按审核状态筛选
    const startDate = searchParams.get("startDate"); // 可选，开始日期
    const endDate = searchParams.get("endDate"); // 可选，结束日期
    
    // 构建查询条件
    const whereClause: any = {};
    
    if (workId) {
      whereClause.workId = parseInt(workId);
    }
    
    if (reviewerId) {
      whereClause.reviewerId = parseInt(reviewerId);
    }
    
    if (status) {
      whereClause.status = status;
    }
    
    // 日期范围筛选
    if (startDate || endDate) {
      whereClause.reviewDate = {};
      
      if (startDate) {
        whereClause.reviewDate.gte = new Date(startDate);
      }
      
      if (endDate) {
        // 设置为当天结束时间
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        whereClause.reviewDate.lte = endDateTime;
      }
    }

    // 查询审核历史记录
    const reviews = await prisma.workReview.findMany({
      where: whereClause,
      include: {
        work: {
          select: {
            id: true,
            title: true,
            category: true,
            status: true,
            image: true
          }
        },
        reviewer: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        }
      },
      orderBy: {
        reviewDate: "desc"
      },
      skip,
      take: limit
    });

    // 获取总数
    const total = await prisma.workReview.count({
      where: whereClause
    });

    // 获取审核状态统计
    const statusStats = await prisma.workReview.groupBy({
      by: ['status'],
      _count: true
    });

    // 获取审核者统计
    const reviewerStats = await prisma.workReview.groupBy({
      by: ['reviewerId'],
      _count: true
    });

    // 获取审核者详情
    const reviewerIds = [...new Set(reviewerStats.map(item => item.reviewerId))];
    const reviewers = await prisma.user.findMany({
      where: {
        id: {
          in: reviewerIds
        }
      },
      select: {
        id: true,
        name: true,
        avatar: true
      }
    });

    // 合并审核者信息
    const reviewerDetails = reviewerStats.map(stat => {
      const reviewer = reviewers.find(r => r.id === stat.reviewerId);
      return {
        id: stat.reviewerId,
        name: reviewer?.name || "未知用户",
        avatar: reviewer?.avatar,
        count: stat._count
      };
    });

    return NextResponse.json({
      reviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      stats: {
        status: statusStats,
        reviewers: reviewerDetails
      }
    });
  } catch (error) {
    console.error("获取审核历史记录失败:", error);
    return NextResponse.json(
      { error: "获取审核历史记录失败" },
      { status: 500 }
    );
  }
}

// 获取审核统计数据
export async function POST(request: Request) {
  try {
    // 验证管理员权限
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "未授权访问" },
        { status: 401 }
      );
    }

    if (session.user.role !== "admin") {
      return NextResponse.json(
        { error: "需要管理员权限" },
        { status: 403 }
      );
    }

    const { startDate, endDate } = await request.json();
    
    // 构建日期范围
    let dateRange: any = {};
    if (startDate || endDate) {
      dateRange = {
        reviewDate: {} as any
      };
      
      if (startDate) {
        dateRange.reviewDate.gte = new Date(startDate);
      }
      
      if (endDate) {
        const endDateTime = new Date(endDate);
        endDateTime.setHours(23, 59, 59, 999);
        dateRange.reviewDate.lte = endDateTime;
      }
    }

    // 按日期统计审核数量
    const dailyStats = await prisma.$queryRaw`
      SELECT 
        DATE(reviewDate) as date,
        status,
        COUNT(*) as count
      FROM WorkReview
      WHERE reviewDate >= ${startDate ? new Date(startDate) : new Date(0)}
      AND reviewDate <= ${endDate ? new Date(endDate) : new Date()}
      GROUP BY DATE(reviewDate), status
      ORDER BY date ASC
    `;

    // 按审核者统计
    const reviewerStats = await prisma.workReview.groupBy({
      by: ['reviewerId', 'status'],
      _count: true,
      where: dateRange
    });

    // 获取审核者详情
    const reviewerIds = [...new Set(reviewerStats.map(item => item.reviewerId))];
    const reviewers = await prisma.user.findMany({
      where: {
        id: {
          in: reviewerIds
        }
      },
      select: {
        id: true,
        name: true,
        avatar: true
      }
    });

    // 合并审核者统计
    const reviewerDetails = reviewers.map(reviewer => {
      const stats = reviewerStats
        .filter(stat => stat.reviewerId === reviewer.id)
        .reduce((acc: any, stat) => {
          acc[stat.status] = stat._count;
          acc.total = (acc.total || 0) + stat._count;
          return acc;
        }, {} as any);
      
      return {
        id: reviewer.id,
        name: reviewer.name,
        avatar: reviewer.avatar,
        stats
      };
    });

    // 按分类统计
    const categoryStats = await prisma.$queryRaw`
      SELECT 
        w.category,
        wr.status,
        COUNT(*) as count
      FROM WorkReview wr
      JOIN Work w ON wr.workId = w.id
      WHERE wr.reviewDate >= ${startDate ? new Date(startDate) : new Date(0)}
      AND wr.reviewDate <= ${endDate ? new Date(endDate) : new Date()}
      GROUP BY w.category, wr.status
    `;

    return NextResponse.json({
      dailyStats,
      reviewerStats: reviewerDetails,
      categoryStats
    });
  } catch (error) {
    console.error("获取审核统计数据失败:", error);
    return NextResponse.json(
      { error: "获取审核统计数据失败" },
      { status: 500 }
    );
  }
}