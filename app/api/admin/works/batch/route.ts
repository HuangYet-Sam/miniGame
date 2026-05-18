import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// 批量操作作品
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

    const { action, workIds, data } = await request.json();

    if (!Array.isArray(workIds) || workIds.length === 0) {
      return NextResponse.json(
        { error: "请提供有效的作品ID列表" },
        { status: 400 }
      );
    }

    // 将字符串ID转换为数字
    const numericWorkIds = workIds.map(id => parseInt(id)).filter(id => !isNaN(id));

    if (numericWorkIds.length === 0) {
      return NextResponse.json(
        { error: "提供的作品ID列表无效" },
        { status: 400 }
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

    let result;
    const feedback = data?.feedback || "";

    switch (action) {
      case "approve":
        // 批量通过审核
        await prisma.$transaction(async (tx) => {
          // 更新作品状态
          result = await tx.work.updateMany({
            where: {
              id: { in: numericWorkIds },
              status: "pending" // 只能批量审核待审核的作品
            },
            data: {
              status: "approved",
              reviewFeedback: feedback || "批量审核通过",
              isActive: data?.isActive !== false // 默认为true，除非明确设置为false
            }
          });

          // 为每个作品创建审核历史记录
          if (result.count > 0) {
            // 获取已更新的作品
            const updatedWorks = await tx.work.findMany({
              where: {
                id: { in: numericWorkIds },
                status: "approved"
              },
              select: { id: true }
            });

            // 批量创建审核历史记录
            await tx.workReview.createMany({
              data: updatedWorks.map(work => ({
                workId: work.id,
                reviewerId,
                status: "approved",
                feedback: feedback || "批量审核通过",
                reviewDate: new Date()
              }))
            });
          }
        });
        break;

      case "reject":
        // 批量拒绝
        await prisma.$transaction(async (tx) => {
          // 更新作品状态
          result = await tx.work.updateMany({
            where: {
              id: { in: numericWorkIds },
              status: "pending" // 只能批量审核待审核的作品
            },
            data: {
              status: "rejected",
              reviewFeedback: feedback || "批量审核不通过"
            }
          });

          // 为每个作品创建审核历史记录
          if (result.count > 0) {
            // 获取已更新的作品
            const updatedWorks = await tx.work.findMany({
              where: {
                id: { in: numericWorkIds },
                status: "rejected"
              },
              select: { id: true }
            });

            // 批量创建审核历史记录
            await tx.workReview.createMany({
              data: updatedWorks.map(work => ({
                workId: work.id,
                reviewerId,
                status: "rejected",
                feedback: feedback || "批量审核不通过",
                reviewDate: new Date()
              }))
            });
          }
        });
        break;

      case "delete":
        // 批量删除
        result = await prisma.work.deleteMany({
          where: {
            id: { in: numericWorkIds }
          }
        });
        break;

      case "setCategory":
        // 批量设置分类
        if (!data?.category) {
          return NextResponse.json(
            { error: "请提供有效的分类" },
            { status: 400 }
          );
        }
        result = await prisma.work.updateMany({
          where: {
            id: { in: numericWorkIds }
          },
          data: {
            category: data.category
          }
        });
        break;

      case "setActive":
        // 批量设置活跃状态
        result = await prisma.work.updateMany({
          where: {
            id: { in: numericWorkIds }
          },
          data: {
            isActive: data?.isActive === false ? false : true
          }
        });
        break;

      default:
        return NextResponse.json(
          { error: "不支持的操作类型" },
          { status: 400 }
        );
    }

    return NextResponse.json({
      message: `批量${action === "approve" ? "审核通过" : action === "reject" ? "审核拒绝" : action === "delete" ? "删除" : action === "setCategory" ? "设置分类" : "设置活跃状态"}成功`,
      count: result?.count || 0,
      action,
      workIds: numericWorkIds
    });
  } catch (error) {
    console.error("批量操作作品失败:", error);
    return NextResponse.json(
      { error: "批量操作作品失败" },
      { status: 500 }
    );
  }
}

// 导出作品数据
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
    const format = searchParams.get("format") || "json"; // json 或 csv
    const status = searchParams.get("status") || "all";
    const category = searchParams.get("category") || "all";
    
    // 构建查询条件
    const whereClause: any = {};
    
    if (status && status !== "all") {
      whereClause.status = status;
    }
    
    if (category && category !== "all") {
      whereClause.category = category;
    }

    // 查询作品列表
    const works = await prisma.work.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        authors: true,
        _count: {
          select: {
            voteRecords: true,
            workReviews: true // 添加审核记录计数
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    if (format === "csv") {
      // 生成CSV格式
      const headers = ["ID", "标题", "分类", "状态", "创建日期", "提交日期", "投票数", "审核次数", "审核反馈", "作者", "团队成员"];
      const rows = works.map(work => [
        work.id,
        work.title,
        work.category,
        work.status,
        work.createdAt.toISOString(),
        work.submitDate,
        work._count.voteRecords,
        work._count.workReviews,
        work.reviewFeedback || "",
        work.user?.name || "",
        work.authors.map(a => a.name).join(", ")
      ]);
      
      // 构建CSV内容
      const csvContent = [
        headers.join(","),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(","))
      ].join("\n");
      
      // 返回CSV响应
      return new NextResponse(csvContent, {
        headers: {
          "Content-Type": "text/csv",
          "Content-Disposition": `attachment; filename="works_export_${new Date().toISOString().split("T")[0]}.csv"`
        }
      });
    }

    // 默认返回JSON格式
    return NextResponse.json({ works });
  } catch (error) {
    console.error("导出作品数据失败:", error);
    return NextResponse.json(
      { error: "导出作品数据失败" },
      { status: 500 }
    );
  }
} 