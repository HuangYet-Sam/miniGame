"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useNextAuth";
import { useLanguage } from "@/lib/i18n/language-context";
import { User, Trophy, LogOut, Settings } from "lucide-react";

export default function AuthNav() {
  const { user, loading, logout } = useAuth();
  const { t } = useLanguage();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  
  // 确保组件已挂载
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      // logout方法内部已经有成功提示和页面跳转，这里不需要重复操作
    } catch (error) {
      toast.error(t('common.logoutFailed'));
    }
  };

  // 处理个人资料点击事件
  const handleProfileClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // 检查是否有有效的用户
    if (!user) {
      e.preventDefault();
      toast.error(t('common.pleaseLogin'));
      window.location.href = '/login';
    }
  };

  // 如果在登录或注册页面，不显示登录/注册按钮
  if (pathname === "/login" || pathname === "/register") {
    return null;
  }

  // 如果组件未挂载或正在加载，显示加载状态
  if (!mounted || loading) {
    return (
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-full bg-gray-200 animate-pulse"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login">
          <Button variant="ghost" size="sm">
            {t('common.login')}
          </Button>
        </Link>
        <Link href="/register">
          <Button variant="default" size="sm">
            {t('common.register')}
          </Button>
        </Link>
      </div>
    );
  }

  const isAdmin = user.role === 'admin';

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="relative h-8 w-8 rounded-full hover:bg-accent/50 transition-colors"
          aria-label={t('common.userMenu')}
        >
          <Avatar className="h-8 w-8 ring-2 ring-primary/10 hover:ring-primary/30 transition-all">
            <AvatarImage
              src={user.image || "/images/avatars/default-1.svg"}
              alt={user.name || t('common.userAvatar')}
            />
            <AvatarFallback>
              {user.name?.charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64 p-2" align="end" forceMount>
        <div className="flex items-center justify-start gap-3 p-2 mb-1">
          <Avatar className="h-10 w-10 border-2 border-primary/10">
            <AvatarImage
              src={user.image || "/images/avatars/default-1.svg"}
              alt={user.name || t('common.userAvatar')}
            />
            <AvatarFallback>
              {user.name?.charAt(0).toUpperCase() || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col space-y-1 leading-none">
            <p className="font-medium text-base">{user.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user.email}</p>
            {isAdmin && (
              <p className="text-xs text-blue-500 font-semibold">{t('common.admin')}</p>
            )}
          </div>
        </div>
        <DropdownMenuSeparator className="my-1" />
        {isAdmin && (
          <Link href="/admin" className="w-full" onClick={handleProfileClick}>
            <DropdownMenuItem className="flex items-center gap-2 py-2 cursor-pointer">
              <Settings className="h-4 w-4" />
              <span>{t('common.adminConsole')}</span>
            </DropdownMenuItem>
          </Link>
        )}
        <Link href="/profile" className="w-full" onClick={handleProfileClick}>
          <DropdownMenuItem className="flex items-center gap-2 py-2 cursor-pointer">
            <User className="h-4 w-4" />
            <span>{t('common.profile')}</span>
          </DropdownMenuItem>
        </Link>
        <Link href="/account/works" className="w-full" onClick={handleProfileClick}>
          <DropdownMenuItem className="flex items-center gap-2 py-2 cursor-pointer">
            <Trophy className="h-4 w-4" />
            <span>{t('common.myWorks')}</span>
          </DropdownMenuItem>
        </Link>
        <DropdownMenuSeparator className="my-1" />
        <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2 py-2 cursor-pointer text-destructive hover:text-destructive">
          <LogOut className="h-4 w-4" />
          <span>{t('common.logout')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}