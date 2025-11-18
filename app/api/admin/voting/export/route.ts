import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { verifyJwtToken } from "@/lib/jwt";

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

    // 获取查询参数
    const searchParams = request.nextUrl.searchParams;
    const format = searchParams.get('format') || 'json';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const workId = searchParams.get('workId') ? parseInt(searchParams.get('workId')!) : undefined;
    
    // 构建查询条件
    const where: any = {};
    
    if (startDate) {
      where.voteDate = { ...where.voteDate, gte: new Date(startDate) };
    }
    
    if (endDate) {
      where.voteDate = { ...where.voteDate, lte: new Date(endDate) };
    }
    
    if (workId) {
      where.workId = workId;
    }
    
    // 查询投票记录
    const voteRecords = await prisma.voteRecord.findMany({
      where,
      include: {
        work: {
          select: {
            id: true,
            title: true,
            authors: true,
            category: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        }
      },
      orderBy: {
        voteDate: 'desc'
      }
    });
    
    // 根据请求的格式返回数据
    switch (format.toLowerCase()) {
      case 'csv':
        return exportAsCSV(voteRecords);
      
      case 'excel':
        return NextResponse.json(
          { error: "Excel导出功能尚未实现" },
          { status: 501 }
        );
      
      case 'json':
      default:
        return NextResponse.json({
          success: true,
          data: voteRecords,
          count: voteRecords.length
        });
    }

  } catch (error) {
    console.error('导出投票数据失败:', error);
    return NextResponse.json(
      { error: "导出投票数据失败" },
      { status: 500 }
    );
  }
}

// 导出为CSV格式
function exportAsCSV(voteRecords: any[]) {
  // 定义CSV头部
  const headers = [
    'ID',
    '投票时间',
    'IP地址',
    '用户ID',
    '用户名',
    '用户邮箱',
    '作品ID',
    '作品标题',
    '作者',
    '作品类别'
  ];
  
  // 转换数据为CSV行
  const rows = voteRecords.map(record => [
    record.id,
    record.voteDate ? new Date(record.voteDate).toLocaleString() : '',
    record.ip || '',
    record.userId || '',
    record.user?.name || '',
    record.user?.email || '',
    record.workId || '',
    record.work?.title || '',
    record.work?.author || '',
    record.work?.category || ''
  ]);
  
  // 组合CSV内容
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\n');
  
  // 返回CSV响应
  return new NextResponse(csvContent, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="vote-records.csv"'
    }
  });
}