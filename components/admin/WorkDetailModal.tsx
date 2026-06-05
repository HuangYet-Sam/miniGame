'use client';

import { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Edit3,
  Loader2,
  Upload,
  Trash2,
  Plus,
  Image as ImageIcon,
  Video,
  Save,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
  Users,
  Star
} from 'lucide-react';
import { toast } from 'sonner';
import { useCategories } from '@/hooks/useCategories';
import { useLanguage } from '@/lib/i18n/language-context';
import { useSystemConfig } from '@/hooks/useSystemConfig';
import { getTeamTypeChineseName, isInternalTeam } from '@/lib/teamTypeMapping';

interface Work {
  id: number;
  title: string;
  author: string;
  authorId: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  updatedAt: string;
  views: number;
  plays: number;
  coverImage: string;
  description: string;
  category: string;
  tech?: string;
  demoUrl?: string;
  videoUrl?: string;
  downloadUrl?: string;
  cloudUrl?: string;
  cloudType?: string;
  thirdPartyResources?: string;
  aiResources?: string;
  isActive?: boolean;
  authors?: Array<{
    name: string;
    role: string;
    teamType?: string;
    college?: string;
    className?: string;
  }>;
}

interface WorkDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  work: Work | null;
  onEditSuccess?: (updatedWork: Work) => void;
  readonly?: boolean;
  onReviewSuccess?: (workIds: number[], status: string) => void;
  isCreate?: boolean; // 新增：是否为创建模式
  onCreateSuccess?: (newWork: Work) => void; // 新增：创建成功回调
}

// 云盘类型选项
const CLOUD_TYPES = [
  { value: "baidu", label: "works.baiduyun" },
  { value: "aliyun", label: "works.aliyun" },
  { value: "weiyun", label: "works.weiyun" },
  { value: "other", label: "works.other" }
];

// 参与岗位方向选项
const ROLE_TYPES = [
  { value: "programmer", label: "account.programmer" },
  { value: "artist", label: "account.artist" },
  { value: "designer", label: "account.designer" },
  // 兼容中文值
  { value: "程序", label: "account.programmer" },
  { value: "美术", label: "account.artist" },
  { value: "策划", label: "account.designer" },
  { value: "planner", label: "account.designer" }
];

// 角色翻译映射
const ROLE_TRANSLATION_MAP: { [key: string]: string } = {
  'artist': '美术',
  'designer': '策划',
  'programmer': '程序',
  'planner': '策划',
  '程序': '程序',
  '美术': '美术',
  '策划': '策划'
};

export function WorkDetailModal({ 
  isOpen, 
  onClose, 
  work, 
  onEditSuccess, 
  readonly = false,
  onReviewSuccess,
  isCreate = false,
  onCreateSuccess
}: WorkDetailModalProps) {
  // 获取分类数据和翻译
  const { getCategoryOptions, categories, loading: categoriesLoading, error: categoriesError } = useCategories();
  const { t } = useLanguage();
  const { config: systemConfig } = useSystemConfig(false); // 禁用自动刷新
  
  // 备用分类数据（当API无法访问时使用）
  const fallbackCategories = [
    { value: 'shooting', label: '射击游戏' },
    { value: 'action', label: '动作游戏' },
    { value: 'casual', label: '休闲游戏' },
    { value: 'survival', label: '生存游戏' },
    { value: 'puzzle', label: '解谜游戏' },
    { value: 'story', label: '剧情游戏' },
    { value: 'simulation', label: '模拟游戏' },
    { value: 'strategy', label: '策略游戏' },
    { value: 'other', label: '其他' }
  ];
  
  // 如果分类加载失败或为空，使用备用数据
  const categoryOptions = categories.length > 0 
    ? getCategoryOptions().filter(option => option.value !== 'all')
    : fallbackCategories;
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    tech: "",
    demoUrl: "",
    videoUrl: "",
    downloadUrl: "",
    cloudUrl: "",
    cloudType: "",
    thirdPartyResources: "",
    aiResources: "",
    image: ""
  });
  
  const [teamMembers, setTeamMembers] = useState<Array<{
    name: string;
    role: string;
    teamType?: string;
    college?: string;
    className?: string;
  }>>([]);
  
  const [previewImage, setPreviewImage] = useState<string>('');
  const [previewVideo, setPreviewVideo] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [isGameUploading, setIsGameUploading] = useState(false);
  
  // 审核相关状态
  const [feedback, setFeedback] = useState('');
  const [reviewStatus, setReviewStatus] = useState<'approved' | 'rejected' | null>(null);
  const [isActive, setIsActive] = useState(true); // 新增：是否参与本期投票

  // 当审核状态变化时自动设置默认反馈
  const handleReviewStatusChange = (status: 'approved' | 'rejected') => {
    setReviewStatus(status);
    if (status === 'approved') {
      setFeedback('通过。');
    } else {
      setFeedback('');
    }
  };
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const gameFileInputRef = useRef<HTMLInputElement>(null);

  // 当work变化时更新表单数据
  useEffect(() => {
    if (work && !isCreate) {
      setFormData({
        title: work.title || "",
        description: work.description || "",
        category: work.category || "",
        tech: work.tech || "",
        demoUrl: work.demoUrl || "",
        videoUrl: work.videoUrl || "",
        downloadUrl: work.downloadUrl || "",
        cloudUrl: work.cloudUrl || "",
        cloudType: work.cloudType || "",
        thirdPartyResources: work.thirdPartyResources || "",
        aiResources: work.aiResources || "",
        image: work.coverImage || ""
      });
      
      if (work.coverImage) {
        setPreviewImage(work.coverImage);
      } else {
        setPreviewImage('');
      }
      if (work.videoUrl) {
        setPreviewVideo(work.videoUrl);
      } else {
        setPreviewVideo('');
      }
      
      if (work.authors && work.authors.length > 0) {
        const mappedMembers = work.authors.map((a: { name?: string; role?: string; teamType?: string; college?: string; className?: string }) => ({
          name: a.name || "",
          role: a.role || "",
          teamType: a.teamType || "",
          college: a.college || "",
          className: a.className || ""
        }));
        setTeamMembers(mappedMembers);
      } else {
        setTeamMembers([{ name: "", role: "", teamType: "" }]);
      }
    } else {
      // 创建模式或work为null时重置表单
      setFormData({
        title: "",
        description: "",
        category: "",
        tech: "",
        demoUrl: "",
        videoUrl: "",
        downloadUrl: "",
        cloudUrl: "",
        cloudType: "",
        thirdPartyResources: "",
        aiResources: "",
        image: ""
      });
      setTeamMembers([{ name: "", role: "", teamType: "" }]);
      setPreviewImage('');
      setPreviewVideo('');
      setFeedback('');
      setReviewStatus(null);
    }
  }, [work, isCreate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addTeamMember = () => {
    setTeamMembers(prev => [...prev, { name: "", role: "", teamType: "" }]);
  };

  const removeTeamMember = (index: number) => {
    setTeamMembers(prev => prev.filter((_, i) => i !== index));
  };

  const updateTeamMember = (index: number, field: string, value: string) => {
    setTeamMembers(prev => 
      prev.map((member, i) => 
        i === index ? { ...member, [field]: value } : member
      )
    );
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('请上传图片文件');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('图片大小不能超过5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    setIsUploading(true);

    try {
      const formDataUpload = new FormData();
      formDataUpload.append("file", file);

      const response = await fetch('/api/works/upload', {
        method: 'POST',
        body: formDataUpload
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '上传失败');
      }

      const data = await response.json();
      setFormData(prev => ({ ...prev, image: data.fileUrl }));
      toast.success('封面图上传成功');
    } catch (error) {
      console.error('上传失败:', error);
      toast.error(error instanceof Error ? error.message : '上传失败');
      // 保持当前预览图片，不要重置
    } finally {
      setIsUploading(false);
    }
  };

  const triggerVideoUpload = () => {
    videoInputRef.current?.click();
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      toast.error('请上传视频文件');
      return;
    }

    const maxVideoSize = systemConfig?.maxVideoSize || 500 * 1024 * 1024;
    if (file.size > maxVideoSize) {
      const maxSizeMB = Math.round(maxVideoSize / (1024 * 1024));
      toast.error(`视频大小不能超过${maxSizeMB}MB`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewVideo(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    setIsUploadingVideo(true);

    try {
      const formDataUpload = new FormData();
      formDataUpload.append("file", file);
      formDataUpload.append("fileType", "video");

      const response = await fetch('/api/works/upload', {
        method: 'POST',
        body: formDataUpload
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '上传失败');
      }

      const data = await response.json();
      setFormData(prev => ({ ...prev, videoUrl: data.fileUrl }));
      toast.success('视频上传成功');
    } catch (error) {
      console.error('视频上传失败:', error);
      toast.error(error instanceof Error ? error.message : '上传失败');
      // 保持当前预览视频，不要重置
    } finally {
      setIsUploadingVideo(false);
    }
  };

  const triggerGameFileUpload = () => {
    gameFileInputRef.current?.click();
  };

  const handleGameFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 500 * 1024 * 1024) {
      toast.error('游戏文件大小不能超过500MB');
      return;
    }
    
    setIsGameUploading(true);
    
    try {
      const formDataUpload = new FormData();
      formDataUpload.append("file", file);
      formDataUpload.append("fileType", "game");
      
      const response = await fetch('/api/works/upload', {
        method: 'POST',
        body: formDataUpload
      });
      
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || '上传失败');
      }
      
      const data = await response.json();
      
      setFormData(prev => ({ ...prev, downloadUrl: data.fileUrl }));
      toast.success('游戏文件上传成功');
    } catch (error) {
      console.error('游戏文件上传失败:', error);
      toast.error(error instanceof Error ? error.message : '上传失败');
    } finally {
      setIsGameUploading(false);
    }
  };

  // 审核功能
  const handleReview = async () => {
    if (!work || !reviewStatus) return;

    if (!feedback.trim()) {
      toast.error('请输入审核反馈');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/admin/works/${work.id}/review`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: reviewStatus,
          feedback: feedback.trim(),
          isActive: reviewStatus === 'approved' ? isActive : false
        }),
      });

      if (!response.ok) {
        throw new Error('审核失败');
      }

      const activeText = reviewStatus === 'approved' 
        ? (isActive ? '，已设为参与本期投票' : '，已设为不参与本期投票')
        : '';
      
      toast.success(`作品已${reviewStatus === 'approved' ? '通过' : '拒绝'}审核${activeText}`);
      onReviewSuccess?.([work.id], reviewStatus);
      handleClose();
    } catch (error) {
      console.error('审核失败:', error);
      toast.error(error instanceof Error ? error.message : '审核失败');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      toast.error('请输入作品标题');
      return;
    }

    if (!formData.description.trim()) {
      toast.error('请输入作品描述');
      return;
    }

    if (!formData.category) {
      toast.error('请选择作品分类');
      return;
    }

    const validMembers = teamMembers.filter(m => m.name.trim() && m.role.trim());
    if (validMembers.length === 0) {
      toast.error('请至少添加一位团队成员');
      return;
    }

    if (!formData.image) {
      toast.error('请上传作品封面图');
      return;
    }

    if (!formData.videoUrl) {
      toast.error('请上传宣传视频');
      return;
    }

    setIsSubmitting(true);

    try {
      const submitData = {
        ...formData,
        authors: validMembers
      };

      if (isCreate) {
        // 创建新作品
        const response = await fetch('/api/admin/works', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...submitData,
            coverImage: submitData.image // 确保字段名匹配
          }),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: '创建失败' }));
          throw new Error(errorData.error || '创建失败');
        }

        const result = await response.json();
        toast.success('作品创建成功');
        onCreateSuccess?.(result.work);
        handleClose();
      } else {
        // 更新现有作品
        if (!work) return;
        
        const response = await fetch(`/api/admin/works/${work.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(submitData),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({ error: '更新失败' }));
          throw new Error(errorData.error || '更新失败');
        }

        const result = await response.json();
        toast.success('作品信息更新成功');
        onEditSuccess?.(result.work);
        handleClose();
      }
    } catch (error) {
      console.error(isCreate ? '创建失败:' : '更新失败:', error);
      toast.error(error instanceof Error ? error.message : (isCreate ? '创建失败' : '更新失败'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      title: "",
      description: "",
      category: "",
      tech: "",
      demoUrl: "",
      videoUrl: "",
      downloadUrl: "",
      cloudUrl: "",
      cloudType: "",
      thirdPartyResources: "",
      aiResources: "",
      image: ""
    });
    setTeamMembers([{ name: "", role: "", teamType: "" }]);
    setPreviewImage('');
    setPreviewVideo('');
    setFeedback('');
    setReviewStatus(null);
    onClose();
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge className="bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 border-yellow-200 shadow-sm">
            <AlertTriangle className="w-3 h-3 mr-1" />
            待审核
          </Badge>
        );
      case 'approved':
        return (
          <Badge className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200 shadow-sm">
            <CheckCircle className="w-3 h-3 mr-1" />
            已通过
          </Badge>
        );
      case 'rejected':
        return (
          <Badge className="bg-gradient-to-r from-red-100 to-rose-100 text-red-800 border-red-200 shadow-sm">
            <XCircle className="w-3 h-3 mr-1" />
            已拒绝
          </Badge>
        );
      default:
        return null;
    }
  };

  if (!work && !isCreate) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-5xl max-h-[95vh] overflow-y-auto">
        <DialogHeader className="pb-4">
          <DialogTitle className="flex items-center gap-3 text-xl">
            <div className={`p-3 rounded-xl shadow-md ${
              readonly 
                ? 'bg-gradient-to-br from-blue-500 to-blue-600' 
                : isCreate 
                  ? 'bg-gradient-to-br from-green-500 to-green-600'
                  : 'bg-gradient-to-br from-purple-500 to-purple-600'
            }`}>
              {readonly ? (
                <CheckCircle className="h-6 w-6 text-white" />
              ) : isCreate ? (
                <Plus className="h-6 w-6 text-white" />
              ) : (
                <Edit3 className="h-6 w-6 text-white" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <span className="text-gray-900">
                  {readonly 
                    ? `🔍 审核作品：${work?.title || ''}` 
                    : isCreate 
                      ? '➕ 创建新作品'
                      : `✏️ 编辑作品：${work?.title || ''}`
                  }
                </span>
                {work && getStatusBadge(work.status)}
              </div>
              <DialogDescription className="text-gray-600 mt-1">
                {readonly 
                  ? '查看作品详细信息并进行审核操作' 
                  : isCreate
                    ? '填写作品的详细信息，提交后将创建新作品'
                    : '修改作品的详细信息，保存后将更新作品内容'
                }
              </DialogDescription>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* 基本信息卡片 */}
          <Card className="shadow-sm border-gray-200">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-100">
              <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                基本信息
              </CardTitle>
              <CardDescription>
                {readonly ? '查看作品的基本信息' : '修改作品的基本信息'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title">作品标题 <span className="text-red-500">*</span></Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="输入作品标题"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    readOnly={readonly}
                    className={readonly ? "bg-gray-50 border-gray-200" : ""}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="category">
                    作品分类 <span className="text-red-500">*</span>
                    {categoriesError && (
                      <span className="text-xs text-amber-600 ml-2">
                        (使用备用分类)
                      </span>
                    )}
                  </Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => handleSelectChange("category", value)}
                    disabled={readonly || categoriesLoading}
                  >
                    <SelectTrigger className={readonly ? "bg-gray-50 border-gray-200" : ""}>
                      <SelectValue placeholder={categoriesLoading ? "加载分类中..." : "选择分类"} />
                    </SelectTrigger>
                    <SelectContent>
                      {categoryOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {categoriesError && (
                    <p className="text-xs text-amber-600">
                      分类数据加载失败，正在使用备用分类选项
                    </p>
                  )}
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description">作品描述 <span className="text-red-500">*</span></Label>
                <Textarea
                  id="description"
                  name="description"
                  placeholder="详细描述您的作品，包括玩法、特色等"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={5}
                  required
                  readOnly={readonly}
                  className={readonly ? "bg-gray-50 border-gray-200" : ""}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="thirdPartyResources">第三方资源使用占比及来源</Label>
                <Textarea
                  id="thirdPartyResources"
                  name="thirdPartyResources"
                  placeholder="请详细说明使用的第三方资源占比及其来源，例如：美术资源30%（Asset Store），音效20%（Freesound.org）"
                  value={formData.thirdPartyResources}
                  onChange={handleInputChange}
                  rows={3}
                  readOnly={readonly}
                  className={readonly ? "bg-gray-50 border-gray-200" : ""}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="aiResources">AI资源使用占比及应用方式</Label>
                <Textarea
                  id="aiResources"
                  name="aiResources"
                  placeholder="请详细说明使用的AI生成资源占比及应用方式，例如：背景图15%（Midjourney生成后修改），对话10%（ChatGPT生成后人工编辑）"
                  value={formData.aiResources}
                  onChange={handleInputChange}
                  rows={3}
                  readOnly={readonly}
                  className={readonly ? "bg-gray-50 border-gray-200" : ""}
                />
              </div>
            </CardContent>
          </Card>
          
          {/* 封面图卡片 */}
          <Card className="shadow-sm border-gray-200">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-100">
              <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-blue-600" />
                封面图 <span className="text-red-500">*</span>
              </CardTitle>
              <CardDescription>
                {readonly ? '查看作品的封面图片' : '上传作品的封面图片（推荐尺寸：1280x720，宽高比16:9）'}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className={`flex flex-col items-center justify-center border-2 border-dashed ${readonly ? 'border-gray-200 bg-gray-50' : 'border-gray-300 hover:border-blue-500'} rounded-lg p-6 transition-colors`}>
                {previewImage ? (
                  <div className="relative w-full">
                    <div className="aspect-[16/9] rounded-lg overflow-hidden shadow-md bg-gray-100">
                      <img 
                        src={previewImage} 
                        alt="封面预览" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {!readonly && (
                      <div className="absolute bottom-4 right-4 flex gap-2">
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            setPreviewImage('');
                            setFormData(prev => ({ ...prev, image: "" }));
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          删除
                        </Button>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={triggerFileUpload}
                        >
                          <Upload className="h-4 w-4 mr-1" />
                          更换
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div 
                    className={`flex flex-col items-center justify-center py-10 ${readonly ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                    onClick={readonly ? undefined : triggerFileUpload}
                  >
                    <ImageIcon className="h-16 w-16 text-gray-400 mb-4" />
                    <p className="text-gray-600 mb-2">
                      {readonly ? '暂无封面图' : '点击或拖拽上传封面图'} <span className="text-red-500">*</span>
                    </p>
                    {!readonly && (
                      <>
                        <p className="text-gray-400 text-sm">推荐尺寸：1280x720（16:9），支持 JPG, PNG, WEBP, GIF, SVG (最大 5MB)</p>
                        <Button 
                          type="button" 
                          className="mt-4 bg-blue-600 hover:bg-blue-700"
                          disabled={isUploading}
                        >
                          {isUploading ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              上传中...
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4 mr-2" />
                              选择文件
                            </>
                          )}
                        </Button>
                      </>
                    )}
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
          <Card className="shadow-sm border-gray-200">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-100">
              <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                <Video className="h-5 w-5 text-blue-600" />
                宣传视频 <span className="text-red-500">*</span>
              </CardTitle>
              <CardDescription>
                {readonly ? '查看作品的宣传视频' : '上传作品的宣传视频（推荐时长：1-3分钟，最大50MB）'}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className={`flex flex-col items-center justify-center border-2 border-dashed ${readonly ? 'border-gray-200 bg-gray-50' : 'border-gray-300 hover:border-blue-500'} rounded-lg p-6 transition-colors`}>
                {previewVideo ? (
                  <div className="relative w-full">
                    <video 
                      src={previewVideo} 
                      controls
                      className="w-full h-64 object-contain rounded-md shadow-md"
                    />
                    {!readonly && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2"
                        onClick={() => {
                          setPreviewVideo('');
                          setFormData(prev => ({ ...prev, videoUrl: "" }));
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ) : (
                  <div 
                    className={`flex flex-col items-center justify-center py-10 ${readonly ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                    onClick={readonly ? undefined : triggerVideoUpload}
                  >
                    <Video className="h-16 w-16 text-gray-400 mb-4" />
                    <p className="text-gray-600 mb-2">
                      {readonly ? '暂无宣传视频' : '点击或拖拽上传宣传视频'} <span className="text-red-500">*</span>
                    </p>
                    {!readonly && (
                      <>
                        <p className="text-gray-400 text-sm">支持 MP4, WebM, OGG (最大 50MB)</p>
                        <Button 
                          type="button" 
                          className="mt-4 bg-blue-600 hover:bg-blue-700"
                          disabled={isUploadingVideo}
                        >
                          {isUploadingVideo ? (
                            <>
                              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                              上传中...
                            </>
                          ) : (
                            <>
                              <Upload className="h-4 w-4 mr-2" />
                              选择文件
                            </>
                          )}
                        </Button>
                      </>
                    )}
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
          <Card className="shadow-sm border-gray-200">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-100">
              <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                团队成员
              </CardTitle>
              <CardDescription>
                {readonly ? '查看参与开发的团队成员' : '添加参与开发的团队成员'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              {teamMembers.map((member, index) => (
                <div key={index} className="space-y-3 p-4 border border-gray-200 rounded-lg bg-gray-50/50">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-700 flex items-center gap-2">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                        成员 {index + 1}
                      </span>
                    </h4>
                    {!readonly && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeTeamMember(index)}
                        disabled={teamMembers.length === 1}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor={`member-name-${index}`}>姓名</Label>
                      <Input
                        id={`member-name-${index}`}
                        placeholder="成员姓名"
                        value={member.name}
                        onChange={(e) => updateTeamMember(index, "name", e.target.value)}
                        readOnly={readonly}
                        className={readonly ? "bg-gray-50 border-gray-200" : ""}
                      />
                    </div>
                    <div>
                      <Label htmlFor={`member-team-${index}`}>队伍类型</Label>
                      {readonly ? (
                        <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm">
                          {getTeamTypeChineseName(member.teamType)}
                        </div>
                      ) : (
                        <Select
                          value={member.teamType}
                          onValueChange={(value) => updateTeamMember(index, "teamType", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="选择队伍类型" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="华商校内队伍">华商校内队伍</SelectItem>
                            <SelectItem value="华商校外队伍">华商校外队伍</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  </div>
                  
                  {isInternalTeam(member.teamType) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor={`member-college-${index}`}>所在学院</Label>
                        {readonly ? (
                          <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm">
                            {member.college || "未填写"}
                          </div>
                        ) : (
                          <Input
                            id={`member-college-${index}`}
                            placeholder="例如：信息工程学院"
                            value={member.college || ""}
                            onChange={(e) => updateTeamMember(index, "college", e.target.value)}
                          />
                        )}
                      </div>
                      <div>
                        <Label htmlFor={`member-class-${index}`}>班级</Label>
                        {readonly ? (
                          <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm">
                            {member.className || "未填写"}
                          </div>
                        ) : (
                          <Input
                            id={`member-class-${index}`}
                            placeholder="例如：22级汉语言文学1班"
                            value={member.className || ""}
                            onChange={(e) => updateTeamMember(index, "className", e.target.value)}
                          />
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <Label htmlFor={`member-role-${index}`}>参与岗位方向</Label>
                    {readonly ? (
                      <div className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-sm">
                        {ROLE_TRANSLATION_MAP[member.role] || member.role || ""}
                      </div>
                    ) : (
                      <Select
                        value={member.role}
                        onValueChange={(value) => updateTeamMember(index, "role", value)}
                      >
                        <SelectTrigger>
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
                    )}
                  </div>
                </div>
              ))}
              
              {!readonly && (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={addTeamMember}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  添加团队成员
                </Button>
              )}
            </CardContent>
          </Card>
          
          {/* 链接资源卡片 */}
          <Card className="shadow-sm border-gray-200">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-100">
              <CardTitle className="text-lg text-gray-900 flex items-center gap-2">
                <Upload className="h-5 w-5 text-blue-600" />
                链接资源
              </CardTitle>
              <CardDescription>
                {readonly ? '查看作品相关的链接资源' : '添加作品相关的链接资源'}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <Label htmlFor="demoUrl">试玩链接</Label>
                <Input
                  id="demoUrl"
                  name="demoUrl"
                  placeholder="例如：https://example.com/play"
                  value={formData.demoUrl}
                  onChange={handleInputChange}
                  readOnly={readonly}
                  className={readonly ? "bg-gray-50 border-gray-200" : ""}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="downloadUrl">游戏包体上传</Label>
                <div className={`border-2 border-dashed ${readonly ? 'border-gray-200 bg-gray-50' : 'border-gray-300 hover:border-blue-500'} rounded-lg p-4 transition-colors`}>
                  {formData.downloadUrl ? (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="bg-blue-100 p-2 rounded-md mr-3">
                          <Upload className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 text-sm">
                            游戏文件已上传
                          </p>
                          <p className="text-gray-500 text-xs truncate max-w-xs">
                            {formData.downloadUrl.split('/').pop()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {readonly && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const link = document.createElement('a');
                              link.href = formData.downloadUrl;
                              link.download = formData.downloadUrl.split('/').pop() || 'game-file';
                              document.body.appendChild(link);
                              link.click();
                              document.body.removeChild(link);
                            }}
                          >
                            <Upload className="h-4 w-4 mr-1" />
                            下载
                          </Button>
                        )}
                        {!readonly && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setFormData(prev => ({ ...prev, downloadUrl: "" }))}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div 
                      className={`flex flex-col items-center justify-center py-4 ${readonly ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                      onClick={readonly ? undefined : triggerGameFileUpload}
                    >
                      <Upload className="h-8 w-8 text-gray-400 mb-2" />
                      <p className="text-gray-600 text-sm mb-1">
                        {readonly ? '暂无游戏文件' : '点击或拖拽上传游戏文件'}
                      </p>
                      {!readonly && (
                        <>
                          <p className="text-gray-400 text-xs">支持 ZIP, RAR, 7Z, TAR, GZ, EXE, DMG, APK 等压缩文件 (最大 500MB)</p>
                          <Button 
                            type="button" 
                            variant="outline"
                            className="mt-3"
                            disabled={isGameUploading}
                          >
                            {isGameUploading ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                上传中...
                              </>
                            ) : (
                              <>
                                <Upload className="h-4 w-4 mr-2" />
                                选择文件
                              </>
                            )}
                          </Button>
                        </>
                      )}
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
                  <Label htmlFor="cloudUrl">云盘链接</Label>
                  <Input
                    id="cloudUrl"
                    name="cloudUrl"
                    placeholder="例如：https://pan.baidu.com/s/xxx"
                    value={formData.cloudUrl}
                    onChange={handleInputChange}
                    readOnly={readonly}
                    className={readonly ? "bg-gray-50 border-gray-200" : ""}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="cloudType">{t('works.cloudType')}</Label>
                  <Select
                    value={formData.cloudType}
                    onValueChange={(value) => handleSelectChange("cloudType", value)}
                    disabled={readonly}
                  >
                    <SelectTrigger className={readonly ? "bg-gray-50 border-gray-200" : ""}>
                      <SelectValue placeholder={t('works.selectCloudType')} />
                    </SelectTrigger>
                    <SelectContent>
                      {CLOUD_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {t(type.label)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 审核功能区域 - 只在只读模式下显示 */}
        {readonly && !isCreate && (
          <Card className="shadow-md border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardHeader className="bg-gradient-to-r from-blue-100 to-indigo-100 border-b border-blue-200">
              <CardTitle className="text-lg text-blue-900 flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-blue-600" />
                审核操作
              </CardTitle>
              <CardDescription className="text-blue-700">
                对作品进行审核并提供反馈意见
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <Label htmlFor="feedback">审核反馈 <span className="text-red-500">*</span></Label>
                <Textarea
                  id="feedback"
                  placeholder="请输入审核意见和建议..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={4}
                  required
                  className="border-blue-200 focus:border-blue-400"
                />
              </div>
              
              <div className="space-y-2">
                <Label>审核结果 <span className="text-red-500">*</span></Label>
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant={reviewStatus === 'approved' ? 'default' : 'outline'}
                    onClick={() => handleReviewStatusChange('approved')}
                    className={reviewStatus === 'approved' 
                      ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-md' 
                      : 'border-green-200 text-green-600 hover:bg-green-50 hover:border-green-300'
                    }
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    通过审核
                  </Button>
                  
                  <Button
                    type="button"
                    variant={reviewStatus === 'rejected' ? 'default' : 'outline'}
                    onClick={() => handleReviewStatusChange('rejected')}
                    className={reviewStatus === 'rejected' 
                      ? 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white shadow-md' 
                      : 'border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300'
                    }
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    拒绝审核
                  </Button>
                </div>
              </div>
              
              {/* 投票参与设置 - 只在通过时显示 */}
              {reviewStatus === 'approved' && (
                <div className="space-y-3 p-4 bg-white rounded-lg border border-green-200">
                  <Label className="text-sm font-medium text-green-800">
                    <Star className="h-4 w-4 inline mr-1" />
                    投票参与设置
                  </Label>
                  <div className="flex items-center space-x-3">
                    <Checkbox
                      id="isActive"
                      checked={isActive}
                      onCheckedChange={(checked) => setIsActive(checked as boolean)}
                      className="border-green-300 data-[state=checked]:bg-green-600 data-[state=checked]:border-green-600"
                    />
                    <Label 
                      htmlFor="isActive" 
                      className="text-sm text-green-700 cursor-pointer"
                    >
                      作品参与本期投票（默认参加）
                    </Label>
                  </div>
                  <p className="text-xs text-green-600 ml-6">
                    选中后，通过审核的作品将参与本期投票活动；取消选中则作品仅通过审核但不参与投票
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <DialogFooter className="gap-3 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
            className="px-6"
          >
            取消
          </Button>
          
          {readonly ? (
            <Button
              onClick={handleReview}
              disabled={isSubmitting || !reviewStatus || !feedback.trim()}
              className={`px-6 shadow-md ${
                reviewStatus === 'approved' 
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700' 
                  : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  提交中...
                </>
              ) : (
                <>
                  {reviewStatus === 'approved' ? (
                    <CheckCircle className="h-4 w-4 mr-2" />
                  ) : (
                    <XCircle className="h-4 w-4 mr-2" />
                  )}
                  确认{reviewStatus === 'approved' ? '通过' : '拒绝'}
                  {reviewStatus === 'approved' && (
                    <span className="ml-1 text-xs opacity-90">
                      {isActive ? '并参与投票' : '不参与投票'}
                    </span>
                  )}
                </>
              )}
            </Button>
          ) : (
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className={`px-6 shadow-md ${
                isCreate 
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
                  : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700'
              }`}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {isCreate ? '创建中...' : '保存中...'}
                </>
              ) : (
                <>
                  {isCreate ? (
                    <Plus className="h-4 w-4 mr-2" />
                  ) : (
                    <Save className="h-4 w-4 mr-2" />
                  )}
                  {isCreate ? '创建作品' : '保存修改'}
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}