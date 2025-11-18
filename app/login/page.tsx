"use client";

import LoginForm from '@/components/auth/LoginForm'
import { ArrowLeft } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useLanguage } from "@/lib/i18n/language-context";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  const adminAccessDenied = searchParams.get('adminAccess') === 'denied';
  const [showAdminAlert, setShowAdminAlert] = useState(false);
  
  useEffect(() => {
    if (adminAccessDenied) {
      setShowAdminAlert(true);
      
      // 5秒后自动隐藏提示
      const timer = setTimeout(() => {
        setShowAdminAlert(false);
      }, 5000);
      
      return () => clearTimeout(timer);
    }
  }, [adminAccessDenied]);
  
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
        className="absolute top-4 left-4 text-white/80 hover:text-white transition-colors z-50 bg-transparent border-none cursor-pointer"
      >
        <div className="flex items-center gap-2 hover:gap-3 transition-all duration-200">
          <ArrowLeft className="w-6 h-6" />
          <span className="text-sm font-medium">{t('account.login.backToHome')}</span>
        </div>
      </button>

      {/* 管理员访问被拒绝提示 */}
      {showAdminAlert && (
        <div className="absolute top-4 right-4 left-4 sm:left-auto z-10 max-w-md">
          <Alert variant="destructive">
            <AlertDescription>
              {t('account.login.adminAccessDenied')}
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* 主要内容 */}
      <div className="container relative z-10 mx-auto px-4 py-16 h-screen flex items-center justify-center">
        <div className="w-full max-w-md">
          <LoginForm adminAccessDenied={adminAccessDenied} />
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}