'use client';

import { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Calendar,
  Clock,
  Settings,
  Save,
  BarChart3,
  ThumbsUp,
  AlertTriangle,
  Eye,
  RefreshCw,
  Activity,
  Users,
  TrendingUp,
  Target,
  Crown,
  Zap
} from 'lucide-react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { PageHeader } from '@/components/admin/PageHeader';
import { DataCard } from '@/components/admin/DataCard';
import { TableSkeleton } from '@/components/admin/TableSkeleton';
import { FormSkeleton } from '@/components/admin/FormSkeleton';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface VotingSettings {
  startDate: string;
  endDate: string;
  maxVotesPerUser: number;
  requireLogin: boolean;
  allowMultipleVotes: boolean;
  showRealTimeResults: boolean;
}

interface SystemConfig {
  enableVoting: boolean;
}

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: React.ReactNode;
  iconBg: string;
  subtitle?: string;
}

function StatCard({ title, value, change, trend, icon, iconBg, subtitle }: StatCardProps) {
  return (
    <Card className="bg-white border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02]">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
            <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
            {subtitle && <p className="text-xs text-gray-500 mb-2">{subtitle}</p>}
          </div>
          <div className={cn("p-4 rounded-xl shadow-md", iconBg)}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function VotingPage() {
  const [activeTab, setActiveTab] = useState('settings');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [displayCount, setDisplayCount] = useState<number>(6);
  const [votingSettings, setVotingSettings] = useState<VotingSettings>({
    startDate: '',
    endDate: '',
    maxVotesPerUser: 3,
    requireLogin: true,
    allowMultipleVotes: false,
    showRealTimeResults: false
  });
  
  const [systemConfig, setSystemConfig] = useState<SystemConfig>({
    enableVoting: false
  });
  const [votingStats, setVotingStats] = useState({
    totalVotes: 0,
    totalVoters: 0,
    topWorks: [],
    votesByDay: [],
    votesByHour: [],
    votesByRegion: [],
    abnormalVotes: 0,
    votingRate: 0
  });

  // 深度分析相关状态
  const [analysisType, setAnalysisType] = useState('overview');
  const [analysisStartDate, setAnalysisStartDate] = useState('');
  const [analysisEndDate, setAnalysisEndDate] = useState('');
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  // 异常检测相关状态
  const [anomalyThreshold, setAnomalyThreshold] = useState(20);
  const [anomalyTimeWindow, setAnomalyTimeWindow] = useState(60);
  const [anomalyStartDate, setAnomalyStartDate] = useState('');
  const [anomalyEndDate, setAnomalyEndDate] = useState('');
  const [anomalyData, setAnomalyData] = useState<any>(null);
  const [anomalyLoading, setAnomalyLoading] = useState(false);

  // 工具箱相关状态
  const [toolLoading, setToolLoading] = useState(false);
  const [toolResult, setToolResult] = useState<string>('');

  // 数据导出相关状态
  const [exportFormat, setExportFormat] = useState('json');
  const [exportStartDate, setExportStartDate] = useState('');
  const [exportEndDate, setExportEndDate] = useState('');
  const [exportLoading, setExportLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'settings') {
      fetchVotingSettings();
    } else if (activeTab === 'stats') {
      fetchVotingStats();
    }
  }, [activeTab]);
  
  const fetchVotingSettings = async () => {
    setLoading(true);
    try {
      // 获取投票设置
      const res = await fetch('/api/admin/voting/settings');
      if (!res.ok) throw new Error('获取投票设置失败');
      const data = await res.json();
      setVotingSettings(data);
      
      // 获取系统配置
      const sysRes = await fetch('/api/admin/settings/system');
      if (sysRes.ok) {
        const sysData = await sysRes.json();
        if (sysData.success) {
          setSystemConfig({
            enableVoting: sysData.data.enableVoting
          });
        }
      }
    } catch (error) {
      console.error('投票设置获取错误:', error);
    } finally {
      setLoading(false);
    }
  };
  
  const fetchVotingStats = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/voting/stats');
      if (!res.ok) throw new Error('获取投票统计数据失败');
      const data = await res.json();
      
      // 计算累计投票数据
      if (data.votesByDay && data.votesByDay.length > 0) {
        let cumulativeVotes = 0;
        data.votesByDay = data.votesByDay.map((day: any) => {
          cumulativeVotes += day.votes;
          return {
            ...day,
            cumulative: cumulativeVotes
          };
        });
      }
      
      setVotingStats(data);
    } catch (error) {
      console.error('投票统计数据获取错误:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalysis = async () => {
    setAnalysisLoading(true);
    try {
      const params = new URLSearchParams({ type: analysisType });
      if (analysisStartDate) params.append('startDate', analysisStartDate);
      if (analysisEndDate) params.append('endDate', analysisEndDate);
      
      const res = await fetch(`/api/admin/voting/analysis?${params}`);
      if (!res.ok) throw new Error('获取分析数据失败');
      const data = await res.json();
      setAnalysisData(data);
    } catch (error) {
      console.error('分析数据获取错误:', error);
      toast.error('获取分析数据失败');
    } finally {
      setAnalysisLoading(false);
    }
  };

  const fetchAnomaly = async () => {
    setAnomalyLoading(true);
    try {
      const params = new URLSearchParams({
        threshold: String(anomalyThreshold),
        timeWindow: String(anomalyTimeWindow),
      });
      if (anomalyStartDate) params.append('startDate', anomalyStartDate);
      if (anomalyEndDate) params.append('endDate', anomalyEndDate);
      
      const res = await fetch(`/api/admin/voting/anomaly?${params}`);
      if (!res.ok) throw new Error('获取异常检测数据失败');
      const data = await res.json();
      setAnomalyData(data);
    } catch (error) {
      console.error('异常检测错误:', error);
      toast.error('异常检测失败');
    } finally {
      setAnomalyLoading(false);
    }
  };

  const executeTool = async (action: 'resetVotes' | 'exportVotes' | 'detectAbnormal' | 'updateWorkStatus') => {
    setToolLoading(true);
    setToolResult('');
    try {
      const res = await fetch('/api/admin/voting/tools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) throw new Error('工具执行失败');
      const data = await res.json();
      toast.success('操作执行成功');
      setToolResult(JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('工具执行错误:', error);
      toast.error('操作执行失败');
    } finally {
      setToolLoading(false);
    }
  };

  const convertToCSV = (data: any) => {
    if (!data || !Array.isArray(data) || data.length === 0) return '';
    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];
    for (const row of data) {
      const values = headers.map(h => {
        const val = row[h] ?? '';
        return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
      });
      csvRows.push(values.join(','));
    }
    return csvRows.join('\n');
  };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const params = new URLSearchParams({ format: exportFormat });
      if (exportStartDate) params.append('startDate', exportStartDate);
      if (exportEndDate) params.append('endDate', exportEndDate);
      
      const res = await fetch(`/api/admin/voting/export?${params}`);
      if (!res.ok) throw new Error('导出失败');
      
      const data = await res.json();
      
      const blob = new Blob(
        [exportFormat === 'json' ? JSON.stringify(data, null, 2) : convertToCSV(data)],
        { type: exportFormat === 'json' ? 'application/json' : 'text/csv' }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `voting-export-${new Date().toISOString().split('T')[0]}.${exportFormat}`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('数据导出成功');
    } catch (error) {
      console.error('导出错误:', error);
      toast.error('导出失败');
    } finally {
      setExportLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      if (activeTab === 'settings') {
        await fetchVotingSettings();
      } else {
        await fetchVotingStats();
      }
    } catch (error) {
      console.error('刷新数据失败:', error);
    } finally {
      setRefreshing(false);
    }
  };
  
  const saveVotingSettings = async () => {
    try {
      const res = await fetch('/api/admin/voting/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(votingSettings),
      });
      
      if (!res.ok) throw new Error('保存投票设置失败');
      
      toast.success('投票设置已保存');
    } catch (error) {
      console.error('保存投票设置错误:', error);
      toast.error('保存失败，请重试');
    }
  };
  
  const saveSystemConfig = async () => {
    try {
      const res = await fetch('/api/admin/settings/system', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          enableVoting: systemConfig.enableVoting
        }),
      });
      
      if (!res.ok) throw new Error('保存系统配置失败');
      
      toast.success('系统配置已保存');
    } catch (error) {
      console.error('保存系统配置错误:', error);
      toast.error('保存失败，请重试');
    }
  };
  
  const COLORS = ['#3B82F6', '#F97316', '#10B981', '#8B5CF6', '#EC4899'];

  // 统计概览数据
  const statsOverview = [
    {
      title: '总投票数',
      value: votingStats.totalVotes.toLocaleString(),
      icon: <ThumbsUp className="h-6 w-6 text-white" />,
      iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600',
      subtitle: '累计投票数量'
    },
    {
      title: '参与人数',
      value: votingStats.totalVoters.toLocaleString(),
      icon: <Users className="h-6 w-6 text-white" />,
      iconBg: 'bg-gradient-to-br from-green-500 to-green-600',
      subtitle: '参与投票的用户'
    },
    {
      title: '异常投票',
      value: votingStats.abnormalVotes.toLocaleString(),
      icon: <AlertTriangle className="h-6 w-6 text-white" />,
      iconBg: 'bg-gradient-to-br from-orange-500 to-orange-600',
      subtitle: '需要处理的异常'
    },
    {
      title: '投票率',
      value: `${votingStats.votingRate.toFixed(1)}%`,
      icon: <TrendingUp className="h-6 w-6 text-white" />,
      iconBg: 'bg-gradient-to-br from-purple-500 to-purple-600',
      subtitle: '相对于注册用户'
    }
  ];
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* 现代化顶部横幅 */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 px-8 py-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <ThumbsUp className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">投票管理中心</h1>
              <p className="text-blue-100 mt-1">Voting Management Center - 投票系统配置与数据分析</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
              <Activity className="h-3 w-3 mr-1" />
              实时监控
            </Badge>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleRefresh}
              disabled={refreshing}
              className="bg-white/10 border-white/30 text-white hover:bg-white/20"
            >
              <RefreshCw className={cn("h-4 w-4 mr-2", refreshing && "animate-spin")} />
              刷新
            </Button>
          </div>
        </div>
      </div>

      <div className="p-8">
        {/* 统计概览卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsOverview.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>

        {/* 主要内容区域 */}
        <div className="bg-white rounded-xl shadow-lg border-0 overflow-hidden">
          {/* 标签页导航 */}
          <div className="bg-gradient-to-r from-purple-50 to-indigo-50 px-6 pt-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="bg-white/80 shadow-sm border border-gray-200">
                <TabsTrigger 
                  value="settings" 
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-indigo-500 data-[state=active]:text-white"
                >
                  <Settings className="mr-2 h-4 w-4" />
                  🔧 投票设置
                </TabsTrigger>
                <TabsTrigger 
                  value="stats"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-cyan-500 data-[state=active]:text-white"
                >
                  <BarChart3 className="mr-2 h-4 w-4" />
                  📊 投票统计
                </TabsTrigger>
                <TabsTrigger 
                  value="analysis"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-green-500 data-[state=active]:to-teal-500 data-[state=active]:text-white"
                >
                  <Activity className="mr-2 h-4 w-4" />
                  📊 深度分析
                </TabsTrigger>
                <TabsTrigger 
                  value="anomaly"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-red-500 data-[state=active]:to-orange-500 data-[state=active]:text-white"
                >
                  <AlertTriangle className="mr-2 h-4 w-4" />
                  🚨 异常检测
                </TabsTrigger>
                <TabsTrigger 
                  value="tools"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-yellow-500 data-[state=active]:to-amber-500 data-[state=active]:text-white"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  🛠️ 工具箱
                </TabsTrigger>
                <TabsTrigger 
                  value="export"
                  className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-indigo-500 data-[state=active]:to-violet-500 data-[state=active]:text-white"
                >
                  <Crown className="mr-2 h-4 w-4" />
                  📥 数据导出
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="settings" className="mt-6 pb-6">
                <Card className="bg-white shadow-lg border-0">
                  <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 pb-6">
                    <div className="flex items-center">
                      <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg mr-3 shadow-lg">
                        <Settings className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">
                          ⚙️ 投票系统配置
                        </CardTitle>
                        <CardDescription className="text-sm text-gray-600">
                          配置投票规则、时间和权限设置
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-8 p-8">
                    {loading ? (
                      <FormSkeleton rows={6} />
                    ) : (
                      <>
                        {/* 投票功能开关 */}
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center space-x-2">
                                <Target className="h-5 w-5 text-blue-600" />
                                <Label htmlFor="voting-enabled" className="text-lg font-semibold text-gray-900">启用投票功能</Label>
                              </div>
                              <p className="text-sm text-gray-600">
                                🎯 控制整个系统的投票功能，关闭后所有投票API将被禁用
                              </p>
                            </div>
                            <Switch
                              id="voting-enabled"
                              checked={systemConfig.enableVoting}
                              onCheckedChange={(checked) => 
                                setSystemConfig({ ...systemConfig, enableVoting: checked })
                              }
                              className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-blue-500 data-[state=checked]:to-indigo-500"
                            />
                          </div>
                          <div className="mt-4 flex justify-end">
                            <Button 
                              onClick={saveSystemConfig}
                              variant="outline"
                              size="sm"
                              className="border-blue-200 text-blue-600 hover:bg-blue-50"
                            >
                              <Save className="mr-2 h-3 w-3" />
                              保存系统配置
                            </Button>
                          </div>
                        </div>
                        
                        {/* 时间设置 */}
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
                          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <Clock className="h-5 w-5 text-green-600 mr-2" />
                            ⏰ 投票时间设置
                          </h3>
                          <div className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-3">
                              <Label htmlFor="start-date" className="text-sm font-medium text-gray-700">开始时间</Label>
                              <div className="flex">
                                <span className="inline-flex items-center px-4 rounded-l-lg border border-r-0 border-gray-200 bg-white shadow-sm">
                                  <Calendar className="h-4 w-4 text-green-600" />
                                </span>
                                <Input
                                  id="start-date"
                                  type="datetime-local"
                                  value={votingSettings.startDate}
                                  onChange={(e) => 
                                    setVotingSettings({ ...votingSettings, startDate: e.target.value })
                                  }
                                  className="rounded-l-none border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                />
                              </div>
                            </div>
                            
                            <div className="space-y-3">
                              <Label htmlFor="end-date" className="text-sm font-medium text-gray-700">结束时间</Label>
                              <div className="flex">
                                <span className="inline-flex items-center px-4 rounded-l-lg border border-r-0 border-gray-200 bg-white shadow-sm">
                                  <Clock className="h-4 w-4 text-green-600" />
                                </span>
                                <Input
                                  id="end-date"
                                  type="datetime-local"
                                  value={votingSettings.endDate}
                                  onChange={(e) => 
                                    setVotingSettings({ ...votingSettings, endDate: e.target.value })
                                  }
                                  className="rounded-l-none border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* 投票规则设置 */}
                        <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100">
                          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                            <Zap className="h-5 w-5 text-orange-600 mr-2" />
                            🎲 投票规则配置
                          </h3>
                          
                          <div className="space-y-6">
                            <div className="space-y-3">
                              <Label htmlFor="max-votes" className="text-sm font-medium text-gray-700">每人最大投票数</Label>
                              <Input
                                id="max-votes"
                                type="number"
                                min="1"
                                value={votingSettings.maxVotesPerUser}
                                onChange={(e) => 
                                  setVotingSettings({ ...votingSettings, maxVotesPerUser: parseInt(e.target.value) })
                                }
                                className="border-gray-200 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                              />
                            </div>
                            
                            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
                              <div className="space-y-1">
                                <Label htmlFor="require-login" className="text-sm font-medium text-gray-900">🔐 要求登录才能投票</Label>
                                <p className="text-xs text-gray-500">
                                  开启后只有登录用户才能参与投票
                                </p>
                              </div>
                              <Switch
                                id="require-login"
                                checked={votingSettings.requireLogin}
                                onCheckedChange={(checked) => 
                                  setVotingSettings({ ...votingSettings, requireLogin: checked })
                                }
                                className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-orange-500 data-[state=checked]:to-red-500"
                              />
                            </div>
                            
                            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
                              <div className="space-y-1">
                                <Label htmlFor="allow-multiple" className="text-sm font-medium text-gray-900">🔄 允许多次投票</Label>
                                <p className="text-xs text-gray-500">
                                  开启后用户可以给同一作品投多票
                                </p>
                              </div>
                              <Switch
                                id="allow-multiple"
                                checked={votingSettings.allowMultipleVotes}
                                onCheckedChange={(checked) => 
                                  setVotingSettings({ ...votingSettings, allowMultipleVotes: checked })
                                }
                                className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-orange-500 data-[state=checked]:to-red-500"
                              />
                            </div>
                            
                            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 shadow-sm">
                              <div className="space-y-1">
                                <Label htmlFor="show-results" className="text-sm font-medium text-gray-900">📊 实时显示投票结果</Label>
                                <p className="text-xs text-gray-500">
                                  开启后用户可以看到实时投票统计
                                </p>
                              </div>
                              <Switch
                                id="show-results"
                                checked={votingSettings.showRealTimeResults}
                                onCheckedChange={(checked) => 
                                  setVotingSettings({ ...votingSettings, showRealTimeResults: checked })
                                }
                                className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-orange-500 data-[state=checked]:to-red-500"
                              />
                            </div>
                          </div>
                        </div>
                        
                        {/* 保存按钮 */}
                        <div className="flex justify-end pt-4">
                          <Button 
                            onClick={saveVotingSettings}
                            className="bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 text-white shadow-lg px-8 py-3"
                          >
                            <Save className="mr-2 h-4 w-4" />
                            💾 保存设置
                          </Button>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="stats" className="mt-6 pb-6">
                <div className="space-y-6">
                  {/* 图表区域 */}
                  <div className="grid gap-6 md:grid-cols-2">
                    <Card className="bg-white shadow-lg border-0 overflow-hidden">
                      <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 pb-4">
                        <div className="flex items-center">
                          <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg mr-3 shadow-lg">
                            <Target className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">
                              🎯 作品得票分布
                            </CardTitle>
                            <CardDescription className="text-sm text-gray-600">
                              各作品获得的投票比例分析
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6">
                        {loading ? (
                          <div className="h-[300px] flex items-center justify-center">
                            <div className="text-center">
                              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Target className="h-8 w-8 text-gray-400 animate-pulse" />
                              </div>
                              <p className="text-gray-500 text-sm">数据加载中...</p>
                            </div>
                          </div>
                        ) : (
                          <>
                            <ResponsiveContainer width="100%" height={300}>
                              <PieChart>
                                <Pie
                                  data={votingStats.topWorks}
                                  cx="50%"
                                  cy="50%"
                                  labelLine={false}
                                  label={({ name, percent }: any) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                  outerRadius={80}
                                  fill="#8884d8"
                                  dataKey="votes"
                                >
                                  {votingStats.topWorks.map((entry: any, index: number) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                  ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                              </PieChart>
                            </ResponsiveContainer>
                            <div className="mt-4 space-y-4">
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <h4 className="text-sm font-medium text-gray-700">作品列表</h4>
                                  <span className="text-xs text-gray-500">显示 {displayCount} / {votingStats.topWorks.length} 个作品</span>
                                </div>
                                <div className="px-1">
                                  <div className="slider-container">
                                    <style jsx>{`
                                      /* 针对SliderPrimitive.Track元素 */
                                      .slider-container :global([data-orientation="horizontal"]) :global(.relative.h-2) {
                                        height: 8px !important;
                                        background: linear-gradient(to right, #e6f2ff, #f0f9ff) !important;
                                        border-radius: 9999px !important;
                                      }
                                      /* 针对SliderPrimitive.Range元素 */
                                      .slider-container :global([data-orientation="horizontal"]) :global(.absolute.h-full) {
                                        background: linear-gradient(to right, #3B82F6, #06B6D4) !important;
                                        height: 100% !important;
                                      }
                                      /* 针对SliderPrimitive.Thumb元素 */
                                      .slider-container :global([role="slider"]) {
                                        height: 20px !important;
                                        width: 20px !important;
                                        border: 2px solid #3B82F6 !important;
                                        background: white !important;
                                        box-shadow: 0 2px 4px rgba(0,0,0,0.1) !important;
                                        transition: transform 0.2s !important;
                                      }
                                      .slider-container :global([role="slider"]:hover) {
                                        transform: scale(1.1) !important;
                                      }
                                    `}</style>
                                    <Slider
                                      defaultValue={[6]}
                                      max={votingStats.topWorks.length}
                                      min={1}
                                      step={1}
                                      onValueChange={(value) => setDisplayCount(value[0])}
                                      className="py-4"
                                    />
                                  </div>
                                  <div className="flex justify-between items-center text-xs text-gray-500 mt-1 px-1">
                                    <span>1</span>
                                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-medium">
                                      显示前 {displayCount} 个作品
                                    </span>
                                    <span>{votingStats.topWorks.length}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-xs max-h-[300px] overflow-y-auto pr-1">
                                {votingStats.topWorks.slice(0, displayCount).map((item: any, index: number) => (
                                  <div key={index} className="flex items-center p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                                    <div 
                                      className="w-3 h-3 rounded-full mr-2 shadow-sm" 
                                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                    ></div>
                                    <div className="flex-1 min-w-0">
                                      <div className="font-medium text-gray-900 truncate text-xs">{item.title}</div>
                                      <div className="text-gray-500 text-xs">{item.votes}票</div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </>
                        )}
                      </CardContent>
                    </Card>
                    
                    <Card className="bg-white shadow-lg border-0 overflow-hidden hover:shadow-xl transition-all duration-300">
                      <CardHeader className="bg-gradient-to-r from-blue-50 via-cyan-50 to-teal-50 pb-4">
                        <div className="flex items-center">
                          <div className="p-2 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-lg mr-3 shadow-lg transform hover:scale-105 transition-transform duration-200">
                            <TrendingUp className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg font-bold text-gray-900 tracking-wide flex items-center">
                              <span className="mr-2">📈</span> 投票趋势分析
                              <Badge variant="outline" className="ml-2 bg-blue-50 text-blue-700 border-blue-200 text-xs">实时</Badge>
                            </CardTitle>
                            <CardDescription className="text-sm text-gray-600">
                              每日投票数量变化趋势与累计投票量
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6">
                        {loading ? (
                          <div className="h-[300px] flex items-center justify-center">
                            <div className="text-center">
                              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                                <TrendingUp className="h-8 w-8 text-blue-400" />
                              </div>
                              <p className="text-gray-500 text-sm">数据加载中...</p>
                            </div>
                          </div>
                        ) : (
                          <div className="relative">
                            <div className="absolute top-0 right-0 z-10 flex space-x-2">
                              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 flex items-center">
                                <div className="w-2 h-2 rounded-full bg-green-500 mr-1"></div>
                                日投票量
                              </Badge>
                              <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 flex items-center">
                                <div className="w-2 h-2 rounded-full bg-blue-500 mr-1"></div>
                                累计投票
                              </Badge>
                            </div>
                            <ResponsiveContainer width="100%" height={300}>
                              <LineChart 
                                data={votingStats.votesByDay}
                                margin={{ top: 30, right: 20, left: 20, bottom: 10 }}
                              >
                                <defs>
                                  <linearGradient id="colorVotes" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.1}/>
                                  </linearGradient>
                                  <linearGradient id="colorCumulative" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.1}/>
                                  </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                <XAxis 
                                  dataKey="date" 
                                  tick={{ fontSize: 12 }} 
                                  tickFormatter={(value) => {
                                    const date = new Date(value);
                                    return `${date.getMonth()+1}/${date.getDate()}`;
                                  }}
                                  axisLine={{ stroke: '#e5e7eb' }}
                                  tickLine={{ stroke: '#e5e7eb' }}
                                />
                                <YAxis 
                                  tick={{ fontSize: 12 }} 
                                  axisLine={{ stroke: '#e5e7eb' }}
                                  tickLine={{ stroke: '#e5e7eb' }}
                                  width={40}
                                />
                                <Tooltip 
                                  contentStyle={{ 
                                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                                    borderRadius: '8px',
                                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                    border: '1px solid #e5e7eb'
                                  }}
                                  labelFormatter={(value) => {
                                    const date = new Date(value);
                                    return `${date.getFullYear()}年${date.getMonth()+1}月${date.getDate()}日`;
                                  }}
                                  formatter={(value, name) => {
                                    return [value + ' 票', name === 'votes' ? '日投票量' : '累计投票'];
                                  }}
                                />
                                <Legend />
                                <Line 
                                  type="monotone" 
                                  dataKey="votes" 
                                  name="日投票量"
                                  stroke="#10B981" 
                                  strokeWidth={3} 
                                  dot={{ stroke: '#10B981', strokeWidth: 2, r: 4, fill: 'white' }}
                                  activeDot={{ stroke: '#047857', strokeWidth: 2, r: 6, fill: '#10B981' }}
                                  fillOpacity={1}
                                  fill="url(#colorVotes)"
                                />
                                <Line 
                                  type="monotone" 
                                  dataKey="cumulative" 
                                  name="累计投票"
                                  stroke="#3B82F6" 
                                  strokeWidth={2.5} 
                                  strokeDasharray="5 5" 
                                  dot={{ stroke: '#3B82F6', strokeWidth: 2, r: 4, fill: 'white' }}
                                  activeDot={{ stroke: '#1E40AF', strokeWidth: 2, r: 6, fill: '#3B82F6' }}
                                  fillOpacity={1}
                                  fill="url(#colorCumulative)"
                                />
                              </LineChart>
                            </ResponsiveContainer>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                  
                  {/* 排行榜表格 */}
                  <Card className="bg-white shadow-lg border-0 overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 pb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg mr-3 shadow-lg">
                            <Crown className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">
                              🏆 作品投票排行榜
                            </CardTitle>
                            <CardDescription className="text-sm text-gray-600">
                              按照得票数量排序的作品列表
                            </CardDescription>
                          </div>
                        </div>
                        <Badge 
                          variant="outline" 
                          className="text-purple-600 border-purple-200 bg-purple-50 font-bold px-3 py-1"
                        >
                          实时排行
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                        <Table>
                          <TableHeader className="bg-gradient-to-r from-gray-50 to-blue-50">
                            <TableRow className="border-gray-200">
                              <TableHead className="font-semibold text-gray-700">🏆 排名</TableHead>
                              <TableHead className="font-semibold text-gray-700">🆔 ID</TableHead>
                              <TableHead className="font-semibold text-gray-700">🎮 作品名称</TableHead>
                              <TableHead className="font-semibold text-gray-700">👤 作者</TableHead>
                              <TableHead className="font-semibold text-gray-700">👍 得票数</TableHead>
                              <TableHead className="font-semibold text-gray-700">📊 占比</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody className="bg-white">
                            {loading ? (
                              <TableSkeleton 
                                rowCount={5} 
                                columnCount={6} 
                                cellWidths={['w-4', 'w-8', 'w-40', 'w-20', 'w-16', 'w-16']} 
                              />
                            ) : (
                              votingStats.topWorks.map((item: any, index: number) => (
                                <TableRow 
                                  key={item.id}
                                  className={cn(
                                    "border-gray-100 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 transition-all duration-200",
                                    index % 2 === 0 ? "bg-white" : "bg-gray-50/50",
                                    (index + 1) <= 3 && "bg-gradient-to-r from-yellow-50 to-orange-50"
                                  )}
                                >
                                  <TableCell className="font-bold">
                                    <div className="flex items-center">
                                      {(index + 1) === 1 && <span className="text-2xl mr-2">🥇</span>}
                                      {(index + 1) === 2 && <span className="text-2xl mr-2">🥈</span>}
                                      {(index + 1) === 3 && <span className="text-2xl mr-2">🥉</span>}
                                      <span className={cn(
                                        "font-bold",
                                        (index + 1) === 1 ? "text-yellow-600" :
                                        (index + 1) === 2 ? "text-gray-600" :
                                        (index + 1) === 3 ? "text-orange-600" :
                                        "text-gray-700"
                                      )}>
                                        {index + 1}
                                      </span>
                                    </div>
                                  </TableCell>
                                  <TableCell className="font-medium text-gray-600">#{item.id}</TableCell>
                                  <TableCell className="font-semibold text-gray-900">{item.title}</TableCell>
                                  <TableCell className="text-gray-700">{item.author}</TableCell>
                                  <TableCell>
                                    <Badge className="bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 border-blue-200 shadow-sm">
                                      <ThumbsUp className="w-3 h-3 mr-1" />
                                      {item.votes}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <Badge className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200 shadow-sm">
                                      {item.percentage || '0%'}
                                    </Badge>
                                  </TableCell>
                                </TableRow>
                              ))
                            )}
                          </TableBody>
                        </Table>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Tab 3: 深度分析 */}
              <TabsContent value="analysis" className="mt-6 pb-6">
                <div className="space-y-6">
                  <Card className="bg-white shadow-lg border-0">
                    <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50 pb-4">
                      <div className="flex items-center">
                        <div className="p-2 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg mr-3 shadow-lg">
                          <Activity className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">📊 深度分析</CardTitle>
                          <CardDescription className="text-sm text-gray-600">多维度投票数据分析</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="flex gap-4 items-end">
                        <div>
                          <Label className="text-sm font-medium text-gray-700">分析类型</Label>
                          <Select value={analysisType} onValueChange={setAnalysisType}>
                            <SelectTrigger className="w-40">
                              <SelectValue placeholder="分析类型" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="overview">概览分析</SelectItem>
                              <SelectItem value="time">时间分析</SelectItem>
                              <SelectItem value="user">用户分析</SelectItem>
                              <SelectItem value="work">作品分析</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700">开始日期</Label>
                          <Input type="date" value={analysisStartDate} onChange={(e) => setAnalysisStartDate(e.target.value)} className="w-40" />
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700">结束日期</Label>
                          <Input type="date" value={analysisEndDate} onChange={(e) => setAnalysisEndDate(e.target.value)} className="w-40" />
                        </div>
                        <Button onClick={fetchAnalysis} disabled={analysisLoading} className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white">
                          {analysisLoading ? '分析中...' : '开始分析'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {analysisLoading ? (
                    <div className="space-y-4">
                      <Skeleton className="h-[200px] w-full rounded-xl" />
                      <Skeleton className="h-[150px] w-full rounded-xl" />
                    </div>
                  ) : analysisData ? (
                    <Card className="bg-white shadow-lg border-0">
                      <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50 pb-4">
                        <CardTitle className="text-lg font-bold text-gray-900">分析结果</CardTitle>
                      </CardHeader>
                      <CardContent className="p-6">
                        <pre className="text-sm text-gray-600 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg border border-gray-200 overflow-auto max-h-[600px]">
                          {JSON.stringify(analysisData, null, 2)}
                        </pre>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="bg-white shadow-lg border-0">
                      <CardContent className="p-12 text-center text-gray-500">
                        <Activity className="mx-auto h-12 w-12 mb-4 text-gray-300" />
                        <p>选择分析类型并点击「开始分析」查看结果</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              {/* Tab 4: 异常检测 */}
              <TabsContent value="anomaly" className="mt-6 pb-6">
                <div className="space-y-6">
                  <Card className="bg-white shadow-lg border-0">
                    <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50 pb-4">
                      <div className="flex items-center">
                        <div className="p-2 bg-gradient-to-r from-red-500 to-orange-500 rounded-lg mr-3 shadow-lg">
                          <AlertTriangle className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">🚨 异常投票检测</CardTitle>
                          <CardDescription className="text-sm text-gray-600">检测可疑的投票模式</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="flex gap-4 items-end flex-wrap">
                        <div>
                          <Label className="text-sm font-medium text-gray-700">投票次数阈值</Label>
                          <Input type="number" value={anomalyThreshold} onChange={(e) => setAnomalyThreshold(Number(e.target.value))} className="w-32" />
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700">时间窗口（分钟）</Label>
                          <Input type="number" value={anomalyTimeWindow} onChange={(e) => setAnomalyTimeWindow(Number(e.target.value))} className="w-32" />
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700">开始日期</Label>
                          <Input type="date" value={anomalyStartDate} onChange={(e) => setAnomalyStartDate(e.target.value)} className="w-40" />
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700">结束日期</Label>
                          <Input type="date" value={anomalyEndDate} onChange={(e) => setAnomalyEndDate(e.target.value)} className="w-40" />
                        </div>
                        <Button onClick={fetchAnomaly} disabled={anomalyLoading} className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white">
                          {anomalyLoading ? '检测中...' : '检测异常'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {anomalyLoading ? (
                    <div className="space-y-4">
                      <Skeleton className="h-[200px] w-full rounded-xl" />
                      <Skeleton className="h-[150px] w-full rounded-xl" />
                    </div>
                  ) : anomalyData?.suspiciousIps?.length > 0 ? (
                    <Card className="bg-white shadow-lg border-0">
                      <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50 pb-4">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-bold text-gray-900">可疑 IP 列表</CardTitle>
                          <Badge variant="destructive">{anomalyData.suspiciousIps.length} 个可疑</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6">
                        <div className="rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                          <Table>
                            <TableHeader className="bg-gradient-to-r from-gray-50 to-red-50">
                              <TableRow>
                                <TableHead className="font-semibold text-gray-700">IP 地址</TableHead>
                                <TableHead className="font-semibold text-gray-700">投票次数</TableHead>
                                <TableHead className="font-semibold text-gray-700">投票作品数</TableHead>
                                <TableHead className="font-semibold text-gray-700">首次投票</TableHead>
                                <TableHead className="font-semibold text-gray-700">最后投票</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {anomalyData.suspiciousIps.map((item: any) => (
                                <TableRow key={item.ip} className="hover:bg-red-50/50 transition-colors">
                                  <TableCell className="font-mono font-medium">{item.ip}</TableCell>
                                  <TableCell><Badge variant="destructive">{item.vote_count}</Badge></TableCell>
                                  <TableCell>{item.unique_works}</TableCell>
                                  <TableCell className="text-gray-600">{item.first_vote}</TableCell>
                                  <TableCell className="text-gray-600">{item.last_vote}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                      </CardContent>
                    </Card>
                  ) : anomalyData ? (
                    <Card className="bg-white shadow-lg border-0">
                      <CardContent className="p-12 text-center text-gray-500">
                        <AlertTriangle className="mx-auto h-12 w-12 mb-4 text-green-500" />
                        <p className="text-lg font-medium">未检测到异常投票行为</p>
                        <p className="text-sm text-gray-400 mt-2">当前参数下所有投票记录均正常</p>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card className="bg-white shadow-lg border-0">
                      <CardContent className="p-12 text-center text-gray-500">
                        <AlertTriangle className="mx-auto h-12 w-12 mb-4 text-gray-300" />
                        <p>设置检测参数并点击「检测异常」开始扫描</p>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              {/* Tab 5: 工具箱 */}
              <TabsContent value="tools" className="mt-6 pb-6">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* 重算票数 */}
                    <Card className="bg-white shadow-lg border-0">
                      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 pb-4">
                        <div className="flex items-center">
                          <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg mr-3 shadow-lg">
                            <RefreshCw className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg font-bold text-gray-900">重算作品票数</CardTitle>
                            <CardDescription className="text-sm text-gray-600">重新计算所有作品的投票总数</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6">
                        <Button
                          onClick={() => executeTool('resetVotes')}
                          disabled={toolLoading}
                          className="bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white"
                        >
                          {toolLoading ? '执行中...' : '执行重算'}
                        </Button>
                      </CardContent>
                    </Card>

                    {/* 检测异常 */}
                    <Card className="bg-white shadow-lg border-0">
                      <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50 pb-4">
                        <div className="flex items-center">
                          <div className="p-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg mr-3 shadow-lg">
                            <AlertTriangle className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg font-bold text-gray-900">快速异常检测</CardTitle>
                            <CardDescription className="text-sm text-gray-600">快速扫描异常投票记录</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6">
                        <Button
                          onClick={() => executeTool('detectAbnormal')}
                          disabled={toolLoading}
                          variant="outline"
                          className="border-orange-200 text-orange-600 hover:bg-orange-50"
                        >
                          {toolLoading ? '扫描中...' : '开始扫描'}
                        </Button>
                      </CardContent>
                    </Card>

                    {/* 更新作品状态 */}
                    <Card className="bg-white shadow-lg border-0">
                      <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50 pb-4">
                        <div className="flex items-center">
                          <div className="p-2 bg-gradient-to-r from-green-500 to-teal-500 rounded-lg mr-3 shadow-lg">
                            <Target className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-lg font-bold text-gray-900">同步作品投票状态</CardTitle>
                            <CardDescription className="text-sm text-gray-600">将作品的投票状态与设置同步</CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-6">
                        <Button
                          onClick={() => executeTool('updateWorkStatus')}
                          disabled={toolLoading}
                          variant="outline"
                          className="border-green-200 text-green-600 hover:bg-green-50"
                        >
                          {toolLoading ? '同步中...' : '执行同步'}
                        </Button>
                      </CardContent>
                    </Card>
                  </div>

                  {/* 工具执行结果 */}
                  {toolResult && (
                    <Card className="bg-white shadow-lg border-0">
                      <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 pb-4">
                        <CardTitle className="text-lg font-bold text-gray-900">执行结果</CardTitle>
                      </CardHeader>
                      <CardContent className="p-6">
                        <pre className="text-sm text-gray-600 whitespace-pre-wrap bg-gray-50 p-4 rounded-lg border border-gray-200 overflow-auto max-h-[400px]">
                          {toolResult}
                        </pre>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </TabsContent>

              {/* Tab 6: 数据导出 */}
              <TabsContent value="export" className="mt-6 pb-6">
                <Card className="bg-white shadow-lg border-0">
                  <CardHeader className="bg-gradient-to-r from-indigo-50 to-violet-50 pb-4">
                    <div className="flex items-center">
                      <div className="p-2 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-lg mr-3 shadow-lg">
                        <Crown className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">📥 投票数据导出</CardTitle>
                        <CardDescription className="text-sm text-gray-600">导出投票记录为 CSV 或 JSON 格式</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex gap-4 items-end flex-wrap">
                        <div>
                          <Label className="text-sm font-medium text-gray-700">导出格式</Label>
                          <Select value={exportFormat} onValueChange={setExportFormat}>
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="json">JSON</SelectItem>
                              <SelectItem value="csv">CSV</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700">开始日期</Label>
                          <Input type="date" value={exportStartDate} onChange={(e) => setExportStartDate(e.target.value)} className="w-40" />
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-700">结束日期</Label>
                          <Input type="date" value={exportEndDate} onChange={(e) => setExportEndDate(e.target.value)} className="w-40" />
                        </div>
                        <div className="flex items-end">
                          <Button
                            onClick={handleExport}
                            disabled={exportLoading}
                            className="bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white"
                          >
                            {exportLoading ? '导出中...' : '📥 导出数据'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* 底部状态栏 */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border p-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-6 text-gray-600">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                投票系统：正常运行
              </div>
              <div className="flex items-center">
                <RefreshCw className="h-4 w-4 mr-1" />
                最后更新：--
              </div>
              <div className="flex items-center">
                <Activity className="h-4 w-4 mr-1" />
                实时数据同步
              </div>
            </div>
            <div className="flex items-center text-gray-400">
              <ThumbsUp className="h-4 w-4 mr-1" />
              <span>智能投票管理平台</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}