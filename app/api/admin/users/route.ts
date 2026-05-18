import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

// 获取用户列表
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
    const search = searchParams.get("search") || "";
    const role = searchParams.get("role") || "";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    
    // 构建查询条件
    const whereClause: any = {};
    
    if (search) {
      whereClause.OR = [
        { name: { contains: search } },
        { email: { contains: search } }
      ];
    }
    
    if (role && role !== "all") {
      whereClause.role = role;
    }

    // 构建排序条件
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

    // 查询用户列表
    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        status: true,
        createdAt: true,
        _count: {
          select: {
            works: true
          }
        }
      },
      orderBy,
      skip,
      take: limit
    });

    // 批量获取用户投票数（避免 N+1）
    const userIds = users.map(u => u.id);
    const voteCounts = await prisma.voteRecord.groupBy({
      by: ['userId'],
      where: { userId: { in: userIds } },
      _count: { id: true }
    });
    const voteCountMap = new Map(voteCounts.map(v => [v.userId, v._count.id]));

    // 格式化返回数据
    const formattedUsers = users.map(user => ({
      id: user.id.toString(), // 转换为字符串以匹配前端类型定义
      username: user.name || user.email.split('@')[0], // 添加username字段
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      createdAt: user.createdAt.toISOString(),
      status: user.status,
      worksCount: user._count.works,
      votesCount: voteCountMap.get(user.id) || 0
    }));

    // 获取总数
    const total = await prisma.user.count({
      where: whereClause
    });

    return NextResponse.json({
      users: formattedUsers,
      total,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error("获取用户列表失败:", error);
    return NextResponse.json(
      { error: "获取用户列表失败" },
      { status: 500 }
    );
  }
}

// 创建用户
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

    const { name, email, password, role = "user" } = await request.json();

    // 验证必要字段
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "姓名、邮箱和密码是必填项" },
        { status: 400 }
      );
    }

    // 检查邮箱是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "邮箱已被注册" },
        { status: 400 }
      );
    }

    // 导入bcrypt
    const bcrypt = require("bcryptjs");
    const hashedPassword = await bcrypt.hash(password, 10);

    // 创建用户
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role
      }
    });

    // 移除密码字段
    const { password: _, ...userWithoutPassword } = newUser;

    return NextResponse.json({
      message: "用户创建成功",
      user: userWithoutPassword
    }, { status: 201 });
  } catch (error) {
    console.error("创建用户失败:", error);
    return NextResponse.json(
      { error: "创建用户失败" },
      { status: 500 }
    );
  }
}