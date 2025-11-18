import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { verifyJwtToken } from "@/lib/jwt";
import { clearSystemConfigCache } from "@/lib/system-config";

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

    // 获取投票状态
    const votingStatus = await getVotingStatus();
    
    // 获取投票统计摘要
    const votingSummary = await getVotingSummary();
    
    return NextResponse.json({
      status: votingStatus,
      summary: votingSummary
    });

  } catch (error) {
    console.error('获取投票管理数据失败:', error);
    return NextResponse.json(
      { error: "获取投票管理数据失败" },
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
    
    // 验证请求数据
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: "无效的请求数据" },
        { status: 400 }
      );
    }

    // 更新投票状态
    if (body.enableVoting !== undefined) {
      await updateVotingStatus(body.enableVoting);
    }
    
    // 清除系统配置缓存
    clearSystemConfigCache();

    return NextResponse.json({
      success: true,
      message: "投票状态更新成功"
    });

  } catch (error) {
    console.error('更新投票状态失败:', error);
    return NextResponse.json(
      { error: "更新投票状态失败" },
      { status: 500 }
    );
  }
}

// 获取投票状态
async function getVotingStatus() {
  const setting = await prisma.systemSettings.findUnique({
    where: {
      settingKey: 'enableVoting'
    }
  });
  
  if (!setting || !setting.settingValue) {
    return { enabled: false };
  }
  
  try {
    const enabled = JSON.parse(setting.settingValue);
    return { enabled };
  } catch {
    return { enabled: setting.settingValue === 'true' };
  }
}

// 更新投票状态
async function updateVotingStatus(enabled: boolean) {
  await prisma.systemSettings.upsert({
    where: {
      settingKey: 'enableVoting'
    },
    update: {
      settingValue: JSON.stringify(enabled),
      updatedAt: new Date()
    },
    create: {
      settingKey: 'enableVoting',
      settingValue: JSON.stringify(enabled),
      category: 'system',
      description: '是否开启投票功能'
    }
  });
}

// 获取投票统计摘要
async function getVotingSummary() {
  // 获取总投票数
  const totalVotes = await prisma.voteRecord.count();
  
  // 获取唯一投票用户数（基于IP）
  const uniqueIps = await prisma.voteRecord.groupBy({
    by: ['ip']
  });
  
  const totalVoters = uniqueIps.length;
  
  // 获取活跃作品数
  const activeWorks = await prisma.work.count({
    where: {
      isActive: true,
      status: 'approved'
    }
  });
  
  // 获取投票设置
  const startDateSetting = await prisma.systemSettings.findUnique({
    where: { settingKey: 'startDate' }
  });
  
  const endDateSetting = await prisma.systemSettings.findUnique({
    where: { settingKey: 'endDate' }
  });
  
  const startDate = startDateSetting?.settingValue || '';
  const endDate = endDateSetting?.settingValue || '';
  
  // 计算剩余时间
  let remainingTime = '';
  if (endDate) {
    const now = new Date();
    const end = new Date(endDate);
    
    if (end > now) {
      const diffMs = end.getTime() - now.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      
      remainingTime = `${diffDays}天${diffHours}小时`;
    } else {
      remainingTime = '已结束';
    }
  }
  
  return {
    totalVotes,
    totalVoters,
    activeWorks,
    startDate,
    endDate,
    remainingTime
  };
}