import { handlers } from "@/auth";

// 导出GET和POST处理程序
export const { GET, POST } = handlers;

// 确保API路由在服务器端运行
export const runtime = "nodejs";

// 禁用响应缓存
export const dynamic = "force-dynamic";
