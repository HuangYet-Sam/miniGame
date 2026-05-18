'use client';

import { useState, ReactNode, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  Users, 
  Vote, 
  Calendar, 
  Settings, 
  Menu, 
  X, 
  Bell, 
  Moon, 
  Sun, 
  LogOut,
  Trophy,
  Home,
  User,
  Shield,
  Tags,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from '@/components/ui/dropdown-menu';
import { toast } from 'sonner';
import { signOut, useSession } from 'next-auth/react';

interface AdminLayoutProps {
  children: ReactNode;
}

// P2-2: 用户类型安全
interface AdminUser {
  id?: string;
  name?: string | null;
  email?: string | null;
  avatar?: string | null;
  role?: string;
}

// 导航项类型
interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

// NavList 组件 props
interface NavListProps {
  items: NavItem[];
  pathname: string | null;
  variant: 'mobile' | 'desktop';
  onItemClick?: () => void;
}

// 面包屑映射
const breadcrumbMap: Record<string, string> = {
  '/admin': '仪表盘',
  '/admin/contest': '赛事配置',
  '/admin/works': '作品管理',
  '/admin/users': '用户管理',
  '/admin/voting': '投票管理',
  '/admin/categories': '分类管理',
  '/admin/settings': '站点设置',
  '/admin/settings/system': '系统配置',
  '/admin/translation': '翻译管理',
};

// P2-1: 抽取侧边栏 NavList 组件
const NavList = ({ items, pathname, variant, onItemClick }: NavListProps) => {
  const isMobile = variant === 'mobile';

  return (
    <nav className={`${isMobile ? 'p-4' : 'flex-1 p-4'} space-y-2`}>
      {items.map((item) => {
        const isActive = pathname === item.href || (item.href !== '/admin' && pathname?.startsWith(item.href));

        if (isMobile) {
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onItemClick}
              className={`group flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 relative ${
                isActive
                  ? 'bg-gradient-to-r from-academy-blue-500/90 to-academy-blue-400/90 text-yellow-300 shadow-lg ring-1 ring-yellow-300/30'
                  : 'hover:bg-gradient-to-r hover:from-academy-blue-400/60 hover:to-academy-blue-500/60 hover:text-yellow-200 text-white/90'
              }`}
            >
              <span className={`inline-block w-1.5 h-1.5 rounded-full mr-3 transition-all duration-200 ${
                isActive
                  ? 'bg-yellow-300'
                  : 'bg-yellow-300/60 group-hover:bg-yellow-300'
              }`} />
              <item.icon className={`mr-3 h-4 w-4 transition-all duration-200 ${
                isActive
                  ? 'opacity-100 text-yellow-300'
                  : 'opacity-80 group-hover:opacity-100'
              }`} />
              {item.name}
            </Link>
          );
        }

        // Desktop variant
        return (
          <Link
            key={item.name}
            href={item.href}
            className={`group flex items-center px-3 py-3 rounded-lg text-base font-bold transition-all duration-200 relative overflow-hidden
              ${isActive
                ? 'bg-gradient-to-r from-academy-blue-500/90 to-academy-blue-400/90 text-yellow-300 shadow-lg scale-105 ring-2 ring-yellow-300/30'
                : 'hover:bg-gradient-to-r hover:from-academy-blue-400/60 hover:to-academy-blue-500/60 hover:text-yellow-200 text-white/90 hover:scale-102'}
            `}
          >
            {/* 激活状态的光效 */}
            {isActive && (
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-300/20 to-transparent "></div>
            )}
            
            {/* 像素点缀 */}
            <span className={`inline-block w-2 h-2 rounded-full mr-3 shadow-pixel group-hover:scale-125 transition-transform duration-200 ${
              isActive
                ? 'bg-yellow-300'
                : 'bg-yellow-300/60 group-hover:bg-yellow-300'
            }`} />
            
            <item.icon className={`mr-3 h-5 w-5 transition-all duration-200 ${
              isActive
                ? 'opacity-100 text-yellow-300'
                : 'opacity-80 group-hover:opacity-100 group-hover:text-yellow-200'
            }`} />
            
            <span className="relative z-10">{item.name}</span>
            
            {/* 悬停效果 */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>
          </Link>
        );
      })}
    </nav>
  );
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const { data: session, status } = useSession();

  // 获取面包屑文本
  const breadcrumb = pathname ? breadcrumbMap[pathname] : undefined;

  // 获取用户信息并验证权限
  useEffect(() => {
    if (status === 'loading') {
      setLoading(true);
      return;
    }

    if (status === 'unauthenticated' || !session?.user) {
      router.push('/login?adminAccess=denied');
      return;
    }
    
    // 验证用户是否具有admin权限
    if (session.user.role !== 'admin') {
      toast.error('您没有管理员权限');
      router.push('/login?adminAccess=denied');
      return;
    }
    
    setUser({
      id: session.user.id!,
      name: session.user.name,
      email: session.user.email!,
      avatar: session.user.image,
      role: session.user.role
    });
    setLoading(false);
  }, [session, status, router]);

  // 登出功能
  const handleLogout = async () => {
    try {
      // 使用NextAuth的signOut方法
      await signOut({ 
        redirect: false,
        callbackUrl: "/login" 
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
        // 使用当前主机名作为domain清理cookie
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname}; secure; samesite=lax`;
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; secure; samesite=lax`;
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      });
      
      toast.success('已成功登出');
      
      // 强制刷新页面以确保状态完全清除
      window.location.href = '/login';
    } catch (error) {
      console.error('登出错误:', error);
      toast.error('登出失败，请重试');
      // 即使signOut失败，也要强制跳转和刷新
      window.location.href = '/login';
    }
  };
  
  const navigation: NavItem[] = [
    { name: '仪表盘', href: '/admin', icon: LayoutDashboard },
    { name: '作品管理', href: '/admin/works', icon: FileSpreadsheet },
    { name: '分类管理', href: '/admin/categories', icon: Tags },
    { name: '用户管理', href: '/admin/users', icon: Users },
    { name: '投票管理', href: '/admin/voting', icon: Vote },
    { name: '活动管理', href: '/admin/contest', icon: Trophy },
    { name: '翻译管理', href: '/admin/translation', icon: Shield },
    { name: '系统设置', href: '/admin/settings', icon: Settings },
  ];
  
  return (
    <div className="flex h-screen bg-background">
      {/* 移动端侧边栏 */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 w-64 bg-gradient-to-b from-academy-blue-700 via-academy-blue-900 to-black border-r border-academy-blue-500/30 relative overflow-hidden">
          {/* 移动端背景 */}
          <img src="/images/game-elements/pixel-stars.svg" alt="stars" className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none select-none" />
          
          {/* 移动端顶部 */}
          <div className="flex items-center justify-between px-4 h-16 border-b border-academy-blue-500/30 relative z-10">
            <div className="flex items-center gap-2">
              <img src="/images/game-elements/controller-pattern.svg" alt="logo" className="h-6 w-6" />
              <Link href="/admin" className="font-bold text-lg text-white">管理后台</Link>
            </div>
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)} className="text-white hover:bg-academy-blue-500/30">
              <X className="h-5 w-5" />
            </Button>
          </div>
          
          {/* 移动端用户信息 */}
          {user && (
            <div className="px-4 py-3 border-b border-academy-blue-500/30 relative z-10">
              <div className="flex items-center gap-2 p-2 rounded-lg bg-academy-blue-500/20">
                <Avatar className="h-8 w-8 ring-1 ring-yellow-300/50">
                  <AvatarImage src={user.avatar ?? undefined} alt={user.name ?? ''} />
                  <AvatarFallback className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-academy-blue-900 font-bold text-xs">
                    {user.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-yellow-200 truncate">{user.name || '未设置姓名'}</p>
                  <div className="flex items-center gap-1">
                    <Shield className="h-3 w-3 text-yellow-300" />
                    <span className="text-xs text-yellow-300/80">管理员</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* P2-1: 使用 NavList 组件（移动端） */}
          <div className="relative z-10">
            <NavList items={navigation} pathname={pathname} variant="mobile" onItemClick={() => setSidebarOpen(false)} />
          </div>
        </div>
      </div>

      {/* 桌面端侧边栏 */}
      <div className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 border-r bg-gradient-to-b from-academy-blue-700 via-academy-blue-900 to-black relative overflow-hidden">
        {/* 像素星星背景 */}
        <img src="/images/game-elements/pixel-stars.svg" alt="stars" className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none select-none" />
        
        {/* 顶部Logo区域 */}
        <div className="flex items-center h-16 px-4 border-b border-academy-blue-500/30 relative z-10">
          <img src="/images/game-elements/controller-pattern.svg" alt="logo" className="h-8 w-8 mr-2" />
          <div>
            <Link href="/admin" className="font-extrabold text-xl tracking-wider text-white drop-shadow-lg hover:text-yellow-200 transition-colors">
              管理后台
            </Link>
            <div className="text-xs text-academy-blue-200 font-mono mt-1 opacity-80">MiniGame Admin</div>
          </div>
        </div>
        
        {/* 用户信息卡片 */}
        {user && (
          <div className="px-4 py-3 border-b border-academy-blue-500/30 relative z-10">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-academy-blue-500/20 backdrop-blur-sm border border-academy-blue-400/30">
              <Avatar className="h-10 w-10 ring-2 ring-yellow-300/50">
                <AvatarImage src={user.avatar ?? undefined} alt={user.name ?? ''} />
                <AvatarFallback className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-academy-blue-900 font-bold">
                  {user.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-yellow-200 truncate">{user.name || '未设置姓名'}</p>
                <div className="flex items-center gap-1 mt-1">
                  <Shield className="h-3 w-3 text-yellow-300" />
                  <span className="text-xs text-yellow-300/80 font-medium">管理员</span>
                </div>
              </div>
            </div>
          </div>
        )}
        
        <div className="flex-1 flex flex-col overflow-y-auto relative z-10">
          {/* P2-1: 使用 NavList 组件（桌面端） */}
          <NavList items={navigation} pathname={pathname} variant="desktop" />
          
          {/* P2-3: 侧边栏底部替换为版本号 */}
          <div className="mt-auto mb-4 px-4 relative z-10">
            <div className="p-4 border-t border-academy-blue-500/30">
              <p className="text-xs text-academy-blue-300/60 text-center">
                Mini Game PLUS v2.0
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 主内容区域 */}
      <div className="lg:pl-64 flex flex-col flex-1">
        {/* 顶部导航栏 */}
        <div className="sticky top-0 z-10 flex items-center justify-between h-16 px-4 border-b bg-gradient-to-r from-card via-card to-card/95 backdrop-blur-sm shadow-sm">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            
            {/* P2-8: 面包屑导航 */}
            <nav className="flex items-center text-sm text-muted-foreground">
              <Link href="/admin" className="hover:text-foreground transition-colors">后台</Link>
              {breadcrumb && (
                <>
                  <ChevronRight className="h-3 w-3 mx-1" />
                  <span className="text-foreground">{breadcrumb}</span>
                </>
              )}
            </nav>
          </div>
          
          <div className="flex items-center gap-3">
            {/* 返回首页按钮 */}
            <Link href="/">
              <Button variant="outline" size="sm" className="gap-2 hover:bg-primary/10 transition-colors">
                <Home className="h-4 w-4" />
                <span className="hidden sm:inline">返回首页</span>
              </Button>
            </Link>

            {/* 通知按钮 */}
            <Button variant="ghost" size="icon" className="relative hover:bg-primary/10 transition-colors">
              <Bell className="h-5 w-5" />
              {/* Notification indicator removed */}
            </Button>
            
            {/* 主题切换按钮 */}
            <Button 
              variant="ghost" 
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="hover:bg-primary/10 transition-colors"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            
            <Separator orientation="vertical" className="h-6" />
            
            {/* 用户信息和登出 */}
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-muted animate-pulse"></div>
                <div className="h-4 w-20 bg-muted rounded animate-pulse hidden sm:block"></div>
              </div>
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full hover:bg-primary/10 transition-colors">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user.avatar ?? undefined} alt={user.name ?? ''} />
                      <AvatarFallback className="bg-gradient-to-br from-primary/20 to-primary/10 text-primary font-semibold">
                        {user.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.name || '未设置姓名'}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <Shield className="h-3 w-3 text-amber-500" />
                        <span className="text-xs text-amber-600 font-medium">管理员</span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="cursor-pointer">
                      <User className="mr-2 h-4 w-4" />
                      <span>个人资料</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/" className="cursor-pointer">
                      <Home className="mr-2 h-4 w-4" />
                      <span>返回首页</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-red-600 hover:text-red-700 hover:bg-red-50">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>退出登录</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link href="/login">
                <Button size="sm" className="gap-2">
                  <User className="h-4 w-4" />
                  <span>登录</span>
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* 页面内容 */}
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
