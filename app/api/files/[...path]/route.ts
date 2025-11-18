import { NextRequest, NextResponse } from 'next/server';
import { readFile, stat } from 'fs/promises';
import path from 'path';
import { auth } from '@/auth';

// 支持的文件类型和MIME类型映射
const MIME_TYPES: Record<string, string> = {
  // 图片
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  
  // 视频
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogg': 'video/ogg',
  '.avi': 'video/x-msvideo',
  '.mov': 'video/quicktime',
  '.mkv': 'video/x-matroska',
  
  // 游戏文件
  '.zip': 'application/zip',
  '.rar': 'application/x-rar-compressed',
  '.7z': 'application/x-7z-compressed',
  '.exe': 'application/x-msdownload',
  '.dmg': 'application/x-apple-diskimage',
  '.apk': 'application/vnd.android.package-archive',
  
  // 其他
  '.pdf': 'application/pdf',
  '.txt': 'text/plain',
  '.json': 'application/json',
};

// 需要认证的路径前缀
const PROTECTED_PATHS = [
  'games/uploads',
  'images/admin'
];

// 公开访问的路径前缀
const PUBLIC_PATHS = [
  'images/site',
  'favicon'
];

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const resolvedParams = await params;
    const filePath = resolvedParams.path.join('/');
    
    // 构建完整的文件路径
    const fullPath = path.join(process.cwd(), 'public', filePath);
    
    // 安全检查：确保文件路径在允许的目录内
    const publicDir = path.join(process.cwd(), 'public');
    const resolvedPath = path.resolve(fullPath);
    const resolvedPublicDir = path.resolve(publicDir);
    
    if (!resolvedPath.startsWith(resolvedPublicDir)) {
      return NextResponse.json(
        { error: "访问被拒绝" },
        { status: 403 }
      );
    }

    // 检查是否需要认证
    const needsAuth = PROTECTED_PATHS.some(protectedPath => 
      filePath.startsWith(protectedPath)
    );
    
    const isPublic = PUBLIC_PATHS.some(publicPath => 
      filePath.startsWith(publicPath)
    );

    // 如果是受保护的路径，验证用户认证
    if (needsAuth && !isPublic) {
      const session = await auth();
      if (!session?.user) {
        return NextResponse.json(
          { error: "未授权访问" },
          { status: 401 }
        );
      }
    }

    // 检查文件是否存在
    let stats;
    try {
      stats = await stat(resolvedPath);
      if (!stats.isFile()) {
        return NextResponse.json(
          { error: "文件不存在" },
          { status: 404 }
        );
      }
    } catch (error) {
      return NextResponse.json(
        { error: "文件不存在" },
        { status: 404 }
      );
    }

    // 获取文件扩展名以确定MIME类型
    const ext = path.extname(resolvedPath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    
    // 读取文件
    const fileBuffer = await readFile(resolvedPath);
    const fileSize = fileBuffer.length;

    // 处理Range请求（支持视频播放器的拖拽和缓冲）
    const range = request.headers.get('range');

    if (range && contentType.startsWith('video/')) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
      const chunksize = (end - start) + 1;
      const chunk = fileBuffer.slice(start, end + 1);

      return new NextResponse(chunk, {
        status: 206,
        headers: {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunksize.toString(),
          'Content-Type': contentType,
          'Cache-Control': getCacheControl(filePath),
        },
      });
    }

    // 返回完整文件
    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': fileSize.toString(),
        'Accept-Ranges': contentType.startsWith('video/') ? 'bytes' : 'none',
        'Cache-Control': getCacheControl(filePath),
      },
    });
  } catch (error) {
    console.error('文件访问错误:', error);
    return NextResponse.json(
      { error: "服务器内部错误" },
      { status: 500 }
    );
  }
}

// 根据文件路径设置缓存策略
function getCacheControl(filePath: string): string {
  // 静态资源长期缓存
  if (filePath.startsWith('images/site/') || filePath.startsWith('favicon/')) {
    return 'public, max-age=31536000, immutable'; // 1年
  }
  
  // 用户上传的内容中期缓存
  if (filePath.startsWith('images/works/') || 
      filePath.startsWith('videos/works/') || 
      filePath.startsWith('games/uploads/')) {
    return 'public, max-age=2592000'; // 30天
  }
  
  // 管理员上传的内容短期缓存
  if (filePath.startsWith('images/admin/')) {
    return 'public, max-age=86400'; // 1天
  }
  
  // 默认缓存
  return 'public, max-age=3600'; // 1小时
}