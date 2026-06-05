import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import { mkdir } from "fs/promises";
import { getFileUploadConfig, isFeatureEnabled } from "@/lib/system-config";
import { getUserFromRequest } from "@/lib/auth-server";
import { getSafeFileExtension } from "@/lib/safe-upload";
import { scanFile, isSuspiciousFile } from "@/lib/virus-scanner";

export async function POST(request: NextRequest) {
  try {
    // 检查作品提交功能是否启用
    const workSubmissionEnabled = await isFeatureEnabled('workSubmission');
    if (!workSubmissionEnabled) {
      return NextResponse.json(
        { error: "作品提交功能已暂停" },
        { status: 403 }
      );
    }

    // 获取用户信息
    const userData = await getUserFromRequest(request);
    
    if (!userData || !userData.id) {
      return NextResponse.json(
        { error: "未授权访问" },
        { status: 401 }
      );
    }

    // 解析multipart/form-data请求
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const fileType = formData.get("fileType") as string || "image"; // 默认为图片类型

    if (!file) {
      return NextResponse.json(
        { error: "未提供文件" },
        { status: 400 }
      );
    }

    // 根据文件类型获取配置并验证
    let uploadConfig;
    try {
      uploadConfig = await getFileUploadConfig(fileType as 'image' | 'video' | 'game');
    } catch (error) {
      return NextResponse.json(
        { error: "不支持的文件类型" },
        { status: 400 }
      );
    }

    // 验证文件大小
    if (file.size > uploadConfig.maxSize) {
      return NextResponse.json(
        { error: `文件大小超过限制（最大${uploadConfig.maxSizeMB}MB）` },
        { status: 400 }
      );
    }

    // 验证文件类型
    if (fileType === "video") {
      if (!uploadConfig.allowedTypes.includes(file.type)) {
        return NextResponse.json(
          { error: "不支持的视频文件类型，请上传MP4、WebM或OGG视频" },
          { status: 400 }
        );
      }
    } else if (fileType === "game") {
      const fileExt = getSafeFileExtension(file.name);
      if (!uploadConfig.allowedTypes.includes(fileExt)) {
        return NextResponse.json(
          { error: "不支持的游戏文件类型，请上传 ZIP、RAR、7Z、TAR、GZ、EXE、DMG 或 APK 格式的文件" },
          { status: 400 }
        );
      }
    } else {
      if (!uploadConfig.allowedTypes.includes(file.type)) {
        return NextResponse.json(
          { error: "不支持的图片文件类型，请上传JPG、PNG、WEBP或GIF图片" },
          { status: 400 }
        );
      }
    }

    // 获取文件后缀
    const fileExt = getSafeFileExtension(file.name);
    
    // 生成唯一文件名
    const fileName = `${uuidv4()}.${fileExt}`;
    
    // 确定保存路径
    const publicDir = path.join(process.cwd(), "public");
    let uploadDir;
    let fileUrl;
    
    if (fileType === "video") {
      uploadDir = path.join(publicDir, "videos", "works", "uploads");
      fileUrl = `/videos/works/uploads/${fileName}`;
    } else if (fileType === "game") {
      uploadDir = path.join(publicDir, "games", "uploads");
      fileUrl = `/games/uploads/${fileName}`;
    } else {
      uploadDir = path.join(publicDir, "images", "works", "uploads");
      fileUrl = `/images/works/uploads/${fileName}`;
    }
    
    // 确保目录存在（添加权限检查）
    try {
      await mkdir(uploadDir, { recursive: true, mode: 0o755 });
      console.log(`[Upload] 目录准备完成: ${uploadDir}`);
    } catch (error) {
      console.error("[Upload] 创建目录失败:", error);
      const errCode = (error as NodeJS.ErrnoException).code;
      if (errCode === 'EACCES') {
        return NextResponse.json(
          { error: "服务器目录权限不足，请联系管理员" },
          { status: 500 }
        );
      }
      if (errCode !== 'EEXIST') {
        throw error;
      }
    }
    
    const filePath = path.join(uploadDir, fileName);
    
    // 将文件内容转换为Buffer
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // 病毒扫描检查
    if (isSuspiciousFile(file.name, file.type)) {
      return NextResponse.json(
        { error: "检测到可疑文件类型，禁止上传" },
        { status: 400 }
      );
    }
    
    const scanResult = await scanFile(buffer, file.name);
    if (!scanResult.isSafe) {
      return NextResponse.json(
        { error: `文件安全检查未通过: ${scanResult.message}` },
        { status: 400 }
      );
    }
    
    // 写入文件
    await writeFile(filePath, buffer);
    
    // 返回成功响应
    return NextResponse.json({
      success: true,
      fileUrl,
      fileType
    });
  } catch (error) {
    console.error("文件上传失败:", error);
    console.error("错误详情:", {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      code: (error as NodeJS.ErrnoException).code,
      errno: (error as NodeJS.ErrnoException).errno,
      path: (error as NodeJS.ErrnoException).path
    });

    // 根据错误类型返回更具体的错误信息
    let errorMessage = "文件上传失败，请稍后重试";
    let statusCode = 500;

    if (error instanceof Error) {
      const errorCode = (error as NodeJS.ErrnoException).code;
      const errorMessageStr = error.message;

      if (errorCode === 'EACCES' || errorMessageStr.includes('permission') || errorMessageStr.includes('EACCES')) {
        errorMessage = "服务器目录权限不足，请联系管理员";
        statusCode = 500;
      } else if (errorCode === 'ENOSPC' || errorMessageStr.includes('ENOSPC')) {
        errorMessage = "服务器存储空间不足，请稍后再试";
        statusCode = 507;
      } else if (errorCode === 'EMFILE' || errorCode === 'ENFILE' ||
                 errorMessageStr.includes('EMFILE') || errorMessageStr.includes('ENFILE')) {
        errorMessage = "服务器文件句柄不足，请稍后再试";
        statusCode = 503;
      } else if (errorMessageStr.includes('network') || errorMessageStr.includes('ETIMEDOUT')) {
        errorMessage = "网络连接不稳定，请重试";
        statusCode = 504;
      }
    }

    return NextResponse.json(
      {
        error: errorMessage,
        errorCode: (error as NodeJS.ErrnoException).code || 'UNKNOWN_ERROR'
      },
      { status: statusCode }
    );
  }
}

// 配置请求体大小限制
export const config = {
  api: {
    bodyParser: false,
  },
};