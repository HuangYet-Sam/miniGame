"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Loader2, Save, RefreshCw, Monitor, Server, Shield, FileText } from 'lucide-react';

interface SystemConfig {
  // 认证配置
  userSessionExpiry: number;
  adminSessionExpiry: number;
  
  // 文件上传配置
  maxImageSize: number;
  maxVideoSize: number;
  maxGameSize: number;
  
  // 功能开关
  enableRegistration: boolean;
  enableVoting: boolean;
  enableWorkSubmission: boolean;
  
  // 缓存配置
  manifestCacheTime: number;
  apiCacheTime: number;
}

const DEFAULT_CONFIG: SystemConfig = {
  userSessionExpiry: 7 * 24 * 60 * 60, // 7天
  adminSessionExpiry: 24 * 60 * 60, // 24小时
  maxImageSize: 5 * 1024 * 1024, // 5MB
  maxVideoSize: 50 * 1024 * 1024, // 50MB
  maxGameSize: 500 * 1024 * 1024, // 500MB
  enableRegistration: true,
  enableVoting: true,
  enableWorkSubmission: true,
  manifestCacheTime: 3600, // 1小时
  apiCacheTime: 300, // 5分钟
};

export default function SystemConfigPage() {
  const [config, setConfig] = useState<SystemConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cacheLoading, setCacheLoading] = useState(false);

  const clearCache = async (type: string) => {
    setCacheLoading(true);
    try {
      const res = await fetch('/api/admin/cache/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      if (!res.ok) throw new Error('清理失败');
      toast.success(`${type === 'all' ? '全部' : type}缓存已清理`);
    } catch (error) {
      toast.error('缓存清理失败');
    } finally {
      setCacheLoading(false);
    }
  };

  // 加载系统配置
  const loadConfig = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/admin/settings/system');
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setConfig(data.data);
        toast.success('系统配置加载成功');
      } else {
        throw new Error(data.error || '加载系统配置失败');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '未知错误';
      setError(errorMessage);
      toast.error('加载系统配置失败: ' + errorMessage);
      console.error('加载系统配置失败:', err);
    } finally {
      setLoading(false);
    }
  };

  // 保存系统配置
  const saveConfig = async () => {
    if (!config) return;
    
    try {
      setSaving(true);
      setError(null);
      
      const response = await fetch('/api/admin/settings/system', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        toast.success('系统配置保存成功');
      } else {
        throw new Error(data.error || '保存失败');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '未知错误';
      setError(errorMessage);
      toast.error('保存系统配置失败: ' + errorMessage);
      console.error('保存系统配置失败:', err);
    } finally {
      setSaving(false);
    }
  };

  // 更新配置项
  const updateConfig = (key: keyof SystemConfig, value: any) => {
    setConfig(prev => prev ? { ...prev, [key]: value } : prev);
  };

  // 保存单个功能开关（立即保存到后端）
  const saveFeatureToggle = async (key: 'enableRegistration' | 'enableVoting' | 'enableWorkSubmission', value: boolean) => {
    try {
      const response = await fetch('/api/admin/settings/system', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ [key]: value }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success) {
        toast.success(`功能开关已${value ? '开启' : '关闭'}`);
      } else {
        throw new Error(data.error || '保存失败');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '未知错误';
      toast.error('保存功能开关失败: ' + errorMessage);
      // 回滚状态
      setConfig(prev => prev ? { ...prev, [key]: !value } : prev);
      console.error('保存功能开关失败:', err);
    }
  };

  // 将字节转换为MB
  const bytesToMB = (bytes: number) => Math.round(bytes / (1024 * 1024));
  
  // 将MB转换为字节
  const mbToBytes = (mb: number) => mb * 1024 * 1024;

  // 将秒转换为小时
  const secondsToHours = (seconds: number) => Math.round(seconds / 3600);
  
  // 将小时转换为秒
  const hoursToSeconds = (hours: number) => hours * 3600;

  // 初始化加载
  useEffect(() => {
    loadConfig();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">加载系统配置中...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">系统配置</h2>
          <p className="text-muted-foreground mt-1">管理系统级配置和安全设置</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={loadConfig} variant="outline" disabled={loading}>
            <RefreshCw className="h-4 w-4 mr-2" />
            重新加载
          </Button>
          <Button onClick={saveConfig} disabled={saving}>
            {saving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            保存配置
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">错误: {error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 认证配置 */}
        <Card className="bg-card border-0 shadow-lg overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 pb-4">
            <div className="flex items-center">
              <div className="p-2 bg-blue-500 rounded-lg mr-3 shadow-lg">
                <Monitor className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                  认证配置
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground">
                  用户会话和认证相关设置
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="userSessionExpiry">用户会话过期时间（小时）</Label>
              <Input
                id="userSessionExpiry"
                type="number"
                min="1"
                max="720"
                value={secondsToHours(config.userSessionExpiry)}
                onChange={(e) => updateConfig('userSessionExpiry', hoursToSeconds(Number(e.target.value)))}
              />
              <p className="text-sm text-muted-foreground">
                普通用户登录后的有效时间，默认168小时（7天）
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="adminSessionExpiry">管理员会话过期时间（小时）</Label>
              <Input
                id="adminSessionExpiry"
                type="number"
                min="1"
                max="168"
                value={secondsToHours(config.adminSessionExpiry)}
                onChange={(e) => updateConfig('adminSessionExpiry', hoursToSeconds(Number(e.target.value)))}
              />
              <p className="text-sm text-muted-foreground">
                管理员登录后的有效时间，默认24小时
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 文件上传配置 */}
        <Card className="bg-card border-0 shadow-lg overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50 pb-4">
            <div className="flex items-center">
              <div className="p-2 bg-green-500 rounded-lg mr-3 shadow-lg">
                <Server className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                  📁 文件上传配置
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground">
                  文件大小和类型限制设置
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="maxImageSize">图片文件最大大小（MB）</Label>
              <Input
                id="maxImageSize"
                type="number"
                min="1"
                max="100"
                value={bytesToMB(config.maxImageSize)}
                onChange={(e) => updateConfig('maxImageSize', mbToBytes(Number(e.target.value)))}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="maxVideoSize">视频文件最大大小（MB）</Label>
              <Input
                id="maxVideoSize"
                type="number"
                min="1"
                max="1000"
                value={bytesToMB(config.maxVideoSize)}
                onChange={(e) => updateConfig('maxVideoSize', mbToBytes(Number(e.target.value)))}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="maxGameSize">游戏文件最大大小（MB）</Label>
              <Input
                id="maxGameSize"
                type="number"
                min="1"
                max="2000"
                value={bytesToMB(config.maxGameSize)}
                onChange={(e) => updateConfig('maxGameSize', mbToBytes(Number(e.target.value)))}
              />
            </div>
          </CardContent>
        </Card>

        {/* 功能开关 */}
        <Card className="bg-card border-0 shadow-lg overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 pb-4">
            <div className="flex items-center">
              <div className="p-2 bg-purple-500 rounded-lg mr-3 shadow-lg">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                  功能开关
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground">
                  控制系统核心功能的启用状态
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {/* 用户注册开关 */}
            <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex-1 mr-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg"><FileText className="h-5 w-5" /></span>
                  <h4 className="font-semibold text-foreground">用户注册</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  控制新用户注册功能的启用状态，关闭后注册API将被禁用
                </p>
              </div>
              <Switch
                checked={config.enableRegistration}
                onCheckedChange={(checked) => {
                  setConfig(prev => prev ? { ...prev, enableRegistration: checked } : prev);
                  saveFeatureToggle('enableRegistration', checked);
                }}
                className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-blue-500 data-[state=checked]:to-indigo-500"
              />
            </div>

            {/* 作品提交开关 */}
            <div className="flex items-center justify-between p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex-1 mr-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">📤</span>
                  <h4 className="font-semibold text-foreground">作品提交</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  控制整个系统的作品提交功能，关闭后作品上传API将被禁用
                </p>
              </div>
              <Switch
                checked={config.enableWorkSubmission}
                onCheckedChange={(checked) => {
                  setConfig(prev => prev ? { ...prev, enableWorkSubmission: checked } : prev);
                  saveFeatureToggle('enableWorkSubmission', checked);
                }}
                className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-orange-500 data-[state=checked]:to-amber-500"
              />
            </div>

            {/* 投票功能开关 */}
            <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex-1 mr-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">🗳️</span>
                  <h4 className="font-semibold text-foreground">投票功能</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  控制整个系统的投票功能，关闭后所有投票API将被禁用。也可在投票管理页面中操作
                </p>
              </div>
              <Switch
                checked={config.enableVoting}
                onCheckedChange={(checked) => {
                  setConfig(prev => prev ? { ...prev, enableVoting: checked } : prev);
                  saveFeatureToggle('enableVoting', checked);
                }}
                className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-green-500 data-[state=checked]:to-emerald-500"
              />
            </div>
          </CardContent>
        </Card>

        {/* 缓存配置 */}
        <Card className="bg-card border-0 shadow-lg overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50 pb-4">
            <div className="flex items-center">
              <div className="p-2 bg-orange-500 rounded-lg mr-3 shadow-lg">
                <Server className="h-5 w-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                  ⚡ 缓存配置
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground">
                  系统缓存时间设置
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="manifestCacheTime">应用清单缓存时间（秒）</Label>
              <Input
                id="manifestCacheTime"
                type="number"
                min="60"
                max="86400"
                value={config.manifestCacheTime}
                onChange={(e) => updateConfig('manifestCacheTime', Number(e.target.value))}
              />
              <p className="text-sm text-muted-foreground">
                PWA应用清单的缓存时间，默认3600秒（1小时）
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="apiCacheTime">API缓存时间（秒）</Label>
              <Input
                id="apiCacheTime"
                type="number"
                min="60"
                max="3600"
                value={config.apiCacheTime}
                onChange={(e) => updateConfig('apiCacheTime', Number(e.target.value))}
              />
              <p className="text-sm text-muted-foreground">
                API响应的缓存时间，默认300秒（5分钟）
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 缓存管理 */}
      <Card className="mt-6 bg-card border-0 shadow-lg overflow-hidden">
        <CardHeader>
          <CardTitle>缓存管理</CardTitle>
          <CardDescription>清理系统缓存以刷新数据</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button variant="outline" onClick={() => clearCache('contest')} disabled={cacheLoading}>
              🏆 活动缓存
            </Button>
            <Button variant="outline" onClick={() => clearCache('settings')} disabled={cacheLoading}>
              ⚙️ 设置缓存
            </Button>
            <Button variant="outline" onClick={() => clearCache('translation')} disabled={cacheLoading}>
翻译缓存
            </Button>
            <Button variant="destructive" onClick={() => clearCache('all')} disabled={cacheLoading}>
              🗑️ 清除全部
            </Button>
          </div>
          {cacheLoading && <p className="text-sm text-muted-foreground mt-2">清理中...</p>}
        </CardContent>
      </Card>
    </div>
  );
} 