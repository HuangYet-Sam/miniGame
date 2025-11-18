import { createServerCookieClearResponse } from '@/lib/clear-auth-cookies';

/**
 * 服务端cookie清除API路由
 * 当客户端清除失败时的备选方案
 */
export async function POST() {
  try {
    console.log('收到服务端cookie清除请求');
    return createServerCookieClearResponse();
  } catch (error) {
    console.error('服务端cookie清除失败:', error);
    return new Response(
      JSON.stringify({ 
        success: false, 
        message: 'Server cookie clear failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      }), 
      { 
        status: 500,
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
  }
}

/**
 * 支持GET请求用于测试
 */
export async function GET() {
  return new Response(
    JSON.stringify({ 
      message: 'Cookie clear endpoint is available. Use POST to clear cookies.' 
    }), 
    { 
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    }
  );
}