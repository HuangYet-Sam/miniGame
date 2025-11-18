'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, Bell } from 'lucide-react';
import { checkConfigUpdates } from '@/hooks/useConfigSync';
import { toast } from 'sonner';

interface ConfigUpdateNotifierProps {
  className?: string;
}

export function ConfigUpdateNotifier({ className }: ConfigUpdateNotifierProps) {
  const [isChecking, setIsChecking] = useState(false);

  const handleManualRefresh = async () => {
    setIsChecking(true);
    try {
      await checkConfigUpdates();
      toast.success('配置已刷新', {
        description: '页面数据已更新到最新版本'
      });
    } catch (error) {
      toast.error('刷新失败', {
        description: '无法获取最新配置，请稍后重试'
      });
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Button
        variant="outline"
        size="sm"
        onClick={handleManualRefresh}
        disabled={isChecking}
        className="flex items-center gap-2"
      >
        <RefreshCw className={`h-4 w-4 ${isChecking ? 'animate-spin' : ''}`} />
        {isChecking ? '刷新中...' : '刷新配置'}
      </Button>
      
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Bell className="h-3 w-3" />
        <span>自动检测配置更新</span>
      </div>
    </div>
  );
}

// 简化版本 - 仅显示刷新按钮
export function QuickRefreshButton({ className }: { className?: string }) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await checkConfigUpdates();
      toast.success('配置已刷新');
    } catch (error) {
      toast.error('刷新失败');
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleRefresh}
      disabled={isRefreshing}
      className={`p-2 ${className}`}
      title="刷新配置"
    >
      <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
    </Button>
  );
}