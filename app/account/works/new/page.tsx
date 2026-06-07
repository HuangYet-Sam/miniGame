"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useNextAuth";
import { useSystemConfig } from "@/hooks/useSystemConfig";
import { useLanguage } from "@/lib/i18n/language-context";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";
import { 
  ArrowLeft, 
  Loader2, 
  Upload, 
  Plus, 
  Trash2, 
  Image as ImageIcon,
  Video,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";
import { useCategories } from "@/hooks/useCategories";
import { useBlobUrlCleanup } from "@/hooks/useBlobUrlCleanup";

// 团队成员接口
interface TeamMember {
  name: string;
  teamType: "internalTeam" | "externalTeam" | "";
  college?: string | null;
  className?: string | null;
  role: string;
  email?: string | null;
  avatar?: string | null;
}

// 云盘类型选项
const CLOUD_TYPES = [
  { value: "baiduyun", label: "百度云盘" },
  { value: "aliyun", label: "阿里云盘" },
  { value: "weiyun", label: "微云" },
  { value: "other", label: "其他云盘" }
];

// 参与岗位方向选项
const ROLE_TYPES = [
  { value: "programmer", label: "account.programmer" },
  { value: "artist", label: "account.artist" },
  { value: "designer", label: "account.designer" }
];

export default function NewWork() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { config, loading: configLoading, isFeatureEnabled } = useSystemConfig(false); // 禁用自动刷新
  const { t } = useLanguage();
  const { getCategoryOptions } = useCategories();
  const categoryOptions = getCategoryOptions().filter(option => option.value !== 'all');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isVideoUploading, setIsVideoUploading] = useState(false);
  const [isGameUploading, setIsGameUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const gameFileInputRef = useRef<HTMLInputElement>(null);
  
  // 添加确认对话框状态
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  
  // 添加错误状态
  const [error, setError] = useState<string | null>(null);
  
  // 添加内部加载状态，确保组件不会在数据未准备好时渲染
  const [internalReady, setInternalReady] = useState(false);
  
  // 添加本地用户状态，以防useAuth钩子失效
  const [localUser] = useState<{name: string, email: string, avatar?: string} | null>(null);

  // 计算表单完成度
  const calculateFormProgress = () => {
    let completed = 0;
    const total = 5; // 总共5个部分

    // 1. 基本信息完成度检查
    if (formData.title && formData.description && formData.category) completed += 1;

    // 2. 封面图完成度检查
    if (formData.image) completed += 1;

    // 3. 视频完成度检查
    if (formData.videoUrl) completed += 1;

    // 4. 团队成员完成度检查
    if (teamMembers.length > 0 && teamMembers.every(m => m.name && m.teamType && m.role && m.college && m.className)) completed += 1;

    // 5. 游戏文件完成度检查
    if (formData.downloadUrl) completed += 1;

    return Math.round((completed / total) * 100);
  };

  const formProgress = calculateFormProgress();
  const isFormComplete = formProgress === 100;

  // 表单数据
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    year: new Date().getFullYear().toString(),
    category: "",
    image: "",
    tech: "",
    demoUrl: "",
    videoUrl: "",
    downloadUrl: "",
    cloudUrl: "",
    cloudType: "",
    thirdPartyResources: "",
    aiResources: "",
  });
  
  // 团队成员
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);

  // 预览图片
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  // 预览视频
  const [previewVideo, setPreviewVideo] = useState<string | null>(null);

  // 自动清理 blob URL，防止内存泄漏
  useBlobUrlCleanup(previewVideo);

  // 初始化逻辑
  useEffect(() => {
    // 当用户信息加载完成后，初始化团队成员
    if (!authLoading && user && teamMembers.length === 0) {
      setTeamMembers([
        { 
          name: user.name || "", 
          teamType: "internalTeam", 
          role: "designer", 
          email: user.email || "", 
          avatar: user.image || "" 
        }
      ]);
      setInternalReady(true);
    } else if (!authLoading && user) {
      setInternalReady(true);
    }
  }, [authLoading, user, teamMembers.length]);

  const handleBack = () => {
    router.push("/account/works");
  };
  
  // 处理提交审核按钮点击
  const handleSubmitClick = () => {
    // 显示确认对话框
    setIsConfirmDialogOpen(true);
  };
  
  // 处理输入变化
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // 处理选择变化
  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  // 添加团队成员
  const addTeamMember = () => {
    setTeamMembers(prev => {
      // 获取第一个成员的团队类型作为默认值
      const defaultTeamType = prev.length > 0 ? prev[0].teamType : "";
      return [...prev, { name: "", teamType: defaultTeamType, role: "", email: "", avatar: "" }];
    });
  };
  
  // 删除团队成员
  const removeTeamMember = (index: number) => {
    setTeamMembers(prev => prev.filter((_, i) => i !== index));
  };
  
  // 更新团队成员
  const updateTeamMember = (index: number, field: keyof TeamMember, value: string) => {
    setTeamMembers(prev => 
      prev.map((member, i) => 
        i === index ? { ...member, [field]: value } : member
      )
    );
  };
  
  // 触发文件选择
  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };
  
  // 处理文件上传
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      toast.error(t('works.errors.pleaseUploadImageFile'));
      return;
    }
    
    // 验证文件大小
    const maxImageSize = config?.maxImageSize || 10 * 1024 * 1024;
    if (file.size > maxImageSize) {
      toast.error(t('works.errors.imageSizeLimit'));
      return;
    }
    
    // 创建本地预览
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
    
    setIsUploading(true);
    
    try {
      // 创建FormData对象
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileType", "image");
      
      // 调用上传API
      const response = await fetch('/api/works/upload', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '上传失败');
      }
      
      const data = await response.json();
      
      // 更新表单数据中的图片URL
      setFormData(prev => ({ ...prev, image: data.fileUrl }));
      toast.success(t('works.success.coverImageUploaded'));
    } catch (error) {
      console.error('上传失败:', error);
      toast.error(error instanceof Error ? error.message : t('works.errors.uploadFailed'));
      // 保持当前预览图片，不要重置
    } finally {
      setIsUploading(false);
    }
  };
  
  // 触发视频文件选择
  const triggerVideoUpload = () => {
    videoInputRef.current?.click();
  };
  
  // 处理视频上传
  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // 验证文件类型
    if (!file.type.startsWith('video/')) {
      toast.error(t('works.errors.pleaseUploadVideoFile'));
      return;
    }
    
    // 验证文件大小
    const maxVideoSize = config?.maxVideoSize || 500 * 1024 * 1024;
    if (file.size > maxVideoSize) {
      toast.error(t('works.errors.videoSizeLimit'));
      return;
    }
    
    // 创建本地预览（使用 createObjectURL 避免 OOM）
    // 先释放旧的 blob URL
    if (previewVideo && previewVideo.startsWith('blob:')) {
      URL.revokeObjectURL(previewVideo);
    }
    const objectUrl = URL.createObjectURL(file);
    setPreviewVideo(objectUrl);
    
    setIsVideoUploading(true);
    
    try {
      // 创建FormData对象
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileType", "video");
      
      // 调用上传API
      const response = await fetch('/api/works/upload', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '上传失败');
      }
      
      const data = await response.json();
      
      // 更新表单数据中的视频URL
      setFormData(prev => ({ ...prev, videoUrl: data.fileUrl }));
      toast.success(t('works.success.videoUploaded'));
    } catch (error) {
      console.error('视频上传失败:', error);
      toast.error(error instanceof Error ? error.message : t('works.errors.uploadFailed'));
      // 保持当前预览视频，不要重置
    } finally {
      setIsVideoUploading(false);
    }
  };
  
  // 触发游戏文件选择
  const triggerGameFileUpload = () => {
    gameFileInputRef.current?.click();
  };
  
  // 处理游戏文件上传
  const handleGameFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // 验证文件大小
    const maxGameSize = config?.maxGameSize || 500 * 1024 * 1024;
    if (file.size > maxGameSize) {
      toast.error(t('works.errors.gameSizeLimit'));
      return;
    }
    
    setIsGameUploading(true);
    
    try {
      // 创建FormData对象
      const formData = new FormData();
      formData.append("file", file);
      formData.append("fileType", "game");
      
      // 调用上传API
      const response = await fetch('/api/works/upload', {
        method: 'POST',
        body: formData
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '上传失败');
      }
      
      const data = await response.json();
      
      // 更新表单数据中的下载URL
      setFormData(prev => ({ ...prev, downloadUrl: data.fileUrl }));
      toast.success(t('works.success.gameFileUploaded'));
    } catch (error) {
      console.error('游戏文件上传失败:', error);
      toast.error(error instanceof Error ? error.message : t('works.errors.uploadFailed'));
    } finally {
      setIsGameUploading(false);
    }
  };
  
  // 表单提交
  const handleSubmit = async (e: React.MouseEvent | React.FormEvent, submitType: 'draft' | 'submit') => {
    if (e) e.preventDefault();
    
    // 验证必填字段
    if (!formData.title.trim()) {
      toast.error(t('works.errors.titleRequired'));
      return;
    }
    
    if (!formData.description.trim()) {
      toast.error(t('works.errors.descriptionRequired'));
      return;
    }
    
    if (!formData.category) {
      toast.error(t('works.errors.categoryRequired'));
      return;
    }
    
    if (!formData.image) {
      toast.error(t('works.errors.coverImageRequired'));
      return;
    }
    
    // 正式提交时视频和游戏文件必填，草稿保存时跳过
    if (submitType === 'submit') {
      if (!formData.videoUrl) {
        toast.error(t('works.errors.promoVideoRequired'));
        return;
      }
      
      if (!formData.downloadUrl) {
        toast.error(t('works.errors.gameFileRequired'));
        return;
      }
    }
    
    // 验证团队成员
    const validMembers = [];
    for (let i = 0; i < teamMembers.length; i++) {
      const member = teamMembers[i];
      
      // 检查必填字段
      if (!member.name.trim()) {
        toast.error(`团队成员 ${i + 1} ${t('works.errors.teamMemberNameRequired')}`);
        return;
      }
      
      if (!member.role.trim()) {
        toast.error(`团队成员 ${i + 1} ${t('works.errors.teamMemberRoleRequired')}`);
        return;
      }
      
      if (!member.teamType.trim()) {
        toast.error(`团队成员 ${i + 1} ${t('works.errors.teamMemberTeamTypeRequired')}`);
        return;
      }
      
      // 所有队伍的学院和班级都是必填的
      if (!member.college?.trim()) {
        toast.error(`团队成员 ${i + 1} ${t('works.errors.teamMemberCollegeRequired')}`);
        return;
      }
      
      if (!member.className?.trim()) {
        toast.error(`团队成员 ${i + 1} ${t('works.errors.teamMemberClassRequired')}`);
        return;
      }
      
      validMembers.push(member);
    }
    
    if (validMembers.length === 0) {
      toast.error(t('works.errors.teamMemberRequired'));
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // 确保当前用户作为作者
      let hasCurrentUser = false;
      const enhancedMembers = validMembers.map(member => {
        // 检查是否为当前用户
        if (user && member.name === user.name) {
          hasCurrentUser = true;
        }
        return member;
      });
      
      // 如果没有当前用户，添加当前用户作为作者
      if (!hasCurrentUser && user) {
        enhancedMembers.push({
          name: user.name || "",
          teamType: "internalTeam",
          role: "designer",
          email: user.email,
          avatar: user.image
        });
      }
      
      // 准备提交数据
      const submitData = {
        ...formData,
        authors: enhancedMembers,
        status: submitType === 'draft' ? 'draft' : 'pending' // 根据提交类型设置状态
      };
      
      // 调用API创建作品
      const response = await fetch('/api/works', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submitData),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || '创建失败');
      }
      
      toast.success(submitType === 'draft' ? t('works.success.draftSaved') : t('works.success.workSubmitted'));
      
      // 跳转到作品列表页
      router.push('/account/works');
    } catch (error) {
      console.error('创建失败:', error);
      toast.error(error instanceof Error ? error.message : t('works.errors.createFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // 统一的加载和错误处理
  if (authLoading || configLoading || !internalReady) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="flex flex-col items-center">
          <Loader2 className="h-8 w-8 animate-spin text-academy-blue-600 mb-4" />
          <p className="text-muted-foreground">
            {authLoading ? t('works.loading.userInfo') : 
             configLoading ? t('works.loading.checkingSystem') : 
             t('works.loading.preparingForm')}
          </p>
          {!authLoading && !configLoading && !internalReady && (
            <Button 
              onClick={() => setInternalReady(true)}
              className="mt-4 bg-academy-blue-600 hover:bg-academy-blue-700 text-white"
            >
              {t('works.forceContinue')}
            </Button>
          )}
        </div>
      </div>
    );
  }
  
  // 如果加载完成但没有用户，显示错误信息
  if (!user && !localUser) {
    return (
      <div className="flex flex-col justify-center items-center py-20">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-xl font-semibold text-red-600 mb-2">{t('works.loginExpired')}</h2>
        <p className="text-muted-foreground mb-4">{t('works.pleaseLoginToCreate')}</p>
        <Button 
          onClick={() => router.push('/login')}
          className="bg-academy-blue-600 hover:bg-academy-blue-700 text-white"
        >
          {t('works.goToLogin')}
        </Button>
      </div>
    );
  }

  // 如果有错误，显示错误信息
  if (error) {
    return (
      <div className="flex flex-col justify-center items-center py-20">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h2 className="text-xl font-semibold text-red-600 mb-2">{t('works.error.title')}</h2>
        <p className="text-muted-foreground mb-4">{error}</p>
        <div className="flex space-x-4">
          <Button 
            onClick={() => setError(null)}
            className="bg-academy-blue-600 hover:bg-academy-blue-700 text-white"
          >
            {t('works.retry')}
          </Button>
          <Button 
            onClick={() => window.location.reload()}
            variant="outline"
          >
            {t('works.refreshPage')}
          </Button>
        </div>
      </div>
    );
  }


  

  
  // 如果作品提交功能已关闭，显示提示
  if (!isFeatureEnabled('workSubmission')) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="flex items-center mb-6">
          <Button
            variant="ghost"
            size="sm"
            className="mr-4 text-soft-gray-600"
            onClick={handleBack}
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            {t('common.back')}
          </Button>
          <h1 className="text-2xl md:text-3xl font-bold text-soft-gray-900">{t('works.createNewWork')}</h1>
        </div>
        
        <Card className="bg-red-50 border-red-200 shadow-lg">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center text-red-800">
              <AlertCircle className="mr-2 h-5 w-5" />
              {t('works.submissionClosed')}
            </CardTitle>
            <CardDescription className="text-red-700">
              {t('works.submissionClosedDescription')}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            <Button 
              onClick={handleBack}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {t('works.backToWorksList')}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }
  
  return (
    <div className="container mx-auto px-3 md:px-4 py-4 md:py-8 max-w-4xl">
      <div className="flex items-center mb-4 md:mb-6">
        <Button
          variant="ghost"
          size="sm"
          className="mr-4 text-soft-gray-600"
          onClick={handleBack}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          {t('common.back')}
        </Button>
        <h1 className="text-lg md:text-2xl lg:text-3xl font-bold text-soft-gray-900">{t('works.createWork')}</h1>
      </div>

      <form style={{ minHeight: '800px' }}>
        {/* 进度指示器 */}
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-blue-900">表单完成度</span>
              <span className="text-lg font-bold text-academy-blue-600">{formProgress}%</span>
            </div>
            {isFormComplete ? (
              <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
                ✓ 可以提交
              </span>
            ) : (
              <span className="text-xs font-medium text-amber-600 bg-amber-100 px-2 py-1 rounded-full">
                请完成所有必填项
              </span>
            )}
          </div>
          <Progress value={formProgress} className="h-2" />
        </div>

        <div className="space-y-6">
          {/* 基本信息卡片 */}
          <Card className="relative">
            <div className="absolute -left-3 top-6 w-6 h-6 rounded-full bg-academy-blue-600 text-white flex items-center justify-center text-sm font-bold shadow-lg">
              1
            </div>
            <CardHeader className="pl-8">
            <CardHeader>
              <CardTitle>{t('works.basicInfo')}</CardTitle>
              <CardDescription>{t('works.basicInfoDescriptionNew')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">{t('works.workTitle')} <span className="text-red-500">*</span></Label>
                  <Input
                    key="title-input"
                    id="title"
                    name="title"
                    placeholder={t('works.titlePlaceholder')}
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="category">{t('works.workCategory')} <span className="text-red-500">*</span></Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => handleSelectChange("category", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('works.selectCategory')} />
                    </SelectTrigger>
                    <SelectContent>
                      {categoryOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">{t('works.workDescription')} <span className="text-red-500">*</span></Label>
                <Textarea
                  key="description-textarea"
                  id="description"
                  name="description"
                  placeholder={t('works.descriptionPlaceholder')}
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={5}
                  required
                />
              </div>
              
              {/* 隐藏技术栈输入项 */}
              {/* <div className="space-y-2">
                <Label htmlFor="tech">技术栈</Label>
                <Input
                  id="tech"
                  name="tech"
                  placeholder="例如：Unity, C#, Blender"
                  value={formData.tech}
                  onChange={handleInputChange}
                />
              </div> */}
              
              <div className="space-y-2">
                <Label htmlFor="thirdPartyResources">{t('works.thirdPartyResources')}</Label>
                <Textarea
                  key="thirdPartyResources-textarea"
                  id="thirdPartyResources"
                  name="thirdPartyResources"
                  placeholder={t('works.thirdPartyResourcesPlaceholder')}
                  value={formData.thirdPartyResources}
                  onChange={handleInputChange}
                  rows={3}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="aiResources">{t('works.aiResources')}</Label>
                <Textarea
                  id="aiResources"
                  name="aiResources"
                  placeholder={t('works.aiResourcesPlaceholder')}
                  value={formData.aiResources}
                  onChange={handleInputChange}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
          
          {/* 封面图卡片 */}
          <Card className="relative">
            <div className="absolute -left-3 top-6 w-6 h-6 rounded-full bg-academy-blue-600 text-white flex items-center justify-center text-sm font-bold shadow-lg">
              2
            </div>
            <CardHeader className="pl-8">
              <CardTitle>{t('works.coverImage')} <span className="text-red-500">*</span></CardTitle>
              <CardDescription>{t('works.coverImageDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-soft-gray-300 rounded-lg p-3 md:p-6 cursor-pointer hover:border-academy-blue-500 transition-colors">
                {previewImage ? (
                  <div className="relative w-full">
                    <div className="aspect-[16/9] rounded-lg overflow-hidden shadow-md bg-muted">
                      <img 
                        src={previewImage} 
                        alt="封面预览" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="absolute bottom-4 right-4 flex gap-2">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          setPreviewImage(null);
                          setFormData(prev => ({ ...prev, image: "" }));
                        }}
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        {t('works.delete')}
                      </Button>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={triggerFileUpload}
                      >
                        <Upload className="h-4 w-4 mr-1" />
                        {t('works.replace')}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    className="flex flex-col items-center justify-center py-10"
                    onClick={triggerFileUpload}
                  >
                    <ImageIcon className="h-16 w-16 text-soft-gray-400 mb-4" />
                    <p className="text-soft-gray-600 mb-2">{t('works.uploadCoverImage')} <span className="text-red-500">*</span></p>
                    <p className="text-soft-gray-400 text-sm mb-1">{t('works.coverImageRequirements')}</p>
                    <p className="text-xs font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                      大小限制: {config?.maxImageSize ? `${(config.maxImageSize / 1024 / 1024).toFixed(0)} MB` : '10 MB'}
                    </p>
                    
                    <Button 
                      type="button" 
                      className="mt-4 bg-academy-blue-600 hover:bg-academy-blue-700"
                      disabled={isUploading}
                    >
                      {isUploading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            {t('works.uploading')}
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4 mr-2" />
                            {t('works.selectFile')}
                          </>
                        )}
                    </Button>
                  </div>
                )}
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
            </CardContent>
          </Card>
          
          {/* 视频上传卡片 */}
          <Card className="relative">
            <div className="absolute -left-3 top-6 w-6 h-6 rounded-full bg-academy-blue-600 text-white flex items-center justify-center text-sm font-bold shadow-lg">
              3
            </div>
            <CardHeader className="pl-8">
              <CardTitle>{t('works.promoVideo')} <span className="text-red-500">*</span></CardTitle>
              <CardDescription>{t('works.promoVideoDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center border-2 border-dashed border-soft-gray-300 rounded-lg p-3 md:p-6 cursor-pointer hover:border-academy-blue-500 transition-colors">
                {previewVideo ? (
                  <div className="relative w-full">
                    <video 
                      src={previewVideo} 
                      controls
                      className="w-full h-48 md:h-64 object-contain rounded-md shadow-md"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setPreviewVideo(null);
                        setFormData(prev => ({ ...prev, videoUrl: "" }));
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    className="flex flex-col items-center justify-center py-10"
                    onClick={triggerVideoUpload}
                  >
                    <Video className="h-16 w-16 text-soft-gray-400 mb-4" />
                    <p className="text-soft-gray-600 mb-2">{t('works.uploadPromoVideo')} <span className="text-red-500">*</span></p>
                    <p className="text-soft-gray-400 text-sm mb-1">{t('works.videoRequirements')}</p>
                    <p className="text-xs font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                      大小限制: {config?.maxVideoSize ? `${(config.maxVideoSize / 1024 / 1024).toFixed(0)} MB` : '500 MB'}
                    </p>
                    
                    <Button 
                      type="button" 
                      className="mt-4 bg-academy-blue-600 hover:bg-academy-blue-700"
                      disabled={isVideoUploading}
                    >
                      {isVideoUploading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          {t('works.uploading')}
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 mr-2" />
                          {t('works.selectFile')}
                        </>
                      )}
                    </Button>
                  </div>
                )}
                
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={handleVideoUpload}
                />
              </div>
            </CardContent>
          </Card>
          
          {/* 团队成员卡片 */}
          <Card className="relative">
            <div className="absolute -left-3 top-6 w-6 h-6 rounded-full bg-academy-blue-600 text-white flex items-center justify-center text-sm font-bold shadow-lg">
              4
            </div>
            <CardHeader className="pl-8">
              <CardTitle>{t('works.teamMembers')}</CardTitle>
              <CardDescription>{t('works.teamMembersDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {teamMembers.map((member, index) => (
                <div key={index} className="space-y-3 p-2 md:p-3 border border-soft-gray-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-soft-gray-700">{t('works.member')} {index + 1}</h4>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeTeamMember(index)}
                      disabled={teamMembers.length === 1}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor={`member-name-${index}`}>{t('works.realName')} <span className="text-red-500">*</span></Label>
                      <Input
                        key={`member-name-${index}`}
                        id={`member-name-${index}`}
                        placeholder={t('works.memberNamePlaceholder')}
                        value={member.name}
                        onChange={(e) => updateTeamMember(index, "name", e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor={`member-team-${index}`}>{t('works.teamType')} <span className="text-red-500">*</span></Label>
                      <Select
                        value={member.teamType}
                        onValueChange={(value) => updateTeamMember(index, "teamType", value)}
                        required
                      >
                        <SelectTrigger id={`member-team-${index}`}>
                          <SelectValue placeholder={t('works.selectTeamType')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="internalTeam">{t('works.internalTeam')}</SelectItem>
                          <SelectItem value="externalTeam">{t('works.externalTeam')}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor={`member-role-${index}`}>{t('works.participationRole')} <span className="text-red-500">*</span></Label>
                      <Select
                        value={member.role}
                        onValueChange={(value) => updateTeamMember(index, "role", value)}
                        required
                      >
                        <SelectTrigger id={`member-role-${index}`}>
                          <SelectValue placeholder={t('works.selectRole')} />
                        </SelectTrigger>
                        <SelectContent>
                          {ROLE_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {t(type.label)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor={`member-college-${index}`}>{t('works.college')} <span className="text-red-500">*</span></Label>
                      <Input
                        key={`member-college-${index}`}
                        id={`member-college-${index}`}
                        placeholder={t('works.collegePlaceholder')}
                        value={member.college || ""}
                        onChange={(e) => updateTeamMember(index, "college", e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor={`member-class-${index}`}>{t('works.class')} <span className="text-red-500">*</span></Label>
                      <Input
                        key={`member-class-${index}`}
                        id={`member-class-${index}`}
                        placeholder={t('works.classPlaceholder')}
                        value={member.className || ""}
                        onChange={(e) => updateTeamMember(index, "className", e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
              
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={addTeamMember}
              >
                <Plus className="h-4 w-4 mr-2" />
                {t('works.addTeamMember')}
              </Button>
            </CardContent>
          </Card>
          
          {/* 链接资源卡片 */}
          <Card className="relative">
            <div className="absolute -left-3 top-6 w-6 h-6 rounded-full bg-academy-blue-600 text-white flex items-center justify-center text-sm font-bold shadow-lg">
              5
            </div>
            <CardHeader className="pl-8">
              <CardTitle>{t('works.linkResources')}</CardTitle>
              <CardDescription>{t('works.linkResourcesDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="demoUrl">{t('works.playLink')}</Label>
                <Input
                  id="demoUrl"
                  name="demoUrl"
                  placeholder={t('works.playLinkPlaceholder')}
                  value={formData.demoUrl}
                  onChange={handleInputChange}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="downloadUrl">{t('works.gameFileUpload')} <span className="text-red-500">*</span></Label>
                <div className="border-2 border-dashed border-soft-gray-300 rounded-lg p-4 cursor-pointer hover:border-academy-blue-500 transition-colors">
                  {formData.downloadUrl ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="bg-academy-blue-100 p-2 rounded-md mr-3">
                          <Upload className="h-5 w-5 text-academy-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-soft-gray-800 text-sm">
                            {t('works.gameFileUploaded')}
                          </p>
                          <p className="text-soft-gray-500 text-xs truncate max-w-xs">
                            {formData.downloadUrl.split('/').pop()}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setFormData(prev => ({ ...prev, downloadUrl: "" }))}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  ) : (
                    <div
                      className="flex flex-col items-center justify-center py-4"
                      onClick={triggerGameFileUpload}
                    >
                      <Upload className="h-8 w-8 text-soft-gray-400 mb-2" />
                      <p className="text-soft-gray-600 text-sm mb-1">{t('works.uploadGameFile')}</p>
                      <p className="text-soft-gray-400 text-xs mb-1">{t('works.gameFileRequirements')}</p>
                      <p className="text-xs font-medium text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                        大小限制: {config?.maxGameFileSize ? `${(config.maxGameFileSize / 1024 / 1024).toFixed(0)} MB` : '500 MB'}
                      </p>
                      
                      <Button 
                        type="button" 
                        variant="outline"
                        className="mt-3"
                        disabled={isGameUploading}
                      >
                        {isGameUploading ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            {t('works.uploading')}
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4 mr-2" />
                            {t('common.upload')}
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                  
                  <input
                    ref={gameFileInputRef}
                    type="file"
                    accept=".zip,.rar,.7z,.tar,.gz,.exe,.dmg,.apk"
                    className="hidden"
                    onChange={handleGameFileUpload}
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cloudUrl">{t('works.cloudLink')}</Label>
                  <Input
                    id="cloudUrl"
                    name="cloudUrl"
                    placeholder={t('works.cloudLinkPlaceholder')}
                    value={formData.cloudUrl}
                    onChange={handleInputChange}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="cloudType">{t('works.cloudType')}</Label>
                  <Select
                    value={formData.cloudType}
                    onValueChange={(value) => handleSelectChange("cloudType", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t('works.selectCloudType')} />
                    </SelectTrigger>
                    <SelectContent>
                      {CLOUD_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {t(`works.${type.value}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* 提交按钮 */}
          <div className="flex flex-wrap justify-end gap-2 md:gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleBack}
            >
              {t('works.cancel')}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={(e) => handleSubmit(e, 'draft')}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('works.saving')}
                </>
              ) : t('works.saveAsDraft')}
            </Button>
            <Button
              type="button"
              className="bg-gradient-to-r from-academy-blue-600 to-academy-blue-700 hover:from-academy-blue-700 hover:to-academy-blue-800 text-white"
              onClick={handleSubmitClick}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t('works.submitting')}
                </>
              ) : t('works.submitForReview')}
            </Button>
          </div>
        </div>
      </form>
      
      {/* 确认对话框 */}
      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <AlertCircle className="h-5 w-5" />
              {t('works.confirmSubmitTitle')}
            </DialogTitle>
            <DialogDescription>
              {t('works.confirmSubmitDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="bg-amber-50 p-4 rounded-md border border-amber-100 mb-4">
              <p className="text-amber-800 text-sm">
                <strong>{t('works.pleaseNote')}</strong> {t('works.submitWarning')}
              </p>
              <p className="text-amber-700 text-sm mt-2">
                {t('works.editAfterSubmitNote')}
              </p>
            </div>
            <p className="text-muted-foreground text-sm">
              {t('works.confirmSubmitQuestion')}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsConfirmDialogOpen(false)}>
              {t('works.cancel')}
            </Button>
            <Button 
              className="bg-amber-600 hover:bg-amber-700 text-white"
              onClick={(e) => {
                setIsConfirmDialogOpen(false);
                handleSubmit(e, 'submit');
              }}
            >
              {t('works.confirmSubmit')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}