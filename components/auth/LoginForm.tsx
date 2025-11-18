"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useNextAuth";
import { useLanguage } from "@/lib/i18n/language-context"

interface LoginFormProps {
  adminAccessDenied?: boolean;
}

export default function LoginForm({ adminAccessDenied = false }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { login, user } = useAuth();
  const { t } = useLanguage();

  // 如果访问被拒绝，自动填充当前用户邮箱
  useEffect(() => {
    if (adminAccessDenied && user?.email) {
      setEmail(user.email);
    }
  }, [adminAccessDenied, user?.email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(email, password);
      // login方法内部已经有成功提示，这里不需要重复显示
      
      // 登录成功后直接跳转
      if (adminAccessDenied) {
        // 如果是管理员访问被拒绝后的登录，跳转到管理后台
        router.push('/admin');
      } else {
        // 普通登录跳转到首页
        router.push('/');
      }
    } catch (error: any) {
      console.error("登录失败:", error);
      toast.error(error.message || t('account.login.messages.loginFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-6 backdrop-blur-lg bg-white/10 rounded-2xl p-8 shadow-2xl border border-white/20 relative overflow-hidden auth-card-glow">
      {/* 卡片内部光效 */}
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/20 rounded-full blur-xl animate-pulse"></div>
      <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-500/20 rounded-full blur-xl animate-pulse"></div>
      
      {/* 悬浮元素 */}
      <div className="absolute top-5 right-5 w-3 h-3 bg-white/30 rounded-full animate-float"></div>
      <div className="absolute bottom-5 left-5 w-2 h-2 bg-white/30 rounded-full animate-float" style={{ animationDelay: "2s" }}></div>
      
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold text-white">{adminAccessDenied ? t('account.login.adminTitle') : t('account.login.title')}</h1>
        <p className="text-gray-300">
          {adminAccessDenied ? t('account.login.adminDescription') : t('account.login.description')}
        </p>
      </div>
      <div className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-white">{t('account.login.form.email')}</Label>
            <Input
              id="email"
              type="email"
              placeholder={t('account.login.form.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="bg-white/20 border-white/10 text-white placeholder:text-gray-300"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-white">{t('account.login.form.password')}</Label>
              <Link
                href="/forgot-password"
                className="text-sm text-blue-300 hover:text-blue-200"
              >
                {t('account.login.form.forgotPassword')}
              </Link>
            </div>
            <Input
              id="password"
              type="password"
              placeholder={t('account.login.form.passwordPlaceholder')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="bg-white/20 border-white/10 text-white placeholder:text-gray-300"
            />
          </div>
          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('account.login.form.loggingIn')}
              </>
            ) : (
              t('account.login.form.loginButton')
            )}
          </Button>
        </form>
        <div className="text-center text-sm text-gray-300">
          {t('account.login.links.noAccount')}{" "}
          <Link
            href="/register"
            className="text-blue-300 hover:text-blue-200"
          >
            {t('account.login.links.register')}
          </Link>
        </div>
      </div>
    </div>
  );
}