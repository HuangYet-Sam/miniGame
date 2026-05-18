"use client";

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Globe, Settings, Monitor, Server } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface SettingsLayoutProps {
  children: React.ReactNode;
}

export default function SettingsLayout({ children }: SettingsLayoutProps) {
  const pathname = usePathname();
  
  const settingsNavigation = [
    { 
      name: '网站设置', 
      href: '/admin/settings', 
      icon: Globe,
      description: '网站基本信息、SEO、社交媒体等设置'
    },
    { 
      name: '系统配置', 
      href: '/admin/settings/system', 
      icon: Server,
      description: '系统级配置、文件上传、认证等设置'
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-muted via-blue-50 to-indigo-50">
      {/* 现代化顶部横幅 */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 px-8 py-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-card/20 rounded-xl backdrop-blur-sm">
              <Settings className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">⚙️ 系统设置管理</h1>
              <p className="text-blue-100 mt-1">System Settings Management</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-8">
        {/* 设置导航选项卡 */}
        <Card className="mb-6 bg-card border-0 shadow-lg">
          <div className="p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              {settingsNavigation.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`flex-1 group relative overflow-hidden rounded-lg border-2 transition-all duration-300 ${
                      isActive 
                        ? 'border-blue-500 bg-blue-50 shadow-lg scale-105' 
                        : 'border-border hover:border-blue-300 hover:bg-blue-50/50'
                    }`}
                  >
                    <div className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg transition-colors ${
                          isActive 
                            ? 'bg-blue-500 text-white' 
                            : 'bg-muted text-muted-foreground group-hover:bg-blue-100 group-hover:text-blue-600'
                        }`}>
                          <item.icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <h3 className={`font-semibold text-sm ${
                            isActive ? 'text-blue-900' : 'text-foreground'
                          }`}>
                            {item.name}
                          </h3>
                          <p className={`text-xs mt-1 ${
                            isActive ? 'text-blue-600' : 'text-muted-foreground'
                          }`}>
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </div>
                    {isActive && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-purple-500" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </Card>

        {/* 页面内容 */}
        <div>
          {children}
        </div>
      </div>
    </div>
  );
} 