import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

// Edge Runtime 兼容的认证配置
// 不包含任何 Prisma 相关代码
export const { auth, handlers } = NextAuth(authConfig);