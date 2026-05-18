import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';
import { ContestService } from '@/lib/contest-service';
import { autoTranslateData } from '@/lib/auto-translation-middleware';

// GET - 获取活动配置
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      );
    }
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: '需要管理员权限' },
        { status: 403 }
      );
    }
    const config = await ContestService.getAllConfigs();
    return NextResponse.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('获取活动配置失败:', error);
    return NextResponse.json(
      { success: false, error: '获取活动配置失败' },
      { status: 500 }
    );
  }
}

// POST - 保存活动配置
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: '未授权访问' },
        { status: 401 }
      );
    }
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: '需要管理员权限' },
        { status: 403 }
      );
    }
    const body = await request.json();
    const { heroSlides, eventInfo, judges, aboutSection, organizersSection, createdBy } = body;

    // 基本验证
    if (!heroSlides || !Array.isArray(heroSlides)) {
      return NextResponse.json(
        { success: false, error: '轮播配置数据格式错误' },
        { status: 400 }
      );
    }

    if (!eventInfo || typeof eventInfo !== 'object') {
      return NextResponse.json(
        { success: false, error: '活动信息数据格式错误' },
        { status: 400 }
      );
    }

    if (!judges || !Array.isArray(judges)) {
      return NextResponse.json(
        { success: false, error: '评委数据格式错误' },
        { status: 400 }
      );
    }

    if (!aboutSection || typeof aboutSection !== 'object') {
      return NextResponse.json(
        { success: false, error: '关于赛事配置数据格式错误' },
        { status: 400 }
      );
    }

    if (!organizersSection || typeof organizersSection !== 'object') {
      return NextResponse.json(
        { success: false, error: '组织机构配置数据格式错误' },
        { status: 400 }
      );
    }

    // 保存配置到数据库
    const configData = {
      heroSlides,
      eventInfo,
      judges,
      aboutSection,
      organizersSection
    };
    
    const success = await ContestService.saveAllConfigs(configData, createdBy);

    if (success) {
      // 自动翻译比赛配置（异步执行，不阻塞响应）
      autoTranslateData('ContestConfig', { configData }, 'update').catch(error => {
        console.error('自动翻译比赛配置失败:', error);
      });

      return NextResponse.json({
        success: true,
        message: '活动配置保存成功',
        data: configData,
        timestamp: Date.now()
      });
    } else {
      throw new Error('保存配置失败');
    }
  } catch (error) {
    console.error('保存活动配置失败:', error);
    return NextResponse.json(
      { success: false, error: '保存活动配置失败' },
      { status: 500 }
    );
  }
}