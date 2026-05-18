import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// 获取待审核作品列表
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
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;
    const filter = searchParams.get("filter") || "all"; // all, today, week
    
    // 构建查询条件
    let dateFilter = {};
    const now = new Date();
    
    if (filter === "today") {
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      dateFilter = {
        createdAt: {
          gte: today
        }
      };
    } else if (filter === "week") {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - now.getDay());
      dateFilter = {
        createdAt: {
          gte: weekStart
        }
      };
    }

    // 查询待审核作品
    const works = await prisma.work.findMany({
      where: {
        status: "pending",
        ...dateFilter
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        authors: true
      },
      orderBy: {
        createdAt: "desc"
      },
      skip,
      take: limit
    });

    // 获取总数
    const total = await prisma.work.count({
      where: {
        status: "pending",
        ...dateFilter
      }
    });

    return NextResponse.json({
      works,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("获取待审核作品失败:", error);
    return NextResponse.json(
      { error: "获取待审核作品失败" },
      { status: 500 }
    );
  }
} 