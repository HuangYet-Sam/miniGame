import { Building2, University, Gamepad2, Trophy, Target, Medal, Award, Users, Sparkles, Zap, Star, Flame, Rocket, Joystick, Dices, Puzzle, Palette, Shield, Cpu, Code, Layers, Globe, BookOpen, Hexagon } from "lucide-react"
import { useState, useEffect, useRef, useMemo } from "react"
import { OrganizersSection as OrganizersSectionType, defaultOrganizersSection } from "@/lib/interfaces/organizers-section"
import { useLanguage } from "@/lib/i18n/language-context"
import { Skeleton } from "@/components/ui/skeleton"
// API 响应接口
interface ApiResponse {
  success: boolean;
  data: {
    organizersSection?: OrganizersSectionType;
    [key: string]: any;
  };
}

// 图标映射表
const iconMap: Record<string, React.ReactNode> = {
  Gamepad2: <Gamepad2 className="w-4 h-4" />,
  Palette: <Palette className="w-4 h-4" />,
  Puzzle: <Puzzle className="w-4 h-4" />,
  Rocket: <Rocket className="w-4 h-4" />,
  Cpu: <Cpu className="w-4 h-4" />,
  Layers: <Layers className="w-4 h-4" />,
  Globe: <Globe className="w-4 h-4" />,
  University: <University className="w-4 h-4" />,
  Trophy: <Trophy className="w-4 h-4" />,
  Target: <Target className="w-4 h-4" />,
  Medal: <Medal className="w-4 h-4" />,
  Award: <Award className="w-4 h-4" />,
  Users: <Users className="w-4 h-4" />,
  Sparkles: <Sparkles className="w-4 h-4" />,
  Zap: <Zap className="w-4 h-4" />,
  Star: <Star className="w-4 h-4" />,
  Flame: <Flame className="w-4 h-4" />,
  Joystick: <Joystick className="w-4 h-4" />,
  Dices: <Dices className="w-4 h-4" />,
  Shield: <Shield className="w-4 h-4" />,
  Code: <Code className="w-4 h-4" />,
  BookOpen: <BookOpen className="w-4 h-4" />,
  Hexagon: <Hexagon className="w-4 h-4" />
};

export default function OrganizersSection() {
  const { t, fetchWithLocale, locale } = useLanguage()
  const [organizersData, setOrganizersData] = useState<OrganizersSectionType>(defaultOrganizersSection);
  const [loading, setLoading] = useState(true);
  // 为游戏元素添加动画状态
  const [animatePixel, setAnimatePixel] = useState(false);
  const [hoverCard, setHoverCard] = useState<number | null>(null);
  const [showParticles, setShowParticles] = useState(false);
  
  // 创建一个参考来跟踪组件是否已挂载
  const isMounted = useRef(false);
  
  useEffect(() => {
    const fetchOrganizersData = async () => {
      setLoading(true);
      try {
        const response = await fetchWithLocale<ApiResponse>('/api/contest/config');
        
        // 检查响应结构
        if (response && response.data && response.data.organizersSection) {
          setOrganizersData(response.data.organizersSection);
        } else {
          // 如果没有获取到数据，使用默认配置
          setOrganizersData(defaultOrganizersSection);
        }
      } catch (error) {
        console.error('Failed to fetch organizers section data:', error);
        // 如果获取失败，使用默认配置
        setOrganizersData(defaultOrganizersSection);
      } finally {
        setLoading(false);
      }
    };
    
    fetchOrganizersData();

    // 页面加载时触发像素动画
    setAnimatePixel(true);
    
    // 设置组件已挂载
    isMounted.current = true;
    
    // 延迟显示粒子效果，创造层次感
    const timer = setTimeout(() => {
      if (isMounted.current) {
        setShowParticles(true);
      }
    }, 800);
    
    return () => {
      clearTimeout(timer);
      isMounted.current = false;
    };
  }, [locale, fetchWithLocale]);
  
  // 如果正在加载，显示加载状态
  if (loading) {
    return (
      <div className="py-24 bg-gradient-to-b from-academy-blue-50 to-academy-blue-100 relative overflow-hidden">
        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          <div className="text-center mb-16">
            <Skeleton className="h-12 w-64 mx-auto mb-4" />
            <Skeleton className="h-6 w-96 mx-auto" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            <div className="lg:col-span-5">
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
            <div className="lg:col-span-7">
              <Skeleton className="h-96 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-24 bg-gradient-to-b from-academy-blue-50 to-academy-blue-100 relative overflow-hidden">
      {/* 游戏风格装饰元素 - 庄重蓝色版 */}
      <div className="absolute top-0 left-0 w-full h-full">
        {/* 高科技网格背景 */}
        <div className="absolute inset-0 bg-[radial-gradient(rgba(30,58,138,0.07)_1px,transparent_1px)] bg-[size:20px_20px] opacity-60"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(30,58,138,0.03),rgba(59,130,246,0.05),rgba(30,58,138,0.03))] opacity-50"></div>
        
        {/* 科技光效 - 蓝色调 */}
        <div className="absolute top-1/3 right-10 w-96 h-96 bg-academy-blue-400/15 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-1/3 left-20 w-96 h-96 bg-academy-blue-600/15 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute top-2/3 left-1/2 w-64 h-64 bg-academy-blue-500/15 rounded-full blur-[100px] animate-pulse-glow"></div>
        
        {/* 科技元素装饰 */}
        <div className="absolute top-20 right-20 w-16 h-16 border-2 border-academy-blue-300/40 rotate-45 opacity-50 animate-float"></div>
        <div className="absolute bottom-20 left-20 w-20 h-20 border-2 border-academy-blue-400/40 rotate-12 opacity-50 animate-float-slow"></div>
        
        {/* 高科技游戏控制器形状 */}
        <div className="absolute top-1/2 right-1/4 opacity-20">
          <div className="w-24 h-12 bg-academy-blue-400/30 rounded-full relative">
            <div className="absolute left-1/4 top-1/2 -translate-y-1/2 w-3 h-3 bg-academy-blue-500/40 rounded-full"></div>
            <div className="absolute right-1/4 top-1/2 -translate-y-1/2 w-3 h-3 bg-academy-blue-500/40 rounded-full"></div>
          </div>
        </div>
        
        {/* 科技像素点阵 */}
        <div className="absolute top-1/4 left-1/4 grid grid-cols-5 gap-1 opacity-40 transform rotate-6 animate-float">
          {Array.from({length: 25}).map((_, i) => (
            <div 
              key={i} 
              className={`w-2 h-2 ${i % 3 === 0 ? 'bg-academy-blue-500/50' : i % 3 === 1 ? 'bg-academy-blue-600/50' : 'bg-academy-blue-400/50'} ${animatePixel ? 'animate-fade-in' : ''}`}
              style={{ animationDelay: `${i * 50}ms` }}
            ></div>
          ))}
        </div>
        
        {/* 科技六边形图案 */}
        <div className="absolute bottom-1/4 right-1/4 opacity-40 transform -rotate-12 animate-float-slow">
          <div className="w-16 h-16 bg-academy-blue-200/30 relative flex items-center justify-center">
            <div className="w-12 h-12 border-2 border-academy-blue-500/60 transform rotate-45"></div>
            <div className="absolute w-8 h-8 border-2 border-academy-blue-400/60 transform rotate-[30deg]"></div>
            <div className="absolute w-4 h-4 bg-academy-blue-500/40"></div>
          </div>
        </div>
        
        {/* 科技图标 - 背景装饰 */}
        <div className="absolute top-[15%] right-[10%] opacity-15 animate-float-slow">
          <Shield className="w-40 h-40 text-academy-blue-600" />
        </div>
        <div className="absolute bottom-[15%] left-[10%] opacity-15 animate-float">
          <Hexagon className="w-40 h-40 text-academy-blue-600" />
        </div>
        
        {/* 科技粒子效果 */}
        {showParticles && (
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({length: 20}).map((_, i) => (
              <div 
                key={i}
                className={`absolute w-1.5 h-1.5 rounded-full bg-academy-blue-400/70 animate-float`}
                style={{
                  top: `${(i * 37 + 13) % 100}%`,
                  left: `${(i * 53 + 29) % 100}%`,
                  opacity: (i % 5) * 0.1 + 0.2,
                  animationDuration: `${3 + (i % 5) * 0.8}s`,
                  animationDelay: `${i * 0.1}s`
                }}
              ></div>
            ))}
          </div>
        )}
      </div>
      
      <div className="container mx-auto px-4 max-w-6xl relative z-10">
        {/* Section Header - 庄重蓝色游戏风格标题 */}
        <div className="text-center mb-16 relative">
          <div className="inline-block mb-4 relative">
            {/* 游戏风格标题图标 */}
            <div className="relative">
              {/* 高科技光环效果 */}
              <div className="w-28 h-28 bg-academy-blue-100/30 rounded-full absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse"></div>
              <div className="w-24 h-24 bg-academy-blue-200/30 rounded-full absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" style={{ animationDelay: '0.5s' }}></div>
              <div className="w-20 h-20 bg-academy-blue-300/30 rounded-full absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" style={{ animationDelay: '1s' }}></div>
              
              {/* 高科技盾牌图标 */}
              <div className="relative z-10 bg-gradient-to-br from-academy-blue-500 to-academy-blue-600 rounded-xl p-3 shadow-lg transform rotate-6 hover:rotate-0 transition-transform duration-300">
                <Shield className="w-12 h-12 text-white mx-auto relative z-10" />
              </div>
              
              {/* 高科技装饰元素 */}
              <div className="absolute -right-3 -top-3 w-6 h-6 bg-academy-blue-500 rounded-md animate-bounce-subtle"></div>
              <div className="absolute -left-3 -bottom-3 w-6 h-6 bg-academy-blue-600 rounded-md animate-float-slow"></div>
              
              {/* 高科技像素装饰 */}
              <div className="absolute right-0 bottom-0 grid grid-cols-2 gap-0.5">
                {Array.from({length: 4}).map((_, i) => (
                  <div 
                    key={i} 
                    className="w-1.5 h-1.5 bg-academy-blue-500/80 animate-pulse"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  ></div>
                ))}
              </div>
            </div>
            
            {/* 高科技进度条效果 */}
            <div className="h-3 w-40 bg-gradient-to-r from-academy-blue-100 to-academy-blue-200 mx-auto rounded-full mt-6 overflow-hidden border border-academy-blue-200 p-0.5">
              <div className="h-full w-full bg-gradient-to-r from-academy-blue-400 via-academy-blue-500 to-academy-blue-600 rounded-full animate-pulse relative">
                {/* 进度条光点 */}
                <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.4)_50%,transparent_100%)] animate-slide-in-right" style={{ animationDuration: '1.5s', animationIterationCount: 'infinite' }}></div>
              </div>
            </div>
          </div>
          
          {/* 庄重蓝色游戏风格标题 */}
          <div className="relative">
            {/* 标题背景装饰 */}
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-32 h-1 bg-gradient-to-r from-transparent via-academy-blue-300 to-transparent"></div>
            
            <h2 className="text-4xl lg:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-academy-blue-600 via-academy-blue-500 to-academy-blue-700 mb-4 tracking-tight animate-fade-in-up relative inline-block">
            {organizersData.title}
            
            {/* 高科技风格装饰 */}
            <span className="absolute -top-1 -right-4 text-academy-blue-500 text-xl animate-bounce-subtle">★</span>
            <span className="absolute -bottom-1 -left-4 text-academy-blue-600 text-xl animate-float">★</span>
          </h2>
        </div>
        
        {/* 庄重蓝色副标题 */}
        <p className="text-lg text-academy-blue-800 max-w-2xl mx-auto animate-fade-in-up font-medium" style={{ animationDelay: '0.3s' }}>
          {organizersData.subtitle}
        </p>
          
          {/* 高科技装饰线 */}
          <div className="mt-6 flex justify-center space-x-1">
            {Array.from({length: 7}).map((_, i) => (
              <div 
                key={i} 
                className={`h-1 ${i % 2 === 0 ? 'w-6 bg-academy-blue-500/70' : 'w-3 bg-academy-blue-600/70'} rounded-full animate-scale-in`}
                style={{ animationDelay: `${i * 0.1}s` }}
              ></div>
            ))}
          </div>
        </div>

        {/* 组织机构卡片 - 游戏风格布局 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* 主办单位 - 庄重蓝色游戏卡片风格 */}
          <div className="lg:col-span-5">
            <div 
              className="bg-gradient-to-br from-academy-blue-50 to-academy-blue-100 shadow-xl hover:shadow-2xl border-2 border-academy-blue-200/80 rounded-xl overflow-hidden group transition-all duration-500 hover:translate-y-[-5px] relative"
              onMouseEnter={() => setHoverCard(1)}
              onMouseLeave={() => setHoverCard(null)}
            >
              {/* 游戏卡片装饰 - 角落像素 */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-academy-blue-400/80"></div>
              <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-academy-blue-400/80"></div>
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-academy-blue-400/80"></div>
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-academy-blue-400/80"></div>
              
              {/* 标题区域 - 庄重蓝色游戏风格标题栏 */}
              <div className="bg-gradient-to-r from-academy-blue-500 via-academy-blue-600 to-academy-blue-500 py-4 px-6 relative overflow-hidden">
                {/* 背景装饰 - 高科技游戏元素 */}
                <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-md"></div>
                <div className="absolute left-0 bottom-0 w-16 h-16 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-md"></div>
                
                {/* 庄重蓝色游戏风格装饰 - 像素点 */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent"></div>
                <div className="absolute bottom-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                
                {/* 庄重蓝色游戏风格标题 */}
                <h3 className="text-2xl font-bold text-white flex items-center justify-center relative z-10">
                  <div className="relative mr-3">
                    <Trophy className="w-6 h-6 flex-shrink-0 animate-pulse" />
                    <div className="absolute inset-0 bg-white/30 blur-sm rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                  </div>
                  <span className="relative">
                    {t('organizers.organizer')}
                    <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-white/70"></div>
                  </span>
                </h3>
              </div>
              
              {/* 内容区域 - 庄重蓝色游戏风格内容 */}
              <div className="p-8 flex items-center justify-center relative">
                {/* 庄重蓝色装饰元素 - 半透明图标 */}
                <div className="absolute top-5 right-5 opacity-10 animate-float-slow">
                  <Award className="w-32 h-32 text-academy-blue-600" />
                </div>
                
                {/* 庄重蓝色游戏风格装饰 - 像素图案 */}
                <div className="absolute bottom-5 left-5 grid grid-cols-3 gap-0.5 opacity-30 transform rotate-12">
                  {Array.from({length: 9}).map((_, i) => (
                    <div key={i} className="w-1.5 h-1.5 bg-academy-blue-500"></div>
                  ))}
                </div>
                
                {/* 庄重蓝色游戏风格内容 */}
                <div className="text-center relative z-10">
                  {/* 庄重蓝色游戏风格图标容器 */}
                  <div className="w-36 h-36 mx-auto mb-6 relative group-hover:scale-110 transition-transform duration-500">
                    {/* 庄重蓝色光环效果 */}
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-academy-blue-200/40 to-academy-blue-300/40 animate-pulse opacity-70 rotate-45"></div>
                    <div className="absolute inset-2 rounded-xl bg-gradient-to-br from-academy-blue-300/30 to-academy-blue-400/30 animate-pulse opacity-60 rotate-45" style={{ animationDelay: '0.7s' }}></div>
                    
                    {/* 庄重蓝色游戏风格图标框 */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-24 h-24 bg-gradient-to-br from-academy-blue-500 to-academy-blue-600 rounded-xl p-4 shadow-lg transform rotate-45 group-hover:rotate-[135deg] transition-transform duration-700">
                        <div className="w-full h-full flex items-center justify-center transform -rotate-45 group-hover:rotate-[-135deg] transition-transform duration-700">
                          <University className="w-14 h-14 text-white" />
                        </div>
                      </div>
                    </div>
                    
                    {/* 庄重蓝色装饰 - 角落星星 */}
                    <div className="absolute -top-2 -right-2 text-academy-blue-300 text-xl animate-pulse">★</div>
                    <div className="absolute -bottom-2 -left-2 text-academy-blue-500 text-xl animate-pulse" style={{ animationDelay: '0.5s' }}>★</div>
                  </div>
                  
                  {/* 庄重蓝色游戏风格文字 */}
                  <div className="relative">
                    <div className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-academy-blue-600 to-academy-blue-700 mb-4 animate-fade-in-up relative inline-block">
                      {organizersData.organizer}
                      
                      {/* 文字下划线装饰 */}
                      <span className="absolute -bottom-2 left-0 w-full h-1 bg-gradient-to-r from-transparent via-academy-blue-400/70 to-transparent"></span>
                    </div>
                  </div>
                  
                  {/* 庄重蓝色游戏风格分隔线 */}
                  <div className="flex justify-center space-x-1 mt-6">
                    {Array.from({length: 7}).map((_, i) => (
                      <div 
                        key={i} 
                        className={`h-1.5 ${i % 3 === 0 ? 'w-6 bg-academy-blue-500/80' : i % 3 === 1 ? 'w-4 bg-academy-blue-600/80' : 'w-2 bg-academy-blue-400/80'} rounded-full animate-pulse`}
                        style={{ animationDelay: `${i * 0.2}s` }}
                      ></div>
                    ))}
                  </div>
                  
                  {/* 庄重蓝色游戏风格底部装饰 */}
                  <div className="mt-4 flex justify-center">
                    <div className="w-16 h-1 bg-gradient-to-r from-academy-blue-400/50 via-academy-blue-500/50 to-academy-blue-400/50 rounded-full"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 承办单位 - 庄重蓝色游戏风格 */}
          <div className="lg:col-span-7">
            <div 
              className="bg-gradient-to-br from-academy-blue-50 to-academy-blue-100 shadow-xl hover:shadow-2xl border-2 border-academy-blue-200/80 rounded-xl overflow-hidden group transition-all duration-500 hover:translate-y-[-5px] relative"
              onMouseEnter={() => setHoverCard(2)}
              onMouseLeave={() => setHoverCard(null)}
            >
              {/* 游戏卡片装饰 - 角落像素 */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-4 border-l-4 border-academy-blue-400/80"></div>
              <div className="absolute top-0 right-0 w-4 h-4 border-t-4 border-r-4 border-academy-blue-400/80"></div>
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-4 border-l-4 border-academy-blue-400/80"></div>
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-4 border-r-4 border-academy-blue-400/80"></div>
              
              {/* 标题区域 - 庄重蓝色游戏风格标题栏 */}
              <div className="bg-gradient-to-r from-academy-blue-500 via-academy-blue-600 to-academy-blue-500 py-4 px-6 relative overflow-hidden">
                {/* 背景装饰 - 高科技游戏元素 */}
                <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-md"></div>
                <div className="absolute left-0 bottom-0 w-16 h-16 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-md"></div>
                
                {/* 庄重蓝色游戏风格装饰 - 像素点 */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent"></div>
                <div className="absolute bottom-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                
                {/* 庄重蓝色游戏风格标题 */}
                <h3 className="text-2xl font-bold text-white flex items-center justify-center relative z-10">
                  <div className="relative mr-3">
                    <Users className="w-6 h-6 flex-shrink-0 animate-pulse" />
                    <div className="absolute inset-0 bg-white/30 blur-sm rounded-full animate-pulse" style={{ animationDelay: '0.5s' }}></div>
                  </div>
                  <span className="relative">
                    {t('organizers.undertakers')}
                    <div className="absolute -bottom-1 left-0 w-full h-0.5 bg-white/70"></div>
                  </span>
                </h3>
              </div>
              
              {/* 内容区域 - 庄重蓝色游戏风格列表 */}
              <div className="p-8 relative">
                {/* 庄重蓝色装饰元素 - 半透明图标 */}
                <div className="absolute top-10 right-10 opacity-10 animate-float-slow">
                  <Users className="w-40 h-40 text-academy-blue-600" />
                </div>
                
                {/* 庄重蓝色游戏风格装饰 - 像素图案 */}
                <div className="absolute top-5 left-5 grid grid-cols-3 gap-0.5 opacity-30 transform -rotate-12">
                  {Array.from({length: 9}).map((_, i) => (
                    <div key={i} className="w-1.5 h-1.5 bg-academy-blue-500"></div>
                  ))}
                </div>
                
                {/* 庄重蓝色游戏风格列表 */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                  {Array.isArray(organizersData.undertakers) && organizersData.undertakers.map((unit, index) => (
                    <div 
                      key={index} 
                      className="bg-gradient-to-br from-white to-academy-blue-50 p-5 rounded-lg hover:bg-gradient-to-br hover:from-academy-blue-50 hover:to-academy-blue-100 transition-colors duration-300 border-2 border-academy-blue-100 group/item hover:-translate-y-1 hover:shadow-lg transform transition-all animate-fade-in-up shadow-md relative"
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      {/* 庄重蓝色游戏卡片装饰 - 角落点 */}
                      <div className="absolute top-0 left-0 w-2 h-2 bg-academy-blue-400/80 rounded-full"></div>
                      <div className="absolute top-0 right-0 w-2 h-2 bg-academy-blue-500/80 rounded-full"></div>
                      
                      <div className="flex items-center space-x-3">
                        {/* 庄重蓝色游戏风格图标 */}
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-academy-blue-400 to-academy-blue-500 flex items-center justify-center group-hover/item:bg-gradient-to-br group-hover/item:from-academy-blue-500 group-hover/item:to-academy-blue-600 transition-colors transform rotate-6 group-hover/item:rotate-0 duration-300 border border-academy-blue-300/50">
                          <div className="text-white group-hover/item:text-white transition-colors">
                            {iconMap[unit.icon] || <Globe className="w-4 h-4" />}
                          </div>
                        </div>
                        
                        {/* 庄重蓝色游戏风格文字 */}
                        <span className="font-medium text-academy-blue-800 group-hover/item:text-academy-blue-900 transition-colors text-lg relative">
                          {unit.name}
                          <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-academy-blue-300 group-hover/item:w-full transition-all duration-300"></span>
                        </span>
                      </div>
                      
                      {/* 庄重蓝色游戏风格装饰线 */}
                      <div className="mt-3 h-0.5 w-full bg-gradient-to-r from-transparent via-academy-blue-200 to-transparent rounded-full group-hover/item:bg-gradient-to-r group-hover/item:from-transparent group-hover/item:via-academy-blue-300 group-hover/item:to-transparent transition-colors"></div>
                    </div>
                  ))}
                </div>
                
                {/* 庄重蓝色游戏风格底部装饰 - 进度条 */}
                <div className="mt-8 flex justify-center">
                  <div className="h-3 w-40 bg-gradient-to-r from-academy-blue-100 to-academy-blue-200 rounded-full overflow-hidden border border-academy-blue-200 p-0.5">
                    <div className="h-full w-full bg-gradient-to-r from-academy-blue-400 via-academy-blue-500 to-academy-blue-400 rounded-full animate-pulse relative">
                      {/* 进度条光点 */}
                      <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.4)_50%,transparent_100%)] animate-slide-in-right" style={{ animationDuration: '1.5s', animationIterationCount: 'infinite' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* 底部装饰元素 - 庄重蓝色游戏风格 */}
        <div className="mt-16 relative">
          {/* 庄重蓝色游戏风格分隔线 */}
          <div className="flex justify-center mb-8">
            <div className="flex space-x-1">
              {Array.from({length: 20}).map((_, i) => (
                <div 
                  key={i} 
                  className={`w-2 h-2 ${i % 3 === 0 ? 'bg-academy-blue-400' : i % 3 === 1 ? 'bg-academy-blue-500' : 'bg-academy-blue-600'} opacity-90`}
                  style={{ 
                    animationDelay: `${i * 0.1}s`,
                    animation: i % 2 === 0 ? 'pulse 2s infinite' : 'none'
                  }}
                ></div>
              ))}
            </div>
          </div>
          
          {/* 高科技游戏控制器装饰 */}
          <div className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 w-full flex justify-center opacity-10">
            <div className="relative">
              <Hexagon className="w-40 h-40 text-academy-blue-500" />
              <div className="absolute inset-0 blur-md bg-academy-blue-300/30 rounded-full"></div>
            </div>
          </div>
          
          {/* 底部庄重蓝色游戏风格几何装饰 */}
          <div className="absolute bottom-0 left-0 w-24 h-24 opacity-20">
            <div className="w-full h-full border-l-4 border-b-4 border-academy-blue-500 rounded-bl-3xl"></div>
            <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-academy-blue-400 rounded-full animate-pulse"></div>
          </div>
          
          <div className="absolute bottom-0 right-0 w-24 h-24 opacity-20">
            <div className="w-full h-full border-r-4 border-b-4 border-academy-blue-500 rounded-br-3xl"></div>
            <div className="absolute top-1/2 right-1/2 w-4 h-4 bg-academy-blue-400 rounded-full animate-pulse"></div>
          </div>
          
          {/* 庄重蓝色游戏风格粒子效果 */}
          {showParticles && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {Array.from({length: 15}).map((_, i) => (
                <div 
                  key={i}
                  className="absolute w-2 h-2 rounded-full bg-academy-blue-300"
                  style={{
                    top: `${(i * 41 + 17) % 100}%`,
                    left: `${(i * 59 + 23) % 100}%`,
                    opacity: (i % 4) * 0.12 + 0.2,
                    animation: `float ${2 + (i % 4) * 0.8}s infinite`,
                    animationDelay: `${i * 0.15}s`
                  }}
                ></div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
