import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { User } from "@prisma/client";
import { translateObjects, Locale } from "@/lib/translation-service";
import { autoTranslateData } from "@/lib/auto-translation-middleware";
import { getUserFromRequest } from "@/lib/auth-server";

// 定义Author类型
interface Author {
  id: number;
  name: string;
  role: string;
  teamType?: string | null;
  college?: string | null;
  className?: string | null;
  workId: number;
  email: string | null;
  avatar: string | null;
}

// 获取作品列表
export async function GET(request: NextRequest) {
  // 获取当前语言
  const { searchParams } = new URL(request.url);
  const locale = (searchParams.get("locale") || "zh") as Locale;
  try {
    // 获取查询参数
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "all";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const sort = searchParams.get("sort") || "newest";
    const userOnly = searchParams.get("user") === "true";
    const isActiveParam = searchParams.get("isActive");
    const category = searchParams.get("category");
    const year = searchParams.get("year");
    const search = searchParams.get("search");
    const offset = parseInt(searchParams.get("offset") || "0");
    const getYears = searchParams.get("getYears") === "true"; // 新增：是否只获取年份列表
    
    // 如果只是获取年份列表
    if (getYears) {
      try {
        // 构建基础查询条件
        const where: any = {};
        if (isActiveParam !== null) {
          where.isActive = isActiveParam === '1' ? true : false;
        }
        if (status !== "all") {
          where.status = status;
        }
        
        // 查询所有符合条件的作品的年份
        const works = await prisma.work.findMany({
          where,
          select: {
            year: true
          },
          distinct: ['year'] as any,
          orderBy: {
            year: 'desc'
          }
        });
        
        // 提取唯一的年份并过滤掉空值
        const years = works
          .map(work => work.year)
          .filter((year): year is string => year !== null && year !== undefined && year !== '');
        
        return NextResponse.json({
          years: Array.from(new Set(years)).sort((a, b) => parseInt(b) - parseInt(a))
        });
      } catch (error) {
        console.error("获取年份列表失败:", error);
        return NextResponse.json(
          { error: "获取年份列表失败", years: [] },
          { status: 500 }
        );
      }
    }
    
    // 计算分页参数
    const skip = offset || (page - 1) * limit;
    
    // 获取用户信息
    let userId: number | undefined;
    
    if (userOnly) {
      // 检查用户是否已登录
      const user = await getUserFromRequest(request);
      if (!user) {
        return NextResponse.json(
          { error: "未授权访问" },
          { status: 401 }
        );
      }
      userId = Number(user.id); // 确保userId是数字类型
    }
    
    // 构建查询条件
    const where: any = {};
    
    // 根据状态筛选
    if (status !== "all") {
      where.status = status;
    }
    
    // 根据 isActive 参数筛选
    if (isActiveParam !== null) {
      where.isActive = isActiveParam === '1' ? true : false;
    }
    
    // 根据类别筛选
    if (category && category !== 'all') {
      where.category = category;
    }
    
    // 根据年份筛选
    if (year && year !== 'all') {
      where.year = year;
    }
    
    // 根据搜索关键词筛选
    if (search) {
      where.title = {
        contains: search
      };
    }
    
    // 如果是获取当前用户的作品
    if (userOnly && userId) {
      // 直接使用userId字段筛选
      where.userId = userId;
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
    
    // 查询作品（使用 include 一次性获取关联数据，避免 N+1 查询）
    const [works, total] = await Promise.all([
      prisma.work.findMany({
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
          },
          _count: {
            select: {
              voteRecords: true,
              viewRecords: true,
              playRecords: true
            }
          }
        },
      }),
      prisma.work.count({ where }),
    ])
    
    // 获取当前分页作品的投票数排名（仅查询已通过且激活的作品）
    const voteRankings: Record<number, number> = {};
    if (works.length > 0) {
      const allWorks = await prisma.work.findMany({
        where: {
          status: "approved",
          isActive: true,
        },
        select: {
          id: true,
          votes: true
        },
        orderBy: {
          votes: 'desc'
        }
      });
      
      let currentRank = 1;
      let previousVotes: number | null = null;
      
      allWorks.forEach((work, index) => {
        if (previousVotes !== null && work.votes < previousVotes) {
          currentRank = index + 1;
        }
        // 仅记录当前页作品的排名，减少内存占用
        if (works.some(w => w.id === work.id)) {
          voteRankings[work.id] = currentRank;
        }
        previousVotes = work.votes;
      });
    }
    
    // 格式化作品数据
    const formattedWorks = works.map((work) => {
      // 格式化作者信息
      const authors = work.authors.map((author) => ({
        id: author.id,
        name: author.name || "未知用户",
        role: author.role,
        teamType: author.teamType,
        college: author.college,
        className: author.className,
        workId: work.id,
        email: author.email,
        avatar: author.avatar,
      }));
      
      // 获取作品的投票排名（如果没有排名，则为null）
      const voteRank = voteRankings[work.id] || null;
      
      // 返回格式化后的作品
      return {
        ...work,
        authors,
        voteRank,
      };
    });
    
    // 计算是否有更多数据
    const hasMore = skip + works.length < total;
    
    // 如果是英文环境，翻译作品标题、描述和作者信息
    let worksToReturn = formattedWorks;
    if (locale === 'en') {
      try {
        // 翻译作品标题和描述
        worksToReturn = await translateObjects(formattedWorks, ['title', 'description'], 'zh', locale as Locale);
        
        // 翻译每个作品的作者姓名
        worksToReturn = await Promise.all(
          worksToReturn.map(async (work) => {
            if (work.authors && work.authors.length > 0) {
              // 翻译作者数组中的姓名
              const translatedAuthors = await translateObjects(
                work.authors,
                ['name'],
                'zh',
                locale as Locale
              );
              return {
                ...work,
                authors: translatedAuthors,
              };
            }
            return work;
          })
        );
      } catch (error) {
        console.error("翻译作品失败:", error);
        // 翻译失败时使用原始数据
        worksToReturn = formattedWorks;
      }
    }
    
    // 返回结果
    return NextResponse.json({
      works: worksToReturn,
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
    console.error("获取作品列表失败:", error);
    return NextResponse.json(
      { error: "获取作品列表失败", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

// 创建新作品
export async function POST(request: NextRequest) {
  try {
    // 验证用户身份
    const user = await getUserFromRequest(request);
    if (!user) {
      return NextResponse.json({ error: '未登录' }, { status: 401 });
    }
    
    // 解析请求体
    const body = await request.json();
    
    // 验证必填字段
    if (!body.title?.trim()) {
      return NextResponse.json(
        { error: "作品标题不能为空" },
        { status: 400 }
      );
    }
    
    if (!body.description?.trim()) {
      return NextResponse.json(
        { error: "作品描述不能为空" },
        { status: 400 }
      );
    }
    
    if (!body.category) {
      return NextResponse.json(
        { error: "请选择作品分类" },
        { status: 400 }
      );
    }
    
    // 处理团队成员
    const authors = body.authors || [];
    
    // 确保当前用户在作者列表中
    const hasCurrentUser = authors.some(
      (author: any) => author.name === user.name
    );
    
    if (!hasCurrentUser) {
      authors.push({
        name: user.name || "未知用户",
        role: "程序",
        teamType: "",
        email: user.email,
        avatar: user.image || ""
      });
    }
    
    // 创建新作品
    const newWork = await prisma.work.create({
      data: {
        title: body.title,
        description: body.description,
        year: body.year || new Date().getFullYear().toString(),
        category: body.category,
        image: body.image || "/images/works/default-cover.svg",
        status: body.status || "pending", // 默认为待审核状态
        isActive: true,
        submitDate: new Date().toLocaleDateString("zh-CN"),
        demoUrl: body.demoUrl || null,
        videoUrl: body.videoUrl || null,
        downloadUrl: body.downloadUrl || null,
        cloudUrl: body.cloudUrl || null,
        cloudType: body.cloudType || null,
        tech: body.tech || null,
        // 使用类型断言来添加新字段
        ...(body.thirdPartyResources ? { thirdPartyResources: body.thirdPartyResources } : {}),
        ...(body.aiResources ? { aiResources: body.aiResources } : {}),
        userId: Number(user.id), // 将字符串ID转换为数字
        authors: {
          create: authors.map((author: any) => ({
            name: author.name,
            role: author.role,
            teamType: author.teamType || null,
            college: author.college || null,
            className: author.className || null,
            email: author.email || null,
            avatar: author.avatar || null,
            userId: author.name === user.name ? Number(user.id) : null
          }))
        }
      } as any,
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
    
    // 返回创建的作品
    return NextResponse.json({
      message: "作品创建成功",
      work: newWork,
    });
  } catch (error) {
    console.error("创建作品失败:", error);
    return NextResponse.json(
      { error: "创建作品失败", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}