import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// 默认投票设置
const DEFAULT_VOTING_SETTINGS = {
  startDate: "",
  endDate: "",
  maxVotesPerUser: 3,
  requireLogin: true,
  allowMultipleVotes: false,
  showRealTimeResults: false
};

export async function GET(request: NextRequest) {
  try {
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

    return NextResponse.json(votingSettings, {
      headers: {
        'Cache-Control': 'public, max-age=300' // 缓存5分钟
      }
    });

  } catch (error) {
    console.error('获取投票设置失败:', error);
    return NextResponse.json(
      { error: "获取投票设置失败" },
      { status: 500 }
    );
  }
}