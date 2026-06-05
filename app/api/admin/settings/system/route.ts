import { NextRequest, NextResponse } from "next/server";

// 强制动态渲染，避免构建时预渲染
export const dynamic = "force-dynamic";
export const runtime = 'nodejs';

// 动态导入依赖，避免构建时执行
async function getDependencies() {
  const [{ auth }, { prisma }, { verifyJwtToken }, { clearSystemConfigCache }] = await Promise.all([
    import("@/auth"),
    import("@/lib/prisma"),
    import("@/lib/jwt"),
    import("@/lib/system-config")
  ]);
  return { auth, prisma, verifyJwtToken, clearSystemConfigCache };
}

// 系统配置的默认值
const DEFAULT_SYSTEM_CONFIG = {
  // 认证配置
  userSessionExpiry: 7 * 24 * 60 * 60, // 7天（秒）
  adminSessionExpiry: 24 * 60 * 60, // 24小时（秒）
  
  // 文件上传配置
  maxImageSize: 5 * 1024 * 1024, // 5MB
  maxVideoSize: 50 * 1024 * 1024, // 50MB
  maxGameSize: 500 * 1024 * 1024, // 500MB
  
  // 允许的文件类型
  allowedImageTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif", "image/svg+xml"],
  allowedVideoTypes: ["video/mp4", "video/webm", "video/ogg"],
  allowedGameExtensions: ["zip", "rar", "7z", "tar", "gz", "exe", "dmg", "apk"],
  
  // 系统安全配置
  enableRegistration: true,
  enableVoting: true,
  enableWorkSubmission: true,
  
  // 缓存配置
  manifestCacheTime: 3600, // 1小时
  apiCacheTime: 300, // 5分钟
};

// 统一的权限验证函数
async function verifyAdminPermission(request: NextRequest) {
  try {
    const { auth, prisma, verifyJwtToken } = await getDependencies();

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

    const { prisma } = await getDependencies();

    // 获取所有系统配置
    const settings = await prisma.systemSettings.findMany({
      where: {
        category: 'system'
      }
    });

    // 将设置转换为对象格式
    const systemConfig = { ...DEFAULT_SYSTEM_CONFIG };

    settings.forEach(setting => {
      const value = setting.settingValue;
      if (value !== null) {
        try {
          // 尝试解析JSON值
          (systemConfig as any)[setting.settingKey] = JSON.parse(value);
        } catch {
          // 如果解析失败，使用字符串值
          (systemConfig as any)[setting.settingKey] = value;
        }
      }
    });

    return NextResponse.json({
      success: true,
      data: systemConfig
    });

  } catch (error) {
    console.error('获取系统配置失败:', error);
    return NextResponse.json(
      { error: "获取系统配置失败" },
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

    // 验证配置数据
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: "无效的配置数据" },
        { status: 400 }
      );
    }

    const { prisma, clearSystemConfigCache } = await getDependencies();

    // 使用事务更新配置
    await prisma.$transaction(async (tx) => {
      // 为每个配置项创建或更新记录
      for (const [key, value] of Object.entries(body)) {
        const settingValue = typeof value === 'string' ? value : JSON.stringify(value);

        await tx.systemSettings.upsert({
          where: {
            settingKey: key
          },
          update: {
            settingValue,
            category: 'system',
            updatedAt: new Date()
          },
          create: {
            settingKey: key,
            settingValue,
            category: 'system',
            description: getConfigDescription(key)
          }
        });
      }
    });

    // 清除系统配置缓存，确保下次获取时使用最新配置
    clearSystemConfigCache();

    return NextResponse.json({
      success: true,
      message: "系统配置更新成功"
    });

  } catch (error) {
    console.error('更新系统配置失败:', error);
    return NextResponse.json(
      { error: "更新系统配置失败" },
      { status: 500 }
    );
  }
}

// 获取配置项的描述
function getConfigDescription(key: string): string {
  const descriptions: Record<string, string> = {
    userSessionExpiry: "普通用户会话过期时间（秒）",
    adminSessionExpiry: "管理员会话过期时间（秒）",
    maxImageSize: "图片文件最大大小（字节）",
    maxVideoSize: "视频文件最大大小（字节）",
    maxGameSize: "游戏文件最大大小（字节）",
    allowedImageTypes: "允许的图片文件类型",
    allowedVideoTypes: "允许的视频文件类型",
    allowedGameExtensions: "允许的游戏文件扩展名",
    enableRegistration: "是否允许用户注册",
    enableVoting: "是否开启投票功能",
    enableWorkSubmission: "是否允许作品提交",
    manifestCacheTime: "应用清单缓存时间（秒）",
    apiCacheTime: "API缓存时间（秒）"
  };
  
  return descriptions[key] || `系统配置项：${key}`;
}