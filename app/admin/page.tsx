'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowUp, ArrowDown, FileText, Clock, Users, ThumbsUp, Eye, Activity, 
  TrendingUp, BarChart3, Filter, Download, RefreshCw,
  Target, Zap, Award, TrendingDown, AlertTriangle
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area,
  ScatterChart, Scatter
} from 'recharts';
import { cn } from '@/lib/utils';
import { useCategories } from '@/hooks/useCategories';

const COLORS = {
  primary: '#3B82F6',    // 蓝色
  orange: '#F97316',     // 橙色  
  green: '#10B981',      // 绿色
  purple: '#8B5CF6',     // 紫色
  pink: '#EC4899',       // 粉色
  indigo: '#6366F1',     // 靛蓝
  yellow: '#F59E0B',     // 黄色
  red: '#EF4444',        // 红色
  emerald: '#059669',    // 翠绿
  rose: '#F43F5E'        // 玫瑰红
};

const CHART_COLORS = ['#3B82F6', '#F97316', '#10B981', '#8B5CF6', '#EC4899', '#6366F1', '#F59E0B', '#EF4444'];

interface StatCardProps {
  title: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: React.ReactNode;
  iconBg: string;
  subtitle?: string;
}

function StatCard({ title, value, change, trend, icon, iconBg, subtitle }: StatCardProps) {
  return (
    <Card className="bg-white border-0 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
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



// 3D饼图组件
function Pie3D({ data }: { data: any[] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = 0;
  
  // 检查是否只有一种类型有数据
  const hasOnlyOneType = data.filter(item => item.value > 0).length === 1;
  
  // 单一类型特殊处理
  if (hasOnlyOneType) {
    const activeItem = data.find(item => item.value > 0)!;
    return (
      <div className="relative">
        <svg width="240" height="240" viewBox="0 0 240 240" className="mx-auto">
          <defs>
            <linearGradient id="single-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={activeItem.color} stopOpacity="1" />
              <stop offset="50%" stopColor={activeItem.color} stopOpacity="0.8" />
              <stop offset="100%" stopColor={activeItem.color} stopOpacity="0.6" />
            </linearGradient>
            <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#000" floodOpacity="0.3"/>
            </filter>
          </defs>
          
          {/* 底部阴影 */}
          <circle 
            cx="120" 
            cy="128" 
            r="75" 
            fill="#00000015" 
          />
          
          {/* 主圆 */}
          <circle 
            cx="120" 
            cy="120" 
            r="75" 
            fill="url(#single-gradient)" 
            stroke="white"
            strokeWidth="2"
            filter="url(#shadow)"
            className="hover:scale-105 transition-transform cursor-pointer"
            style={{ transformOrigin: '120px 120px' }}
          />
          
          {/* 中心标签 */}
          <text
            x="120"
            y="120"
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-white text-sm font-bold pointer-events-none"
            style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
          >
            100%
          </text>
          
          {/* 类型名称 */}
          <text
            x="120"
            y="145"
            textAnchor="middle"
            dominantBaseline="middle"
            className="fill-white text-xs pointer-events-none"
            style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
          >
            {activeItem.name}
          </text>
        </svg>
      </div>
    );
  }
  
  // 多类型正常处理
  return (
    <div className="relative">
      <svg width="240" height="240" viewBox="0 0 240 240" className="mx-auto">
        <defs>
          {/* 创建3D效果的渐变 */}
          {data.map((item, index) => (
            <linearGradient key={index} id={`gradient-${index}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={item.color} stopOpacity="1" />
              <stop offset="50%" stopColor={item.color} stopOpacity="0.8" />
              <stop offset="100%" stopColor={item.color} stopOpacity="0.6" />
            </linearGradient>
          ))}
          {/* 阴影滤镜 */}
          <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#000" floodOpacity="0.3"/>
          </filter>
        </defs>
        
        {/* 3D底部阴影 */}
        {data.filter(item => item.value > 0).map((item, index) => {
          const percentage = (item.value / total) * 100;
          const angle = (percentage / 100) * 360;
          const startAngle = currentAngle;
          const endAngle = currentAngle + angle;
          
          const startAngleRad = (startAngle * Math.PI) / 180;
          const endAngleRad = (endAngle * Math.PI) / 180;
          
          const largeArcFlag = angle > 180 ? 1 : 0;
          
          const x1 = 120 + 75 * Math.cos(startAngleRad);
          const y1 = 125 + 75 * Math.sin(startAngleRad);
          const x2 = 120 + 75 * Math.cos(endAngleRad);
          const y2 = 125 + 75 * Math.sin(endAngleRad);
          
          const pathData = [
            `M 120 125`,
            `L ${x1} ${y1}`,
            `A 75 75 0 ${largeArcFlag} 1 ${x2} ${y2}`,
            'Z'
          ].join(' ');
          
          currentAngle += angle;
          
          return (
            <path
              key={`shadow-${index}`}
              d={pathData}
              fill="#00000015"
              transform="translate(0, 8)"
            />
          );
        })}
        
        {/* 重置角度用于主饼图 */}
        {(() => { currentAngle = 0; return null; })()}
        
        {/* 主3D饼图 */}
        {data.filter(item => item.value > 0).map((item, index) => {
          const percentage = (item.value / total) * 100;
          const angle = (percentage / 100) * 360;
          const startAngle = currentAngle;
          const endAngle = currentAngle + angle;
          
          const startAngleRad = (startAngle * Math.PI) / 180;
          const endAngleRad = (endAngle * Math.PI) / 180;
          
          const largeArcFlag = angle > 180 ? 1 : 0;
          
          const x1 = 120 + 75 * Math.cos(startAngleRad);
          const y1 = 120 + 75 * Math.sin(startAngleRad);
          const x2 = 120 + 75 * Math.cos(endAngleRad);
          const y2 = 120 + 75 * Math.sin(endAngleRad);
          
          const pathData = [
            `M 120 120`,
            `L ${x1} ${y1}`,
            `A 75 75 0 ${largeArcFlag} 1 ${x2} ${y2}`,
            'Z'
          ].join(' ');
          
          currentAngle += angle;
          
          return (
            <g key={index} className="group">
              <path
                d={pathData}
                fill={`url(#gradient-${index})`}
                stroke="white"
                strokeWidth="2"
                filter="url(#shadow)"
                className="hover:scale-105 transition-transform cursor-pointer"
                style={{ transformOrigin: '120px 120px' }}
              />
              {/* 中心标签 */}
              {percentage > 8 && (
                <text
                  x={120 + 50 * Math.cos((startAngle + angle/2) * Math.PI / 180)}
                  y={120 + 50 * Math.sin((startAngle + angle/2) * Math.PI / 180)}
                  textAnchor="middle"
                  className="fill-white text-xs font-bold pointer-events-none"
                  style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.5)' }}
                >
                  {percentage.toFixed(0)}%
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// TOP10排行榜组件
function TopWorksRanking({ data, type, onTypeChange, onRefresh, refreshing }: { 
  data: any[], 
  type: string, 
  onTypeChange: (type: string) => void,
  onRefresh?: () => void,
  refreshing?: boolean
}) {
  const rankingTypes = [
    { key: 'votes', label: '投票排行', icon: '🏆', color: 'from-yellow-400 to-orange-500' },
    { key: 'plays', label: '试玩排行', icon: '🎮', color: 'from-blue-400 to-indigo-500' },
    { key: 'views', label: '观看排行', icon: '👁️', color: 'from-green-400 to-emerald-500' }
  ];

  const currentTypeConfig = rankingTypes.find(t => t.key === type) || rankingTypes[0];
  const sortedData = [...data].sort((a, b) => (b[type] || 0) - (a[type] || 0)).slice(0, 10);
  const maxValue = Math.max(...sortedData.map(item => item[type] || 0), 1);

  return (
    <div className="space-y-4">
      {/* 切换按钮和刷新按钮 */}
      <div className="flex justify-between items-center">
        <div className="flex space-x-2">
          {rankingTypes.map((rankType) => (
            <button
              key={rankType.key}
              onClick={() => onTypeChange(rankType.key)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-300",
                type === rankType.key
                  ? `bg-gradient-to-r ${rankType.color} text-white shadow-lg scale-105`
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              )}
            >
              <span className="mr-1">{rankType.icon}</span>
              {rankType.label}
            </button>
          ))}
        </div>
        
        {onRefresh && (
          <button
            onClick={onRefresh}
            disabled={refreshing}
            className="flex items-center px-3 py-1.5 rounded-lg text-xs font-medium bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 transition-all duration-300 disabled:opacity-50"
          >
            <RefreshCw className={cn("h-3 w-3 mr-1", refreshing && "animate-spin")} />
            刷新数据
          </button>
        )}
      </div>

      {/* 排行榜列表 */}
      <div className="space-y-2">
        {sortedData.map((work, index) => {
          const percentage = maxValue > 0 ? (work[type] / maxValue) * 100 : 0;
          const isTop3 = index < 3;
          
          return (
            <div
              key={index}
              className={cn(
                "relative overflow-hidden rounded-xl p-3 transition-all duration-300 hover:scale-[1.02]",
                isTop3 ? "bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200" : "bg-gray-50 border border-gray-200"
              )}
            >
              {/* 背景进度条 */}
              <div 
                className={cn(
                  "absolute left-0 top-0 h-full rounded-xl transition-all duration-500",
                  `bg-gradient-to-r ${currentTypeConfig.color} opacity-20`
                )}
                style={{ width: `${percentage}%` }}
              />
              
              <div className="relative flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {/* 排名徽章 */}
                  <div className={cn(
                    "flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm",
                    index === 0 ? "bg-gradient-to-r from-yellow-400 to-yellow-600 text-white" :
                    index === 1 ? "bg-gradient-to-r from-gray-300 to-gray-500 text-white" :
                    index === 2 ? "bg-gradient-to-r from-orange-400 to-orange-600 text-white" :
                    "bg-gray-200 text-gray-700"
                  )}>
                    {index === 0 ? '👑' : index + 1}
                  </div>
                  
                  {/* 作品信息 */}
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">
                      {work.name || work.title}
                    </div>
                    {work.category && (
                      <div className="text-xs text-gray-500">
                        {work.category}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* 数值显示 */}
                <div className="text-right">
                  <div className={cn(
                    "font-bold text-lg",
                    `bg-gradient-to-r ${currentTypeConfig.color} bg-clip-text text-transparent`
                  )}>
                    {work[type] || 0}
                  </div>
                  <div className="text-xs text-gray-500">
                    {type === 'votes' ? '票' : type === 'plays' ? '次' : '次'}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}



export default function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [timeRange, setTimeRange] = useState('30d');
  const [refreshing, setRefreshing] = useState(false);
  const [rankingRefreshing, setRankingRefreshing] = useState(false);
  const [rankingType, setRankingType] = useState('votes');
  const [timeRangeChanging, setTimeRangeChanging] = useState(false);
  
  const fetchDashboardData = async (selectedRange?: string) => {
      setLoading(true);
      try {
        const range = selectedRange || timeRange;
        const res = await fetch(`/api/admin/dashboard?range=${range}`);
        
        if (!res.ok) {
          let errorMessage = `获取仪表盘数据失败: ${res.status} ${res.statusText}`;
          
          // 针对特定状态码提供更详细的错误信息
          if (res.status === 401) {
            errorMessage = '未授权访问: 您可能需要重新登录或没有足够的权限';
            // 401错误时，重定向到登录页面
            window.location.href = '/login?callbackUrl=/admin';
            return;
          } else if (res.status === 403) {
            errorMessage = '访问被拒绝: 您没有管理员权限';
            // 403错误时，重定向到首页
            window.location.href = '/';
            return;
          } else if (res.status === 500) {
            errorMessage = '服务器内部错误: 请稍后再试';
          } else if (res.status === 404) {
            errorMessage = 'API端点不存在: 请检查服务器配置';
          }
          
          console.error(errorMessage);
          // 不抛出错误，而是设置一个错误状态
          setDashboardData(null);
          return;
        }
        
        const data = await res.json();
        setDashboardData(data);
      } catch (error) {
        console.error('仪表盘数据获取错误:', error);
        // 确保不会因为错误而中断UI渲染
        setDashboardData(null);
      } finally {
        setLoading(false);
      }
    };
    
  const handleTimeRangeChange = async (newRange: string) => {
    setTimeRangeChanging(true);
    setTimeRange(newRange);
    try {
      await fetchDashboardData(newRange);
    } catch (error) {
      console.error('切换时间范围失败:', error);
    } finally {
      setTimeRangeChanging(false);
    }
  };
  
  useEffect(() => {
    fetchDashboardData();
  }, []);
  
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchDashboardData();
    } catch (error) {
      console.error('刷新数据失败:', error);
    } finally {
      setRefreshing(false);
    }
  };
  
  const handleRankingRefresh = async () => {
    setRankingRefreshing(true);
    try {
      // 重新获取排行榜数据，使用当前时间范围
      const res = await fetch(`/api/admin/dashboard?range=${timeRange}`);
      if (res.ok) {
        const data = await res.json();
        setDashboardData((prev: any) => ({
          ...prev,
          topWorks: data.topWorks,
          workCategoryStats: data.workCategoryStats
        }));
      }
    } catch (error) {
      console.error('刷新排行榜数据失败:', error);
    } finally {
      setRankingRefreshing(false);
    }
  };

  // 统计卡片数据 - 根据时间范围选择数据源
  const statsCards = useMemo(() => {
    // 根据时间范围决定使用哪个数据源
    const isViewingPeriod = timeRange !== 'all'; // 除了"全部"，其他都是查看时间段数据
    const statsData = isViewingPeriod ? dashboardData?.periodStats : dashboardData?.totalStats;
    
    if (!statsData) return [];
    
         // 根据时间范围调整图标映射
     const iconMap: Record<string, { icon: React.ReactNode; bg: string; subtitle?: string }> = isViewingPeriod ? {
       // 时间段数据的图标映射（新增数据）
       '新增作品': { 
         icon: <FileText className="h-6 w-6 text-white" />, 
         bg: 'bg-gradient-to-br from-blue-500 to-blue-600',
         subtitle: `${timeRange === '7d' ? '近7天' : timeRange === '30d' ? '近30天' : timeRange === '90d' ? '近90天' : '近一年'}新增`
       },
       '新增用户': { 
         icon: <Users className="h-6 w-6 text-white" />, 
         bg: 'bg-gradient-to-br from-green-500 to-green-600',
         subtitle: `${timeRange === '7d' ? '近7天' : timeRange === '30d' ? '近30天' : timeRange === '90d' ? '近90天' : '近一年'}注册`
       },
       '新增投票': { 
         icon: <ThumbsUp className="h-6 w-6 text-white" />, 
         bg: 'bg-gradient-to-br from-purple-500 to-purple-600',
         subtitle: `${timeRange === '7d' ? '近7天' : timeRange === '30d' ? '近30天' : timeRange === '90d' ? '近90天' : '近一年'}投票`
       },
       '新增浏览': { 
         icon: <Eye className="h-6 w-6 text-white" />, 
         bg: 'bg-gradient-to-br from-pink-500 to-pink-600',
         subtitle: `${timeRange === '7d' ? '近7天' : timeRange === '30d' ? '近30天' : timeRange === '90d' ? '近90天' : '近一年'}浏览`
       },
       '新增播放': { 
         icon: <Activity className="h-6 w-6 text-white" />, 
         bg: 'bg-gradient-to-br from-indigo-500 to-indigo-600',
         subtitle: `${timeRange === '7d' ? '近7天' : timeRange === '30d' ? '近30天' : timeRange === '90d' ? '近90天' : '近一年'}播放`
       },
       '待审核作品': { 
         icon: <Clock className="h-6 w-6 text-white" />, 
         bg: 'bg-gradient-to-br from-orange-500 to-orange-600',
         subtitle: '等待处理'
       }
     } : {
      // 总数据的图标映射（累计数据）
      '作品总数': { 
        icon: <FileText className="h-6 w-6 text-white" />, 
        bg: 'bg-gradient-to-br from-blue-500 to-blue-600',
        subtitle: '累计提交作品'
      },
      '待审核作品': { 
        icon: <Clock className="h-6 w-6 text-white" />, 
        bg: 'bg-gradient-to-br from-orange-500 to-orange-600',
        subtitle: '等待处理'
      },
      '用户总数': { 
        icon: <Users className="h-6 w-6 text-white" />, 
        bg: 'bg-gradient-to-br from-green-500 to-green-600',
        subtitle: '平台注册用户'
      },
      '投票总数': { 
        icon: <ThumbsUp className="h-6 w-6 text-white" />, 
        bg: 'bg-gradient-to-br from-purple-500 to-purple-600',
        subtitle: '累计投票数'
      },
      '总浏览量': { 
        icon: <Eye className="h-6 w-6 text-white" />, 
        bg: 'bg-gradient-to-br from-pink-500 to-pink-600',
        subtitle: '作品浏览次数'
      },
      '总播放量': { 
        icon: <Activity className="h-6 w-6 text-white" />, 
        bg: 'bg-gradient-to-br from-indigo-500 to-indigo-600',
        subtitle: '作品播放次数'
      }
    };

    return statsData.map((stat: any) => {
      const config = iconMap[stat.label] || { 
        icon: <BarChart3 className="h-6 w-6 text-white" />, 
        bg: 'bg-gradient-to-br from-gray-500 to-gray-600' 
      };
      
      // 防止 NaN: 确保change值不包含NaN
      const safeChange = stat.change && stat.change !== 'NaN%' && !String(stat.change).includes('NaN') 
        ? stat.change 
        : '0%';

      return {
        title: stat.label,
        value: stat.value,
        change: safeChange,
        trend: stat.trend,
        icon: config.icon,
        iconBg: config.bg,
        subtitle: config.subtitle
      };
    });
  }, [dashboardData, timeRange]);

  // 获取分类配置
  const { categories } = useCategories();

  // 作品类型分布数据 (3D饼图) - API已根据时间范围过滤数据
  const workCategoryData = useMemo(() => {
    if (!dashboardData?.workCategoryStats || !categories.length) {
      // 数据加载中，返回空数组
      return [];
    }
    
    // 创建key到label的映射
    const keyToLabelMap = categories.reduce((map, cat) => {
      map[cat.key] = cat.label;
      return map;
    }, {} as Record<string, string>);
    
    // 处理API返回的数据，将key转换为label
    const processedStats = dashboardData.workCategoryStats.map((stat: any) => {
      const label = keyToLabelMap[stat.category] || stat.category || '未分类';
      return {
        category: label,
        count: stat._count._all
      };
    });
    
    // 合并所有分类（包括没有数据的分类）
    const allCategories = categories.filter(cat => cat.key !== 'all').map(cat => cat.label);
    const combinedData = allCategories.map(categoryLabel => {
      const existing = processedStats.find((c: any) => c.category === categoryLabel);
      return {
        category: categoryLabel,
        count: existing ? existing.count : 0
      };
    });
    
    // 检查是否有数据
    const total = combinedData.reduce((sum, item) => sum + item.count, 0);
    
    // 如果没有数据，添加一个"暂无数据"类型
    if (total === 0) {
      return [{
        name: '暂无数据',
        value: 1,
        percentage: '100.0',
        color: '#CBD5E1' // 浅灰色
      }];
    }
    
    // 过滤掉count为0的分类，只显示有数据的分类
    const filteredData = combinedData.filter(c => c.count > 0);
    
    return filteredData.map((c, i) => ({
      name: c.category,
      value: c.count,
      percentage: total > 0 ? ((c.count / total) * 100).toFixed(1) : '0',
      color: CHART_COLORS[i % CHART_COLORS.length]
    }));
  }, [dashboardData, categories, timeRange]);

  // TOP10作品排行数据 - API已根据时间范围过滤数据
  const workPerformanceData = useMemo(() => {
    if (!dashboardData?.topWorks) {
      // 数据加载中，返回空数组
      return [];
    }
    
    // 创建key到label的映射
    const keyToLabelMap = categories.reduce((map: Record<string, string>, category: any) => {
      map[category.key] = category.label;
      return map;
    }, {});
    
    return dashboardData.topWorks.slice(0, 10).map((work: any) => ({
      title: work.title,
      name: work.title.length > 12 ? work.title.slice(0, 12) + '...' : work.title,
      votes: work.votes || 0,
      views: work.views || 0,
      plays: work.plays || 0,
      category: keyToLabelMap[work.category] || work.category || '未分类',
      quality: Math.min(100, (work.votes * 2 + work.views / 50 + work.plays * 3)) // 综合质量分
    }));
  }, [dashboardData, timeRange, categories]);



  // 作品竞争力气泡图数据 - API已根据时间范围过滤数据
  const competitionBubbleData = useMemo(() => {
    if (!dashboardData?.topWorks) return [];
    
    // 创建key到label的映射
     const keyToLabelMap = categories.reduce((map: Record<string, string>, category: any) => {
       map[category.key] = category.label;
       return map;
     }, {});
    
    return dashboardData.topWorks.slice(0, 10).map((work: any) => ({
      x: work.votes || 0,
      y: work.views || 0,
      z: work.plays || 0,
      name: work.title,
      category: keyToLabelMap[work.category] || work.category || '未分类'
    }));
  }, [dashboardData, timeRange, categories]);



  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">数据加载中...</p>
          <p className="text-gray-400 text-sm mt-1">正在获取最新的分析数据</p>
        </div>
      </div>
    );
  }
  
  // 添加错误状态处理
  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto px-4">
          <div className="bg-red-100 p-4 rounded-full mx-auto mb-4 inline-block">
            <AlertTriangle className="h-16 w-16 text-red-500" />
          </div>
          <p className="text-gray-800 text-xl font-semibold">获取仪表盘数据失败</p>
          <p className="text-gray-600 text-sm mt-2 mb-4">可能的原因：</p>
          <ul className="text-gray-600 text-sm mb-6 text-left list-disc pl-4">
            <li>您的登录会话可能已过期，请尝试重新登录</li>
            <li>您可能没有管理员权限</li>
            <li>服务器可能暂时无法连接</li>
            <li>数据库查询可能出现错误</li>
          </ul>
          <div className="flex space-x-3 justify-center">
            <Button 
              onClick={handleRefresh}
              disabled={refreshing}
              className="bg-blue-500 hover:bg-blue-600 text-white"
            >
              <RefreshCw className={cn("h-4 w-4 mr-2", refreshing && "animate-spin")} />
              重新加载
            </Button>
            <Button 
              onClick={() => window.location.href = '/login'}
              className="bg-gray-100 hover:bg-gray-200 text-gray-800"
            >
              重新登录
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* 现代化顶部横幅 */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 px-8 py-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <BarChart3 className="h-8 w-8 text-white" />
            </div>
        <div>
              <h1 className="text-2xl font-bold text-white">智能数据分析平台</h1>
              <p className="text-blue-100 mt-1">MiniGame Contest Analytics Dashboard</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
              <Zap className="h-3 w-3 mr-1" />
              实时数据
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
        {/* 时间范围选择器和统计卡片 */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">核心指标概览</h2>
              <p className="text-gray-500 mt-1">
                平台关键数据实时监控 - 
                {timeRange === '7d' && '近7天新增数据'}
                {timeRange === '30d' && '近30天新增数据'}
                {timeRange === '90d' && '近90天新增数据'}
                {timeRange === '365d' && '近一年新增数据'}
                {timeRange === 'all' && '全部累计数据'}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              {timeRangeChanging ? (
                <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />
              ) : (
                <Filter className="h-4 w-4 text-gray-400" />
              )}
              <select 
                value={timeRange} 
                onChange={(e) => handleTimeRangeChange(e.target.value)}
                disabled={timeRangeChanging}
                className={cn(
                  "px-3 py-2 border border-gray-200 rounded-lg bg-white shadow-sm text-sm focus:outline-none focus:ring-2 focus:ring-blue-500",
                  timeRangeChanging && "opacity-50 cursor-not-allowed"
                )}
              >
                <option value="7d">近7天</option>
                <option value="30d">近30天</option>
                <option value="90d">近90天</option>
                <option value="365d">近一年</option>
                <option value="all">全部</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            {statsCards.map((card: any, index: number) => (
              <StatCard key={index} {...card} />
        ))}
      </div>
        </div>

        {/* 高级图表分析区域 */}
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">深度数据分析</h2>
              <p className="text-gray-500 mt-1">
                多维度数据洞察与趋势分析 - 
                {timeRange === '7d' && '近7天'}
                {timeRange === '30d' && '近30天'}
                {timeRange === '90d' && '近90天'}
                {timeRange === '365d' && '近一年'}
                {timeRange === 'all' && '全部时间'}
                范围数据
              </p>
            </div>
            <Button variant="outline" size="sm" className="bg-white shadow-sm">
              <Download className="h-4 w-4 mr-2" />
              导出报告
            </Button>
          </div>
                     {/* 第一行：作品分析 */}
           <div className="grid grid-cols-12 gap-6">
                         {/* 3D作品类型分布饼图 - 占4列 */}
             <Card className="bg-white shadow-lg border-0 overflow-hidden col-span-12 lg:col-span-4">
               <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50 pb-4">
                 <div className="flex items-center">
                   <div className="p-2 bg-orange-500 rounded-lg mr-3 shadow-lg">
                     <Target className="h-5 w-5 text-white" />
                   </div>
                   <div>
                     <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">
                       🎮 作品类型分布
                     </CardTitle>
                     <CardDescription className="text-sm text-gray-600">
                       九大类型作品占比与分布分析（{timeRange === 'all' ? '全部时间' : timeRange === '7d' ? '近7天' : timeRange === '30d' ? '近30天' : timeRange === '90d' ? '近90天' : '近一年'}）
                     </CardDescription>
                   </div>
                 </div>
               </CardHeader>
               <CardContent className="p-6">
                 {workCategoryData.length > 0 ? (
                   <>
                     <Pie3D data={workCategoryData} />
                     <div className="mt-6 grid grid-cols-2 gap-2 text-xs">
                       {workCategoryData.map((item: any, index: number) => (
                         <div key={index} className="flex items-center p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
                           <div 
                             className="w-3 h-3 rounded-full mr-2 shadow-sm" 
                             style={{ backgroundColor: item.color }}
                           ></div>
                           <div className="flex-1 min-w-0">
                             <div className="font-medium text-gray-900 truncate text-xs">{item.name}</div>
                             <div className="text-gray-500 text-xs">
                               {item.name === '暂无数据' ? 
                                 '当前时间范围内无数据' : 
                                 `${item.value}个 (${item.percentage}%)`
                               }
                             </div>
                           </div>
                         </div>
                       ))}
                     </div>
                     {workCategoryData.length === 1 && workCategoryData[0].name === '暂无数据' && (
                       <div className="mt-4 text-center text-sm text-gray-500">
                         <p>当前选择的时间范围内没有作品数据</p>
                         <p className="text-xs mt-1">请尝试选择更长的时间范围</p>
                       </div>
                     )}
                   </>
                 ) : (
                   <div className="flex items-center justify-center h-64">
                     <div className="text-center">
                       <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                         <Target className="h-8 w-8 text-gray-400" />
                       </div>
                       <p className="text-gray-500 text-sm">暂无作品数据</p>
                       <p className="text-gray-400 text-xs mt-1">等待数据加载中...</p>
                     </div>
                   </div>
                 )}
               </CardContent>
             </Card>

             {/* TOP10作品排行榜 - 占8列 */}
             <Card className="bg-white shadow-lg border-0 overflow-hidden col-span-12 lg:col-span-8">
               <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 pb-4">
                 <div className="flex items-center justify-between">
                   <div className="flex items-center">
                     <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg mr-3 shadow-lg">
                       <TrendingUp className="h-5 w-5 text-white" />
                     </div>
                     <div>
                       <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">
                         🏆 TOP10 作品排行榜
                       </CardTitle>
                       <CardDescription className="text-sm text-gray-600">
                         多维度数据排行，可切换查看不同指标（{timeRange === 'all' ? '全部时间' : timeRange === '7d' ? '近7天' : timeRange === '30d' ? '近30天' : timeRange === '90d' ? '近90天' : '近一年'}）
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
                 {workPerformanceData.length > 0 ? (
                   <TopWorksRanking 
                     data={workPerformanceData} 
                     type={rankingType} 
                     onTypeChange={setRankingType}
                     onRefresh={handleRankingRefresh}
                     refreshing={rankingRefreshing}
                   />
                 ) : (
                   <div className="flex items-center justify-center h-64">
                     <div className="text-center">
                       <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                         <TrendingUp className="h-8 w-8 text-gray-400" />
                       </div>
                       <p className="text-gray-500 text-sm">暂无作品排行数据</p>
                       <p className="text-gray-400 text-xs mt-1">等待数据加载中...</p>
                     </div>
                   </div>
                 )}
               </CardContent>
             </Card>

                       </div>



                     {/* 第二行：作品竞争力分析 */}
          <Card className="bg-white shadow-lg border-0 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-500 rounded-lg mr-3">
                    <Award className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-semibold text-gray-900">作品竞争力矩阵</CardTitle>
                    <CardDescription className="text-sm">投票数 vs 浏览量 vs 播放量（{timeRange === 'all' ? '全部时间' : timeRange === '7d' ? '近7天' : timeRange === '30d' ? '近30天' : timeRange === '90d' ? '近90天' : '近一年'}）</CardDescription>
                  </div>
                </div>
                <Badge variant="outline" className="text-purple-600 border-purple-200">
                  气泡图
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              {competitionBubbleData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="x" name="投票数" tick={{ fontSize: 12 }} />
                    <YAxis dataKey="y" name="浏览量" tick={{ fontSize: 12 }} />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="bg-white p-3 border rounded-lg shadow-lg">
                              <p className="font-semibold">{data.name}</p>
                              <p className="text-sm">投票: {data.x}</p>
                              <p className="text-sm">浏览: {data.y}</p>
                              <p className="text-sm">播放: {data.z}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Scatter data={competitionBubbleData} fill="#8B5CF6">
                      {competitionBubbleData.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Scatter>
                  </ScatterChart>
          </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Award className="h-8 w-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500 text-sm">暂无竞争力数据</p>
                    <p className="text-gray-400 text-xs mt-1">等待数据加载中...</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 底部状态栏 */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border p-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-6 text-gray-600">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                系统状态：正常运行
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                最后更新：{new Date().toLocaleString('zh-CN')}
              </div>
              <div className="flex items-center">
                <Activity className="h-4 w-4 mr-1" />
                数据延迟：&lt;30秒
              </div>
            </div>
            <div className="flex items-center text-gray-400">
              <Zap className="h-4 w-4 mr-1" />
              <span>AI驱动的智能分析平台</span>
        </div>
          </div>
        </div>
      </div>
    </div>
  );
}