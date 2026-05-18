'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { AboutSection, defaultAboutSection } from '@/lib/interfaces/about-section';
import { OrganizersSection, defaultOrganizersSection } from '@/lib/interfaces/organizers-section';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Trophy,
  Save,
  RefreshCw,
  Plus,
  Trash2,
  Upload,
  Calendar,
  Users,
  Loader2,
  Eye,
  Activity,
  Settings,
  Image,
  Star,
  Target,
  Clock,
  Zap,
  Download,
  Upload as UploadIcon,
  Check,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useToast } from '@/hooks/use-toast';
import StatCard from '@/components/admin/StatCard';

// Types
import { HeroSlide, EventInfo, Judge } from './components/types';

// Sub-components
import HeroSlidesTab from './components/HeroSlidesTab';
import EventConfigTab from './components/EventConfigTab';
import AboutOrganizersTab from './components/AboutOrganizersTab';

// QuickActions toolbar (small enough to keep inline)
function QuickActions({
  onRefresh,
  onExport,
  onImport,
  onPreview,
  refreshing
}: {
  onRefresh: () => void;
  onExport: () => void;
  onImport: () => void;
  onPreview: () => void;
  refreshing: boolean;
}) {
  return (
    <div className="flex items-center space-x-2">
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="sm" onClick={onImport}>
              <UploadIcon className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>导入配置</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="sm" onClick={onExport}>
              <Download className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>导出配置</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline" size="sm" onClick={onPreview}>
              <Eye className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>预览效果</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <Button
        variant="outline"
        size="sm"
        onClick={onRefresh}
        disabled={refreshing}
      >
        <RefreshCw className={cn("h-4 w-4 mr-2", refreshing && "animate-spin")} />
        刷新
      </Button>
    </div>
  );
}

export default function ContestPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { toast } = useToast();

  // 搜索和筛选
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // 批量操作
  const [selectedItems, setSelectedItems] = useState<number[]>([]);

  // 历史记录
  const [history, setHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // 预览模式
  const [previewMode, setPreviewMode] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // 自动保存
  const [autoSave, setAutoSave] = useState(true);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // 验证错误
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // HeroCarousel状态
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [selectedSlide, setSelectedSlide] = useState<number>(0);

  // CompactInfoSection状态
  const [eventInfo, setEventInfo] = useState<EventInfo>({
    date: '',
    location: '',
    description: '',
    countdownTarget: '',
    timeline: []
  });
  const [judges, setJudges] = useState<Judge[]>([]);

  // 关于赛事和组织机构状态
  const [aboutSection, setAboutSection] = useState<AboutSection>(defaultAboutSection);
  const [organizersSection, setOrganizersSection] = useState<OrganizersSection>(defaultOrganizersSection);

  // 数据验证
  const validateSlide = useCallback((slide: HeroSlide): Record<string, string> => {
    const errors: Record<string, string> = {};
    if (!slide.title.trim()) errors.title = '标题不能为空';
    if (!slide.subtitle.trim()) errors.subtitle = '副标题不能为空';
    if (!slide.description.trim()) errors.description = '描述不能为空';
    if (!slide.cta.trim()) errors.cta = '按钮文字不能为空';
    if (!slide.image.trim()) errors.image = '图片URL不能为空';
    return errors;
  }, []);

  // 导出配置
  const handleExportConfig = useCallback(() => {
    const config = {
      heroSlides,
      eventInfo,
      judges,
      aboutSection,
      organizersSection,
      exportTime: new Date().toISOString(),
      version: '1.0'
    };

    const dataStr = JSON.stringify(config, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `contest-config-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "导出成功",
      description: "配置文件已下载到本地",
    });
  }, [heroSlides, eventInfo, judges, aboutSection, organizersSection, toast]);

  // 导入配置
  const handleImportConfig = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const config = JSON.parse(e.target?.result as string);
          if (config.heroSlides) setHeroSlides(config.heroSlides);
          if (config.eventInfo) setEventInfo(config.eventInfo);
          if (config.judges) setJudges(config.judges);
          if (config.aboutSection) setAboutSection(config.aboutSection);
          if (config.organizersSection) setOrganizersSection(config.organizersSection);
          toast({ title: "导入成功", description: "配置已成功导入" });
        } catch (error) {
          toast({ title: "导入失败", description: "配置文件格式错误", variant: "destructive" });
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, [toast]);

  // 自动保存
  useEffect(() => {
    if (!autoSave) return;
    const timer = setTimeout(() => {
      if (heroSlides.length > 0 || eventInfo.date || judges.length > 0) {
        saveContestData();
        setLastSaved(new Date());
      }
    }, 30000);
    return () => clearTimeout(timer);
  }, [heroSlides, eventInfo, judges, autoSave]);

  // 复制轮播
  const duplicateSlide = useCallback((index: number) => {
    const slideToClone = heroSlides[index];
    const newSlide: HeroSlide = {
      ...slideToClone,
      id: Date.now(),
      title: `${slideToClone.title} (副本)`
    };
    const newSlides = [...heroSlides];
    newSlides.splice(index + 1, 0, newSlide);
    setHeroSlides(newSlides);
    setSelectedSlide(index + 1);
    toast({ title: "复制成功", description: "轮播项已复制" });
  }, [heroSlides, toast]);

  // 批量操作
  const handleBatchDelete = useCallback(() => {
    if (selectedItems.length === 0) return;
    const newSlides = heroSlides.filter((_, index) => !selectedItems.includes(index));
    if (newSlides.length === 0) {
      toast({ title: "无法删除", description: "至少需要保留一个轮播项", variant: "destructive" });
      return;
    }
    setHeroSlides(newSlides);
    setSelectedItems([]);
    setSelectedSlide(0);
    toast({ title: "批量删除成功", description: `已删除 ${selectedItems.length} 个轮播项` });
  }, [selectedItems, heroSlides, toast]);

  useEffect(() => {
    fetchContestData();
  }, []);

  const fetchContestData = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/contest');
      const result = await response.json();
      
      if (result.success && result.data) {
        setHeroSlides(result.data.heroSlides || []);
        setEventInfo(result.data.eventInfo || {
          date: '',
          location: '',
          description: '',
          countdownTarget: '',
          timeline: []
        });
        setJudges(result.data.judges || []);
        if (result.data.aboutSection) setAboutSection(result.data.aboutSection);
        if (result.data.organizersSection) setOrganizersSection(result.data.organizersSection);
      } else {
        throw new Error(result.error || '获取数据失败');
      }
    } catch (error) {
      console.error('获取活动数据失败:', error);
      toast({
        title: "获取数据失败",
        description: "无法获取活动配置数据，请刷新页面重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const saveContestData = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/admin/contest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          heroSlides,
          eventInfo,
          judges,
          aboutSection,
          organizersSection
        }),
      });

      const result = await response.json();

      if (result.success) {
        toast({ title: "保存成功", description: "活动配置已成功保存" });
        setLastSaved(new Date());
      } else {
        throw new Error(result.error || '保存失败');
      }
    } catch (error) {
      console.error('保存活动数据失败:', error);
      toast({ title: "保存失败", description: "保存配置时发生错误，请重试", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const addSlide = () => {
    const newSlide: HeroSlide = {
      id: Date.now(),
      title: "新轮播标题",
      subtitle: "新轮播副标题",
      description: "新轮播描述",
      image: "/images/default-poster.svg",
      cta: "行动按钮",
      theme: "from-academy-blue-600 via-academy-blue-700 to-academy-blue-900",
      features: [],
      highlights: [],
      sponsors: []
    };
    setHeroSlides([...heroSlides, newSlide]);
    setSelectedSlide(heroSlides.length);
  };

  const removeSlide = (index: number) => {
    if (heroSlides.length <= 1) {
      toast({ title: "无法删除", description: "至少需要保留一个轮播项", variant: "destructive" });
      return;
    }
    const newSlides = heroSlides.filter((_, i) => i !== index);
    setHeroSlides(newSlides);
    if (selectedSlide >= newSlides.length) {
      setSelectedSlide(newSlides.length - 1);
    }
  };

  const updateSlide = (index: number, field: keyof HeroSlide, value: any) => {
    const newSlides = [...heroSlides];
    newSlides[index] = { ...newSlides[index], [field]: value };
    setHeroSlides(newSlides);
  };

  const addTimelineItem = () => {
    const newTimeline = [...eventInfo.timeline, {
      phase: "新阶段",
      date: "待定",
      status: "upcoming" as const,
      description: "",
      icon: "🎮"
    }];
    setEventInfo({ ...eventInfo, timeline: newTimeline });
  };

  const removeTimelineItem = (index: number) => {
    const newTimeline = (eventInfo.timeline || []).filter((_, i) => i !== index);
    setEventInfo({ ...eventInfo, timeline: newTimeline });
  };

  const updateTimelineItem = (index: number, field: string, value: any) => {
    const newTimeline = [...(eventInfo.timeline || [])];
    newTimeline[index] = { ...newTimeline[index], [field]: value };
    setEventInfo({ ...eventInfo, timeline: newTimeline });
  };

  const addJudge = () => {
    const newJudge: Judge = {
      id: Date.now(),
      name: "新评委",
      title: "职位",
      avatar: "/images/default-avatar.svg",
      company: "公司",
      rating: "9.0",
      bio: "",
      achievements: [],
      expertise: [],
      isRevealed: false
    };
    setJudges([...judges, newJudge]);
  };

  const removeJudge = (index: number) => {
    setJudges(judges.filter((_, i) => i !== index));
  };

  const updateJudge = (index: number, field: keyof Judge, value: any) => {
    const newJudges = [...judges];
    newJudges[index] = { ...newJudges[index], [field]: value };
    setJudges(newJudges);
  };

  // 计算统计数据
  const contestStats = {
    totalSlides: heroSlides.length,
    totalJudges: judges.length,
    timelineItems: (eventInfo.timeline || []).length,
    activePhases: (eventInfo.timeline || []).filter(item => item.status === 'current').length
  };

  const statsOverview = [
    { title: '轮播数量', value: contestStats.totalSlides, icon: <Image className="h-6 w-6" />, subtitle: '首页轮播配置' },
    { title: '评委人数', value: contestStats.totalJudges, icon: <Users className="h-6 w-6" />, subtitle: '专业评审团队' },
    { title: '时间节点', value: contestStats.timelineItems, icon: <Clock className="h-6 w-6" />, subtitle: '活动时间安排' },
    { title: '当前阶段', value: contestStats.activePhases, icon: <Target className="h-6 w-6" />, subtitle: '进行中的阶段' }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
        {/* 现代化顶部横幅 */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 px-8 py-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <Trophy className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">活动管理中心</h1>
                <p className="text-blue-100 mt-1">Contest Management Center - 活动配置与内容管理</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                <Activity className="h-3 w-3 mr-1" />
                配置模式
              </Badge>
            </div>
          </div>
        </div>

        <div className="p-8">
          {/* 统计概览卡片骨架 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="animate-pulse bg-card border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                    </div>
                    <div className="w-16 h-16 bg-gray-200 rounded-xl"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* 主要内容骨架 */}
          <Card className="bg-card shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50">
              <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-20 bg-gray-200 rounded"></div>
                ))}
              </div>
            </CardContent>
          </Card>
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
              <Trophy className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">活动管理中心</h1>
              <p className="text-blue-100 mt-1">Contest Management Center - 活动配置与内容管理</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {/* 自动保存状态指示器 */}
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="bg-white/20 text-white border-white/30">
                <Activity className="h-3 w-3 mr-1" />
                实时配置
              </Badge>

              {lastSaved && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Badge variant="outline" className="bg-white/10 text-white border-white/30 text-xs">
                        <Clock className="h-3 w-3 mr-1" />
                        已保存
                      </Badge>
                    </TooltipTrigger>
                    <TooltipContent>
                      最后保存: {lastSaved.toLocaleTimeString()}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}

              {/* 自动保存开关 */}
              <div className="flex items-center space-x-2">
                <Switch
                  checked={autoSave}
                  onCheckedChange={setAutoSave}
                  className="data-[state=checked]:bg-white/30"
                />
                <span className="text-white text-xs">自动保存</span>
              </div>
            </div>

            {/* 快速操作按钮组 */}
            <QuickActions
              onRefresh={() => {
                setRefreshing(true);
                fetchContestData().finally(() => setRefreshing(false));
              }}
              onExport={handleExportConfig}
              onImport={handleImportConfig}
              onPreview={() => setPreviewMode(true)}
              refreshing={refreshing}
            />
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
        <Tabs defaultValue="hero" className="space-y-6">
          <TabsList>
            <TabsTrigger value="hero">首页轮播</TabsTrigger>
            <TabsTrigger value="info">活动配置</TabsTrigger>
            <TabsTrigger value="about">赛事与机构</TabsTrigger>
          </TabsList>
         
          {/* 首页轮播配置 */}
          <TabsContent value="hero" className="space-y-6">
            <HeroSlidesTab
              heroSlides={heroSlides}
              setHeroSlides={setHeroSlides}
              selectedSlide={selectedSlide}
              setSelectedSlide={setSelectedSlide}
              addSlide={addSlide}
              removeSlide={removeSlide}
              updateSlide={updateSlide}
              duplicateSlide={duplicateSlide}
            />
          </TabsContent>

          {/* 活动信息配置 */}
          <TabsContent value="info" className="space-y-6">
            <EventConfigTab
              eventInfo={eventInfo}
              setEventInfo={setEventInfo}
              judges={judges}
              addJudge={addJudge}
              removeJudge={removeJudge}
              updateJudge={updateJudge}
              addTimelineItem={addTimelineItem}
              removeTimelineItem={removeTimelineItem}
              updateTimelineItem={updateTimelineItem}
            />
          </TabsContent>

          {/* 关于赛事和组织机构配置 */}
          <TabsContent value="about" className="space-y-6">
            <AboutOrganizersTab
              aboutSection={aboutSection}
              setAboutSection={setAboutSection}
              organizersSection={organizersSection}
              setOrganizersSection={setOrganizersSection}
            />
          </TabsContent>
        </Tabs>
        
        {/* 保存配置按钮 */}
        <div className="mt-8 flex justify-center">
          <Button onClick={saveContestData} disabled={saving} size="lg" className="w-full max-w-md shadow-lg">
            {saving ? (
              <Loader2 className="h-5 w-5 mr-2 animate-spin" />
            ) : (
              <Save className="h-5 w-5 mr-2" />
            )}
            保存配置
          </Button>
        </div>
      </div>
    </div>
  );
}
