"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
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
  const [rememberMe, setRememberMe] = useState(false);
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
      await login(email, password, rememberMe);
      // login方法内部已经有成功提示，这里不需要重复显示
      
      // 登录成功后直接跳转
      if (adminAccessDenied) {
        // 如果是管理员访问被拒绝后的登录，跳转到管理后台
        router.push('/admin');
      } else {
        // 普通登录跳转到首页
        router.push('/');
      }
    } catch (error: unknown) {
      console.error("登录失败:", error);
      toast.error(error instanceof Error ? error.message : t('account.login.messages.loginFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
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
              <p className="text-xs text-gray-300">如需重置密码，请联系管理员</p>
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
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(checked === true)}
                className="border-white/20 data-[state=checked]:bg-academy-blue-600"
              />
              <label
                htmlFor="remember"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 text-gray-300 cursor-pointer"
              >
                记住我（保持登录状态）
              </label>
            </div>
          </div>
          <Button type="submit" className="w-full bg-academy-blue-600 hover:bg-academy-blue-700" disabled={isLoading}>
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