"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export interface User {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: string;
}

export function useAuth() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const loading = status === "loading";
  const user = session?.user as User | null;

  const login = async (email: string, password: string, rememberMe?: boolean) => {
    try {
      const result = await signIn("credentials", {
        email,
        password,
        rememberMe: rememberMe ? 'true' : 'false',
        redirect: false,
      });

      if (result?.error) {
        throw new Error(result.error);
      }

      if (result?.ok) {
        toast.success("登录成功！");
        // 不在这里跳转，让调用方决定跳转逻辑
        router.refresh();
      }
    } catch (error) {
      console.error("登录失败:", error);
      toast.error(error instanceof Error ? error.message : "登录失败");
      throw error;
    }
  };

  const logout = async () => {
    try {
      // 使用NextAuth的signOut方法
      await signOut({ 
        redirect: false,
        callbackUrl: "/" 
      });
      
      // 手动清除可能残留的认证相关 cookies
      const cookiesToClear = [
        'next-auth.session-token',
        '__Secure-next-auth.session-token',
        'next-auth.callback-url',
        '__Secure-next-auth.callback-url',
        'next-auth.csrf-token',
        '__Host-next-auth.csrf-token'
      ];
      
      cookiesToClear.forEach(cookieName => {
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname}; secure; samesite=lax`;
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; secure; samesite=lax`;
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      });
      
      toast.success("已退出登录");
      
      // 强制刷新页面以确保状态完全清除
      window.location.href = "/";
    } catch (error) {
      console.error("登出失败:", error);
      toast.error("登出失败");
      // 即使signOut失败，也要强制跳转和刷新
      window.location.href = "/";
    }
  };

  return {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!session,
  };
}