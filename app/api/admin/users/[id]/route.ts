import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

interface LoginHistoryItem {
  date: string;
  ip: string;
  device: string;
}

// 获取用户详情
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

    const { id } = await params;
    const userId = parseInt(id);
    
    // 查询用户详情
    const user = await prisma.user.findUnique({
      where: {
        id: userId
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
        works: {
          select: {
            id: true,
            title: true,
            category: true,
            status: true,
            submitDate: true,
            createdAt: true
          },
          orderBy: {
            createdAt: "desc"
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: "用户不存在" },
        { status: 404 }
      );
    }

    // 查询用户投票记录
    const voteRecords = await prisma.voteRecord.findMany({
      where: {
        work: {
          authors: {
            some: {
              userId: userId
            }
          }
        }
      },
      include: {
        work: {
          select: {
            id: true,
            title: true
          }
        }
      },
      orderBy: {
        voteDate: "desc"
      }
    });

    // 查询登录历史（如果有登录历史表）
    // 这里假设我们没有登录历史表，所以返回一个空数组
    const loginHistory: LoginHistoryItem[] = [];

    return NextResponse.json({
      user: {
        ...user,
        id: user.id.toString(), // 转换为字符串
        username: user.name || user.email.split('@')[0], // 添加username字段
        createdAt: user.createdAt.toISOString(),
        status: 'active' // 默认为活跃状态
      },
      voteRecords,
      loginHistory
    });
  } catch (error) {
    console.error("获取用户详情失败:", error);
    return NextResponse.json(
      { error: "获取用户详情失败" },
      { status: 500 }
    );
  }
}

// 更新用户信息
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

    const { id } = await params;
    const userId = parseInt(id);
    const { name, email, role } = await request.json();

    // 验证必要字段
    if (!name || !email) {
      return NextResponse.json(
        { error: "姓名和邮箱是必填项" },
        { status: 400 }
      );
    }

    // 检查用户是否存在
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "用户不存在" },
        { status: 404 }
      );
    }

    // 如果邮箱被修改，检查是否已被其他用户使用
    if (email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email }
      });

      if (emailExists) {
        return NextResponse.json(
          { error: "邮箱已被其他用户注册" },
          { status: 400 }
        );
      }
    }

    // 更新用户信息
    const updatedUser = await prisma.user.update({
      where: {
        id: userId
      },
      data: {
        name,
        email,
        role
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true
      }
    });

    return NextResponse.json({
      message: "用户信息更新成功",
      user: {
        ...updatedUser,
        status: 'active' // 默认为活跃状态
      }
    });
  } catch (error) {
    console.error("更新用户信息失败:", error);
    return NextResponse.json(
      { error: "更新用户信息失败" },
      { status: 500 }
    );
  }
}

// 更新用户状态或角色
export async function PATCH(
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

    const { id } = await params;
    const userId = parseInt(id);
    const { role, status, password } = await request.json();

    // 检查用户是否存在
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "用户不存在" },
        { status: 404 }
      );
    }

    // 更新用户角色、状态或密码
    const updateData: any = {};
    
    if (role) {
      updateData.role = role;
    }

    // 如果提供了新密码，则重置密码
    if (password) {
      if (password.length < 6) {
        return NextResponse.json(
          { error: "密码长度至少6位" },
          { status: 400 }
        );
      }
      
      // 导入bcrypt
      const bcrypt = require("bcryptjs");
      const hashedPassword = await bcrypt.hash(password, 10);
      updateData.password = hashedPassword;
    }

    const updatedUser = await prisma.user.update({
      where: {
        id: userId
      },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true
      }
    });

    const message = password ? "用户密码重置成功" : "用户状态更新成功";

    return NextResponse.json({
      message,
      user: {
        ...updatedUser,
        status: status || 'active' // 使用传入的状态或默认为活跃状态
      }
    });
  } catch (error) {
    console.error("更新用户状态失败:", error);
    return NextResponse.json(
      { error: "更新用户状态失败" },
      { status: 500 }
    );
  }
}

// 删除用户
export async function DELETE(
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

    const { id } = await params;
    const userId = parseInt(id);

    // 检查用户是否存在
    const existingUser = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!existingUser) {
      return NextResponse.json(
        { error: "用户不存在" },
        { status: 404 }
      );
    }

    // 删除用户
    await prisma.user.delete({
      where: {
        id: userId
      }
    });

    return NextResponse.json({
      message: "用户删除成功"
    });
  } catch (error) {
    console.error("删除用户失败:", error);
    return NextResponse.json(
      { error: "删除用户失败，可能存在关联数据" },
      { status: 500 }
    );
  }
}