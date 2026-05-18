'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Eye, Plus, Trash2, Upload, Copy, Check, Info, Star, Target, Activity,
  Settings, Image, ImageIcon, Zap, Clock, Trophy, Users, Palette, Globe
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { HeroSlide } from './types';
import { useState } from 'react';

// Theme selector sub-component (local to this tab)
function ThemeSelector({ value, onChange }: { value: string; onChange: (theme: string) => void }) {
  const themePresets = [
    { name: '经典蓝色', value: 'from-blue-600 via-blue-700 to-blue-900', preview: 'bg-gradient-to-r from-blue-600 via-blue-700 to-blue-900', description: '专业稳重，适合商务场景' },
    { name: '活力紫色', value: 'from-purple-600 via-purple-700 to-purple-900', preview: 'bg-gradient-to-r from-purple-600 via-purple-700 to-purple-900', description: '创新活力，适合科技主题' },
    { name: '温暖橙色', value: 'from-orange-500 via-red-500 to-pink-500', preview: 'bg-gradient-to-r from-orange-500 via-red-500 to-pink-500', description: '热情温暖，适合活动宣传' },
    { name: '自然绿色', value: 'from-green-600 via-green-700 to-green-900', preview: 'bg-gradient-to-r from-green-600 via-green-700 to-green-900', description: '清新自然，适合环保主题' },
    { name: '优雅灰色', value: 'from-gray-700 via-gray-800 to-gray-900', preview: 'bg-gradient-to-r from-gray-700 via-gray-800 to-gray-900', description: '简约优雅，适合回顾展示' },
    { name: '彩虹渐变', value: 'from-pink-500 via-purple-500 to-indigo-500', preview: 'bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500', description: '多彩绚烂，适合创意展示' },
    { name: '日落黄昏', value: 'from-yellow-400 via-orange-500 to-red-500', preview: 'bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500', description: '温馨浪漫，适合特殊时刻' },
    { name: '深海蓝绿', value: 'from-teal-600 via-cyan-700 to-blue-800', preview: 'bg-gradient-to-r from-teal-600 via-cyan-700 to-blue-800', description: '深邃神秘，适合科技感' }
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
                      : "border-border hover:border-border"
                  )}
                  onClick={() => handlePresetSelect(theme.value)}
                >
                  <div className={cn("h-16 rounded-t-md", theme.preview)} />
                  <div className="p-2 bg-card rounded-b-md">
                    <p className="text-xs font-medium text-foreground truncate">{theme.name}</p>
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
                  <p className="text-xs text-muted-foreground">{theme.description}</p>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ))}
      </div>

      <div className="border-t pt-4">
        <div className="flex items-center justify-between mb-2">
          <Label className="text-sm font-medium text-foreground">自定义主题</Label>
          <Button variant="outline" size="sm" onClick={() => setShowCustom(!showCustom)}>
            <Settings className="h-4 w-4 mr-1" />
            {showCustom ? '收起' : '展开'}
          </Button>
        </div>

        {showCustom && (
          <div className="space-y-3 p-4 bg-muted rounded-lg">
            <div className="space-y-2">
              <Label htmlFor="custom-theme" className="text-sm text-muted-foreground">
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
            <div className="space-y-2">
              <Label className="text-sm text-muted-foreground">预览效果</Label>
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
            <div className="text-xs text-muted-foreground bg-blue-50 p-2 rounded border-l-2 border-blue-200">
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

// TimelineStatusBadge (local to this tab)
function TimelineStatusBadge({ status }: { status: 'current' | 'upcoming' | 'completed' }) {
  const statusConfig = {
    current: { label: '⚡ 进行中', color: 'bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 border-blue-300 shadow-lg', icon: Activity, glow: 'shadow-blue-400/30' },
    upcoming: { label: '🔒 待解锁', color: 'bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-800 border-purple-300 shadow-lg', icon: Clock, glow: 'shadow-purple-400/30' },
    completed: { label: '✅ 已完成', color: 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-300 shadow-lg', icon: Check, glow: 'shadow-green-400/30' }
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

// SlidePreview (local to this tab)
function SlidePreview({ slide, isActive }: { slide: HeroSlide; isActive: boolean }) {
  return (
    <div className={cn(
      "relative overflow-hidden rounded-lg border-2 transition-all duration-300",
      isActive ? "border-blue-500 shadow-lg scale-105" : "border-border hover:border-border"
    )}>
      <div className="aspect-video bg-gradient-to-r from-gray-100 to-gray-200 flex items-center justify-center">
        {slide.image ? (
          <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
        ) : (
          <div className="text-muted-foreground text-center">
            <ImageIcon className="h-8 w-8 mx-auto mb-2" />
            <p className="text-sm">暂无图片</p>
          </div>
        )}
      </div>
      <div className="p-3 bg-card">
        <h4 className="font-semibold text-sm truncate">{slide.title}</h4>
        <p className="text-xs text-muted-foreground truncate">{slide.subtitle}</p>
      </div>
      {isActive && (
        <div className="absolute top-2 right-2">
          <Badge className="bg-blue-500 text-white">当前</Badge>
        </div>
      )}
    </div>
  );
}

interface HeroSlidesTabProps {
  heroSlides: HeroSlide[];
  setHeroSlides: React.Dispatch<React.SetStateAction<HeroSlide[]>>;
  selectedSlide: number;
  setSelectedSlide: React.Dispatch<React.SetStateAction<number>>;
  addSlide: () => void;
  removeSlide: (index: number) => void;
  updateSlide: (index: number, field: keyof HeroSlide, value: any) => void;
  duplicateSlide: (index: number) => void;
}

export default function HeroSlidesTab({
  heroSlides,
  setHeroSlides,
  selectedSlide,
  setSelectedSlide,
  addSlide,
  removeSlide,
  updateSlide,
  duplicateSlide,
}: HeroSlidesTabProps) {
  const { toast } = useToast();

  return (
    <Card className="bg-card shadow-lg border-0 overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 pb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg mr-3 shadow-lg">
              <Eye className="h-5 w-5 text-white" />
            </div>
            <div>
              <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                🎨 HeroCarousel 轮播配置
              </CardTitle>
              <CardDescription className="text-sm text-muted-foreground">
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
                  <CardTitle className="text-lg font-bold text-foreground">轮播项目管理</CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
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
                      : "border-border hover:border-blue-300 bg-white hover:shadow-md"
                  )}
                  onClick={() => setSelectedSlide(index)}
                >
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
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className={cn("h-1 bg-gradient-to-r", slide.theme)} />
                  </div>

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
                    <h4 className="font-semibold text-sm text-foreground truncate mb-1">
                      {slide.title}
                    </h4>
                    <p className="text-xs text-muted-foreground truncate">
                      {slide.subtitle}
                    </p>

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
                className="relative cursor-pointer rounded-xl border-2 border-dashed border-border hover:border-blue-400 bg-muted hover:bg-blue-50 transition-all duration-300 hover:scale-105 flex items-center justify-center aspect-video"
                onClick={addSlide}
              >
                <div className="text-center">
                  <Plus className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm font-medium text-muted-foreground">添加新轮播</p>
                  <p className="text-xs text-muted-foreground">点击创建轮播项目</p>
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
          <div className="bg-card rounded-xl border border-border shadow-sm">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 border-b border-border rounded-t-xl">
              <h3 className="text-lg font-semibold text-foreground flex items-center">
                <Star className="h-5 w-5 mr-2 text-purple-600" />
                轮播内容编辑
              </h3>
              <p className="text-sm text-muted-foreground mt-1">编辑当前选中的轮播项目内容</p>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="title" className="text-sm font-medium text-foreground flex items-center">
                      <Target className="h-4 w-4 mr-1 text-blue-500" />
                      主标题
                    </Label>
                    <Input
                      id="title"
                      value={heroSlides[selectedSlide].title}
                      onChange={(e) => updateSlide(selectedSlide, 'title', e.target.value)}
                      placeholder="输入主标题"
                      className="border-border focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subtitle" className="text-sm font-medium text-foreground flex items-center">
                      <Zap className="h-4 w-4 mr-1 text-purple-500" />
                      副标题
                    </Label>
                    <Input
                      id="subtitle"
                      value={heroSlides[selectedSlide].subtitle}
                      onChange={(e) => updateSlide(selectedSlide, 'subtitle', e.target.value)}
                      placeholder="输入副标题"
                      className="border-border focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-sm font-medium text-foreground flex items-center">
                      <Activity className="h-4 w-4 mr-1 text-green-500" />
                      描述
                    </Label>
                    <Textarea
                      id="description"
                      value={heroSlides[selectedSlide].description}
                      onChange={(e) => updateSlide(selectedSlide, 'description', e.target.value)}
                      placeholder="输入描述内容"
                      rows={3}
                      className="border-border focus:border-blue-500 focus:ring-blue-500 resize-none"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="image" className="text-sm font-medium text-foreground flex items-center">
                      <Image className="h-4 w-4 mr-1 text-orange-500" />
                      轮播海报图片
                    </Label>

                    <div className="border-2 border-dashed border-border rounded-lg p-6 hover:border-blue-400 transition-colors">
                      <div className="text-center">
                        {heroSlides[selectedSlide].image ? (
                          <div className="space-y-4">
                            <div className="relative inline-block">
                              <img
                                src={heroSlides[selectedSlide].image}
                                alt="轮播海报预览"
                                className="max-w-full h-32 object-cover rounded-lg border border-border"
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
                            <p className="text-sm text-muted-foreground">当前图片已设置</p>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            <Upload className="h-12 w-12 text-muted-foreground mx-auto" />
                            <div>
                              <p className="text-sm font-medium text-foreground">上传轮播海报图片</p>
                              <p className="text-xs text-muted-foreground mt-1">支持 JPG、PNG、WebP 格式</p>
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

                          <div className="text-xs text-muted-foreground space-y-2">
                            <p className="font-medium text-foreground">📐 推荐尺寸规格：</p>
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

                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground flex items-center">
                        <Globe className="h-3 w-3 mr-1" />
                        或输入图片URL地址
                      </Label>
                      <Input
                        id="image-url"
                        value={heroSlides[selectedSlide].image && heroSlides[selectedSlide].image.startsWith('data:') ? '' : heroSlides[selectedSlide].image || ''}
                        onChange={(e) => updateSlide(selectedSlide, 'image', e.target.value)}
                        placeholder="https://example.com/image.jpg"
                        className="border-border focus:border-blue-500 focus:ring-blue-500 text-sm"
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="cta" className="text-sm font-medium text-foreground flex items-center">
                      <Star className="h-4 w-4 mr-1 text-yellow-500" />
                      主要按钮文字
                    </Label>
                    <Input
                      id="cta"
                      value={heroSlides[selectedSlide].cta}
                      onChange={(e) => updateSlide(selectedSlide, 'cta', e.target.value)}
                      placeholder="输入按钮文字"
                      className="border-border focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="secondaryCta" className="text-sm font-medium text-foreground flex items-center">
                      <Settings className="h-4 w-4 mr-1 text-muted-foreground" />
                      次要按钮文字
                    </Label>
                    <Input
                      id="secondaryCta"
                      value={heroSlides[selectedSlide].secondaryCta || ''}
                      onChange={(e) => updateSlide(selectedSlide, 'secondaryCta', e.target.value)}
                      placeholder="输入次要按钮文字（可选）"
                      className="border-border focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-sm font-medium text-foreground flex items-center">
                      <Palette className="h-4 w-4 mr-1 text-indigo-500" />
                      主题样式
                    </Label>
                    <ThemeSelector
                      value={heroSlides[selectedSlide].theme}
                      onChange={(theme) => updateSlide(selectedSlide, 'theme', theme)}
                    />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-sm font-medium text-foreground flex items-center">
                      <Trophy className="h-4 w-4 mr-1 text-amber-500" />
                      特色标签
                    </Label>
                    <div className="bg-muted rounded-lg p-4 border border-border">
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
                  <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                    📊 统计数据配置
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    配置轮播中显示的统计信息和数据展示
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="prize" className="text-sm font-medium text-foreground flex items-center">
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
                    className="border-green-200 focus:border-green-500 focus:ring-green-500 bg-card shadow-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="participants" className="text-sm font-medium text-foreground flex items-center">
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
                    className="border-green-200 focus:border-green-500 focus:ring-green-500 bg-card shadow-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="projects" className="text-sm font-medium text-foreground flex items-center">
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
                    className="border-green-200 focus:border-green-500 focus:ring-green-500 bg-card shadow-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="plays" className="text-sm font-medium text-foreground flex items-center">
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
                    className="border-green-200 focus:border-green-500 focus:ring-green-500 bg-card shadow-sm"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="viewers" className="text-sm font-medium text-foreground flex items-center">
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
                    className="border-green-200 focus:border-green-500 focus:ring-green-500 bg-card shadow-sm"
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
                  <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                    ✨ 亮点标签配置
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    配置轮播中显示的亮点信息和特色标签
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="bg-card rounded-lg p-4 border border-yellow-200 shadow-sm mb-6">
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
                  <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                    🤝 合作伙伴配置
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    配置轮播中显示的合作伙伴和赞助商信息
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6">
              <div className="bg-card rounded-lg p-4 border border-blue-200 shadow-sm mb-6">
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
                <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                  ⚙️ 轮播设置
                </CardTitle>
                <CardDescription className="text-sm text-muted-foreground">
                  配置轮播的全局设置和动画参数
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="bg-card rounded-lg p-6 border border-purple-200 shadow-sm space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="autoplayInterval" className="text-sm font-medium text-foreground flex items-center">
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
                  <Label htmlFor="transitionDuration" className="text-sm font-medium text-foreground flex items-center">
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
                  <Label htmlFor="enableAutoplay" className="text-sm font-medium text-foreground flex items-center cursor-pointer">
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
                  <Label htmlFor="pauseOnHover" className="text-sm font-medium text-foreground flex items-center cursor-pointer">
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
  );
}
