import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUserFromRequest } from "@/lib/auth-server";

export async function GET(request: NextRequest) {
  try {
    // 检查用户是否已登录
    const userData = await getUserFromRequest(request);
    
    if (!userData || !userData.id) {
      return NextResponse.json(
        { error: "未授权访问" },
        { status: 401 }
      );
    }
    
    // 获取查询参数
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "all";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const sort = searchParams.get("sort") || "newest";
    
    // 计算分页参数
    const skip = (page - 1) * limit;
    
    // 构建查询条件
    const where: any = {
      userId: Number(userData.id) // 只查询当前用户的作品，确保是数字类型
    };
    
    // 根据状态筛选
    if (status !== "all") {
      where.status = status;
    }
    
    // 构建排序条件
    let orderBy: any = {};
    switch (sort) {
      case "newest":
        orderBy = { createdAt: "desc" };
        break;
      case "oldest":
        orderBy = { createdAt: "asc" };
        break;
      case "popular":
        orderBy = { views: "desc" };
        break;
      case "votes":
        orderBy = { votes: "desc" };
        break;
      default:
        orderBy = { createdAt: "desc" };
    }
    
    // 查询作品
    const works = await prisma.work.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        authors: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        }
      },
    });
    
    // 格式化作品数据
    const formattedWorks = works.map((work) => {
      // 格式化作者信息
      const authors = work.authors.map((author) => ({
        id: author.id,
        name: author.name || "未知用户",
        role: author.role,
        workId: work.id
      }));
      
      // 返回格式化后的作品
      return {
        ...work,
        authors,
      };
    });
    
    // 获取总数量
    const total = await prisma.work.count({ where });
    
    // 计算是否有更多数据
    const hasMore = skip + works.length < total;
    
    // 返回结果
    return NextResponse.json({
      works: formattedWorks,
      total,
      hasMore,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("获取我的作品失败:", error);
    return NextResponse.json(
      { error: "获取我的作品失败", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}