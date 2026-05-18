import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// 获取作品详情（用于审核）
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
    const workId = parseInt(resolvedParams.id);
    
    // 查询作品详情
    const work = await prisma.work.findUnique({
      where: {
        id: workId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        authors: true,
        // 添加审核历史记录查询
        workReviews: {
          include: {
            reviewer: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          },
          orderBy: {
            reviewDate: 'desc'
          }
        }
      }
    });

    if (!work) {
      return NextResponse.json(
        { error: "作品不存在" },
        { status: 404 }
      );
    }

    return NextResponse.json({ work });
  } catch (error) {
    console.error("获取作品详情失败:", error);
    return NextResponse.json(
      { error: "获取作品详情失败" },
      { status: 500 }
    );
  }
}

// 提交审核结果
export async function POST(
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
    const workId = parseInt(resolvedParams.id);
    const { status, feedback, isActive = true } = await request.json();

    // 验证状态
    if (!["approved", "rejected"].includes(status)) {
      return NextResponse.json(
        { error: "无效的审核状态" },
        { status: 400 }
      );
    }

    // 查询作品是否存在
    const existingWork = await prisma.work.findUnique({
      where: {
        id: workId
      }
    });

    if (!existingWork) {
      return NextResponse.json(
        { error: "作品不存在" },
        { status: 404 }
      );
    }

    // 获取审核者ID（确保是数字类型）
    const reviewerId = parseInt(session.user.id as string);
    
    if (isNaN(reviewerId)) {
      return NextResponse.json(
        { error: "无效的审核者ID" },
        { status: 400 }
      );
    }

    // 使用事务确保数据一致性
    const result = await prisma.$transaction(async (tx) => {
      // 更新作品状态和审核反馈
      const updatedWork = await tx.work.update({
        where: {
          id: workId
        },
        data: {
          status,
          reviewFeedback: feedback, // 存储审核反馈
          isActive: status === "approved" ? isActive : false // 只有通过的作品才能设置为活跃
        }
      });

      // 记录审核历史
      const workReview = await tx.workReview.create({
        data: {
          workId,
          reviewerId,
          status,
          feedback,
          reviewDate: new Date()
        },
        include: {
          reviewer: {
            select: {
              id: true,
              name: true,
              email: true
            }
          }
        }
      });

      return { updatedWork, workReview };
    });

    return NextResponse.json({
      success: true,
      message: status === "approved" ? "作品已通过审核" : "作品已被拒绝",
      work: result.updatedWork,
      review: result.workReview
    });
  } catch (error) {
    console.error("审核作品失败:", error);
    return NextResponse.json(
      { error: "审核作品失败" },
      { status: 500 }
    );
  }
}