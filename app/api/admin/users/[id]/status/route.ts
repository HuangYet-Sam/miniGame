import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// 更改用户状态
export async function PUT(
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

    // 检查是否为管理员
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: "权限不足，只有管理员可以修改用户状态" },
        { status: 403 }
      );
    }

    const { id } = await params;
    const userId = parseInt(id);
    const { status } = await request.json();

    // 验证状态值
    if (!status || !['active', 'inactive', 'banned'].includes(status)) {
      return NextResponse.json(
        { error: "无效的状态值，只能是 active、inactive 或 banned" },
        { status: 400 }
      );
    }

    // 检查用户是否存在
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true
      }
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "请求的资源不存在" },
        { status: 404 }
      );
    }

    // 防止修改自己的状态
    if (session.user.id && parseInt(session.user.id) === userId) {
      return NextResponse.json(
        { error: "不能修改自己的状态" },
        { status: 400 }
      );
    }

    // 更新用户状态
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { status },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        avatar: true,
        createdAt: true,
        updatedAt: true
      }
    });

    return NextResponse.json({
      message: "用户状态更新成功",
      user: updatedUser
    });
  } catch (error) {
    console.error("更新用户状态失败:", error);
    return NextResponse.json(
      { error: "更新用户状态失败" },
      { status: 500 }
    );
  }
}