"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Loader2, Check, X } from "lucide-react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useLanguage } from "@/lib/i18n/language-context"

export default function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { t } = useLanguage();

  // 密码强度计算
  const passwordStrength = useMemo(() => {
    let score = 0;
    if (!password) return { score: 0, label: '', color: '', percent: 0 };

    // 长度检查
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;

    // 包含小写字母
    if (/[a-z]/.test(password)) score += 1;
    // 包含大写字母
    if (/[A-Z]/.test(password)) score += 1;
    // 包含数字
    if (/\d/.test(password)) score += 1;
    // 包含特殊字符
    if (/[^a-zA-Z0-9]/.test(password)) score += 1;

    const percent = Math.min((score / 5) * 100, 100);

    if (score <= 2) return { score, label: '弱', color: 'bg-red-500', percent };
    if (score <= 3) return { score, label: '中等', color: 'bg-amber-500', percent };
    return { score, label: '强', color: 'bg-green-500', percent };
  }, [password]);

  // 密码规则检查
  const passwordRules = useMemo(() => ({
    minLength: password.length >= 8,
    hasLower: /[a-z]/.test(password),
    hasUpper: /[A-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^a-zA-Z0-9]/.test(password),
  }), [password]);

  const passedRules = Object.values(passwordRules).filter(Boolean).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 简单验证
    if (password.length < 6) {
      toast.error('密码至少需要6个字符');
      return;
    }
    
    if (password !== confirmPassword) {
      toast.error(t('account.register.messages.passwordMismatch'));
      return;
    }
    
    setIsLoading(true);

    try {
      // 先注册用户
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || t('account.register.messages.registerFailed'));
      }

      // 注册成功后使用NextAuth登录
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        throw new Error(t('account.register.messages.autoLoginFailed'));
      }

      toast.success(t('account.register.messages.registerSuccess'));
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("注册失败:", error);
      toast.error(error instanceof Error ? error.message : t('account.register.messages.registerFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold text-white">{t('account.register.title')}</h1>
        <p className="text-gray-300">
          {t('account.register.description')}
        </p>
      </div>
      <div className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-white">{t('account.register.form.name')}</Label>
            <Input
              id="name"
              type="text"
              placeholder={t('account.register.form.namePlaceholder')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
              className="bg-white/20 border-white/10 text-white placeholder:text-gray-300"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-white">{t('account.register.form.email')}</Label>
            <Input
              id="email"
              type="email"
              placeholder={t('account.register.form.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="bg-white/20 border-white/10 text-white placeholder:text-gray-300"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-white">{t('account.register.form.password')}</Label>
            <Input
              id="password"
              type="password"
              placeholder={t('account.register.form.passwordPlaceholder')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              className="bg-white/20 border-white/10 text-white placeholder:text-gray-300"
            />
            {password && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Progress value={passwordStrength.percent} className="h-2 flex-1" />
                  <span className={`text-xs font-medium ${
                    passwordStrength.score <= 2 ? 'text-red-300' :
                    passwordStrength.score <= 3 ? 'text-amber-300' :
                    'text-green-300'
                  }`}>
                    {passwordStrength.label}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1 text-xs">
                  <div className={`flex items-center gap-1 ${passwordRules.minLength ? 'text-green-300' : 'text-gray-400'}`}>
                    {passwordRules.minLength ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    至少8个字符
                  </div>
                  <div className={`flex items-center gap-1 ${passwordRules.hasLower ? 'text-green-300' : 'text-gray-400'}`}>
                    {passwordRules.hasLower ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    包含小写字母
                  </div>
                  <div className={`flex items-center gap-1 ${passwordRules.hasUpper ? 'text-green-300' : 'text-gray-400'}`}>
                    {passwordRules.hasUpper ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    包含大写字母
                  </div>
                  <div className={`flex items-center gap-1 ${passwordRules.hasNumber ? 'text-green-300' : 'text-gray-400'}`}>
                    {passwordRules.hasNumber ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    包含数字
                  </div>
                  <div className={`flex items-center gap-1 col-span-2 ${passwordRules.hasSpecial ? 'text-green-300' : 'text-gray-400'}`}>
                    {passwordRules.hasSpecial ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                    包含特殊字符 (!@#$%^&*)
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword" className="text-white">{t('account.register.form.confirmPassword')}</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder={t('account.register.form.passwordPlaceholder')}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              autoComplete="new-password"
              className="bg-white/20 border-white/10 text-white placeholder:text-gray-300"
            />
          </div>
          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('account.register.form.registering')}
              </>
            ) : (
              t('account.register.form.registerButton')
            )}
          </Button>
        </form>
        <div className="text-center text-sm text-gray-300">
          {t('account.register.links.hasAccount')}{" "}
          <Link
            href="/login"
            className="text-blue-300 hover:text-blue-200"
          >
            {t('account.register.links.login')}
          </Link>
        </div>
      </div>
    </div>
  );
}