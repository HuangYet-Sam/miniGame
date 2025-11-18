import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { translateObjects } from "@/lib/translation-service";
import type { Locale } from "@/lib/i18n";
import { verifyJwtToken } from "@/lib/jwt";

// 验证管理员权限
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
      if (decoded && decoded.role === 'admin') {
        return { success: true, user: decoded };
      }
    }
    
    // 尝试Authorization header中的Bearer token
    const authHeader = request.headers.get('authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = await verifyJwtToken(token);
      if (decoded && decoded.role === 'admin') {
        return { success: true, user: decoded };
      }
    }
    
    return { success: false, error: '未授权访问' };
  } catch (error) {
    console.error('权限验证失败:', error);
    return { success: false, error: '权限验证失败' };
  }
}

// 获取单个作品详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 获取当前语言环境
    const { searchParams } = new URL(request.url);
    const locale = (searchParams.get("locale") as Locale) || 'zh';
    
    // 验证管理员权限
    const authResult = await verifyAdminPermission(request);
    if (!authResult.success) {
      return NextResponse.json(
        { error: locale === 'en' ? "Unauthorized access" : "未授权访问" },
        { status: 401 }
      );
    }

    const resolvedParams = await params;
    const workId = parseInt(resolvedParams.id);
    if (isNaN(workId)) {
      return NextResponse.json(
        { error: locale === 'en' ? "Invalid work ID" : "无效的作品ID" },
        { status: 400 }
      );
    }
    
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
        voteRecords: {
          select: {
            id: true,
            voteDate: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true
              }
            }
          },
          take: 50 // 限制投票记录数量
        }
      }
    });

    if (!work) {
      return NextResponse.json(
        { error: locale === 'en' ? "Work does not exist" : "作品不存在" },
        { status: 404 }
      );
    }

    // 映射数据库字段到前端期望的字段名
    const mappedWork = {
      ...work,
      coverImage: work.image, // 将数据库的 image 字段映射为前端期望的 coverImage
      author: work.user?.name || 'Unknown', // 添加 author 字段
      authorId: work.userId || 0 // 添加 authorId 字段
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
    
    return NextResponse.json({ work: translatedWork });
  } catch (error) {
    console.error("获取作品详情失败:", error);
    return NextResponse.json(
      { error: "获取作品详情失败" },
      { status: 500 }
    );
  }
}

// 更新作品信息
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 获取当前语言环境
    const { searchParams } = new URL(request.url);
    const locale = (searchParams.get("locale") as Locale) || 'zh';
    
    // 验证管理员权限
    const authResult = await verifyAdminPermission(request);
    if (!authResult.success) {
      return NextResponse.json(
        { error: locale === 'en' ? "Unauthorized access" : "未授权访问" },
        { status: 401 }
      );
    }

    const resolvedParams = await params;
    const workId = parseInt(resolvedParams.id);
    if (isNaN(workId)) {
      return NextResponse.json(
        { error: locale === 'en' ? "Invalid work ID" : "无效的作品ID" },
        { status: 400 }
      );
    }

    const workData = await request.json();
    const { 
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
      isActive,
      reviewFeedback, // 审核反馈
      authors
    } = workData;

    // 验证必要字段
    if (!title || !description || !category) {
      return NextResponse.json(
        { error: locale === 'en' ? "Title, description and category are required" : "标题、描述和分类是必填项" },
        { status: 400 }
      );
    }

    // 检查作品是否存在
    const existingWork = await prisma.work.findUnique({
      where: { id: workId },
      include: { authors: true, user: true }
    });

    if (!existingWork) {
      return NextResponse.json(
        { error: locale === 'en' ? "Work does not exist" : "作品不存在" },
        { status: 404 }
      );
    }

    // 更新作品信息
    const updatedWork = await prisma.work.update({
      where: {
        id: workId
      },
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
        isActive,
        reviewFeedback,
        // 如果提供了作者信息，则更新作者
        ...(authors && {
          authors: {
            deleteMany: {},
            create: authors.map((author: any) => ({
              name: author.name,
              role: author.role,
              teamType: author.teamType || null,
              college: author.college || null,
              className: author.className || null,
              userId: author.userId || existingWork.user?.id || existingWork.userId
            }))
          }
        })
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

    // 如果状态从pending变为approved或rejected，记录审核历史
    if (existingWork.status === "pending" && (status === "approved" || status === "rejected")) {
      // 这里可以添加审核历史记录逻辑
      // 如果数据库中有相应表结构
    }

    // 映射数据库字段到前端期望的字段名
    const mappedWork = {
      ...updatedWork,
      coverImage: updatedWork.image, // 将数据库的 image 字段映射为前端期望的 coverImage
      author: updatedWork.user?.name || 'Unknown', // 添加 author 字段
      authorId: updatedWork.userId || 0 // 添加 authorId 字段
    };

    // 如果是英文环境，翻译作品的标题和描述
    let translatedWork = mappedWork;
    if (locale === 'en') {
      try {
        translatedWork = (await translateObjects([mappedWork], ['title', 'description'], 'zh', 'en'))[0];
      } catch (error) {
        console.error('翻译作品失败:', error);
        // 翻译失败时使用映射后的数据
        translatedWork = mappedWork;
      }
    }
    
    return NextResponse.json({
      message: locale === 'en' ? "Work information updated successfully" : "作品信息更新成功",
      work: translatedWork
    });
  } catch (error) {
    console.error("更新作品信息失败:", error);
    return NextResponse.json(
      { error: "更新作品信息失败" },
      { status: 500 }
    );
  }
}

// 删除作品
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // 获取当前语言环境
    const { searchParams } = new URL(request.url);
    const locale = (searchParams.get("locale") as Locale) || 'zh';
    
    // 验证管理员权限
    const session = await auth();
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json(
        { error: locale === 'en' ? "Unauthorized access" : "未授权访问" },
        { status: 401 }
      );
    }

    const resolvedParams = await params;
    const workId = parseInt(resolvedParams.id);
    if (isNaN(workId)) {
      return NextResponse.json(
        { error: locale === 'en' ? "Invalid work ID" : "无效的作品ID" },
        { status: 400 }
      );
    }

    // 检查作品是否存在
    const existingWork = await prisma.work.findUnique({
      where: { id: workId }
    });

    if (!existingWork) {
      return NextResponse.json(
        { error: locale === 'en' ? "Work does not exist" : "作品不存在" },
        { status: 404 }
      );
    }

    // 删除作品
    await prisma.work.delete({
      where: {
        id: workId
      }
    });

    return NextResponse.json({
      message: locale === 'en' ? "Work deleted successfully" : "作品删除成功"
    });
  } catch (error) {
    console.error("删除作品失败:", error);
    return NextResponse.json(
      { error: "删除作品失败，可能存在关联数据" },
      { status: 500 }
    );
  }
}