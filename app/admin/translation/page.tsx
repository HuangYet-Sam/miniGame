'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, RefreshCw, Trash2, BarChart3, Database, Globe, Shield } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/admin/PageHeader';

interface TranslationStats {
  cacheStats: {
    memorySize: number;
    maxSize: number;
  };
  supportedModels: Array<{
    model: string;
    fields: string[];
    sourceLocale: string;
    targetLocales: string[];
  }>;
}

interface DatabaseStats {
  totalCacheEntries: number;
  cacheHitRate: number;
  expiredCacheCount?: number;
  languageStats?: Record<string, number>;
  recentTranslations?: Array<{
    sourceText?: string;
    key?: string;
    sourceLang: string;
    targetLang: string;
    createdAt?: string;
    timestamp?: string;
  }>;
  mostTranslatedTexts: Array<{
    sourceText: string;
    hitCount: number;
    sourceLocale: string;
    targetLocale: string;
  }>;
}

export default function TranslationManagePage() {
  const [stats, setStats] = useState<TranslationStats | null>(null);
  const [dbStats, setDbStats] = useState<DatabaseStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [cleanupLoading, setCleanupLoading] = useState(false);
  const [refreshLoading, setRefreshLoading] = useState(false);

  // 获取翻译统计信息
  const fetchStats = async () => {
    try {
      const response = await fetch('/api/translation?action=stats');
      if (response.ok) {
        const data = await response.json();
        setStats(data.data);
      } else {
        toast.error('获取翻译统计信息失败');
      }
    } catch (error) {
      console.error('获取翻译统计信息失败:', error);
      toast.error('获取翻译统计信息失败');
    }
  };

  // 获取数据库统计信息
  const fetchDatabaseStats = async () => {
    try {
      const response = await fetch('/api/admin/translation/stats');
      if (response.ok) {
        const data = await response.json();
        setDbStats(data.data);
      } else {
        toast.error('获取数据库统计信息失败');
      }
    } catch (error) {
      console.error('获取数据库统计信息失败:', error);
      toast.error('获取数据库统计信息失败');
    }
  };

  // 清理过期缓存
  const cleanupCache = async () => {
    setCleanupLoading(true);
    try {
      const response = await fetch('/api/translation?action=cleanup');
      if (response.ok) {
        toast.success('缓存清理完成');
        await fetchStats();
        await fetchDatabaseStats();
      } else {
        toast.error('缓存清理失败');
      }
    } catch (error) {
      console.error('缓存清理失败:', error);
      toast.error('缓存清理失败');
    } finally {
      setCleanupLoading(false);
    }
  };

  // 刷新统计信息
  const refreshStats = async () => {
    setRefreshLoading(true);
    try {
      await Promise.all([fetchStats(), fetchDatabaseStats()]);
      toast.success('统计信息已刷新');
    } catch (error) {
      toast.error('刷新统计信息失败');
    } finally {
      setRefreshLoading(false);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      await Promise.all([fetchStats(), fetchDatabaseStats()]);
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">加载翻译管理数据...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 现代化顶部横幅 */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 px-8 py-6 shadow-lg -m-6 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">翻译管理</h1>
              <p className="text-blue-100 mt-1">管理系统翻译缓存和统计信息</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={refreshStats}
              disabled={refreshLoading}
              className="bg-white/10 border-white/30 text-white hover:bg-white/20"
            >
              {refreshLoading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              刷新
            </Button>
            <Button
              variant="destructive"
              onClick={cleanupCache}
              disabled={cleanupLoading}
              className="bg-red-500/80 hover:bg-red-600 text-white border-white/30"
            >
              {cleanupLoading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Trash2 className="h-4 w-4 mr-2" />
              )}
              清理过期缓存
            </Button>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">概览</TabsTrigger>
          <TabsTrigger value="models">支持的模型</TabsTrigger>
          <TabsTrigger value="database">数据库统计</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">内存缓存</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats?.cacheStats.memorySize || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  最大容量: {stats?.cacheStats.maxSize || 0}
                </p>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width: `${Math.min(
                          ((stats?.cacheStats.memorySize || 0) /
                            (stats?.cacheStats.maxSize || 1)) *
                            100,
                          100
                        )}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">数据库缓存</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {dbStats?.totalCacheEntries || 0}
                </div>
                <p className="text-xs text-muted-foreground">总缓存条目</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">缓存命中率</CardTitle>
                <Globe className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {dbStats?.cacheHitRate ? `${dbStats.cacheHitRate.toFixed(1)}%` : '0%'}
                </div>
                <p className="text-xs text-muted-foreground">缓存效率</p>
              </CardContent>
            </Card>
          </div>

          <Alert>
            <Globe className="h-4 w-4" />
            <AlertDescription>
              自动翻译功能已启用。当内容在后台管理端更新时，系统会自动进行翻译并缓存结果，
              减少重复的API调用。缓存有效期为7天。
            </AlertDescription>
          </Alert>

          {/* 语言分布 */}
          {dbStats?.languageStats && Object.keys(dbStats.languageStats).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>语言分布</CardTitle>
                <CardDescription>各语言翻译缓存数量统计</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {Object.entries(dbStats.languageStats).map(([lang, count]: [string, any]) => (
                    <div key={lang} className="text-center p-3 bg-muted rounded-lg">
                      <p className="text-2xl font-bold text-purple-600">{String(count)}</p>
                      <p className="text-sm text-muted-foreground">{lang}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* 最近翻译活动 */}
          {dbStats?.recentTranslations && dbStats.recentTranslations.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>最近翻译活动</CardTitle>
                <CardDescription>最近执行的翻译请求记录</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {dbStats.recentTranslations.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center text-sm border-b pb-2">
                      <span className="text-muted-foreground truncate max-w-[50%]">{item.sourceText || item.key || '-'}</span>
                      <div className="flex gap-2 text-muted-foreground">
                        <span>{item.sourceLang} → {item.targetLang}</span>
                        <span>{new Date(item.createdAt || item.timestamp).toLocaleString('zh-CN')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="models" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {stats?.supportedModels.map((model) => (
              <Card key={model.model}>
                <CardHeader>
                  <CardTitle className="text-lg">{model.model}</CardTitle>
                  <CardDescription>
                    支持的翻译字段和语言配置
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">翻译字段:</h4>
                    <div className="flex flex-wrap gap-1">
                      {model.fields.map((field) => (
                        <Badge key={field} variant="secondary">
                          {field}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">语言配置:</h4>
                    <p className="text-sm text-muted-foreground">
                      源语言: <Badge variant="outline">{model.sourceLocale}</Badge>
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      目标语言: {model.targetLocales.map((locale) => (
                        <Badge key={locale} variant="outline" className="ml-1">
                          {locale}
                        </Badge>
                      ))}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="database" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>热门翻译内容</CardTitle>
              <CardDescription>
                最常被翻译的内容和使用频率
              </CardDescription>
            </CardHeader>
            <CardContent>
              {dbStats?.mostTranslatedTexts && dbStats.mostTranslatedTexts.length > 0 ? (
                <div className="space-y-4">
                  {dbStats.mostTranslatedTexts.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex-1">
                        <p className="font-medium truncate max-w-md">
                          {item.sourceText}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {item.sourceLocale} → {item.targetLocale}
                        </p>
                      </div>
                      <Badge variant="secondary">
                        {item.hitCount} 次使用
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  暂无翻译数据
                </p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}