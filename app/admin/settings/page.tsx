'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Label } from '@/components/ui/label';
import { 
  Settings,
  Save,
  Globe,
  Mail,
  Smartphone,
  Upload,
  RefreshCw,
  Activity,
  CheckCircle,
  Image,
  Monitor,
  User,
  Palette,
  Loader2,
  Trash2,
  MapPin,
  Building2,
  GraduationCap,
  Shield
} from 'lucide-react';
import { FormSkeleton } from '@/components/admin/FormSkeleton';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface SiteSettings {
  siteName: string;
  siteDescription: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  logoUrl: string;
  faviconUrl: string;
  footerText: string;
  footerCopyright: string;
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

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [faviconPreview, setFaviconPreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>({
    siteName: '',
    siteDescription: '',
    contactEmail: '',
    contactPhone: '',
    contactAddress: '',
    logoUrl: '',
    faviconUrl: '',
    footerText: '',
    footerCopyright: '',
    footerDescription: '',
    organizerName: '',
    organizerWebsite: '',
    icp: '',
    socialLinks: {
      weixin: '',
      weibo: '',
      bilibili: ''
    },
    seoSettings: {
      metaTitle: '',
      metaDescription: '',
      metaKeywords: ''
    }
  });
  
  useEffect(() => {
      fetchSiteSettings();
  }, []);

  useEffect(() => {
    // 设置Logo预览
    setLogoPreview(siteSettings.logoUrl);
    // 设置Favicon预览
    setFaviconPreview(siteSettings.faviconUrl);
  }, [siteSettings.logoUrl, siteSettings.faviconUrl]);
  
  const fetchSiteSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/settings/site');
      if (!res.ok) throw new Error('获取网站设置失败');
      const data = await res.json();
      setSiteSettings(data);
    } catch (error) {
      console.error('网站设置获取错误:', error);
      toast.error("获取设置失败", { description: "无法获取网站设置，请刷新页面重试" });
    } finally {
      setLoading(false);
    }
  };
  
  const saveSiteSettings = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings/site', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(siteSettings),
      });
      
      if (!res.ok) throw new Error('保存网站设置失败');
      
      toast.success("网站设置已成功保存");
    } catch (error) {
      console.error('保存网站设置错误:', error);
      toast.error("保存失败", { description: "保存设置时发生错误，请重试" });
    } finally {
      setSaving(false);
    }
  };

  // 触发Logo文件选择
  const triggerLogoUpload = () => {
    fileInputRef.current?.click();
  };

  // 处理Logo上传
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      toast.error("文件类型错误", { description: "请上传图片文件" });
      return;
    }

    // 验证文件大小（2MB）
    if (file.size > 2 * 1024 * 1024) {
      toast.error("文件过大", { description: "Logo图片大小不能超过2MB" });
      return;
    }

    // 创建本地预览
    const reader = new FileReader();
    reader.onload = (e) => {
      setLogoPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    setUploading(true);

    try {
      // 创建FormData对象
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileType", "logo");

      // 调用管理员上传API
      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '上传失败');
      }

      const data = await response.json();

      // 更新网站设置中的Logo URL
      setSiteSettings(prev => ({ ...prev, logoUrl: data.fileUrl }));
      
      toast.success("Logo已成功上传");
    } catch (error) {
      console.error('Logo上传失败:', error);
      toast.error("Logo上传失败", { description: error instanceof Error ? error.message : 'Logo上传失败，请重试' });
      // 恢复原来的预览图
      setLogoPreview(siteSettings.logoUrl);
    } finally {
      setUploading(false);
    }
  };

  // 删除Logo
  const handleDeleteLogo = async () => {
    // 清除前端预览
    setLogoPreview('');
    setSiteSettings(prev => ({ ...prev, logoUrl: '' }));
    
    // 同步到后端
    try {
      await fetch('/api/admin/settings/site', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...siteSettings, logoUrl: '' })
      });
      toast.success("Logo已删除");
    } catch (error) {
      console.error('删除Logo失败:', error);
      toast.error("删除失败", { description: "Logo删除同步到后端失败，请重试" });
    }
  };

  // 触发Favicon文件选择
  const triggerFaviconUpload = () => {
    faviconInputRef.current?.click();
  };

  // 处理Favicon上传
  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      toast.error("文件类型错误", { description: "请上传图片文件" });
      return;
    }

    // 验证文件大小（1MB）
    if (file.size > 1 * 1024 * 1024) {
      toast.error("文件过大", { description: "Favicon图片大小不能超过1MB" });
      return;
    }

    // 创建本地预览
    const reader = new FileReader();
    reader.onload = (e) => {
      setFaviconPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    setUploadingFavicon(true);

    try {
      // 创建FormData对象
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileType", "favicon");

      // 调用管理员上传API
      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '上传失败');
      }

      const data = await response.json();

      // 更新网站设置中的Favicon URL
      setSiteSettings(prev => ({ ...prev, faviconUrl: data.fileUrl }));
      
      toast.success("Favicon已成功上传");
    } catch (error) {
      console.error('Favicon上传失败:', error);
      toast.error("Favicon上传失败", { description: error instanceof Error ? error.message : 'Favicon上传失败，请重试' });
      // 恢复原来的预览图
      setFaviconPreview(siteSettings.faviconUrl);
    } finally {
      setUploadingFavicon(false);
    }
  };

  // 删除Favicon
  const handleDeleteFavicon = async () => {
    // 清除前端预览
    setFaviconPreview('');
    setSiteSettings(prev => ({ ...prev, faviconUrl: '' }));
    
    // 同步到后端
    try {
      await fetch('/api/admin/settings/site', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...siteSettings, faviconUrl: '' })
      });
      toast.success("Favicon已删除");
    } catch (error) {
      console.error('删除Favicon失败:', error);
      toast.error("删除失败", { description: "Favicon删除同步到后端失败，请重试" });
    }
  };
  
  return (
            <div>
        {/* 设置概览统计卡片 */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-xl font-semibold text-foreground">配置概览</h2>
              <p className="text-muted-foreground mt-1">系统关键配置完成度统计</p>
            </div>
          </div>
          
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <Card className="bg-card border-0 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-medium text-muted-foreground mb-1">网站配置</p>
                    <p className="text-2xl font-bold text-foreground mb-1">
                      {siteSettings.siteName ? '已配置' : '未配置'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {siteSettings.siteName ? siteSettings.siteName : '请设置网站名称'}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl shadow-md bg-gradient-to-br from-blue-500 to-blue-600">
                    <Globe className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-0 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground mb-1">社交媒体</p>
                  <p className="text-2xl font-bold text-foreground mb-1">
                    {[
                      siteSettings.socialLinks.weixin,
                      siteSettings.socialLinks.weibo,
                      siteSettings.socialLinks.bilibili
                    ].filter(Boolean).length} / 3
                  </p>
                  <p className="text-xs text-muted-foreground">
                    已配置社交平台链接
                  </p>
                  </div>
                  <div className="p-4 rounded-xl shadow-md bg-gradient-to-br from-green-500 to-green-600">
                  <Smartphone className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-0 shadow-sm hover:shadow-lg transition-all duration-300 hover:scale-[1.02]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground mb-1">SEO优化</p>
                  <p className="text-2xl font-bold text-foreground mb-1">
                    {[
                      siteSettings.seoSettings.metaTitle,
                      siteSettings.seoSettings.metaDescription,
                      siteSettings.seoSettings.metaKeywords
                    ].filter(Boolean).length} / 3
                  </p>
                  <p className="text-xs text-muted-foreground">
                    已配置搜索引擎优化项
                  </p>
                  </div>
                  <div className="p-4 rounded-xl shadow-md bg-gradient-to-br from-purple-500 to-purple-600">
                    <Activity className="h-6 w-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

          <div className="grid gap-6">
            {/* 基本信息卡片 */}
            <Card className="bg-card border-0 shadow-lg overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 pb-4">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-500 rounded-lg mr-3 shadow-lg">
                    <Globe className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                      网站基本设置
                    </CardTitle>
                    <CardDescription className="text-sm text-muted-foreground">
                      配置网站的基本信息和显示内容
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {loading ? (
                  <FormSkeleton rows={5} includeTextarea={true} />
                ) : (
                  <>
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="site-name" className="text-sm font-semibold text-foreground flex items-center">
                          <Monitor className="h-4 w-4 mr-2 text-blue-500" />
                          网站名称
                        </Label>
                          <Input
                            id="site-name"
                            value={siteSettings.siteName}
                      onChange={(e) => setSiteSettings({...siteSettings, siteName: e.target.value})}
                            placeholder="输入网站名称"
                      className="border-border focus:border-blue-500 focus:ring-blue-500"
                          />
                          </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="contact-email" className="text-sm font-semibold text-foreground flex items-center">
                      <Mail className="h-4 w-4 mr-2 text-green-500" />
                      联系邮箱
                    </Label>
                    <Input
                      id="contact-email"
                      type="email"
                      value={siteSettings.contactEmail}
                      onChange={(e) => setSiteSettings({...siteSettings, contactEmail: e.target.value})}
                      placeholder="输入联系邮箱"
                      className="border-border focus:border-green-500 focus:ring-green-500"
                    />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="site-description" className="text-sm font-semibold text-foreground flex items-center">
                    <Image className="h-4 w-4 mr-2 text-purple-500" />
                          网站描述
                        </Label>
                        <Textarea
                          id="site-description"
                          value={siteSettings.siteDescription}
                    onChange={(e) => setSiteSettings({...siteSettings, siteDescription: e.target.value})}
                          placeholder="输入网站描述"
                    className="border-border focus:border-purple-500 focus:ring-purple-500 min-h-[100px]"
                        />
                    </div>
                    
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="contact-phone" className="text-sm font-semibold text-foreground flex items-center">
                          <Smartphone className="h-4 w-4 mr-2 text-orange-500" />
                      联系电话
                        </Label>
                          <Input
                            id="contact-phone"
                            value={siteSettings.contactPhone}
                      onChange={(e) => setSiteSettings({...siteSettings, contactPhone: e.target.value})}
                      placeholder="输入联系电话"
                      className="border-border focus:border-orange-500 focus:ring-orange-500"
                          />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="contact-address" className="text-sm font-semibold text-foreground flex items-center">
                        <MapPin className="h-4 w-4 mr-2 text-red-500" />
                        联系地址
                      </Label>
                      <Input
                        id="contact-address"
                        value={siteSettings.contactAddress}
                        onChange={(e) => setSiteSettings({...siteSettings, contactAddress: e.target.value})}
                        placeholder="输入联系地址"
                        className="border-border focus:border-red-500 focus:ring-red-500"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="logo-upload" className="text-sm font-semibold text-foreground flex items-center">
                        <Upload className="h-4 w-4 mr-2 text-pink-500" />
                        网站Logo
                      </Label>
                      <div className="border-2 border-dashed border-border rounded-lg p-4 hover:border-pink-500 transition-colors">
                        {logoPreview ? (
                          <div className="flex items-center space-x-4">
                            <div className="relative">
                              <img 
                                src={logoPreview} 
                                alt="Logo预览" 
                                className="w-20 h-20 object-contain rounded-lg border bg-card"
                              />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-foreground mb-1">Logo已上传</p>
                              <p className="text-xs text-muted-foreground mb-3">
                                建议尺寸：200×60像素，支持JPG、PNG、WEBP、SVG格式
                              </p>
                              <div className="flex space-x-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={triggerLogoUpload}
                                  disabled={uploading}
                                >
                                  <Upload className="h-3 w-3 mr-1" />
                                  更换
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={handleDeleteLogo}
                                  disabled={uploading}
                                >
                                  <Trash2 className="h-3 w-3 mr-1" />
                                  删除
                                </Button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div 
                            className="flex flex-col items-center justify-center py-8 cursor-pointer"
                            onClick={triggerLogoUpload}
                          >
                            <Upload className="h-12 w-12 text-muted-foreground mb-3" />
                            <p className="text-sm font-medium text-foreground mb-1">点击上传Logo</p>
                            <p className="text-xs text-muted-foreground text-center mb-3">
                              建议尺寸：200×60像素<br/>
                              支持 JPG、PNG、WEBP、SVG 格式<br/>
                              文件大小不超过 2MB
                            </p>
                            <Button 
                              type="button" 
                              variant="outline"
                              size="sm"
                              disabled={uploading}
                            >
                              {uploading ? (
                                <>
                                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                  上传中...
                                </>
                              ) : (
                                <>
                                  <Upload className="h-3 w-3 mr-1" />
                                  选择文件
                                </>
                              )}
                            </Button>
                          </div>
                        )}
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp,image/svg+xml"
                          className="hidden"
                          onChange={handleLogoUpload}
                        />
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="favicon-upload" className="text-sm font-semibold text-foreground flex items-center">
                        <Image className="h-4 w-4 mr-2 text-indigo-500" />
                        网站Favicon
                      </Label>
                      <div className="border-2 border-dashed border-border rounded-lg p-4 hover:border-indigo-500 transition-colors">
                        {faviconPreview ? (
                          <div className="flex items-center space-x-4">
                            <div className="relative">
                              <img 
                                src={faviconPreview} 
                                alt="Favicon预览" 
                                className="w-8 h-8 object-contain rounded border bg-card"
                              />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-foreground mb-1">Favicon已上传</p>
                              <p className="text-xs text-muted-foreground mb-3">
                                建议尺寸：32×32像素，支持PNG、ICO格式
                              </p>
                              <div className="flex space-x-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={triggerFaviconUpload}
                                  disabled={uploadingFavicon}
                                >
                                  <Upload className="h-3 w-3 mr-1" />
                                  更换
                                </Button>
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={handleDeleteFavicon}
                                  disabled={uploadingFavicon}
                                >
                                  <Trash2 className="h-3 w-3 mr-1" />
                                  删除
                                </Button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div 
                            className="flex flex-col items-center justify-center py-6 cursor-pointer"
                            onClick={triggerFaviconUpload}
                          >
                            <Image className="h-8 w-8 text-muted-foreground mb-2" />
                            <p className="text-sm font-medium text-foreground mb-1">点击上传Favicon</p>
                            <p className="text-xs text-muted-foreground text-center mb-3">
                              建议尺寸：32×32像素<br/>
                              支持 PNG、ICO 格式<br/>
                              文件大小不超过 1MB
                            </p>
                            <Button 
                              type="button" 
                              variant="outline"
                              size="sm"
                              disabled={uploadingFavicon}
                            >
                              {uploadingFavicon ? (
                                <>
                                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                  上传中...
                                </>
                              ) : (
                                <>
                                  <Upload className="h-3 w-3 mr-1" />
                                  选择文件
                                </>
                              )}
                            </Button>
                          </div>
                        )}
                        <input
                          ref={faviconInputRef}
                          type="file"
                          accept="image/png,image/x-icon,image/vnd.microsoft.icon"
                          className="hidden"
                          onChange={handleFaviconUpload}
                        />
                      </div>
                    </div>
                        </div>
                
                <div className="space-y-2">
                  <Label htmlFor="footer-text" className="text-sm font-semibold text-foreground flex items-center">
                    <User className="h-4 w-4 mr-2 text-indigo-500" />
                    页脚文本
                  </Label>
                  <Input
                    id="footer-text"
                    value={siteSettings.footerText}
                    onChange={(e) => setSiteSettings({...siteSettings, footerText: e.target.value})}
                    placeholder="输入页脚文本"
                    className="border-border focus:border-indigo-500 focus:ring-indigo-500"
                          />
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

        {/* 社交媒体设置 */}
            <Card className="bg-card border-0 shadow-lg overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-green-50 to-teal-50 pb-4">
                <div className="flex items-center">
                  <div className="p-2 bg-green-500 rounded-lg mr-3 shadow-lg">
                <Smartphone className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                  社交媒体设置
                    </CardTitle>
                    <CardDescription className="text-sm text-muted-foreground">
                  配置社交平台的链接和账号信息
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
          <CardContent className="p-6 space-y-6">
            {loading ? (
              <FormSkeleton rows={3} />
            ) : (
                  <div className="grid gap-6 md:grid-cols-3">
                    <div className="space-y-2">
                  <Label htmlFor="weixin" className="text-sm font-semibold text-foreground">
                    微信公众号
                      </Label>
                        <Input
                          id="weixin"
                          value={siteSettings.socialLinks.weixin}
                          onChange={(e) => setSiteSettings({ 
                            ...siteSettings, 
                      socialLinks: {...siteSettings.socialLinks, weixin: e.target.value}
                          })}
                    placeholder="输入微信公众号"
                    className="border-border focus:border-green-500 focus:ring-green-500"
                        />
                    </div>
                    
                    <div className="space-y-2">
                  <Label htmlFor="weibo" className="text-sm font-semibold text-foreground">
                    微博账号
                      </Label>
                        <Input
                          id="weibo"
                          value={siteSettings.socialLinks.weibo}
                          onChange={(e) => setSiteSettings({ 
                            ...siteSettings, 
                      socialLinks: {...siteSettings.socialLinks, weibo: e.target.value}
                          })}
                    placeholder="输入微博账号"
                    className="border-border focus:border-blue-500 focus:ring-blue-500"
                        />
                    </div>
                    
                    <div className="space-y-2">
                  <Label htmlFor="bilibili" className="text-sm font-semibold text-foreground">
                    哔哩哔哩
                      </Label>
                        <Input
                          id="bilibili"
                          value={siteSettings.socialLinks.bilibili}
                          onChange={(e) => setSiteSettings({ 
                            ...siteSettings, 
                      socialLinks: {...siteSettings.socialLinks, bilibili: e.target.value}
                          })}
                    placeholder="输入B站账号"
                    className="border-border focus:border-pink-500 focus:ring-pink-500"
                        />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

        {/* 页脚设置 */}
            <Card className="bg-card border-0 shadow-lg overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-amber-50 to-yellow-50 pb-4">
                <div className="flex items-center">
                  <div className="p-2 bg-amber-500 rounded-lg mr-3 shadow-lg">
                <Building2 className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                      页脚设置
                    </CardTitle>
                    <CardDescription className="text-sm text-muted-foreground">
                  配置网站页脚显示的信息
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
          <CardContent className="p-6 space-y-6">
            {loading ? (
              <FormSkeleton rows={5} />
            ) : (
              <>
                <div className="space-y-2">
                  <Label htmlFor="footer-description" className="text-sm font-semibold text-foreground flex items-center">
                    <User className="h-4 w-4 mr-2 text-amber-500" />
                    页脚描述
                  </Label>
                  <Textarea
                    id="footer-description"
                    value={siteSettings.footerDescription}
                    onChange={(e) => setSiteSettings({...siteSettings, footerDescription: e.target.value})}
                    placeholder="输入页脚描述文本"
                    className="border-border focus:border-amber-500 focus:ring-amber-500 min-h-[80px]"
                  />
                </div>
                
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="footer-copyright" className="text-sm font-semibold text-foreground flex items-center">
                      <Shield className="h-4 w-4 mr-2 text-amber-500" />
                      版权信息
                    </Label>
                    <Input
                      id="footer-copyright"
                      value={siteSettings.footerCopyright}
                      onChange={(e) => setSiteSettings({...siteSettings, footerCopyright: e.target.value})}
                      placeholder="输入版权信息"
                      className="border-border focus:border-amber-500 focus:ring-amber-500"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="icp" className="text-sm font-semibold text-foreground flex items-center">
                      <Shield className="h-4 w-4 mr-2 text-amber-500" />
                      ICP备案号
                    </Label>
                    <Input
                      id="icp"
                      value={siteSettings.icp}
                      onChange={(e) => setSiteSettings({...siteSettings, icp: e.target.value})}
                      placeholder="输入ICP备案号"
                      className="border-border focus:border-amber-500 focus:ring-amber-500"
                    />
                  </div>
                </div>
                
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="organizer-name" className="text-sm font-semibold text-foreground flex items-center">
                      <GraduationCap className="h-4 w-4 mr-2 text-amber-500" />
                      主办单位名称
                    </Label>
                    <Input
                      id="organizer-name"
                      value={siteSettings.organizerName}
                      onChange={(e) => setSiteSettings({...siteSettings, organizerName: e.target.value})}
                      placeholder="输入主办单位名称"
                      className="border-border focus:border-amber-500 focus:ring-amber-500"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="organizer-website" className="text-sm font-semibold text-foreground flex items-center">
                      <Globe className="h-4 w-4 mr-2 text-amber-500" />
                      主办单位网站
                    </Label>
                    <Input
                      id="organizer-website"
                      value={siteSettings.organizerWebsite}
                      onChange={(e) => setSiteSettings({...siteSettings, organizerWebsite: e.target.value})}
                      placeholder="输入主办单位网站"
                      className="border-border focus:border-amber-500 focus:ring-amber-500"
                    />
                  </div>
                </div>
              </>
            )}
          </CardContent>
            </Card>
            
        {/* SEO设置 */}
            <Card className="bg-card border-0 shadow-lg overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 pb-4">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-500 rounded-lg mr-3 shadow-lg">
                <Activity className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                      SEO优化设置
                    </CardTitle>
                    <CardDescription className="text-sm text-muted-foreground">
                  配置搜索引擎优化相关信息
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
          <CardContent className="p-6 space-y-6">
            {loading ? (
              <FormSkeleton rows={3} includeTextarea={true} />
            ) : (
              <>
                    <div className="space-y-2">
                  <Label htmlFor="meta-title" className="text-sm font-semibold text-foreground">
                    Meta标题
                      </Label>
                        <Input
                          id="meta-title"
                          value={siteSettings.seoSettings.metaTitle}
                          onChange={(e) => setSiteSettings({ 
                            ...siteSettings, 
                      seoSettings: {...siteSettings.seoSettings, metaTitle: e.target.value}
                          })}
                    placeholder="输入Meta标题"
                    className="border-border focus:border-purple-500 focus:ring-purple-500"
                        />
                    </div>
                    
                    <div className="space-y-2">
                  <Label htmlFor="meta-description" className="text-sm font-semibold text-foreground">
                    Meta描述
                      </Label>
                      <Textarea
                        id="meta-description"
                        value={siteSettings.seoSettings.metaDescription}
                        onChange={(e) => setSiteSettings({ 
                          ...siteSettings, 
                      seoSettings: {...siteSettings.seoSettings, metaDescription: e.target.value}
                        })}
                    placeholder="输入Meta描述"
                    className="border-border focus:border-purple-500 focus:ring-purple-500 min-h-[80px]"
                      />
                    </div>
                    
                    <div className="space-y-2">
                  <Label htmlFor="meta-keywords" className="text-sm font-semibold text-foreground">
                    Meta关键词
                      </Label>
                        <Input
                          id="meta-keywords"
                          value={siteSettings.seoSettings.metaKeywords}
                          onChange={(e) => setSiteSettings({ 
                            ...siteSettings, 
                      seoSettings: {...siteSettings.seoSettings, metaKeywords: e.target.value}
                          })}
                    placeholder="输入Meta关键词，用逗号分隔"
                    className="border-border focus:border-purple-500 focus:ring-purple-500"
                  />
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
                    </div>
                    
      {/* 保存按钮 */}
      <div className="mt-8 flex justify-end">
        <Button 
          onClick={saveSiteSettings}
          disabled={saving || loading || uploading || uploadingFavicon}
          className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-2 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
        >
          {saving ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              保存中...
            </>
          ) : (
            <>
              <Save className="h-4 w-4 mr-2" />
              保存设置
                  </>
                )}
                </Button>
      </div>
    </div>
  );
}