import { NextRequest, NextResponse } from 'next/server';
import { AnalyticsEvent } from '@/services/analytics';

export async function POST(request: NextRequest) {
  try {
    const { events, metadata } = await request.json();
    
    // 验证请求数据
    if (!events || !Array.isArray(events)) {
      return NextResponse.json(
        { error: '无效的事件数据' },
        { status: 400 }
      );
    }

    // 这里可以添加实际的数据存储逻辑
    // 例如存储到数据库、发送到分析服务等
    console.log('Analytics events received:', {
      eventCount: events.length,
      metadata,
      events: events.map((event: AnalyticsEvent) => {
        // 显示完整的事件数据，特别是error_occurred事件
        if (event.eventType === 'error_occurred') {
          console.log('Error event details:', event);
        }
        return event;
      })
    });

    // 模拟处理时间
    await new Promise(resolve => setTimeout(resolve, 100));

    return NextResponse.json(
      { 
        success: true, 
        processed: events.length,
        timestamp: Date.now()
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Analytics API error:', error);
    return NextResponse.json(
      { error: '处理分析事件时发生错误' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { message: 'Analytics events endpoint is working' },
    { status: 200 }
  );
}