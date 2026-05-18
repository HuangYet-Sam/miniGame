"use client";

import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Gamepad, Sparkles } from "lucide-react";
import { useAuth } from "@/hooks/useNextAuth";
import { useLanguage } from "@/lib/i18n/language-context";

// 扩展User类型
interface ExtendedUser {
  id: number;
  name: string | null;
  email: string;
  avatar?: string | null;
  workCount?: number;
  lastUpdate?: string;
  createdAt: string;
  updatedAt: string;
}

export default function WorksLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const { t } = useLanguage();
  
  // 转换为扩展类型
  const extendedUser = user as ExtendedUser | null;
  
  const handleBackToHome = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900/5 via-purple-900/5 to-indigo-900/5 relative overflow-hidden">
      {/* 网格背景 */}
      <div
        className="absolute inset-0 bg-repeat opacity-10"
        style={{ backgroundImage: "url('/grid.svg')" }}
      ></div>
      
      {/* 动态光效 */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -left-40 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" 
             style={{ animationDuration: '15s' }}></div>
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" 
             style={{ animationDuration: '20s', animationDelay: '2s' }}></div>
        <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" 
             style={{ animationDuration: '18s', animationDelay: '5s' }}></div>
      </div>

      {/* 游戏手柄装饰 */}
      <div className="absolute -top-24 -right-24 w-64 h-64 opacity-8 animate-float">
        <img
          src="/images/game-elements/controller-pattern.svg"
          alt="Game Controller Pattern"
          className="w-full h-full"
        />
      </div>
      
      {/* 左侧游戏装饰 */}
      <div className="absolute -left-20 top-1/3 w-40 h-40 opacity-8 rotate-12 animate-float-slow">
        <img
          src="/images/game-elements/controller-pattern.svg"
          alt="Game Controller Pattern"
          className="w-full h-full"
        />
      </div>

      {/* 像素星星装饰 */}
      <div className="absolute bottom-10 left-10 w-32 h-32 opacity-15 animate-pulse"
           style={{ animationDuration: '3s' }}>
        <img
          src="/images/game-elements/pixel-stars.svg"
          alt="Pixel Stars"
          className="w-full h-full"
        />
      </div>
      
      {/* 右下角像素星星 */}
      <div className="absolute bottom-20 right-20 w-24 h-24 opacity-15 animate-pulse"
           style={{ animationDuration: '4s', animationDelay: '1s' }}>
        <img
          src="/images/game-elements/pixel-stars.svg"
          alt="Pixel Stars"
          className="w-full h-full"
        />
      </div>

      {/* 页面内容 */}
      <div className="relative z-10">
        <div className="container mx-auto px-4 pt-6">
          <div className="flex justify-between items-center">
            <button
              onClick={handleBackToHome}
              className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-all duration-300 mb-4 bg-transparent border-none cursor-pointer group"
            >
              <div className="bg-card/80 backdrop-blur-sm p-2 rounded-full shadow-sm group-hover:shadow-md group-hover:bg-card/90 transition-all duration-300 mr-2">
                <ArrowLeft className="h-4 w-4" />
              </div>
              <span className="font-medium">{t('account.works.backToHome')}</span>
            </button>
            
            <div className="hidden sm:flex items-center space-x-1">
              <span className="text-xs text-blue-700/70 bg-blue-50/50 backdrop-blur-sm px-2 py-1 rounded-full border border-blue-100/50">
                {t('account.works.gameCreation')}
              </span>
              <span className="text-xs text-purple-700/70">›</span>
              <span className="text-xs text-purple-700/70 bg-purple-50/50 backdrop-blur-sm px-2 py-1 rounded-full border border-purple-100/50">
                {t('account.works.myWorks')}
              </span>
            </div>
          </div>

          {/* 欢迎信息 */}
          {extendedUser && (
            <div className="flex flex-col sm:flex-row sm:items-center mb-6 bg-card/80 backdrop-blur-md p-4 sm:p-6 rounded-xl shadow-lg border border-border relative overflow-hidden">
              <div className="absolute -right-8 -bottom-8 w-32 h-32 opacity-5">
                <img
                  src="/images/game-elements/pixel-stars.svg"
                  alt=""
                  className="w-full h-full"
                />
              </div>
              
              <div className="p-3 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 text-white mr-4 shadow-lg mb-3 sm:mb-0">
                <Gamepad className="h-6 w-6" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center">
                  <h2 className="font-bold text-lg text-foreground">
                    {t('account.works.welcomeCreator').replace('创作者', extendedUser.name || "创作者")}
                  </h2>
                  <div className="ml-2 flex items-center text-xs text-amber-600 bg-amber-50/70 px-2 py-0.5 rounded-full">
                    <Sparkles className="h-3 w-3 mr-1" />
                    <span>{t('account.works.creator')}</span>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{t('account.works.manageWorksDescription')}</p>
              </div>
            </div>
          )}
        </div>

        {/* 主要内容 */}
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
}