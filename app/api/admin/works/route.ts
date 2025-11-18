import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { verifyJwtToken } from "@/lib/jwt";
import { translateObjects } from "@/lib/translation-service";
import type { Locale } from "@/lib/i18n";

// 权限验证函数
async function verifyAdminPermission(request: NextRequest) {
  try {
    // 首先尝试NextAuth会话验证
    const session = await auth();
    if (session?.user?.role === 'admin') {
      return { success: true, user: session.user };
    }
    
    // 如果NextAuth验证失败，尝试自定义JWT验证
    const sessionToken = request.cookies.get('next-auth.session-token');
    if (sessionToken) {
      const decoded = await verifyJwtToken(sessionToken.value);
      
      // 验证用户是否为管理员
      const user = await prisma.user.findUnique({
        where: { id: parseInt(decoded.id) },
        select: { id: true, email: true, name: true, role: true }
      });
      
      if (user?.role === 'admin') {
        return { success: true, user: user as any };
      }
    }
    
    return { success: false, error: "需要管理员权限" };
  } catch (error) {
    console.error('权限验证失败:', error);
    return { success: false, error: "权限验证失败" };
  }
}

// 获取作品列表
export async function GET(request: NextRequest) {
  try {
    // 获取当前语言环境
    const { searchParams } = new URL(request.url);
    const locale = (searchParams.get("locale") as Locale) || 'zh';
    
    // 验证管理员权限
    const authResult = await verifyAdminPermission(request);
    
    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: 403 }
      );
    }

    // 获取查询参数
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const category = searchParams.get("category") || "";
    const sortBy = searchParams.get("sortBy") || "createdAt";
    const sortOrder = searchParams.get("sortOrder") || "desc";
    
    // 构建查询条件
    const whereClause: any = {};
    
    if (search) {
      whereClause.OR = [
        { title: { contains: search } },
        { description: { contains: search } }
      ];
    }
    
    if (status && status !== "all") {
      whereClause.status = status;
    }
    
    if (category && category !== "all") {
      whereClause.category = category;
    }

    // 构建排序条件
    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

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
            voteRecords: true
          }
        }
      },
      orderBy,
      skip,
      take: limit
    });

    // 获取总数
    const total = await prisma.work.count({
      where: whereClause
    });

    // 获取全部数据的分类统计（不受筛选条件影响）
    const categoryStats = await prisma.work.groupBy({
      by: ['category'],
      _count: true
    });

    // 获取全部数据的状态统计（不受筛选条件影响）
    const statusStats = await prisma.work.groupBy({
      by: ['status'],
      _count: true
    });

    // 获取全部数据的总数（不受筛选条件影响）
    const totalAll = await prisma.work.count();

    // 添加调试日志
    console.log('作品查询统计:', {
      当前筛选条件: whereClause,
      当前页作品数: works.length,
      筛选后总数: total,
      全部作品总数: totalAll,
      状态统计: statusStats,
      分类统计: categoryStats
    });

    // 映射数据库字段到前端期望的字段名
    const mappedWorks = works.map(work => ({
      ...work,
      coverImage: work.image, // 将数据库的 image 字段映射为前端期望的 coverImage
      author: work.user?.name || 'Unknown', // 添加 author 字段
      authorId: work.userId || 0 // 添加 authorId 字段
    }));

    // 如果是英文环境，翻译作品的标题和描述
    let translatedWorks = mappedWorks;
    if (locale === 'en') {
      try {
        translatedWorks = await translateObjects(mappedWorks, ['title', 'description'], 'zh', 'en');
      } catch (error) {
        console.error('翻译作品失败:', error);
        // 翻译失败时使用原始数据
        translatedWorks = mappedWorks;
      }
    }
    
    return NextResponse.json({
      works: translatedWorks,
      pagination: {
        page,
        limit,
        total, // 当前筛选条件下的总数
        totalPages: Math.ceil(total / limit)
      },
      stats: {
        categories: categoryStats,
        statuses: statusStats,
        totalAll // 全部数据的总数
      }
    });
  } catch (error) {
    console.error("获取作品列表失败:", error);
    return NextResponse.json(
      { error: "获取作品列表失败" },
      { status: 500 }
    );
  }
}

// 创建作品
export async function POST(request: NextRequest) {
  try {
    // 获取当前语言环境
    const { searchParams } = new URL(request.url);
    const locale = (searchParams.get("locale") as Locale) || 'zh';
    
    // 验证管理员权限
    const authResult = await verifyAdminPermission(request);
    
    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: 403 }
      );
    }

    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: locale === 'en' ? "Unauthorized access" : "未授权访问" },
        { status: 401 }
      );
    }

    const workData = await request.json();
    const { 
      title, 
      description, 
      category, 
      tech, 
      authors, 
      status = "pending",
      image = "",
      year = new Date().getFullYear().toString(),
      demoUrl = "",
      videoUrl = "",
      downloadUrl = "",
      cloudUrl = "",
      cloudType = "",
      thirdPartyResources = "",
      aiResources = ""
    } = workData;

    // 验证必要字段
    if (!title || !description || !category) {
      return NextResponse.json(
        { error: "标题、描述和分类是必填项" },
        { status: 400 }
      );
    }

    // 获取用户ID（确保是数字类型）
    const userId = parseInt(session.user.id as string);
    
    if (isNaN(userId)) {
      return NextResponse.json(
        { error: "无效的用户ID" },
        { status: 400 }
      );
    }

    // 创建作品
    const newWork = await prisma.work.create({
      data: {
        title,
        description,
        category,
        tech,
        status,
        image,
        year,
        demoUrl,
        videoUrl,
        downloadUrl,
        cloudUrl,
        cloudType,
        thirdPartyResources,
        aiResources,
        isActive: true,
        submitDate: new Date().toISOString(),
        user: {
          connect: {
            id: userId
          }
        },
        authors: {
          create: authors.map((author: any) => ({
            name: author.name,
            role: author.role,
            teamType: author.teamType || null,
            college: author.college || null,
            className: author.className || null,
            userId: userId
          }))
        }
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
      }
    });

    // 映射数据库字段到前端期望的字段名
    const mappedWork = {
      ...newWork,
      coverImage: newWork.image, // 将数据库的 image 字段映射为前端期望的 coverImage
      author: newWork.user?.name || 'Unknown', // 添加 author 字段
      authorId: newWork.userId || 0 // 添加 authorId 字段
    };

    // 如果是英文环境，翻译作品的标题和描述
    let translatedWork = mappedWork;
    if (locale === 'en') {
      try {
        const { translateObjects } = await import('@/lib/translation-service');
        translatedWork = (await translateObjects([mappedWork], ['title', 'description'], 'zh', 'en'))[0];
      } catch (error) {
        console.error('翻译作品失败:', error);
        // 翻译失败时使用映射后的数据
        translatedWork = mappedWork;
      }
    }
    
    return NextResponse.json({
      message: "作品创建成功",
      work: translatedWork
    }, { status: 201 });
  } catch (error) {
    console.error("创建作品失败:", error);
    return NextResponse.json(
      { error: "创建作品失败" },
      { status: 500 }
    );
  }
}