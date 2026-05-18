'use client';

import { Card, CardContent, CardTitle } from "@/components/ui/card"
import { BookOpen, Gamepad2, Sparkles, Trophy, Target, Lightbulb } from "lucide-react"
import { useState, useEffect} from "react"
import type { AboutSection as AboutSectionType } from "@/lib/interfaces/about-section"
import { defaultAboutSection } from "@/lib/interfaces/about-section"
import { useLanguage } from "@/lib/i18n/language-context"
import { Skeleton } from "@/components/ui/skeleton";

interface ApiResponse {
  success: boolean;
  data: {
    aboutSection?: AboutSectionType;
  };
}

export default function AboutSection() {
  const { t, fetchWithLocale, locale } = useLanguage()
  const [aboutData, setAboutData] = useState<AboutSectionType>(defaultAboutSection);
  const [loading, setLoading] = useState(true);
  // 为游戏元素添加动画状态
  const [animatePixel, setAnimatePixel] = useState(false);
  
  // 模拟游戏进度条
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const abortController = new AbortController();
    setLoading(true);
    
    const fetchAboutData = async () => {
      try {
        // 假设 API 端点是 /api/config?type=about-section
                const response = await fetchWithLocale<ApiResponse>('/api/contest/config', {
          signal: abortController.signal
        });
        
        if (response.success && response.data && response.data.aboutSection) {
          setAboutData(response.data.aboutSection);
        } else {
          // 如果没有获取到数据，使用默认数据
          setAboutData(defaultAboutSection);
        }
      } catch (error: unknown) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('Failed to fetch about section data:', error);
        }
      } finally {
        if (!abortController.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchAboutData();
    
    return () => {
      abortController.abort();
    };
  }, [locale, fetchWithLocale]);

  // 游戏化效果的触发器
  useEffect(() => {
    // 仅在数据加载后触发动画
    if (!loading) {
      setAnimatePixel(true);
      const progressTimer = setTimeout(() => setProgress(100), 500);
      return () => clearTimeout(progressTimer);
    }
  }, [loading]);

  if (loading) {
    return (
      <div className="py-24 bg-background relative overflow-hidden">
        <div className="container mx-auto px-4 max-w-6xl z-10 relative">
          <div className="text-center mb-16">
            <Skeleton className="w-24 h-24 rounded-full mx-auto mb-4" />
            <Skeleton className="h-12 w-1/2 mx-auto mb-4" />
            <Skeleton className="h-6 w-3/4 mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
            <div className="md:col-span-1 space-y-8">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-48 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="py-24 bg-background relative overflow-hidden">
      {/* 游戏风格装饰元素 - 增强版 */}
      <div className="absolute top-0 left-0 w-full h-full">
        {/* 霓虹网格 - 更现代的渐变 */}
        <div className="absolute inset-0 bg-[radial-gradient(rgba(79,70,229,0.07)_1px,transparent_1px)] bg-[size:30px_30px] opacity-40"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(79,70,229,0.03),rgba(124,58,237,0.03),rgba(79,70,229,0.03))] opacity-30"></div>
        
        {/* 霓虹光效 - 更大更明亮 */}
        <div className="absolute top-1/3 right-10 w-96 h-96 bg-purple-400/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-1/3 left-20 w-96 h-96 bg-academy-blue-400/15 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute top-2/3 left-1/2 w-64 h-64 bg-academy-blue-400/10 rounded-full blur-[100px] animate-twinkle"></div>
        
        {/* 几何形状装饰 - 添加动画 */}
        <div className="absolute top-20 right-20 w-16 h-16 border-2 border-academy-blue-200/40 rotate-45 opacity-40 animate-float"></div>
        <div className="absolute bottom-20 left-20 w-20 h-20 border-2 border-purple-200/40 rotate-12 opacity-40 animate-float-slow"></div>
        <div className="absolute top-1/2 right-1/3 w-12 h-12 border border-academy-blue-300/30 rotate-[30deg] opacity-30 animate-float"></div>
        
        {/* 像素点阵 - 更多变化和动画 */}
        <div className="absolute top-1/4 left-1/4 grid grid-cols-4 gap-1 opacity-30 transform rotate-6 animate-float">
          {Array.from({length: 16}).map((_, i) => (
            <div 
              key={i} 
              className={`w-2 h-2 ${i % 3 === 0 ? 'bg-purple-500/40' : i % 3 === 1 ? 'bg-academy-blue-500/40' : 'bg-academy-blue-400/40'} ${animatePixel ? 'animate-fade-in' : ''}`}
              style={{ animationDelay: `${i * 100}ms` }}
            ></div>
          ))}
        </div>
        <div className="absolute bottom-1/4 right-1/4 grid grid-cols-4 gap-1 opacity-30 transform -rotate-12 animate-float-slow">
          {Array.from({length: 16}).map((_, i) => (
            <div 
              key={i} 
              className={`w-2 h-2 ${i % 3 === 0 ? 'bg-academy-blue-400/40' : i % 3 === 1 ? 'bg-purple-400/40' : 'bg-academy-blue-500/40'} ${animatePixel ? 'animate-fade-in' : ''}`}
              style={{ animationDelay: `${i * 100 + 500}ms` }}
            ></div>
          ))}
        </div>
        
        {/* 游戏控制器图标 - 背景装饰 */}
        <div className="absolute top-[15%] right-[10%] opacity-5">
          <Gamepad2 className="w-40 h-40 text-academy-blue-600" />
        </div>
        <div className="absolute bottom-[15%] left-[10%] opacity-5">
          <Trophy className="w-40 h-40 text-purple-600" />
        </div>
      </div>
      
      <div className="container mx-auto px-4 max-w-6xl relative z-10">
        {/* Section Header - 游戏风格标题 */}
        <div className="text-center mb-16 relative">
          <div className="inline-block mb-4 relative">
            {/* 标题图标 - 添加更多游戏元素 */}
            <div className="relative">
              {/* 多层脉冲效果 */}
              <div className="w-24 h-24 bg-academy-blue-100/20 rounded-full absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
              <div className="w-20 h-20 bg-academy-blue-200/30 rounded-full absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
              <div className="w-16 h-16 bg-academy-blue-300/40 rounded-full absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" style={{ animationDelay: '1s' }}></div>
              
              {/* 中心图标 */}
              <div className="relative z-10 bg-gradient-to-br from-academy-blue-500 to-purple-600 rounded-full p-3 shadow-lg">
                <BookOpen className="w-12 h-12 text-white mx-auto relative z-10" />
              </div>
              
              {/* 装饰性像素点 */}
              <div className="absolute -right-2 -top-2 w-4 h-4 bg-purple-500 rounded-sm animate-float"></div>
              <div className="absolute -left-2 -bottom-2 w-4 h-4 bg-academy-blue-500 rounded-sm animate-float-slow"></div>
            </div>
            
            {/* 进度条效果 */}
            <div className="h-2 w-32 bg-border/50 mx-auto rounded-full mt-6 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-academy-blue-400 via-purple-500 to-academy-blue-500 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
          
          {/* 游戏风格标题 */}
          <h2 className="text-4xl lg:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-academy-blue-600 via-purple-600 to-academy-blue-800 mb-4 tracking-tight animate-fade-in-up">
            {aboutData.title}
          </h2>
          
          {/* 副标题 */}
          <p className="text-lg text-soft-gray-600 max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            {aboutData.subtitle}
          </p>
        </div>

        {/* 内容卡片 - 游戏风格布局 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* 赛事背景 - 主卡片 */}
          <div className="md:col-span-2 bg-card shadow-xl hover:shadow-2xl border border-border rounded-xl overflow-hidden group transition-all duration-500 hover:translate-y-[-5px]">
            {/* 标题区域 - 更现代的渐变 */}
            <div className="bg-gradient-to-r from-academy-blue-600 via-purple-600 to-academy-blue-800 py-4 px-6 relative overflow-hidden">
              {/* 背景装饰 - 更多元素 */}
              <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-md"></div>
              <div className="absolute left-0 bottom-0 w-16 h-16 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-md"></div>
              <div className="absolute left-1/2 top-0 w-20 h-20 bg-white/5 rounded-full -translate-y-1/2 blur-sm"></div>
              
              {/* 像素风格装饰 */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/30 to-transparent"></div>
              
              <h3 className="text-2xl font-bold text-white flex items-center justify-center relative z-10">
                <Sparkles className="w-6 h-6 mr-3 flex-shrink-0 animate-pulse" />
                {t('about.backgroundTitle')}
              </h3>
            </div>
            
            {/* 内容区域 - 更丰富的装饰 */}
            <div className="p-8 lg:p-10 relative">
              {/* 装饰元素 - 半透明游戏图标 */}
              <div className="absolute top-10 right-10 opacity-10 animate-float-slow">
                <Gamepad2 className="w-40 h-40 text-academy-blue-400" />
              </div>
              
              {/* 像素风格装饰 */}
              <div className="absolute bottom-5 left-5 grid grid-cols-3 gap-0.5 opacity-20 transform rotate-12">
                {Array.from({length: 9}).map((_, i) => (
                  <div key={i} className="w-1.5 h-1.5 bg-purple-500"></div>
                ))}
              </div>
              
              <div className="relative z-10">
                <p className="text-soft-gray-900 text-lg leading-relaxed mb-6 first-letter:text-5xl first-letter:font-bold first-letter:mr-2 first-letter:float-left first-letter:text-academy-blue-600 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                  {aboutData.backgroundDescription}
                </p>
                
                {/* 赛事亮点展示 */}
                {aboutData.highlights && Array.isArray(aboutData.highlights) && aboutData.highlights.length > 0 && (
                  <div className="mt-6 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                    <div className="flex flex-wrap gap-2">
                      {aboutData.highlights.map((highlight, index) => (
                        <span 
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gradient-to-r from-purple-100 to-blue-100 text-purple-800 border border-purple-200 shadow-sm animate-fade-in-up"
                          style={{ animationDelay: `${index * 0.1 + 0.3}s` }}
                        >
                          <Sparkles className="w-3 h-3 mr-1 text-purple-600" />
                          {highlight}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              {/* 装饰元素 - 底部像素风格进度条 */}
              <div className="mt-10 flex justify-center">
                <div className="h-2 w-32 bg-muted rounded-full overflow-hidden">
                  <div className="h-full w-full bg-gradient-to-r from-academy-blue-400 via-purple-500 to-academy-blue-600 animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
          
          {/* 右侧信息卡片 */}
          <div className="md:col-span-1 space-y-8">
            {/* 比赛目标卡片 */}
            <Card className="overflow-hidden border-2 border-academy-blue-100 shadow-lg hover:shadow-xl transition-all duration-500 hover:border-academy-blue-200 group">
              <div className="bg-gradient-to-r from-academy-blue-500 to-academy-blue-700 p-4">
                <CardTitle className="text-white flex items-center text-xl">
                  <Target className="w-5 h-5 mr-2 animate-pulse" />
                  {t('about.objectivesTitle')}
                </CardTitle>
              </div>
              <CardContent className="p-5 relative">
                <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(96,165,250,0.1),transparent_70%)] opacity-70"></div>
                <ul className="space-y-3 relative z-10">
                  {(Array.isArray(aboutData.objectives) 
                ? aboutData.objectives
                : []
              ).map((item: string, index: number) => (
                    <li key={index} className="flex items-start space-x-2 animate-fade-in-up" style={{ animationDelay: `${index * 0.1 + 0.2}s` }}>
                      <div className="mt-1 flex-shrink-0">
                        <div className="w-2 h-2 bg-academy-blue-500 transform rotate-45"></div>
                      </div>
                      <span className="text-soft-gray-700 group-hover:text-soft-gray-900 transition-colors duration-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
            
            {/* 教学意义卡片 - 替代原参赛方向卡片 */}
            <Card className="overflow-hidden border-2 border-academy-blue-100 shadow-lg hover:shadow-xl transition-all duration-500 hover:border-academy-blue-200 group">
              <div className="bg-gradient-to-r from-academy-blue-500 to-academy-blue-600 p-4">
                <CardTitle className="text-white flex items-center text-xl">
                  <Lightbulb className="w-5 h-5 mr-2 animate-pulse" />
                   {t('about.educationalValuesTitle')}
                </CardTitle>
              </div>
              <CardContent className="p-5 relative">
                <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_bottom_left,rgba(59,130,246,0.1),transparent_70%)] opacity-70"></div>
                <ul className="space-y-3 relative z-10">
                  {(Array.isArray(aboutData.educationalValues)
                    ? aboutData.educationalValues
                    : []
                  ).map((item: string, index: number) => (
                    <li key={index} className="flex items-start space-x-2 animate-fade-in-up" style={{ animationDelay: `${index * 0.1 + 0.2}s` }}>
                      <div className="mt-1 flex-shrink-0">
                        <div className="w-2 h-2 bg-academy-blue-500 transform rotate-45"></div>
                      </div>
                      <span className="text-soft-gray-700 group-hover:text-soft-gray-900 transition-colors duration-300">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
        
        {/* 底部装饰 - 游戏风格按钮 */}
        <div className="mt-16 flex flex-col items-center">
         
          {/* 底部像素装饰 */}
          <div className="mt-10 grid grid-cols-7 gap-1 opacity-50">
            {Array.from({length: 7}).map((_, i) => (
              <div 
                key={i} 
                className={`w-1 h-1 ${i % 2 === 0 ? 'bg-academy-blue-400' : 'bg-purple-400'} animate-pulse`}
                style={{ animationDelay: `${i * 0.2}s` }}
              ></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
