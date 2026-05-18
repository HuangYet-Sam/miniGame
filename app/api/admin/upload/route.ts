import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import { auth } from "@/auth";
import { getSafeFileExtension } from "@/lib/safe-upload";
import { scanFile, isSuspiciousFile } from "@/lib/virus-scanner";

export async function POST(request: NextRequest) {
  try {
    // 验证管理员权限
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "未授权访问" },
        { status: 401 }
      );
    }

    if (session.user.role !== "admin") {
      return NextResponse.json(
        { error: "需要管理员权限" },
        { status: 403 }
      );
    }

    // 解析multipart/form-data请求
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const fileType = formData.get("fileType") as string || "logo";

    if (!file) {
      return NextResponse.json(
        { error: "未提供文件" },
        { status: 400 }
      );
    }

    // 验证文件类型（仅支持图片）
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: "只能上传图片文件" },
        { status: 400 }
      );
    }

    // 根据文件类型设置大小限制
    let maxSize: number;
    if (fileType === "logo") {
      maxSize = 2 * 1024 * 1024; // 2MB
    } else if (fileType === "favicon") {
      maxSize = 1 * 1024 * 1024; // 1MB
    } else {
      maxSize = 5 * 1024 * 1024; // 5MB
    }

    // 验证文件大小
    if (file.size > maxSize) {
      const maxSizeMB = Math.round(maxSize / (1024 * 1024));
      return NextResponse.json(
        { error: `文件大小超过限制（最大${maxSizeMB}MB）` },
        { status: 400 }
      );
    }

    // 验证图片格式
    let allowedTypes: string[];
    if (fileType === "favicon") {
      allowedTypes = ["image/png", "image/x-icon", "image/vnd.microsoft.icon"];
    } else {
      allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/svg+xml"];
    }
    
    if (!allowedTypes.includes(file.type)) {
      const formatList = fileType === "favicon" ? "PNG、ICO" : "JPG、PNG、WEBP、SVG";
      return NextResponse.json(
        { error: `不支持的图片格式，请上传 ${formatList} 图片` },
        { status: 400 }
      );
    }

    // 获取安全的文件后缀（防止路径遍历）
    const fileExt = getSafeFileExtension(file.name);
    
    // 生成唯一文件名
    const fileName = `${uuidv4()}.${fileExt}`;
    
    // 确定保存路径
    const publicDir = path.join(process.cwd(), "public");
    let uploadDir: string;
    let fileUrl: string;
    
    if (fileType === "logo") {
      uploadDir = path.join(publicDir, "images", "site", "logos");
      fileUrl = `/images/site/logos/${fileName}`;
    } else if (fileType === "favicon") {
      uploadDir = path.join(publicDir, "images", "site", "favicons");
      fileUrl = `/images/site/favicons/${fileName}`;
    } else if (fileType === "contest") {
      uploadDir = path.join(publicDir, "images", "contest");
      fileUrl = `/images/contest/${fileName}`;
    } else {
      uploadDir = path.join(publicDir, "images", "admin", "uploads");
      fileUrl = `/images/admin/uploads/${fileName}`;
    }
    
    // 确保目录存在
    try {
      await mkdir(uploadDir, { recursive: true });
    } catch (error) {
      console.error("创建目录失败:", error);
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') {
        throw error;
      }
    }
    
    const filePath = path.join(uploadDir, fileName);
    
    // 将文件内容转换为Buffer
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // 病毒/安全扫描检查
    if (isSuspiciousFile(fileName, file.type)) {
      return NextResponse.json(
        { error: '检测到可疑文件类型' },
        { status: 400 }
      );
    }

    const scanResult = await scanFile(buffer, fileName);
    if (!scanResult.isSafe) {
      return NextResponse.json(
        { error: `文件安全检查失败: ${scanResult.message}` },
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
    return NextResponse.json(
      { error: "文件上传失败，请稍后重试" },
      { status: 500 }
    );
  }
}