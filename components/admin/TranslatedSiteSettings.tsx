'use client';

import { useState, useEffect } from 'react';
import { useTranslatedContentSWR, useRealtimeTranslation, triggerContentUpdate } from '@/hooks/useTranslatedContent';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { Save, Globe, Loader2, Languages } from 'lucide-react';
import type { Locale } from '@/lib/i18n';

interface SiteSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  logoUrl: string;
  faviconUrl: string;
  footerText: string;
  footerDescription: string;
  organizerName: string;
  organizerWebsite: string;
  icp: string;
  socialLinks: {
    weixin: string;
    weibo: string;
    bilibili: string;
  };
  seoSettings: {
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string;
  };
}

interface TranslatedSiteSettingsProps {
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
}

export default function TranslatedSiteSettings({ locale, onLocaleChange }: TranslatedSiteSettingsProps) {
  const [originalSettings, setOriginalSettings] = useState<SiteSettings | null>(null);
  const [editingSettings, setEditingSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const { lastUpdate } = useRealtimeTranslation();

  // 使用翻译 Hook 获取翻译后的内容
  const { 
    data: translatedSettings, 
    isTranslating, 
    error: translationError,
    refetch: refetchTranslation 
  } = useTranslatedContentSWR(
    'SiteSettings',
    originalSettings,
    locale
  );

  // 获取原始设置数据
  useEffect(() => {
    fetchSiteSettings();
  }, []);

  // 监听实时更新
  useEffect(() => {
    if (lastUpdate && originalSettings) {
      refetchTranslation();
    }
  }, [lastUpdate, originalSettings, refetchTranslation]);

  // 当翻译内容更新时，同步到编辑状态
  useEffect(() => {
    if (translatedSettings && !editingSettings) {
      setEditingSettings(translatedSettings);
    }
  }, [translatedSettings, editingSettings]);

  const fetchSiteSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/settings/site');
      if (!res.ok) throw new Error('获取网站设置失败');
      const data = await res.json();
      setOriginalSettings(data);
      setEditingSettings(data);
    } catch (error) {
      console.error('网站设置获取错误:', error);
      toast({
        title: "获取设置失败",
        description: "无法获取网站设置，请刷新页面重试",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const saveSiteSettings = async () => {
    if (!editingSettings) return;

    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings/site', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingSettings),
      });
      
      if (!res.ok) throw new Error('保存网站设置失败');

      await res.json();
      setOriginalSettings(editingSettings);
      
      // 触发内容更新事件
      triggerContentUpdate('SiteSettings', editingSettings);
      
      toast({
        title: "保存成功",
        description: "网站设置已成功保存，翻译正在后台处理",
      });
    } catch (error) {
      console.error('保存网站设置错误:', error);
      toast({
        title: "保存失败",
        description: "保存设置时发生错误，请重试",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    if (!editingSettings) return;
    
    const keys = field.split('.');
    const newSettings = { ...editingSettings };
    let current = newSettings as Record<string, unknown>;
    
    for (let i = 0; i < keys.length - 1; i++) {
      if (!current[keys[i]]) {
        current[keys[i]] = {};
      }
      current = current[keys[i]] as Record<string, unknown>;
    }
    
    current[keys[keys.length - 1]] = value;
    setEditingSettings(newSettings);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>加载网站设置中...</span>
        </div>
      </div>
    );
  }

  if (!editingSettings) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">无法加载网站设置</p>
        <Button onClick={fetchSiteSettings} className="mt-4">
          重试
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 语言切换和状态指示器 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="h-5 w-5" />
                <span>网站设置</span>
              </CardTitle>
              <CardDescription>
                配置网站基本信息，支持多语言实时翻译
              </CardDescription>
            </div>
            <div className="flex items-center space-x-4">
              {/* 翻译状态指示器 */}
              {isTranslating && (
                <Badge variant="secondary" className="flex items-center space-x-1">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>翻译中</span>
                </Badge>
              )}
              {translationError && (
                <Badge variant="destructive">
                  翻译失败
                </Badge>
              )}
              
              {/* 语言切换 */}
              <div className="flex items-center space-x-2">
                <Languages className="h-4 w-4" />
                <select
                  value={locale}
                  onChange={(e) => onLocaleChange(e.target.value as Locale)}
                  className="px-3 py-1 border rounded-md text-sm"
                >
                  <option value="zh">中文</option>
                  <option value="en">English</option>
                </select>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* 基本信息 */}
      <Card>
        <CardHeader>
          <CardTitle>基本信息</CardTitle>
          <CardDescription>
            网站的基本信息配置
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="siteName">网站名称</Label>
              <Input
                id="siteName"
                value={editingSettings.siteName}
                onChange={(e) => handleInputChange('siteName', e.target.value)}
                placeholder="输入网站名称"
              />
            </div>
            <div>
              <Label htmlFor="organizerName">主办方名称</Label>
              <Input
                id="organizerName"
                value={editingSettings.organizerName}
                onChange={(e) => handleInputChange('organizerName', e.target.value)}
                placeholder="输入主办方名称"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="siteDescription">网站描述</Label>
            <Textarea
              id="siteDescription"
              value={editingSettings.siteDescription}
              onChange={(e) => handleInputChange('siteDescription', e.target.value)}
              placeholder="输入网站描述"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* 联系信息 */}
      <Card>
        <CardHeader>
          <CardTitle>联系信息</CardTitle>
          <CardDescription>
            网站的联系方式配置
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="contactEmail">联系邮箱</Label>
              <Input
                id="contactEmail"
                type="email"
                value={editingSettings.contactEmail}
                onChange={(e) => handleInputChange('contactEmail', e.target.value)}
                placeholder="输入联系邮箱"
              />
            </div>
            <div>
              <Label htmlFor="contactPhone">联系电话</Label>
              <Input
                id="contactPhone"
                value={editingSettings.contactPhone}
                onChange={(e) => handleInputChange('contactPhone', e.target.value)}
                placeholder="输入联系电话"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="contactAddress">联系地址</Label>
            <Input
              id="contactAddress"
              value={editingSettings.contactAddress}
              onChange={(e) => handleInputChange('contactAddress', e.target.value)}
              placeholder="输入联系地址"
            />
          </div>
        </CardContent>
      </Card>

      {/* 页脚设置 */}
      <Card>
        <CardHeader>
          <CardTitle>页脚设置</CardTitle>
          <CardDescription>
            网站页脚的文本配置
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="footerText">页脚文本</Label>
            <Input
              id="footerText"
              value={editingSettings.footerText}
              onChange={(e) => handleInputChange('footerText', e.target.value)}
              placeholder="输入页脚文本"
            />
          </div>
          
          <div>
            <Label htmlFor="footerDescription">页脚描述</Label>
            <Textarea
              id="footerDescription"
              value={editingSettings.footerDescription}
              onChange={(e) => handleInputChange('footerDescription', e.target.value)}
              placeholder="输入页脚描述"
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* SEO 设置 */}
      <Card>
        <CardHeader>
          <CardTitle>SEO 设置</CardTitle>
          <CardDescription>
            搜索引擎优化相关配置
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="metaTitle">页面标题</Label>
            <Input
              id="metaTitle"
              value={editingSettings.seoSettings.metaTitle}
              onChange={(e) => handleInputChange('seoSettings.metaTitle', e.target.value)}
              placeholder="输入页面标题"
            />
          </div>
          
          <div>
            <Label htmlFor="metaDescription">页面描述</Label>
            <Textarea
              id="metaDescription"
              value={editingSettings.seoSettings.metaDescription}
              onChange={(e) => handleInputChange('seoSettings.metaDescription', e.target.value)}
              placeholder="输入页面描述"
              rows={3}
            />
          </div>
          
          <div>
            <Label htmlFor="metaKeywords">关键词</Label>
            <Input
              id="metaKeywords"
              value={editingSettings.seoSettings.metaKeywords}
              onChange={(e) => handleInputChange('seoSettings.metaKeywords', e.target.value)}
              placeholder="输入关键词，用逗号分隔"
            />
          </div>
        </CardContent>
      </Card>

      {/* 保存按钮 */}
      <div className="flex justify-end">
        <Button 
          onClick={saveSiteSettings} 
          disabled={saving || isTranslating}
          className="flex items-center space-x-2"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>{saving ? '保存中...' : '保存设置'}</span>
        </Button>
      </div>
    </div>
  );
}