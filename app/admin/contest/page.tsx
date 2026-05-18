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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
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
  MapPin,
  FileText,
  User,
  Briefcase,
  Building,
  ImageIcon,
  Copy,
  Check,
  AlertTriangle,
  Info,
  ChevronUp,
  ChevronDown,
  Search,
  Filter,
  Download,
  Upload as UploadIcon,
  Palette,
  Globe,
  Smartphone,
  Monitor,
  Tablet,
  RotateCcw,
  History,
  Smile,
  HandHeart,
  Lightbulb
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useToast } from '@/hooks/use-toast';
import ContestPreview from '@/app/components/contest-preview';

// HeroCarousel配置接口
interface HeroSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  cta: string;
  secondaryCta?: string;
  stats?: {
    prize?: string;
    participants?: string;
    projects?: string;
    plays?: string;
    viewers?: string;
  };
  theme: string;
  features: string[];
  highlights: string[];
  sponsors?: string[];
}

// CompactInfoSection配置接口
interface EventInfo {
  date: string;
  location: string;
  description: string;
  countdownTarget: string;
  importantNotice?: string;
  timeline: {
    phase: string;
    date: string;
    status: 'current' | 'upcoming' | 'completed';
    description?: string;
    icon?: string;
  }[];
}

interface Judge {
  id: number;
  name: string;
  title: string;
  avatar: string;
  company: string;
  rating: string;
  bio?: string;
  achievements?: string[];
  expertise?: string[];
  isRevealed: boolean;
}

// 统计卡片组件
interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  iconBg: string;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
}

function StatCard({ title, value, icon, iconBg, subtitle }: StatCardProps) {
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

// 新增组件：轮播预览组件
function SlidePreview({ slide, isActive }: { slide: HeroSlide; isActive: boolean }) {
  return (
    <div className={cn(
      "relative overflow-hidden rounded-lg border-2 transition-all duration-300",
      isActive ? "border-blue-500 shadow-lg scale-105" : "border-gray-200 hover:border-gray-300"
    )}>
      <div className="aspect-video bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center">
        {slide.image ? (
          <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
        ) : (
          <div className="text-gray-400 text-center">
            <ImageIcon className="h-8 w-8 mx-auto mb-2" />
            <p className="text-sm">暂无图片</p>
          </div>
        )}
      </div>
      <div className="p-3 bg-white">
        <h4 className="font-semibold text-sm truncate">{slide.title}</h4>
        <p className="text-xs text-gray-500 truncate">{slide.subtitle}</p>
      </div>
      {isActive && (
        <div className="absolute top-2 right-2">
          <Badge className="bg-blue-500 text-white">当前</Badge>
        </div>
      )}
    </div>
  );
}

// 新增组件：时间线状态指示器
function TimelineStatusBadge({ status }: { status: 'current' | 'upcoming' | 'completed' }) {
  const statusConfig = {
    current: { 
      label: '⚡ 进行中', 
      color: 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 border-blue-300 shadow-lg', 
      icon: Activity,
      glow: 'shadow-blue-400/30'
    },
    upcoming: { 
      label: '🔒 待解锁', 
      color: 'bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-800 border-purple-300 shadow-lg', 
      icon: Clock,
      glow: 'shadow-purple-400/30'
    },
    completed: { 
      label: '✅ 已完成', 
      color: 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-300 shadow-lg', 
      icon: Check,
      glow: 'shadow-green-400/30'
    }
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge className={cn("flex items-center space-x-1.5 px-3 py-1.5 font-semibold tracking-wide", config.color, config.glow)}>
      <Icon className="h-3.5 w-3.5" />
      <span>{config.label}</span>
      {status === 'current' && (
        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></div>
      )}
    </Badge>
  );
}

// 新增组件：主题选择器
function ThemeSelector({ value, onChange }: { value: string; onChange: (theme: string) => void }) {
  const themePresets = [
    {
      name: '经典蓝色',
      value: 'from-blue-600 via-blue-700 to-blue-900',
      preview: 'bg-gradient-to-r from-blue-600 via-blue-700 to-blue-900',
      description: '专业稳重，适合商务场景'
    },
    {
      name: '活力紫色',
      value: 'from-purple-600 via-purple-700 to-purple-900',
      preview: 'bg-gradient-to-r from-purple-600 via-purple-700 to-purple-900',
      description: '创新活力，适合科技主题'
    },
    {
      name: '温暖橙色',
      value: 'from-orange-500 via-red-500 to-pink-500',
      preview: 'bg-gradient-to-r from-orange-500 via-red-500 to-pink-500',
      description: '热情温暖，适合活动宣传'
    },
    {
      name: '自然绿色',
      value: 'from-green-600 via-green-700 to-green-900',
      preview: 'bg-gradient-to-r from-green-600 via-green-700 to-green-900',
      description: '清新自然，适合环保主题'
    },
    {
      name: '优雅灰色',
      value: 'from-gray-700 via-gray-800 to-gray-900',
      preview: 'bg-gradient-to-r from-gray-700 via-gray-800 to-gray-900',
      description: '简约优雅，适合回顾展示'
    },
    {
      name: '彩虹渐变',
      value: 'from-pink-500 via-purple-500 to-indigo-500',
      preview: 'bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500',
      description: '多彩绚烂，适合创意展示'
    },
    {
      name: '日落黄昏',
      value: 'from-yellow-400 via-orange-500 to-red-500',
      preview: 'bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500',
      description: '温馨浪漫，适合特殊时刻'
    },
    {
      name: '深海蓝绿',
      value: 'from-teal-600 via-cyan-700 to-blue-800',
      preview: 'bg-gradient-to-r from-teal-600 via-cyan-700 to-blue-800',
      description: '深邃神秘，适合科技感'
    }
  ];

  const [showCustom, setShowCustom] = useState(false);
  const [customTheme, setCustomTheme] = useState(value);

  const handlePresetSelect = (themeValue: string) => {
    onChange(themeValue);
    setCustomTheme(themeValue);
  };

  const handleCustomSubmit = () => {
    onChange(customTheme);
    setShowCustom(false);
  };

  return (
    <div className="space-y-4">
      {/* 预设主题选择 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {themePresets.map((theme) => (
          <TooltipProvider key={theme.value}>
            <Tooltip>
              <TooltipTrigger asChild>
                <div
                  className={cn(
                    "relative cursor-pointer rounded-lg border-2 transition-all duration-200 hover:scale-105",
                    value === theme.value
                      ? "border-blue-500 shadow-lg ring-2 ring-blue-200"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                  onClick={() => handlePresetSelect(theme.value)}
                >
                  <div className={cn("h-16 rounded-t-md", theme.preview)} />
                  <div className="p-2 bg-white rounded-b-md">
                    <p className="text-xs font-medium text-gray-900 truncate">{theme.name}</p>
                  </div>
                  {value === theme.value && (
                    <div className="absolute top-1 right-1">
                      <div className="bg-blue-500 text-white rounded-full p-1">
                        <Check className="h-3 w-3" />
                      </div>
                    </div>
                  )}
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <div className="text-center">
                  <p className="font-medium">{theme.name}</p>
                  <p className="text-xs text-gray-500">{theme.description}</p>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
      </div>

      {/* 自定义主题选项 */}
      <div className="border-t pt-4">
        <div className="flex items-center justify-between mb-2">
          <Label className="text-sm font-medium text-gray-700">自定义主题</Label>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCustom(!showCustom)}
          >
            <Settings className="h-4 w-4 mr-1" />
            {showCustom ? '收起' : '展开'}
          </Button>
        </div>

        {showCustom && (
          <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
            <div className="space-y-2">
              <Label htmlFor="custom-theme" className="text-sm text-gray-600">
                CSS 渐变类名 (Tailwind CSS)
              </Label>
              <Input
                id="custom-theme"
                value={customTheme}
                onChange={(e) => setCustomTheme(e.target.value)}
                placeholder="例如: from-blue-500 via-purple-500 to-pink-500"
                className="font-mono text-sm"
              />
            </div>

            {/* 自定义主题预览 */}
            <div className="space-y-2">
              <Label className="text-sm text-gray-600">预览效果</Label>
              <div className={cn("h-12 rounded-md bg-gradient-to-r", customTheme || "bg-gray-200")} />
            </div>

            <div className="flex space-x-2">
              <Button size="sm" onClick={handleCustomSubmit}>
                <Check className="h-4 w-4 mr-1" />
                应用
              </Button>
              <Button variant="outline" size="sm" onClick={() => setShowCustom(false)}>
                取消
              </Button>
            </div>

            {/* 帮助提示 */}
            <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded border-l-2 border-blue-200">
              <p className="font-medium mb-1">💡 使用提示：</p>
              <p>• 使用 Tailwind CSS 的渐变类名</p>
              <p>• 格式：from-[颜色] via-[颜色] to-[颜色]</p>
              <p>• 示例：from-blue-500 via-purple-500 to-pink-500</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// 新增组件：评委头像选择器
function JudgeAvatarSelector({
  currentAvatar,
  onAvatarChange
}: {
  currentAvatar: string;
  onAvatarChange: (avatar: string) => void;
}) {
  const [showSelector, setShowSelector] = useState(false);
  const [uploadMode, setUploadMode] = useState<'default' | 'upload'>('default');
  const { toast } = useToast();

  // 默认头像选项
  const defaultAvatars = [
    { id: 'mystery-1', url: '/images/mystery-judge-1.svg', name: '神秘评委 A' },
    { id: 'mystery-2', url: '/images/mystery-judge-2.svg', name: '神秘评委 B' },
    { id: 'mystery-3', url: '/images/mystery-judge-3.svg', name: '神秘评委 C' },
    { id: 'mystery-4', url: '/images/mystery-judge-4.svg', name: '神秘评委 D' },
    { id: 'mystery-5', url: '/images/mystery-judge-5.svg', name: '神秘评委 E' },
    { id: 'mystery-6', url: '/images/mystery-judge-6.svg', name: '神秘评委 F' },
  ];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      toast({
        title: "文件类型错误",
        description: "请选择图片文件",
        variant: "destructive",
      });
      return;
    }

    // 检查文件大小 (2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "文件过大",
        description: "图片大小不能超过 2MB",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileType', 'contest');
    fetch('/api/admin/upload', { method: 'POST', body: formData })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          onAvatarChange(data.fileUrl);
          setShowSelector(false);
          toast({
            title: "上传成功",
            description: "头像已更新",
          });
        } else {
          toast({ title: "上传失败", description: data.error || "请重试", variant: "destructive" });
        }
      })
      .catch(() => {
        toast({ title: "上传失败", description: "网络错误，请重试", variant: "destructive" });
      });
  };

  return (
    <div className="space-y-3">
      {/* 当前头像预览 */}
      <div className="flex items-center space-x-3">
        <div className="relative">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gray-200 bg-gray-100">
            {currentAvatar ? (
              <img
                src={currentAvatar}
                alt="当前头像"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/default-avatar.svg';
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User className="h-8 w-8 text-gray-400" />
              </div>
            )}
          </div>
        </div>
        <div className="flex-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSelector(true)}
            className="w-full"
          >
            <ImageIcon className="h-4 w-4 mr-2" />
            选择头像
          </Button>
        </div>
      </div>

      {/* 头像选择对话框 */}
      <Dialog open={showSelector} onOpenChange={setShowSelector}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>选择评委头像</DialogTitle>
            <DialogDescription>
              选择默认头像或上传自定义头像（建议尺寸：200x200px，格式：JPG/PNG，大小不超过2MB）
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* 模式切换 */}
            <div className="flex space-x-2">
              <Button
                variant={uploadMode === 'default' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setUploadMode('default')}
              >
                <ImageIcon className="h-4 w-4 mr-2" />
                默认头像
              </Button>
              <Button
                variant={uploadMode === 'upload' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setUploadMode('upload')}
              >
                <Upload className="h-4 w-4 mr-2" />
                自定义上传
              </Button>
            </div>

            {uploadMode === 'default' ? (
              /* 默认头像选择 */
              <div className="grid grid-cols-3 md:grid-cols-6 gap-3 max-h-80 overflow-y-auto">
                {defaultAvatars.map((avatar) => (
                  <TooltipProvider key={avatar.id}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div
                          className={cn(
                            "relative cursor-pointer rounded-lg border-2 transition-all duration-200 hover:scale-105",
                            currentAvatar === avatar.url
                              ? "border-blue-500 shadow-lg ring-2 ring-blue-200"
                              : "border-gray-200 hover:border-gray-300"
                          )}
                          onClick={() => {
                            onAvatarChange(avatar.url);
                            setShowSelector(false);
                          }}
                        >
                          <div className="aspect-square p-2">
                            <img
                              src={avatar.url}
                              alt={avatar.name}
                              className="w-full h-full object-cover rounded-md"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/images/default-avatar.svg';
                              }}
                            />
                          </div>
                          {currentAvatar === avatar.url && (
                            <div className="absolute top-1 right-1">
                              <div className="bg-blue-500 text-white rounded-full p-1">
                                <Check className="h-3 w-3" />
                              </div>
                            </div>
                          )}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{avatar.name}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ))}
              </div>
            ) : (
              /* 自定义上传 */
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="avatar-upload"
                  />
                  <label htmlFor="avatar-upload" className="cursor-pointer">
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-gray-900 mb-2">点击上传头像</p>
                    <p className="text-sm text-gray-500">
                      支持 JPG、PNG 格式，建议尺寸 200x200px，大小不超过 2MB
                    </p>
                  </label>
                </div>

                {/* 上传要求说明 */}
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="flex items-start space-x-2">
                    <Info className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-800">
                      <p className="font-medium mb-2">头像上传要求：</p>
                      <ul className="space-y-1 text-xs">
                        <li>• 建议尺寸：200x200 像素（正方形）</li>
                        <li>• 支持格式：JPG、PNG</li>
                        <li>• 文件大小：不超过 2MB</li>
                        <li>• 建议使用清晰的人物头像照片</li>
                        <li>• 避免使用过于复杂的背景</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setShowSelector(false)}>
              取消
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// 新增组件：快速操作工具栏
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

  // 新增状态：搜索和筛选
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // 新增状态：批量操作
  const [selectedItems, setSelectedItems] = useState<number[]>([]);

  // 新增状态：历史记录
  const [history, setHistory] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // 新增状态：预览模式
  const [previewMode, setPreviewMode] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // 新增状态：自动保存
  const [autoSave, setAutoSave] = useState(true);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  // 新增状态：验证错误
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // HeroCarousel状态 - 必须在useCallback之前声明
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [selectedSlide, setSelectedSlide] = useState<number>(0);

  // CompactInfoSection状态 - 必须在useCallback之前声明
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

  // 新增功能：数据验证
  const validateSlide = useCallback((slide: HeroSlide): Record<string, string> => {
    const errors: Record<string, string> = {};

    if (!slide.title.trim()) {
      errors.title = '标题不能为空';
    }
    if (!slide.subtitle.trim()) {
      errors.subtitle = '副标题不能为空';
    }
    if (!slide.description.trim()) {
      errors.description = '描述不能为空';
    }
    if (!slide.cta.trim()) {
      errors.cta = '按钮文字不能为空';
    }
    if (!slide.image.trim()) {
      errors.image = '图片URL不能为空';
    }

    return errors;
  }, []);

  // 新增功能：导出配置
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
  }, [heroSlides, eventInfo, judges, toast]);

  // 新增功能：导入配置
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

          toast({
            title: "导入成功",
            description: "配置已成功导入",
          });
        } catch (error) {
          toast({
            title: "导入失败",
            description: "配置文件格式错误",
            variant: "destructive",
          });
        }
      };
      reader.readAsText(file);
    };
    input.click();
  }, [toast]);

  // 新增功能：自动保存
  useEffect(() => {
    if (!autoSave) return;

    const timer = setTimeout(() => {
      if (heroSlides.length > 0 || eventInfo.date || judges.length > 0) {
        saveContestData();
        setLastSaved(new Date());
      }
    }, 30000); // 30秒自动保存

    return () => clearTimeout(timer);
  }, [heroSlides, eventInfo, judges, autoSave]);

  // 新增功能：复制轮播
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

    toast({
      title: "复制成功",
      description: "轮播项已复制",
    });
  }, [heroSlides, toast]);

  // 新增功能：批量操作
  const handleBatchDelete = useCallback(() => {
    if (selectedItems.length === 0) return;

    const newSlides = heroSlides.filter((_, index) => !selectedItems.includes(index));
    if (newSlides.length === 0) {
      toast({
        title: "无法删除",
        description: "至少需要保留一个轮播项",
        variant: "destructive",
      });
      return;
    }

    setHeroSlides(newSlides);
    setSelectedItems([]);
    setSelectedSlide(0);

    toast({
      title: "批量删除成功",
      description: `已删除 ${selectedItems.length} 个轮播项`,
    });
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
        
        // 设置关于赛事和组织机构数据
        if (result.data.aboutSection) {
          setAboutSection(result.data.aboutSection);
        }
        if (result.data.organizersSection) {
          setOrganizersSection(result.data.organizersSection);
        }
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
        headers: {
          'Content-Type': 'application/json',
        },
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
        toast({
          title: "保存成功",
          description: "活动配置已成功保存",
        });
        setLastSaved(new Date());
      } else {
        throw new Error(result.error || '保存失败');
      }
    } catch (error) {
      console.error('保存活动数据失败:', error);
      toast({
        title: "保存失败",
        description: "保存配置时发生错误，请重试",
        variant: "destructive",
      });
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
      toast({
        title: "无法删除",
        description: "至少需要保留一个轮播项",
        variant: "destructive",
      });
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

  // 统计概览数据
  const statsOverview = [
    {
      title: '轮播数量',
      value: contestStats.totalSlides,
      icon: <Image className="h-6 w-6 text-white" />,
      iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600',
      subtitle: '首页轮播配置'
    },
    {
      title: '评委人数',
      value: contestStats.totalJudges,
      icon: <Users className="h-6 w-6 text-white" />,
      iconBg: 'bg-gradient-to-br from-purple-500 to-purple-600',
      subtitle: '专业评审团队'
    },
    {
      title: '时间节点',
      value: contestStats.timelineItems,
      icon: <Clock className="h-6 w-6 text-white" />,
      iconBg: 'bg-gradient-to-br from-green-500 to-green-600',
      subtitle: '活动时间安排'
    },
    {
      title: '当前阶段',
      value: contestStats.activePhases,
      icon: <Target className="h-6 w-6 text-white" />,
      iconBg: 'bg-gradient-to-br from-orange-500 to-orange-600',
      subtitle: '进行中的阶段'
    }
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
              <Card key={i} className="animate-pulse bg-white border-0 shadow-lg">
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
          <Card className="bg-white shadow-lg border-0">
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
          {/* 增加新标签页 */}
          <TabsList>
            <TabsTrigger value="hero">首页轮播</TabsTrigger>
            <TabsTrigger value="info">活动配置</TabsTrigger>
            <TabsTrigger value="about">赛事与机构</TabsTrigger>
          </TabsList>
         
          {/* 首页轮播配置 */}
          <TabsContent value="hero" className="space-y-6">
            <Card className="bg-white shadow-lg border-0 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 pb-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg mr-3 shadow-lg">
                      <Eye className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">
                        🎨 HeroCarousel 轮播配置
                      </CardTitle>
                      <CardDescription className="text-sm text-gray-600">
                        配置首页主要轮播内容，包括标题、描述、图片等信息
                      </CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge
                      variant="outline"
                      className="text-purple-600 border-purple-200 bg-purple-50 font-bold px-3 py-1"
                    >
                      共 {heroSlides.length} 个轮播
                    </Badge>
                    <Button onClick={addSlide} size="sm" className="bg-white text-blue-600 hover:bg-blue-50 shadow-lg">
                      <Plus className="h-4 w-4 mr-2" />
                      添加轮播
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                {/* 增强的轮播管理面板 */}
                <Card className="bg-gradient-to-br from-slate-50 to-blue-50 border-slate-200 shadow-lg mb-6">
                  <CardHeader className="bg-gradient-to-r from-slate-100 to-blue-100 border-b border-slate-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-gradient-to-r from-slate-500 to-blue-500 rounded-lg shadow-lg">
                          <Settings className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-lg font-bold text-gray-900">轮播项目管理</CardTitle>
                          <CardDescription className="text-sm text-gray-600">
                            选择要编辑的轮播项目，支持拖拽排序和批量操作
                          </CardDescription>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3">
                        <Badge className="bg-blue-100 text-blue-800 border-blue-200 px-3 py-1">
                          <Eye className="h-3 w-3 mr-1" />
                          当前：轮播 {selectedSlide + 1}
                        </Badge>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => duplicateSlide(selectedSlide)}
                                className="border-blue-200 text-blue-600 hover:bg-blue-50"
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>复制当前轮播</TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-6">
                    {/* 轮播项目网格 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-4">
                      {heroSlides.map((slide, index) => (
                        <div
                          key={slide.id}
                          className={cn(
                            "relative group cursor-pointer rounded-xl border-2 transition-all duration-300 hover:scale-105",
                            selectedSlide === index
                              ? "border-blue-500 shadow-lg ring-2 ring-blue-200 bg-blue-50"
                              : "border-gray-200 hover:border-blue-300 bg-white hover:shadow-md"
                          )}
                          onClick={() => setSelectedSlide(index)}
                        >
                          {/* 轮播预览 */}
                          <div className="aspect-video rounded-t-xl overflow-hidden">
                            {slide.image ? (
                              <img
                                src={slide.image}
                                alt={slide.title}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = '/images/default-poster.svg';
                                }}
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                                <ImageIcon className="h-8 w-8 text-gray-400" />
                              </div>
                            )}

                            {/* 主题色彩条 */}
                            <div className={cn("h-1 bg-gradient-to-r", slide.theme)} />
                          </div>

                          {/* 轮播信息 */}
                          <div className="p-3">
                            <div className="flex items-center justify-between mb-2">
                              <Badge variant="outline" className="text-xs">
                                轮播 {index + 1}
                              </Badge>
                              {selectedSlide === index && (
                                <Badge className="bg-blue-500 text-white text-xs">
                                  <Check className="h-3 w-3 mr-1" />
                                  当前
                                </Badge>
                              )}
                            </div>
                            <h4 className="font-semibold text-sm text-gray-900 truncate mb-1">
                              {slide.title}
                            </h4>
                            <p className="text-xs text-gray-500 truncate">
                              {slide.subtitle}
                            </p>

                            {/* 快速操作按钮 */}
                            <div className="flex items-center justify-between mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className="flex space-x-1">
                                <TooltipProvider>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0 hover:bg-blue-100"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          duplicateSlide(index);
                                        }}
                                      >
                                        <Copy className="h-3 w-3 text-blue-500" />
                                      </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>复制</TooltipContent>
                                  </Tooltip>
                                </TooltipProvider>

                                {heroSlides.length > 1 && (
                                  <TooltipProvider>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          className="h-6 w-6 p-0 hover:bg-red-100"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            removeSlide(index);
                                          }}
                                        >
                                          <Trash2 className="h-3 w-3 text-red-500" />
                                        </Button>
                                      </TooltipTrigger>
                                      <TooltipContent>删除</TooltipContent>
                                    </Tooltip>
                                  </TooltipProvider>
                                )}
                              </div>

                              {/* 状态指示器 */}
                              <div className="flex items-center space-x-1">
                                {(slide.features || []).length > 0 && (
                                  <div className="w-2 h-2 bg-green-400 rounded-full" title="已配置特色标签" />
                                )}
                                {slide.stats && Object.values(slide.stats).some(v => v) && (
                                  <div className="w-2 h-2 bg-blue-400 rounded-full" title="已配置统计数据" />
                                )}
                                {(slide.highlights || []).length > 0 && (
                                  <div className="w-2 h-2 bg-yellow-400 rounded-full" title="已配置亮点标签" />
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}

                      {/* 添加新轮播卡片 */}
                      <div
                        className="relative cursor-pointer rounded-xl border-2 border-dashed border-gray-300 hover:border-blue-400 bg-gray-50 hover:bg-blue-50 transition-all duration-300 hover:scale-105 flex items-center justify-center aspect-video"
                        onClick={addSlide}
                      >
                        <div className="text-center">
                          <Plus className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm font-medium text-gray-600">添加新轮播</p>
                          <p className="text-xs text-gray-500">点击创建轮播项目</p>
                        </div>
                      </div>
                    </div>

                    {/* 操作提示 */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="flex items-start space-x-2">
                        <Info className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                        <div className="text-sm text-blue-700">
                          <p className="font-medium mb-1">💡 操作提示</p>
                          <ul className="text-xs space-y-1 text-blue-600">
                            <li>• 点击轮播卡片选择要编辑的项目</li>
                            <li>• 悬停显示快速操作按钮（复制、删除）</li>
                            <li>• 右下角彩色圆点表示配置完成状态</li>
                            <li>• 支持拖拽调整轮播顺序（即将推出）</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* 当前轮播编辑 */}
                {heroSlides[selectedSlide] && (
                  <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 border-b border-gray-200 rounded-t-xl">
                      <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                        <Star className="h-5 w-5 mr-2 text-purple-600" />
                        轮播内容编辑
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">编辑当前选中的轮播项目内容</p>
                    </div>
                    <div className="p-6">
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="space-y-6">
                          <div className="space-y-2">
                            <Label htmlFor="title" className="text-sm font-medium text-gray-700 flex items-center">
                              <Target className="h-4 w-4 mr-1 text-blue-500" />
                              主标题
                            </Label>
                            <Input
                              id="title"
                              value={heroSlides[selectedSlide].title}
                              onChange={(e) => updateSlide(selectedSlide, 'title', e.target.value)}
                              placeholder="输入主标题"
                              className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="subtitle" className="text-sm font-medium text-gray-700 flex items-center">
                              <Zap className="h-4 w-4 mr-1 text-purple-500" />
                              副标题
                            </Label>
                            <Input
                              id="subtitle"
                              value={heroSlides[selectedSlide].subtitle}
                              onChange={(e) => updateSlide(selectedSlide, 'subtitle', e.target.value)}
                              placeholder="输入副标题"
                              className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="description" className="text-sm font-medium text-gray-700 flex items-center">
                              <Activity className="h-4 w-4 mr-1 text-green-500" />
                              描述
                            </Label>
                            <Textarea
                              id="description"
                              value={heroSlides[selectedSlide].description}
                              onChange={(e) => updateSlide(selectedSlide, 'description', e.target.value)}
                              placeholder="输入描述内容"
                              rows={3}
                              className="border-gray-200 focus:border-blue-500 focus:ring-blue-500 resize-none"
                            />
                          </div>
                          <div className="space-y-3">
                            <Label htmlFor="image" className="text-sm font-medium text-gray-700 flex items-center">
                              <Image className="h-4 w-4 mr-1 text-orange-500" />
                              轮播海报图片
                            </Label>

                            {/* 图片上传区域 */}
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 hover:border-blue-400 transition-colors">
                              <div className="text-center">
                                {heroSlides[selectedSlide].image ? (
                                  <div className="space-y-4">
                                    <div className="relative inline-block">
                                      <img
                                        src={heroSlides[selectedSlide].image}
                                        alt="轮播海报预览"
                                        className="max-w-full h-32 object-cover rounded-lg border border-gray-200"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).src = '/images/default-poster.svg';
                                        }}
                                      />
                                      <Button
                                        variant="destructive"
                                        size="sm"
                                        className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                                        onClick={() => updateSlide(selectedSlide, 'image', '')}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                    <p className="text-sm text-gray-600">当前图片已设置</p>
                                  </div>
                                ) : (
                                  <div className="space-y-3">
                                    <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                                    <div>
                                      <p className="text-sm font-medium text-gray-900">上传轮播海报图片</p>
                                      <p className="text-xs text-gray-500 mt-1">支持 JPG、PNG、WebP 格式</p>
                                    </div>
                                  </div>
                                )}

                                <div className="mt-4 space-y-3">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="w-full"
                                    onClick={() => {
                                      const input = document.createElement('input');
                                      input.type = 'file';
                                      input.accept = 'image/*';
                                      input.onchange = (e) => {
                                        const file = (e.target as HTMLInputElement).files?.[0];
                                        if (file) {
                                          // 检查文件大小 (5MB限制)
                                          if (file.size > 5 * 1024 * 1024) {
                                            toast({
                                              title: "文件过大",
                                              description: "图片文件大小不能超过 5MB",
                                              variant: "destructive",
                                            });
                                            return;
                                          }

                                          const formData = new FormData();
                                          formData.append('file', file);
                                          formData.append('fileType', 'contest');
                                          fetch('/api/admin/upload', { method: 'POST', body: formData })
                                            .then(res => res.json())
                                            .then(data => {
                                              if (data.success) {
                                                updateSlide(selectedSlide, 'image', data.fileUrl);
                                                toast({
                                                  title: "图片上传成功",
                                                  description: "轮播海报图片已更新",
                                                });
                                              } else {
                                                toast({ title: "上传失败", description: data.error || "请重试", variant: "destructive" });
                                              }
                                            })
                                            .catch(() => {
                                              toast({ title: "上传失败", description: "网络错误，请重试", variant: "destructive" });
                                            });
                                        }
                                      };
                                      input.click();
                                    }}
                                  >
                                    <Upload className="h-4 w-4 mr-2" />
                                    选择图片文件
                                  </Button>

                                  <div className="text-xs text-gray-500 space-y-2">
                                    <p className="font-medium text-gray-700">📐 推荐尺寸规格：</p>
                                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
                                      <p className="font-semibold text-blue-800 mb-1">最佳尺寸</p>
                                      <p className="text-blue-700 font-mono text-sm">1000×1414px</p>
                                      <p className="text-blue-600 text-xs mt-1">比例 1:1.414 (A4纸比例)</p>
                                    </div>
                                    <div className="space-y-1 text-xs">
                                      <p>• <span className="font-medium">文件格式：</span>JPG、PNG、WebP</p>
                                      <p>• <span className="font-medium">文件大小：</span>不超过 5MB</p>
                                      <p>• <span className="font-medium">图片比例：</span>1:1.414 (竖版海报)</p>
                                      <p>• <span className="font-medium">图片质量：</span>高清，避免模糊和压缩</p>
                                      <p>• <span className="font-medium">适配说明：</span>响应式设计，自动适配各设备</p>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* URL输入备选方案 */}
                            <div className="space-y-2">
                              <Label className="text-xs font-medium text-gray-600 flex items-center">
                                <Globe className="h-3 w-3 mr-1" />
                                或输入图片URL地址
                              </Label>
                              <Input
                                id="image-url"
                                value={heroSlides[selectedSlide].image && heroSlides[selectedSlide].image.startsWith('data:') ? '' : heroSlides[selectedSlide].image || ''}
                                onChange={(e) => updateSlide(selectedSlide, 'image', e.target.value)}
                                placeholder="https://example.com/image.jpg"
                                className="border-gray-200 focus:border-blue-500 focus:ring-blue-500 text-sm"
                              />
                            </div>
                          </div>
                        </div>
                        <div className="space-y-6">
                          <div className="space-y-2">
                            <Label htmlFor="cta" className="text-sm font-medium text-gray-700 flex items-center">
                              <Star className="h-4 w-4 mr-1 text-yellow-500" />
                              主要按钮文字
                            </Label>
                            <Input
                              id="cta"
                              value={heroSlides[selectedSlide].cta}
                              onChange={(e) => updateSlide(selectedSlide, 'cta', e.target.value)}
                              placeholder="输入按钮文字"
                              className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="secondaryCta" className="text-sm font-medium text-gray-700 flex items-center">
                              <Settings className="h-4 w-4 mr-1 text-gray-500" />
                              次要按钮文字
                            </Label>
                            <Input
                              id="secondaryCta"
                              value={heroSlides[selectedSlide].secondaryCta || ''}
                              onChange={(e) => updateSlide(selectedSlide, 'secondaryCta', e.target.value)}
                              placeholder="输入次要按钮文字（可选）"
                              className="border-gray-200 focus:border-blue-500 focus:ring-blue-500"
                            />
                          </div>
                          <div className="space-y-3">
                            <Label className="text-sm font-medium text-gray-700 flex items-center">
                              <Palette className="h-4 w-4 mr-1 text-indigo-500" />
                              主题样式
                            </Label>
                            <ThemeSelector
                              value={heroSlides[selectedSlide].theme}
                              onChange={(theme) => updateSlide(selectedSlide, 'theme', theme)}
                            />
                          </div>
                          <div className="space-y-3">
                            <Label className="text-sm font-medium text-gray-700 flex items-center">
                              <Trophy className="h-4 w-4 mr-1 text-amber-500" />
                              特色标签
                            </Label>
                            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                              <div className="flex flex-wrap gap-2 mb-3">
                                {(heroSlides[selectedSlide].features || []).map((feature, idx) => (
                                  <Badge key={idx} variant="secondary" className="flex items-center space-x-1 bg-blue-100 text-blue-800 border-blue-200">
                                    <span>{feature}</span>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      className="h-4 w-4 p-0 hover:bg-red-100"
                                      onClick={() => {
                                        const newFeatures = (heroSlides[selectedSlide].features || []).filter((_, i) => i !== idx);
                                        updateSlide(selectedSlide, 'features', newFeatures);
                                      }}
                                    >
                                      <Trash2 className="h-3 w-3 text-red-500" />
                                    </Button>
                                  </Badge>
                                ))}
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const newFeature = prompt('输入新特色标签:');
                                  if (newFeature) {
                                    const newFeatures = [...(heroSlides[selectedSlide].features || []), newFeature];
                                    updateSlide(selectedSlide, 'features', newFeatures);
                                  }
                                }}
                                className="border-dashed border-blue-300 text-blue-600 hover:bg-blue-50"
                              >
                                <Plus className="h-3 w-3 mr-1" />
                                添加标签
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 统计数据配置 */}
                {heroSlides[selectedSlide] && (
                  <Card className="mt-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 shadow-lg">
                    <CardHeader className="bg-gradient-to-r from-green-100 to-emerald-100 border-b border-green-200">
                      <div className="flex items-center">
                        <div className="p-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg mr-3 shadow-lg">
                          <Activity className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">
                            📊 统计数据配置
                          </CardTitle>
                          <CardDescription className="text-sm text-gray-600">
                            配置轮播中显示的统计信息和数据展示
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="prize" className="text-sm font-medium text-gray-700 flex items-center">
                            <Trophy className="h-4 w-4 mr-1 text-yellow-500" />
                            总奖金
                          </Label>
                          <Input
                            id="prize"
                            value={heroSlides[selectedSlide].stats?.prize || ''}
                            onChange={(e) => {
                              const newStats = { ...heroSlides[selectedSlide].stats, prize: e.target.value };
                              updateSlide(selectedSlide, 'stats', newStats);
                            }}
                            placeholder="如：￥30000+"
                            className="border-green-200 focus:border-green-500 focus:ring-green-500 bg-white shadow-sm"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="participants" className="text-sm font-medium text-gray-700 flex items-center">
                            <Users className="h-4 w-4 mr-1 text-blue-500" />
                            参赛者
                          </Label>
                          <Input
                            id="participants"
                            value={heroSlides[selectedSlide].stats?.participants || ''}
                            onChange={(e) => {
                              const newStats = { ...heroSlides[selectedSlide].stats, participants: e.target.value };
                              updateSlide(selectedSlide, 'stats', newStats);
                            }}
                            placeholder="如：100+"
                            className="border-green-200 focus:border-green-500 focus:ring-green-500 bg-white shadow-sm"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="projects" className="text-sm font-medium text-gray-700 flex items-center">
                            <Star className="h-4 w-4 mr-1 text-purple-500" />
                            项目数
                          </Label>
                          <Input
                            id="projects"
                            value={heroSlides[selectedSlide].stats?.projects || ''}
                            onChange={(e) => {
                              const newStats = { ...heroSlides[selectedSlide].stats, projects: e.target.value };
                              updateSlide(selectedSlide, 'stats', newStats);
                            }}
                            placeholder="如：10+"
                            className="border-green-200 focus:border-green-500 focus:ring-green-500 bg-white shadow-sm"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="plays" className="text-sm font-medium text-gray-700 flex items-center">
                            <Zap className="h-4 w-4 mr-1 text-orange-500" />
                            试玩人数
                          </Label>
                          <Input
                            id="plays"
                            value={heroSlides[selectedSlide].stats?.plays || ''}
                            onChange={(e) => {
                              const newStats = { ...heroSlides[selectedSlide].stats, plays: e.target.value };
                              updateSlide(selectedSlide, 'stats', newStats);
                            }}
                            placeholder="如：400+"
                            className="border-green-200 focus:border-green-500 focus:ring-green-500 bg-white shadow-sm"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="viewers" className="text-sm font-medium text-gray-700 flex items-center">
                            <Eye className="h-4 w-4 mr-1 text-indigo-500" />
                            观看人数
                          </Label>
                          <Input
                            id="viewers"
                            value={heroSlides[selectedSlide].stats?.viewers || ''}
                            onChange={(e) => {
                              const newStats = { ...heroSlides[selectedSlide].stats, viewers: e.target.value };
                              updateSlide(selectedSlide, 'stats', newStats);
                            }}
                            placeholder="如：1W+"
                            className="border-green-200 focus:border-green-500 focus:ring-green-500 bg-white shadow-sm"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* 亮点配置 */}
                {heroSlides[selectedSlide] && (
                  <Card className="mt-6 bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-200 shadow-lg">
                    <CardHeader className="bg-gradient-to-r from-yellow-100 to-amber-100 border-b border-yellow-200">
                      <div className="flex items-center">
                        <div className="p-2 bg-gradient-to-r from-yellow-500 to-amber-500 rounded-lg mr-3 shadow-lg">
                          <Star className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">
                            ✨ 亮点标签配置
                          </CardTitle>
                          <CardDescription className="text-sm text-gray-600">
                            配置轮播中显示的亮点信息和特色标签
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="bg-white rounded-lg p-4 border border-yellow-200 shadow-sm mb-6">
                        <div className="flex flex-wrap gap-3 mb-4">
                          {(heroSlides[selectedSlide].highlights || []).map((highlight, idx) => (
                            <Badge key={idx} variant="outline" className="flex items-center space-x-2 bg-gradient-to-r from-yellow-50 to-amber-50 text-yellow-700 border-yellow-300 px-3 py-2 shadow-sm hover:shadow-md transition-all duration-200">
                              <span className="flex items-center">
                                <Star className="h-3 w-3 mr-1 text-yellow-500" />
                                {highlight}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-4 w-4 p-0 hover:bg-red-100 rounded-full"
                                onClick={() => {
                                  const newHighlights = (heroSlides[selectedSlide].highlights || []).filter((_, i) => i !== idx);
                                  updateSlide(selectedSlide, 'highlights', newHighlights);
                                }}
                              >
                                <Trash2 className="h-3 w-3 text-red-500" />
                              </Button>
                            </Badge>
                          ))}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newHighlight = prompt('输入新亮点标签:');
                            if (newHighlight) {
                              const newHighlights = [...(heroSlides[selectedSlide].highlights || []), newHighlight];
                              updateSlide(selectedSlide, 'highlights', newHighlights);
                            }
                          }}
                          className="border-dashed border-yellow-400 text-yellow-600 hover:bg-yellow-50 shadow-sm"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          添加亮点标签
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* 合作伙伴配置 */}
                {heroSlides[selectedSlide] && (
                  <Card className="mt-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 shadow-lg">
                    <CardHeader className="bg-gradient-to-r from-blue-100 to-indigo-100 border-b border-blue-200">
                      <div className="flex items-center">
                        <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg mr-3 shadow-lg">
                          <Users className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">
                            🤝 合作伙伴配置
                          </CardTitle>
                          <CardDescription className="text-sm text-gray-600">
                            配置轮播中显示的合作伙伴和赞助商信息
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="p-6">
                      <div className="bg-white rounded-lg p-4 border border-blue-200 shadow-sm mb-6">
                        <div className="flex flex-wrap gap-3 mb-4">
                          {(heroSlides[selectedSlide].sponsors || []).map((sponsor, idx) => (
                            <Badge key={idx} variant="outline" className="flex items-center space-x-2 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border-blue-300 px-3 py-2 shadow-sm hover:shadow-md transition-all duration-200">
                              <span className="flex items-center">
                                <Users className="h-3 w-3 mr-1 text-blue-500" />
                                {sponsor}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-4 w-4 p-0 hover:bg-red-100 rounded-full"
                                onClick={() => {
                                  const currentSponsors = heroSlides[selectedSlide].sponsors || [];
                                  const newSponsors = currentSponsors.filter((_, i) => i !== idx);
                                  updateSlide(selectedSlide, 'sponsors', newSponsors);
                                }}
                              >
                                <Trash2 className="h-3 w-3 text-red-500" />
                              </Button>
                            </Badge>
                          ))}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const newSponsor = prompt('输入新合作伙伴:');
                            if (newSponsor) {
                              const currentSponsors = heroSlides[selectedSlide].sponsors || [];
                              const newSponsors = [...currentSponsors, newSponsor];
                              updateSlide(selectedSlide, 'sponsors', newSponsors);
                            }
                          }}
                          className="border-dashed border-blue-400 text-blue-600 hover:bg-blue-50 shadow-sm"
                        >
                          <Plus className="h-4 w-4 mr-2" />
                          添加合作伙伴
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* 轮播设置 */}
                <Card className="mt-6 bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 shadow-lg">
                  <CardHeader className="bg-gradient-to-r from-purple-100 to-pink-100 border-b border-purple-200">
                    <div className="flex items-center">
                      <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg mr-3 shadow-lg">
                        <Settings className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">
                          ⚙️ 轮播设置
                        </CardTitle>
                        <CardDescription className="text-sm text-gray-600">
                          配置轮播的全局设置和动画参数
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="bg-white rounded-lg p-6 border border-purple-200 shadow-sm space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="autoplayInterval" className="text-sm font-medium text-gray-700 flex items-center">
                            <Clock className="h-4 w-4 mr-1 text-purple-500" />
                            自动播放间隔（秒）
                          </Label>
                          <Input
                            id="autoplayInterval"
                            type="number"
                            min="3"
                            max="10"
                            defaultValue="6"
                            placeholder="6"
                            className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="transitionDuration" className="text-sm font-medium text-gray-700 flex items-center">
                            <Zap className="h-4 w-4 mr-1 text-pink-500" />
                            切换动画时长（毫秒）
                          </Label>
                          <Input
                            id="transitionDuration"
                            type="number"
                            min="300"
                            max="2000"
                            defaultValue="1000"
                            placeholder="1000"
                            className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                          <input
                            type="checkbox"
                            id="enableAutoplay"
                            defaultChecked
                            className="rounded border-purple-300 text-purple-600 focus:ring-purple-500"
                          />
                          <Label htmlFor="enableAutoplay" className="text-sm font-medium text-gray-700 flex items-center cursor-pointer">
                            <Activity className="h-4 w-4 mr-1 text-purple-500" />
                            启用自动播放
                          </Label>
                        </div>
                        <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                          <input
                            type="checkbox"
                            id="pauseOnHover"
                            defaultChecked
                            className="rounded border-purple-300 text-purple-600 focus:ring-purple-500"
                          />
                          <Label htmlFor="pauseOnHover" className="text-sm font-medium text-gray-700 flex items-center cursor-pointer">
                            <Target className="h-4 w-4 mr-1 text-pink-500" />
                            鼠标悬停时暂停
                          </Label>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 活动信息配置 */}
          <TabsContent value="info" className="space-y-6">
            {/* 基本信息配置 */}
            <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200 shadow-lg overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-emerald-100 to-teal-100 border-b border-emerald-200">
                <div className="flex items-center">
                  <div className="p-2 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg mr-3 shadow-lg">
                    <Calendar className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">
                      📅 活动基本信息
                    </CardTitle>
                    <CardDescription className="text-sm text-gray-600">
                      配置CompactInfoSection模块的基本活动信息
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-6">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="eventDate" className="text-sm font-medium text-gray-700 flex items-center">
                      <Calendar className="h-4 w-4 mr-1 text-emerald-500" />
                      活动时间
                    </Label>
                    <Input
                      id="eventDate"
                      value={eventInfo.date}
                      onChange={(e) => setEventInfo({ ...eventInfo, date: e.target.value })}
                      placeholder="输入活动时间"
                      className="border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500 bg-white shadow-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="eventLocation" className="text-sm font-medium text-gray-700 flex items-center">
                      <MapPin className="h-4 w-4 mr-1 text-teal-500" />
                      活动地点
                    </Label>
                    <Input
                      id="eventLocation"
                      value={eventInfo.location}
                      onChange={(e) => setEventInfo({ ...eventInfo, location: e.target.value })}
                      placeholder="输入活动地点"
                      className="border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500 bg-white shadow-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="countdownTarget" className="text-sm font-medium text-gray-700 flex items-center">
                      <Clock className="h-4 w-4 mr-1 text-orange-500" />
                      倒计时目标时间
                    </Label>
                    <div className="space-y-1">
                      <Input
                        id="countdownTarget"
                        type="datetime-local"
                        value={eventInfo.countdownTarget ? eventInfo.countdownTarget.slice(0, 16) : ''}
                        onChange={(e) => setEventInfo({ ...eventInfo, countdownTarget: e.target.value ? e.target.value + ':00' : '' })}
                        className="border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500 bg-white shadow-sm"
                      />
                      <p className="text-xs text-gray-500 italic">
                        <Info className="h-3 w-3 inline mr-1" />
                        设置倒计时目标时间后，首页将显示倒计时卡片。留空或设置已过期时间将隐藏倒计时卡片。
                      </p>
                    </div>
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="eventDescription" className="text-sm font-medium text-gray-700 flex items-center">
                      <FileText className="h-4 w-4 mr-1 text-blue-500" />
                      活动描述
                    </Label>
                    <Textarea
                      id="eventDescription"
                      value={eventInfo.description}
                      onChange={(e) => setEventInfo({ ...eventInfo, description: e.target.value })}
                      placeholder="输入活动描述"
                      rows={4}
                      className="border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500 bg-white shadow-sm resize-none"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="importantNotice" className="text-sm font-medium text-gray-700 flex items-center">
                      <AlertTriangle className="h-4 w-4 mr-1 text-orange-500" />
                      重要提醒
                    </Label>
                    <Input
                      id="importantNotice"
                      value={eventInfo.importantNotice || ''}
                      onChange={(e) => setEventInfo({ ...eventInfo, importantNotice: e.target.value })}
                      placeholder="如：请密切关注各阶段时间节点，及时参与相关活动"
                      className="border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500 bg-white shadow-sm"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 游戏故事线配置 */}
            <Card className="bg-gradient-to-br from-purple-50 via-blue-50 to-cyan-50 border-purple-300 shadow-xl overflow-hidden relative">
              {/* 游戏风格背景装饰 */}
              <div className="absolute inset-0 opacity-5">
                <div className="absolute top-4 left-4 w-16 h-16 bg-gradient-to-br from-purple-400 to-blue-400 rounded-full blur-xl"></div>
                <div className="absolute top-8 right-8 w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-400 rounded-full blur-lg"></div>
                <div className="absolute bottom-6 left-1/3 w-20 h-20 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full blur-2xl"></div>
              </div>
              
              <CardHeader className="bg-gradient-to-r from-purple-100 via-blue-100 to-cyan-100 border-b border-purple-200 relative">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="p-2 bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500 rounded-xl mr-3 shadow-lg relative overflow-hidden">
                      <div className="absolute inset-0 bg-white opacity-20 animate-pulse"></div>
                      <Clock className="h-5 w-5 text-white relative z-10" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-gray-900 tracking-wide flex items-center">
                        🎮 游戏故事线配置
                        <div className="ml-2 px-2 py-1 bg-gradient-to-r from-purple-500 to-blue-500 text-white text-xs rounded-full shadow-sm">
                          GAME
                        </div>
                      </CardTitle>
                      <CardDescription className="text-sm text-gray-600">
                        配置游戏化的赛程时间线，打造沉浸式体验
                      </CardDescription>
                    </div>
                  </div>
                  <Button onClick={addTimelineItem} size="sm" className="bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:from-purple-600 hover:to-blue-600 shadow-lg border-0 relative overflow-hidden group">
                    <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity"></div>
                    <Plus className="h-4 w-4 mr-2 relative z-10" />
                    <span className="relative z-10">添加关卡</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-4 relative">
                {/* 游戏风格时间轴连接线 */}
                <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-purple-400 via-blue-400 to-cyan-400 opacity-30"></div>
                
                <div className="space-y-3">
                  {(eventInfo.timeline || []).map((item, index) => (
                    <div key={index} className="relative bg-white/80 backdrop-blur-sm rounded-xl border border-purple-200 shadow-lg hover:shadow-xl transition-all duration-300 group overflow-hidden">
                      {/* 游戏风格背景装饰 */}
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-50/50 via-blue-50/50 to-cyan-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      
                      {/* 时间轴节点 */}
                      <div className="absolute -left-6 top-1/2 transform -translate-y-1/2 z-10">
                        <div className={`w-4 h-4 rounded-full border-2 shadow-lg ${
                          item.status === 'completed' ? 'bg-gradient-to-r from-green-400 to-emerald-400 border-green-300' :
                          item.status === 'current' ? 'bg-gradient-to-r from-blue-400 to-cyan-400 border-blue-300 animate-pulse' :
                          'bg-gradient-to-r from-gray-300 to-gray-400 border-gray-200'
                        }`}>
                          {item.status === 'completed' && (
                            <div className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-30"></div>
                          )}
                          {item.status === 'current' && (
                            <div className="absolute inset-0 rounded-full bg-blue-400 animate-ping opacity-40"></div>
                          )}
                        </div>
                      </div>
                      
                      <div className="space-y-3 p-4 relative z-10">
                        {/* 第一行：关卡名称和时间节点 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <div className="space-y-1.5">
                            <Label className="text-xs font-semibold text-gray-700 flex items-center">
                              <Target className="h-3 w-3 mr-1 text-purple-500" />
                              关卡名称
                            </Label>
                            <Input
                              value={item.phase}
                              onChange={(e) => updateTimelineItem(index, 'phase', e.target.value)}
                              placeholder="输入关卡名称"
                              className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-white/90 shadow-sm text-sm h-8"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs font-semibold text-gray-700 flex items-center">
                              <Calendar className="h-3 w-3 mr-1 text-blue-500" />
                              时间节点
                            </Label>
                            <Input
                              value={item.date}
                              onChange={(e) => updateTimelineItem(index, 'date', e.target.value)}
                              placeholder="设置时间"
                              className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-white/90 shadow-sm text-sm h-8"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs font-semibold text-gray-700 flex items-center">
                              <Activity className="h-3 w-3 mr-1 text-cyan-500" />
                              关卡状态
                            </Label>
                            <select
                              className="w-full p-1.5 border border-purple-200 rounded-md focus:border-purple-500 focus:ring-purple-500 bg-white/90 shadow-sm text-sm h-8"
                              value={item.status}
                              onChange={(e) => updateTimelineItem(index, 'status', e.target.value)}
                            >
                              <option value="upcoming">🔒 待解锁</option>
                              <option value="current">⚡ 进行中</option>
                              <option value="completed">✅ 已完成</option>
                            </select>
                          </div>
                        </div>
                        
                        {/* 第二行：环节简介和图标 */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                          <div className="md:col-span-3 space-y-1.5">
                            <Label className="text-xs font-semibold text-gray-700 flex items-center">
                              <FileText className="h-3 w-3 mr-1 text-emerald-500" />
                              环节简介
                            </Label>
                            <Input
                              value={item.description || ''}
                              onChange={(e) => updateTimelineItem(index, 'description', e.target.value)}
                              placeholder="如：荣耀时刻到来，见证冠军诞生"
                              className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-white/90 shadow-sm text-sm h-8"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label className="text-xs font-semibold text-gray-700 flex items-center">
                              <Smile className="h-3 w-3 mr-1 text-yellow-500" />
                              图标
                            </Label>
                            <select
                              className="w-full p-1.5 border border-purple-200 rounded-md focus:border-purple-500 focus:ring-purple-500 bg-white/90 shadow-sm text-sm h-8"
                              value={item.icon || '🎮'}
                              onChange={(e) => updateTimelineItem(index, 'icon', e.target.value)}
                            >
                              <option value="🚀">🚀 报名阶段</option>
                              <option value="💎">💎 作品提交</option>
                              <option value="🔍">🔍 初审阶段</option>
                              <option value="⚔️">⚔️ 决赛答辩</option>
                              <option value="👑">👑 颁奖典礼</option>
                              <option value="🎮">🎮 游戏环节</option>
                              <option value="🏆">🏆 竞赛环节</option>
                              <option value="🎯">🎯 目标达成</option>
                              <option value="⭐">⭐ 重要节点</option>
                              <option value="🎊">🎊 庆祝活动</option>
                            </select>
                          </div>
                        </div>
                        
                        {/* 删除按钮 */}
                        <div className="flex justify-end">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeTimelineItem(index)}
                            className="text-red-500 hover:text-red-700 border-red-200 hover:bg-red-50 shadow-sm h-8 w-8 p-0 group/btn"
                          >
                            <Trash2 className="h-3 w-3 group-hover/btn:scale-110 transition-transform" />
                          </Button>
                        </div>
                      </div>
                      
                      {/* 游戏风格状态指示器 */}
                      <div className="absolute top-2 right-2">
                        <div className={`w-2 h-2 rounded-full ${
                          item.status === 'completed' ? 'bg-green-400 shadow-green-400/50' :
                          item.status === 'current' ? 'bg-blue-400 shadow-blue-400/50 animate-pulse' :
                          'bg-gray-300 shadow-gray-300/50'
                        } shadow-lg`}></div>
                      </div>
                    </div>
                  ))}
                  
                  {/* 空状态提示 */}
                  {(eventInfo.timeline || []).length === 0 && (
                    <div className="text-center py-12 bg-gradient-to-br from-purple-50 to-blue-50 rounded-xl border-2 border-dashed border-purple-300">
                      <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center">
                        <Clock className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="text-lg font-semibold text-gray-700 mb-2">开始创建游戏故事线</h3>
                      <p className="text-sm text-gray-500 mb-4">添加关卡节点，构建精彩的游戏时间线</p>
                      <Button onClick={addTimelineItem} className="bg-gradient-to-r from-purple-500 to-blue-500 text-white hover:from-purple-600 hover:to-blue-600">
                        <Plus className="h-4 w-4 mr-2" />
                        添加第一个关卡
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* 评委配置 */}
            <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200 shadow-lg overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-purple-100 to-indigo-100 border-b border-purple-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg mr-3 shadow-lg">
                      <Users className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold text-gray-900 tracking-wide">
                        👨‍⚖️ 专家评委团
                      </CardTitle>
                      <CardDescription className="text-sm text-gray-600">
                        配置活动评委信息
                      </CardDescription>
                    </div>
                  </div>
                  <Button onClick={addJudge} size="sm" className="bg-white text-purple-600 hover:bg-purple-50 shadow-lg border-purple-200">
                    <Plus className="h-4 w-4 mr-2" />
                    添加评委
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {judges.map((judge, index) => (
                    <div key={judge.id} className="bg-white rounded-xl border border-purple-200 shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden">
                      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 border-b border-purple-100">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-gray-900 flex items-center">
                            <User className="h-4 w-4 mr-2 text-purple-500" />
                            评委 {index + 1}
                          </h4>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => removeJudge(index)}
                            className="text-red-500 hover:text-red-700 border-red-200 hover:bg-red-50 shadow-sm"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="p-4 space-y-4">
                        {/* 基本信息 */}
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-2">
                            <Label className="text-sm font-medium text-gray-700 flex items-center">
                              <User className="h-4 w-4 mr-1 text-purple-500" />
                              姓名
                            </Label>
                            <Input
                              value={judge.name}
                              onChange={(e) => updateJudge(index, 'name', e.target.value)}
                              placeholder="评委姓名"
                              className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-white shadow-sm"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-sm font-medium text-gray-700 flex items-center">
                              <Briefcase className="h-4 w-4 mr-1 text-indigo-500" />
                              职位
                            </Label>
                            <Input
                              value={judge.title}
                              onChange={(e) => updateJudge(index, 'title', e.target.value)}
                              placeholder="职位头衔"
                              className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-white shadow-sm"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-sm font-medium text-gray-700 flex items-center">
                              <Building className="h-4 w-4 mr-1 text-blue-500" />
                              公司
                            </Label>
                            <Input
                              value={judge.company}
                              onChange={(e) => updateJudge(index, 'company', e.target.value)}
                              placeholder="所属公司"
                              className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-white shadow-sm"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-sm font-medium text-gray-700 flex items-center">
                              <Star className="h-4 w-4 mr-1 text-yellow-500" />
                              权威评分
                            </Label>
                            <Input
                              value={judge.rating}
                              onChange={(e) => updateJudge(index, 'rating', e.target.value)}
                              placeholder="例如：9.5 或 A+ 或 ★★★★★"
                              className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-white shadow-sm"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label className="text-sm font-medium text-gray-700 flex items-center">
                              <ImageIcon className="h-4 w-4 mr-1 text-green-500" />
                              头像设置
                            </Label>
                            <JudgeAvatarSelector
                              currentAvatar={judge.avatar}
                              onAvatarChange={(avatar) => updateJudge(index, 'avatar', avatar)}
                            />
                          </div>
                        </div>

                        {/* 揭晓状态控制 */}
                        <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-3 rounded-lg border border-purple-200">
                          <div className="flex items-center space-x-3">
                            <Switch
                              checked={judge.isRevealed}
                              onCheckedChange={(checked) => updateJudge(index, 'isRevealed', checked)}
                              className="data-[state=checked]:bg-purple-600"
                            />
                            <Label className="text-sm font-medium text-gray-700 flex items-center cursor-pointer">
                              <Eye className="h-4 w-4 mr-1 text-purple-500" />
                              {judge.isRevealed ? '已揭晓评委' : '神秘评委'}
                            </Label>
                          </div>
                          <p className="text-xs text-gray-500 mt-1 ml-8">
                            {judge.isRevealed ? '评委信息将完整展示' : '评委信息将以神秘卡片形式展示'}
                          </p>
                        </div>

                        {/* 详细信息（仅在已揭晓时显示） */}
                        {judge.isRevealed && (
                          <div className="space-y-4 border-t border-purple-100 pt-4">
                            <div className="space-y-2">
                              <Label className="text-sm font-medium text-gray-700 flex items-center">
                                <FileText className="h-4 w-4 mr-1 text-blue-500" />
                                个人简介
                              </Label>
                              <Textarea
                                value={judge.bio || ''}
                                onChange={(e) => updateJudge(index, 'bio', e.target.value)}
                                placeholder="请输入评委的个人简介..."
                                rows={3}
                                className="border-purple-200 focus:border-purple-500 focus:ring-purple-500 bg-white shadow-sm resize-none"
                              />
                            </div>
                            
                            <div className="space-y-2">
                              <Label className="text-sm font-medium text-gray-700 flex items-center">
                                <Target className="h-4 w-4 mr-1 text-green-500" />
                                专业领域
                              </Label>
                              <div className="bg-white rounded-lg p-3 border border-purple-200 shadow-sm">
                                <div className="flex flex-wrap gap-2 mb-3">
                                  {(judge.expertise || []).map((skill, skillIdx) => (
                                    <Badge key={skillIdx} variant="outline" className="flex items-center space-x-1 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 border-green-300 px-2 py-1">
                                      <span>{skill}</span>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-3 w-3 p-0 hover:bg-red-100 rounded-full"
                                        onClick={() => {
                                          const newExpertise = (judge.expertise || []).filter((_, i) => i !== skillIdx);
                                          updateJudge(index, 'expertise', newExpertise);
                                        }}
                                      >
                                        <Trash2 className="h-2 w-2 text-red-500" />
                                      </Button>
                                    </Badge>
                                  ))}
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    const newSkill = prompt('输入专业领域:');
                                    if (newSkill) {
                                      const newExpertise = [...(judge.expertise || []), newSkill];
                                      updateJudge(index, 'expertise', newExpertise);
                                    }
                                  }}
                                  className="border-dashed border-green-400 text-green-600 hover:bg-green-50"
                                >
                                  <Plus className="h-3 w-3 mr-1" />
                                  添加专业领域
                                </Button>
                              </div>
                            </div>
                            
                            <div className="space-y-2">
                              <Label className="text-sm font-medium text-gray-700 flex items-center">
                                <Trophy className="h-4 w-4 mr-1 text-yellow-500" />
                                主要成就
                              </Label>
                              <div className="bg-white rounded-lg p-3 border border-purple-200 shadow-sm">
                                <div className="space-y-2 mb-3">
                                  {(judge.achievements || []).map((achievement, achIdx) => (
                                    <div key={achIdx} className="flex items-center space-x-2 bg-gradient-to-r from-yellow-50 to-amber-50 p-2 rounded border border-yellow-200">
                                      <Trophy className="h-3 w-3 text-yellow-500 flex-shrink-0" />
                                      <span className="text-sm text-gray-700 flex-1">{achievement}</span>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        className="h-6 w-6 p-0 hover:bg-red-100 rounded-full"
                                        onClick={() => {
                                          const newAchievements = (judge.achievements || []).filter((_, i) => i !== achIdx);
                                          updateJudge(index, 'achievements', newAchievements);
                                        }}
                                      >
                                        <Trash2 className="h-3 w-3 text-red-500" />
                                      </Button>
                                    </div>
                                  ))}
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    const newAchievement = prompt('输入主要成就:');
                                    if (newAchievement) {
                                      const newAchievements = [...(judge.achievements || []), newAchievement];
                                      updateJudge(index, 'achievements', newAchievements);
                                    }
                                  }}
                                  className="border-dashed border-yellow-400 text-yellow-600 hover:bg-yellow-50"
                                >
                                  <Plus className="h-3 w-3 mr-1" />
                                  添加成就
                                </Button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 关于赛事和组织机构配置 */}
          <TabsContent value="about" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl flex items-center">
                  <FileText className="h-6 w-6 mr-2 text-blue-600" />
                  关于赛事
                </CardTitle>
                <CardDescription>
                  配置赛事的详细介绍信息，包括赛事背景、目标和意义等。这些信息将在首页的关于赛事部分展示。
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* 基本信息 */}
                  <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h4 className="font-semibold text-blue-900 mb-3 flex items-center">
                        <Info className="h-4 w-4 mr-2" />
                        基本信息
                      </h4>
                      
                      <div className="space-y-3">
                        <div>
                          <Label htmlFor="aboutTitle" className="text-sm font-medium">主标题</Label>
                          <Input
                            id="aboutTitle"
                            value={aboutSection.title}
                            onChange={(e) => setAboutSection({...aboutSection, title: e.target.value})}
                            placeholder="例如：赛事背景"
                            className="mt-1"
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="aboutSubtitle" className="text-sm font-medium">副标题</Label>
                          <Input
                            id="aboutSubtitle"
                            value={aboutSection.subtitle}
                            onChange={(e) => setAboutSection({...aboutSection, subtitle: e.target.value})}
                            placeholder="例如：广州华商学院 Mini Game 挑战赛"
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </div>
                    
                    {/* 赛事亮点 */}
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <h4 className="font-semibold text-purple-900 mb-3 flex items-center">
                        <Star className="h-4 w-4 mr-2" />
                        赛事亮点
                      </h4>
                      
                      <div className="space-y-3">
                        {aboutSection.highlights?.map((highlight, index) => (
                          <div key={index} className="flex items-start space-x-2">
                            <div className="flex-1">
                              <Input
                                value={highlight}
                                onChange={(e) => {
                                  const newHighlights = [...(aboutSection.highlights || [])];
                                  newHighlights[index] = e.target.value;
                                  setAboutSection({...aboutSection, highlights: newHighlights});
                                }}
                                placeholder={`亮点 ${index + 1}`}
                                className="text-sm"
                              />
                            </div>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => {
                                const newHighlights = aboutSection.highlights?.filter((_, i) => i !== index) || [];
                                setAboutSection({...aboutSection, highlights: newHighlights});
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setAboutSection({
                              ...aboutSection,
                              highlights: [...(aboutSection.highlights || []), '']
                            });
                          }}
                          className="w-full"
                        >
                          <Plus className="h-3 w-3 mr-2" />
                          添加亮点
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  {/* 详细描述 */}
                  <div className="space-y-4">
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <h4 className="font-semibold text-green-900 mb-3 flex items-center">
                        <FileText className="h-4 w-4 mr-2" />
                        背景描述
                      </h4>
                      
                      <Textarea
                        value={aboutSection.backgroundDescription}
                        onChange={(e) => setAboutSection({...aboutSection, backgroundDescription: e.target.value})}
                        placeholder="输入赛事的背景介绍，这将作为主要内容展示"
                        className="min-h-[120px] text-sm"
                      />
                    </div>
                    

                  </div>
                </div>
                
                {/* 目标和教学意义 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                  {/* 比赛目标 */}
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <h4 className="font-semibold text-blue-900 mb-3 flex items-center">
                      <Target className="h-4 w-4 mr-2" />
                      比赛目标
                    </h4>
                    
                    <div className="space-y-3">
                      {aboutSection.objectives?.map((objective, index) => (
                        <div key={index} className="flex items-start space-x-2">
                          <div className="flex-1">
                            <Textarea
                              value={objective}
                              onChange={(e) => {
                                const newObjectives = [...(aboutSection.objectives || [])];
                                newObjectives[index] = e.target.value;
                                setAboutSection({...aboutSection, objectives: newObjectives});
                              }}
                              placeholder={`目标 ${index + 1}`}
                              className="min-h-[60px] text-sm"
                            />
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              const newObjectives = aboutSection.objectives?.filter((_, i) => i !== index) || [];
                              setAboutSection({...aboutSection, objectives: newObjectives});
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setAboutSection({
                            ...aboutSection,
                            objectives: [...(aboutSection.objectives || []), '']
                          });
                        }}
                        className="w-full"
                      >
                        <Plus className="h-3 w-3 mr-2" />
                        添加目标
                      </Button>
                    </div>
                  </div>
                  
                  {/* 教学意义 */}
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                    <h4 className="font-semibold text-purple-900 mb-3 flex items-center">
                      <Lightbulb className="h-4 w-4 mr-2" />
                      教学意义
                    </h4>
                    
                    <div className="space-y-3">

                      
                      <div>
                        <Label className="text-sm font-medium">意义项目</Label>
                        <div className="space-y-2 mt-2">
                          {aboutSection.educationalValues?.map((item, index) => (
                            <div key={index} className="flex items-start space-x-2">
                              <div className="flex-1">
                                <Input
                                  value={item}
                                  onChange={(e) => {
                                    const newItems = [...(aboutSection.educationalValues || [])];
                                    newItems[index] = e.target.value;
                                    setAboutSection({
                                      ...aboutSection,
                                      educationalValues: newItems
                                    });
                                  }}
                                  placeholder={`意义 ${index + 1}`}
                                  className="text-sm"
                                />
                              </div>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => {
                                  const newItems = aboutSection.educationalValues?.filter((_, i) => i !== index) || [];
                                  setAboutSection({
                                    ...aboutSection,
                                    educationalValues: newItems
                                  });
                                }}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setAboutSection({
                                ...aboutSection,
                                educationalValues: [...(aboutSection.educationalValues || []), '']
                              });
                            }}
                            className="w-full"
                          >
                            <Plus className="h-3 w-3 mr-2" />
                            添加意义项目
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl flex items-center">
                  <Building className="h-6 w-6 mr-2 text-green-600" />
                  组织机构
                </CardTitle>
                <CardDescription>
                  配置赛事的组织机构信息，包括主办方、承办方和协办方等。这些信息将在首页的组织机构部分展示。
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  {/* 基本信息 */}
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <h4 className="font-semibold text-green-900 mb-3 flex items-center">
                      <Info className="h-4 w-4 mr-2" />
                      基本信息
                    </h4>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="organizersTitle" className="text-sm font-medium">主标题</Label>
                        <Input
                          id="organizersTitle"
                          value={organizersSection.title}
                          onChange={(e) => setOrganizersSection({...organizersSection, title: e.target.value})}
                          placeholder="例如：组织机构"
                          className="mt-1"
                        />
                      </div>
                      
                      <div>
                        <Label htmlFor="organizersSubtitle" className="text-sm font-medium">副标题</Label>
                        <Input
                          id="organizersSubtitle"
                          value={organizersSection.subtitle}
                          onChange={(e) => setOrganizersSection({...organizersSection, subtitle: e.target.value})}
                          placeholder="例如：齐心协力，共创辉煌"
                          className="mt-1"
                        />
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <Label htmlFor="organizersOrganizer" className="text-sm font-medium">主办单位</Label>
                      <Input
                        id="organizersOrganizer"
                        value={organizersSection.organizer || ''}
                        onChange={(e) => {
                          setOrganizersSection({...organizersSection, organizer: e.target.value});
                        }}
                        placeholder="例如：广州华商学院"
                        className="mt-1"
                      />
                    </div>
                  </div>
                  

                  

                  


                  {/* 承办单位 */}
                  <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                    <h4 className="font-semibold text-orange-900 mb-3 flex items-center">
                      <Briefcase className="h-4 w-4 mr-2" />
                      承办单位
                    </h4>
                    
                    <div className="space-y-3">
                      {organizersSection.undertakers?.map((undertaker, index) => (
                        <div key={index} className="bg-white p-3 rounded border border-orange-200">
                          <div className="flex items-start space-x-2">
                            <div className="flex-1 space-y-2">
                              <Input
                                value={undertaker.name}
                                onChange={(e) => {
                                  const newUndertakers = [...(organizersSection.undertakers || [])];
                                  newUndertakers[index] = {...newUndertakers[index], name: e.target.value};
                                  setOrganizersSection({...organizersSection, undertakers: newUndertakers});
                                }}
                                placeholder="承办单位名称"
                                className="text-sm"
                              />
                              <Input
                                value={undertaker.logo || ''}
                                onChange={(e) => {
                                  const newUndertakers = [...(organizersSection.undertakers || [])];
                                  newUndertakers[index] = {...newUndertakers[index], logo: e.target.value};
                                  setOrganizersSection({...organizersSection, undertakers: newUndertakers});
                                }}
                                placeholder="Logo URL（可选）"
                                className="text-sm"
                              />
                              <Input
                                value={undertaker.icon}
                                onChange={(e) => {
                                  const newUndertakers = [...(organizersSection.undertakers || [])];
                                  newUndertakers[index] = {...newUndertakers[index], icon: e.target.value};
                                  setOrganizersSection({...organizersSection, undertakers: newUndertakers});
                                }}
                                placeholder="图标名称（Lucide图标）"
                                className="text-sm"
                              />
                            </div>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => {
                                const newUndertakers = organizersSection.undertakers?.filter((_, i) => i !== index) || [];
                                setOrganizersSection({...organizersSection, undertakers: newUndertakers});
                              }}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setOrganizersSection({
                            ...organizersSection,
                            undertakers: [...(organizersSection.undertakers || []), {name: '', logo: '', icon: 'Briefcase'}]
                          });
                        }}
                        className="w-full"
                      >
                        <Plus className="h-3 w-3 mr-2" />
                        添加承办单位
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        
        {/* 保存配置按钮 - 移动到页面最后 */}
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