import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { verifyJwtToken } from "@/lib/jwt";
import { autoTranslateData } from '@/lib/auto-translation-middleware';

// 默认投票设置
const DEFAULT_VOTING_SETTINGS = {
  startDate: "",
  endDate: "",
  maxVotesPerUser: 3,
  requireLogin: true,
  allowMultipleVotes: false,
  showRealTimeResults: false
};

// 统一的权限验证函数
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

export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAdminPermission(request);
    
    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: 403 }
      );
    }

    // 获取投票设置
    const settings = await prisma.systemSettings.findMany({
      where: {
        category: 'voting'
      }
    });

    // 将设置转换为对象格式
    const votingSettings = { ...DEFAULT_VOTING_SETTINGS };
    
    settings.forEach(setting => {
      const value = setting.settingValue;
      if (value !== null) {
        try {
          // 尝试解析JSON值
          const parsedValue = JSON.parse(value);
          (votingSettings[setting.settingKey as keyof typeof votingSettings] as any) = parsedValue;
        } catch {
          // 如果解析失败，使用字符串值
          (votingSettings[setting.settingKey as keyof typeof votingSettings] as any) = value;
        }
      }
    });

    return NextResponse.json(votingSettings);

  } catch (error) {
    console.error('获取投票设置失败:', error);
    return NextResponse.json(
      { error: "获取投票设置失败" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authResult = await verifyAdminPermission(request);
    
    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: 403 }
      );
    }

    const body = await request.json();
    
    // 验证设置数据
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: "无效的设置数据" },
        { status: 400 }
      );
    }

    // 使用事务更新设置
    const savedSettings = await prisma.$transaction(async (tx) => {
      const results = [];
      // 为每个设置项创建或更新记录
      for (const [key, value] of Object.entries(body)) {
        const settingValue = typeof value === 'string' ? value : JSON.stringify(value);
        
        const result = await tx.systemSettings.upsert({
          where: {
            settingKey: key
          },
          update: {
            settingValue,
            category: 'voting',
            updatedAt: new Date()
          },
          create: {
            settingKey: key,
            settingValue,
            category: 'voting',
            description: getSettingDescription(key)
          }
        });
        results.push(result);
      }
      return results;
    });

    // 自动翻译投票设置（异步执行，不阻塞响应）
    autoTranslateData('VotingSettings', body, 'update').catch(error => {
      console.error('自动翻译投票设置失败:', error);
    });

    return NextResponse.json({
      success: true,
      message: "投票设置更新成功",
      data: body,
      timestamp: Date.now()
    });

  } catch (error) {
    console.error('更新投票设置失败:', error);
    return NextResponse.json(
      { error: "更新投票设置失败" },
      { status: 500 }
    );
  }
}

// 获取设置项的描述
function getSettingDescription(key: string): string {
  const descriptions: Record<string, string> = {
    startDate: "投票开始时间",
    endDate: "投票结束时间",
    maxVotesPerUser: "每用户最大投票数",
    requireLogin: "是否要求登录才能投票",
    allowMultipleVotes: "是否允许多次投票",
    showRealTimeResults: "是否实时显示投票结果"
  };
  
  return descriptions[key] || `投票设置项：${key}`;
}