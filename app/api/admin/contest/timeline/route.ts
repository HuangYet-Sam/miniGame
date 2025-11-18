import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import fs from "fs/promises";
import path from "path";

// 定义时间线事件类型
interface TimelineEvent {
  id: string;
  date: string;
  title: string;
  description: string;
}

// 获取时间线事件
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

    // 从文件或数据库中获取时间线事件
    // 这里我们使用文件存储，实际项目中可能会使用数据库
    let timelineEvents: TimelineEvent[] = [];
    
    try {
      const filePath = path.join(process.cwd(), "data", "timeline-events.json");
      const fileContent = await fs.readFile(filePath, "utf-8");
      timelineEvents = JSON.parse(fileContent);
    } catch (error) {
      // 如果文件不存在或读取失败，返回默认事件
      timelineEvents = [
        {
          id: "1",
          date: "2025-03-01",
          title: "比赛开始",
          description: "开始接受作品提交"
        },
        {
          id: "2",
          date: "2025-05-31",
          title: "作品提交截止",
          description: "所有参赛作品必须在此日期前提交"
        },
        {
          id: "3",
          date: "2025-06-01 - 2025-06-30",
          title: "作品审核阶段",
          description: "评委对作品进行审核和评分"
        },
        {
          id: "4",
          date: "2025-07-01",
          title: "入围作品公布",
          description: "公布入围决赛的作品名单"
        },
        {
          id: "5",
          date: "2025-07-01 - 2025-07-15",
          title: "公众投票",
          description: "开放公众投票环节"
        },
        {
          id: "6",
          date: "2025-07-20",
          title: "结果公布",
          description: "公布最终获奖名单"
        }
      ];
    }

    return NextResponse.json({ timelineEvents });
  } catch (error) {
    console.error("获取时间线事件失败:", error);
    return NextResponse.json(
      { error: "获取时间线事件失败" },
      { status: 500 }
    );
  }
}

// 更新时间线事件
export async function PUT(request: Request) {
  try {
    // 验证管理员权限
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "未授权访问" },
        { status: 401 }
      );
    }

    const { timelineEvents } = await request.json();

    // 验证数据格式
    if (!Array.isArray(timelineEvents)) {
      return NextResponse.json(
        { error: "无效的时间线事件数据" },
        { status: 400 }
      );
    }

    // 验证每个事件的必要字段
    for (const event of timelineEvents) {
      if (!event.date || !event.title) {
        return NextResponse.json(
          { error: "每个事件必须包含日期和标题" },
          { status: 400 }
        );
      }
    }

    // 保存时间线事件到文件
    // 实际项目中可能会保存到数据库
    try {
      const dataDir = path.join(process.cwd(), "data");
      
      // 确保目录存在
      await fs.mkdir(dataDir, { recursive: true });
      
      const filePath = path.join(dataDir, "timeline-events.json");
      await fs.writeFile(filePath, JSON.stringify(timelineEvents, null, 2), "utf-8");
    } catch (error) {
      console.error("保存时间线事件失败:", error);
      return NextResponse.json(
        { error: "保存时间线事件失败" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "时间线事件更新成功",
      timelineEvents
    });
  } catch (error) {
    console.error("更新时间线事件失败:", error);
    return NextResponse.json(
      { error: "更新时间线事件失败" },
      { status: 500 }
    );
  }
}

// 添加单个时间线事件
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

    const event = await request.json();

    // 验证必要字段
    if (!event.date || !event.title) {
      return NextResponse.json(
        { error: "日期和标题是必填项" },
        { status: 400 }
      );
    }

    // 生成唯一ID
    event.id = Date.now().toString();

    // 从文件中读取现有事件
    let timelineEvents: TimelineEvent[] = [];
    
    try {
      const filePath = path.join(process.cwd(), "data", "timeline-events.json");
      const fileContent = await fs.readFile(filePath, "utf-8");
      timelineEvents = JSON.parse(fileContent);
    } catch (error) {
      // 如果文件不存在，创建一个空数组
      timelineEvents = [];
    }

    // 添加新事件
    timelineEvents.push(event);

    // 保存到文件
    try {
      const dataDir = path.join(process.cwd(), "data");
      
      // 确保目录存在
      await fs.mkdir(dataDir, { recursive: true });
      
      const filePath = path.join(dataDir, "timeline-events.json");
      await fs.writeFile(filePath, JSON.stringify(timelineEvents, null, 2), "utf-8");
    } catch (error) {
      console.error("保存时间线事件失败:", error);
      return NextResponse.json(
        { error: "保存时间线事件失败" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: "时间线事件添加成功",
      event
    }, { status: 201 });
  } catch (error) {
    console.error("添加时间线事件失败:", error);
    return NextResponse.json(
      { error: "添加时间线事件失败" },
      { status: 500 }
    );
  }
}