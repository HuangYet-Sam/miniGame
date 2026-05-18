import NextAuth from "next-auth";
import { prisma } from "@/lib/prisma";
import CredentialsProvider from "next-auth/providers/credentials";
import type { DefaultSession } from "next-auth";
import type { JWT } from "next-auth/jwt";
import { authConfig } from "./auth.config";
import bcrypt from "bcrypt";

// 扩展默认会话类型以包含用户ID和角色
declare module "next-auth" {
  interface Session {
    accessToken?: string;
    user: {
      id?: string;
      role?: string;
    } & DefaultSession["user"]
  }
  
  interface User {
    id: string;
    email: string;
    name?: string | null;
    image?: string | null;
    role?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    accessToken?: string;
    role?: string;
  }
}

const SECRET = (() => {
  const envSecret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
  if (process.env.NODE_ENV === 'production' && !envSecret) {
    throw new Error('Missing NEXTAUTH_SECRET/AUTH_SECRET in production');
  }
  return envSecret || 'dev-secret';
})();

// 确保这个文件只在 Node.js Runtime 中运行
if (typeof window !== 'undefined') {
  throw new Error('This module should only be used in Node.js runtime');
}

// 登录失败次数限制
const loginAttempts = new Map<string, { count: number; lockedUntil: number }>()

function checkLoginAttempts(email: string): { allowed: boolean; remainingMs?: number } {
  const record = loginAttempts.get(email)
  if (!record) return { allowed: true }
  if (record.count >= 5 && Date.now() < record.lockedUntil) {
    return { allowed: false, remainingMs: record.lockedUntil - Date.now() }
  }
  // 锁定已过期，清除旧记录
  if (record.count >= 5 && Date.now() >= record.lockedUntil) {
    loginAttempts.delete(email)
  }
  return { allowed: true }
}

function recordLoginFailure(email: string): void {
  const record = loginAttempts.get(email) || { count: 0, lockedUntil: 0 }
  record.count += 1
  if (record.count >= 5) {
    record.lockedUntil = Date.now() + 15 * 60 * 1000
  }
  loginAttempts.set(email, record)
}

function clearLoginAttempts(email: string): void {
  loginAttempts.delete(email)
}

export const config = {
  // 使用Node.js运行时
  runtime: "nodejs"
};

export const { auth, handlers, signIn, signOut } = NextAuth({
  ...authConfig,
  secret: SECRET,
  providers: [
    CredentialsProvider({
      name: "Credentials Login",
        credentials: {
          email: { label: "Email", type: "email" },
          password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        // 强制输出到 stderr 以确保在生产环境中也能看到
        process.stderr.write(`[AUTH] Authorize function called with: ${JSON.stringify({ email: credentials?.email, hasPassword: !!credentials?.password })}\n`);
        const { email, password } = credentials ?? {};
        
        if (!email || !password) {
          process.stderr.write("[AUTH] Missing email or password\n");
          return null;
        }
        
        // 检查登录失败次数限制
        const attemptCheck = checkLoginAttempts(email as string)
        if (!attemptCheck.allowed) {
          const remainingMinutes = Math.ceil((attemptCheck.remainingMs || 0) / 60000)
          process.stderr.write(`[AUTH] Account temporarily locked: ${email}\n`);
          throw new Error(`登录失败次数过多，请在 ${remainingMinutes} 分钟后重试`)
        }
        
        try {
          process.stderr.write(`[AUTH] Looking for user with email: ${email}\n`);
          const user = await prisma.user.findUnique({
            where: { email: email as string }
          });
          
          if (!user || !user.password) {
            process.stderr.write("[AUTH] User not found or no password\n");
            recordLoginFailure(email as string)
            return null;
          }
          
          process.stderr.write("[AUTH] User found, verifying password\n");
          // 直接验证密码
          const isValid = await bcrypt.compare(password as string, user.password);
          
          if (isValid) {
            process.stderr.write("[AUTH] Password valid, returning user\n");
            clearLoginAttempts(email as string)
            return {
              id: user.id.toString(),
              email: user.email,
              name: user.name || "",
              image: user.avatar || null,
              role: user.role || 'user'
            };
          }
          
          process.stderr.write("[AUTH] Password invalid\n");
          recordLoginFailure(email as string)
          return null;
        } catch (error) {
          process.stderr.write(`[AUTH] Authentication error: ${error}\n`);
          return null;
        }
      }
    })
  ]
});