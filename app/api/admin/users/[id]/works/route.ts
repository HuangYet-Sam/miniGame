import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// 获取用户作品列表
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const resolvedParams = await params;
    const userId = parseInt(resolvedParams.id);
    
    if (isNaN(userId)) {
      return NextResponse.json(
        { error: "无效的用户ID" },
        { status: 400 }
      );
    }
    
    // 查询用户是否存在
    const user = await prisma.user.findUnique({
      where: {
        id: userId
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: "用户不存在" },
        { status: 404 }
      );
    }

    // 查询用户的作品列表
    const works = await prisma.work.findMany({
      where: {
        userId: userId
      },
      include: {
        authors: true,
        _count: {
          select: {
            voteRecords: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    // 映射作品数据，确保字段名称与前端期望一致
    const mappedWorks = works.map(work => ({
      id: work.id.toString(),
      title: work.title,
      description: work.description,
      category: work.category,
      status: work.status,
      createdAt: work.createdAt.toISOString(),
      submitDate: work.submitDate,
      views: work.views || 0,
      votes: work.votes || 0,
      likes: work._count.voteRecords || 0, // 使用投票数作为点赞数
      authors: work.authors,
      tech: work.tech,
      image: work.image,
      year: work.year,
      demoUrl: work.demoUrl,
      videoUrl: work.videoUrl,
      downloadUrl: work.downloadUrl,
      cloudUrl: work.cloudUrl,
      cloudType: work.cloudType,
      thirdPartyResources: work.thirdPartyResources,
      aiResources: work.aiResources,
      isActive: work.isActive,
      reviewFeedback: work.reviewFeedback
    }));

    return NextResponse.json({
      works: mappedWorks,
      total: works.length
    });
  } catch (error) {
    console.error("获取用户作品失败:", error);
    return NextResponse.json(
      { error: "获取用户作品失败" },
      { status: 500 }
    );
  }
}