import { NextResponse, NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { translateObjects } from '@/lib/translation-service';
import type { Locale } from '@/lib/i18n';
// import { getServerSession } from "next-auth/next";
// import { authOptions } from "@/lib/auth"; // Cannot find this

// GET /api/works/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // 获取当前语言
  const { searchParams } = new URL(request.url);
  const locale = (searchParams.get("locale") || "zh") as Locale;
  // const session = await getServerSession(authOptions);
  // if (!session || !session.user?.id) {
  //   return NextResponse.json({ error: '未授权' }, { status: 401 });
  // }

  const workId = parseInt(params.id, 10);

  if (isNaN(workId)) {
    return NextResponse.json({ error: '无效的作品ID' }, { status: 400 });
  }

  try {
    const work = await prisma.work.findUnique({
      where: { id: workId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          }
        },
        authors: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
              }
            }
          }
        },
      },
    });

    if (!work) {
      return NextResponse.json({ error: '作品不存在' }, { status: 404 });
    }

    // 映射数据库字段到前端期望的字段名
    const mappedWork = {
      ...work,
      coverImage: work.image, // 将数据库的 image 字段映射为前端期望的 coverImage
      author: work.user?.name || 'Unknown', // 添加 author 字段
      authorId: work.userId || 0 // 添加 authorId 字段
    };

    // 如果是英文环境，翻译作品标题、描述和作者信息
    let workToReturn = mappedWork;
    if (locale === 'en') {
      try {
        // 翻译作品标题和描述
        workToReturn = (await translateObjects([mappedWork], ['title', 'description'], 'zh', locale as Locale))[0];
        
        // 翻译作者姓名
        if (workToReturn.authors && workToReturn.authors.length > 0) {
          const translatedAuthors = await translateObjects(
            workToReturn.authors,
            ['name'],
            'zh',
            locale as Locale
          );
          workToReturn = {
            ...workToReturn,
            authors: translatedAuthors,
          };
        }
      } catch (error) {
        console.error("翻译作品失败:", error);
        // 翻译失败时使用映射后的数据
        workToReturn = mappedWork;
      }
    }
    
    // 返回作品信息
    return NextResponse.json(workToReturn);
  } catch (error) {
    console.error(`获取作品 ${workId} 失败:`, error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}

// PUT /api/works/[id]
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  // const session = await getServerSession(authOptions);
  // if (!session || !session.user?.id) {
  //   return NextResponse.json({ error: '未授权' }, { status: 401 });
  // }

  const workId = parseInt(params.id, 10);
  if (isNaN(workId)) {
    return NextResponse.json({ error: '无效的作品ID' }, { status: 400 });
  }

  try {
    const workToUpdate = await prisma.work.findUnique({
      where: { id: workId },
      include: { authors: true },
    });

    if (!workToUpdate) {
      return NextResponse.json({ error: '作品不存在' }, { status: 404 });
    }

    // const isOwner = workToUpdate.authors.some(author => author.userId === parseInt(session.user.id));
    // if (!isOwner) {
    //   return NextResponse.json({ error: '您没有权限修改此作品' }, { status: 403 });
    // }

    const body = await request.json();
    const { title, description, category, tech, demoUrl, videoUrl, downloadUrl, cloudUrl, cloudType, image, authors, status, thirdPartyResources, aiResources } = body;
    
    const updatedWork = await prisma.work.update({
      where: { id: workId },
      data: {
        title,
        description,
        category,
        tech,
        demoUrl,
        videoUrl,
        downloadUrl,
        cloudUrl,
        cloudType,
        image,
        status,
        thirdPartyResources,
        aiResources,
        authors: {
          deleteMany: {},
          create: authors.map((author: { name: string; role: string; teamType?: string; college?: string; className?: string }) => ({
            name: author.name,
            role: author.role,
            teamType: author.teamType || null,
            college: author.college || null,
            className: author.className || null,
            // userId: parseInt(session.user.id), // This assumes all authors are the current user. A more complex logic is needed for multiple users.
          })),
        },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true,
          }
        },
        authors: true
      }
    });

    // 映射数据库字段到前端期望的字段名
    const mappedWork = {
      ...updatedWork,
      coverImage: updatedWork.image, // 将数据库的 image 字段映射为前端期望的 coverImage
      author: updatedWork.user?.name || 'Unknown', // 添加 author 字段
      authorId: updatedWork.userId || 0 // 添加 authorId 字段
    };

    return NextResponse.json(mappedWork);
  } catch (error) {
    console.error(`更新作品 ${workId} 失败:`, error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}


// DELETE /api/works/[id]
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  // const session = await getServerSession(authOptions);
  // if (!session || !session.user?.id) {
  //   return NextResponse.json({ error: '未授权' }, { status: 401 });
  // }

  const workId = parseInt(params.id, 10);
  if (isNaN(workId)) {
    return NextResponse.json({ error: '无效的作品ID' }, { status: 400 });
  }

  try {
    const workToDelete = await prisma.work.findUnique({
      where: { id: workId },
      include: { authors: true },
    });

    if (!workToDelete) {
      return NextResponse.json({ error: '作品不存在' }, { status: 404 });
    }

    // const isOwner = workToDelete.authors.some(author => author.userId === parseInt(session.user.id));
    // if (!isOwner) {
    //   return NextResponse.json({ error: '您没有权限删除此作品' }, { status: 403 });
    // }

    await prisma.work.delete({
      where: { id: workId },
    });

    return NextResponse.json({ message: '作品已删除' }, { status: 200 });
  } catch (error) {
    console.error(`删除作品 ${workId} 失败:`, error);
    return NextResponse.json({ error: '服务器错误' }, { status: 500 });
  }
}