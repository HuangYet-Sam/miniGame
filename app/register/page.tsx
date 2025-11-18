"use client";

import RegisterForm from '@/components/auth/RegisterForm'
import { ArrowLeft, AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useSystemConfig } from '@/hooks/useSystemConfig';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useLanguage } from "@/lib/i18n/language-context";

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const { config, loading, isFeatureEnabled } = useSystemConfig(false); // 禁用自动刷新
  
  const handleBackToHome = () => {
    router.push('/');
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black relative overflow-hidden">
      {/* 背景动画效果 */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-center [mask-image:linear-gradient(180deg,white,rgba(255,255,255,0))]">
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10"></div>
        </div>
      </div>

      {/* 光晕效果 */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-[500px] h-[500px] rounded-full bg-purple-600/10 blur-[100px] animate-pulse"></div>
      </div>

      {/* 返回按钮 */}
      <button 
        onClick={handleBackToHome}
        className="absolute top-4 left-4 text-white/80 hover:text-white transition-colors z-10 bg-transparent border-none cursor-pointer"
      >
        <div className="flex items-center gap-2 hover:gap-3 transition-all duration-200">
          <ArrowLeft className="w-6 h-6" />
          <span className="text-sm font-medium">{t('account.register.backToHome')}</span>
        </div>
      </button>

      {/* 主要内容 */}
      <div className="container relative flex min-h-screen items-center justify-center py-10">
        <div className="w-full max-w-md animate-fade-in-up">
          {/* 功能关闭提示 */}
          {!loading && !isFeatureEnabled('registration') && (
            <div className="mb-6 animate-fade-in-up">
              <Card className="backdrop-blur-lg bg-red-500/20 border-red-400/30 shadow-2xl">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center text-red-100">
                    <AlertCircle className="mr-2 h-5 w-5" />
                    {t('account.register.disabled.title')}
                  </CardTitle>
                  <CardDescription className="text-red-200/90">
                    {t('account.register.disabled.message')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <Button 
                    onClick={handleBackToHome}
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                  >
                    {t('account.register.backToHome')}
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
          
          {/* 注册表单 */}
          {(!loading && isFeatureEnabled('registration')) && (
            <div className="backdrop-blur-lg bg-white/10 rounded-2xl p-8 shadow-2xl border border-white/20 relative overflow-hidden auth-card-glow">
              {/* 卡片内部光效 */}
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-500/20 rounded-full blur-xl animate-pulse"></div>
              <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-500/20 rounded-full blur-xl animate-pulse"></div>
              
              {/* 悬浮元素 */}
              <div className="absolute top-5 right-5 w-3 h-3 bg-white/30 rounded-full animate-float"></div>
              <div className="absolute bottom-5 left-5 w-2 h-2 bg-white/30 rounded-full animate-float" style={{ animationDelay: "2s" }}></div>
              
              <RegisterForm />
            </div>
          )}
          
          {/* 加载状态 */}
          {loading && (
            <div className="backdrop-blur-lg bg-white/10 rounded-2xl p-8 shadow-2xl border border-white/20 relative overflow-hidden auth-card-glow">
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
                <span className="ml-3 text-white">{t('account.register.checkingStatus')}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}