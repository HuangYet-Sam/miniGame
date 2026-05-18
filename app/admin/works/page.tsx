'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/i18n/language-context';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Search, 
  Filter, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  FileText,
  RefreshCw,
  Plus,
  ArrowUpDown,
  Activity,
  Edit3,
  Trash2,
  MoreHorizontal,
  ClipboardCheck,
  Settings,
  Save,
  Upload,
  Tags,
  GripVertical,
  RotateCcw
} from 'lucide-react';

import { Skeleton } from '@/components/ui/skeleton';
import { TableSkeleton } from '@/components/admin/TableSkeleton';

import { WorkDetailModal } from '@/components/admin/WorkDetailModal';
import { BatchReviewModal } from '@/components/admin/BatchReviewModal';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useCategories, Category } from '@/hooks/useCategories';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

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

interface SystemConfig {
  enableWorkSubmission: boolean;
  enableRegistration: boolean;
}

export default function WorksPage() {
  const { fetchWithLocale } = useLanguage();
  const [works, setWorks] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalWorks, setTotalWorks] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  
  // 统计数据
  const [workStats, setWorkStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });
  const [categoryStats, setCategoryStats] = useState<Array<{category: string, _count: number}>>([]);
  const [statusStats, setStatusStats] = useState<Array<{status: string, _count: number}>>([]);
  
  // 选择状态
  const [selectedWorks, setSelectedWorks] = useState<number[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  
  // 弹窗状态
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedWorksForModal, setSelectedWorksForModal] = useState<Work[]>([]);
  const [isReviewMode, setIsReviewMode] = useState(false);
  const [isCreateMode, setIsCreateMode] = useState(false);
  
  // 系统配置状态
  const [systemConfig, setSystemConfig] = useState<SystemConfig>({
    enableWorkSubmission: false,
    enableRegistration: false
  });
  
  // 分类管理状态
  const { 
    categories, 
    loading: categoriesLoading, 
    updateCategories, 
    resetToDefault,
    getCategoryName 
  } = useCategories();
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategories, setEditingCategories] = useState<Category[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  
  // 确认对话框状态
  const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; id: number | null }>({ open: false, id: null });
  const [resetCategoryConfirm, setResetCategoryConfirm] = useState(false);
  
  useEffect(() => {
    fetchWorks();
    fetchSystemConfig();
  }, [searchTerm, statusFilter, categoryFilter, sortBy, sortOrder, currentPage]);
  
  useEffect(() => {
    if (categories.length > 0) {
      setEditingCategories([...categories]);
    }
  }, [categories]);
  
  const fetchWorks = async () => {
    setLoading(true);
    try {
      const data = await fetchWithLocale<any>(
        `/api/admin/works?page=${currentPage}&search=${searchTerm}&status=${statusFilter}&category=${categoryFilter}&sortBy=${sortBy}&sortOrder=${sortOrder}`
      );
      console.log('作品列表API返回数据:', data);
      if (data.works && data.works.length > 0) {
        console.log('第一个作品的authors数据:', data.works[0].authors);
        data.works.forEach((work: any, index: number) => {
          if (work.authors) {
            console.log(`作品${index + 1} "${work.title}" 的authors:`, work.authors);
            work.authors.forEach((author: any, authorIndex: number) => {
              console.log(`  作者${authorIndex + 1}: 姓名="${author.name}", 岗位="${author.role}" (类型: ${typeof author.role})`);
            });
          }
        });
      }
      setWorks(data.works);
      setTotalPages(data.pagination?.totalPages || Math.ceil(data.total / 10));
      setTotalWorks(data.pagination?.total || data.total);
      
      // 更新统计数据
      if (data.stats) {
        // 计算状态统计 - 使用全部数据的统计
        const statusCounts = {
          total: data.stats.totalAll || 0, // 使用全部数据的总数
          pending: 0,
          approved: 0,
          rejected: 0
        };
        
        // 处理状态统计，确保所有状态都有值
        if (data.stats.statuses) {
          data.stats.statuses.forEach((stat: any) => {
            if (stat.status === 'pending') {
              statusCounts.pending = stat._count;
            } else if (stat.status === 'approved') {
              statusCounts.approved = stat._count;
            } else if (stat.status === 'rejected') {
              statusCounts.rejected = stat._count;
            }
          });
        }
        
        // 验证总数是否正确
        const calculatedTotal = statusCounts.pending + statusCounts.approved + statusCounts.rejected;
        if (calculatedTotal !== statusCounts.total) {
          console.warn('统计数据不一致:', {
            总数: statusCounts.total,
            计算总数: calculatedTotal,
            待审核: statusCounts.pending,
            已通过: statusCounts.approved,
            已拒绝: statusCounts.rejected,
            原始状态数据: data.stats.statuses
          });
        }
        
        setWorkStats(statusCounts);
        setCategoryStats(data.stats.categories || []);
        setStatusStats(data.stats.statuses || []);
      }
    } catch (error) {
      console.error('作品列表获取错误:', error);
      // toast.error('获取作品列表失败');
    } finally {
      setLoading(false);
    }
  };
  
  const fetchSystemConfig = async () => {
    try {
      const data = await fetchWithLocale<any>('/api/admin/settings/system');
      if (data.success) {
        setSystemConfig({
          enableWorkSubmission: data.data.enableWorkSubmission,
          enableRegistration: data.data.enableRegistration
        });
      }
    } catch (error) {
      console.error('获取系统配置失败:', error);
    }
  };
  
  const saveSystemConfig = async () => {
    try {
      await fetchWithLocale<any>('/api/admin/settings/system', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          enableWorkSubmission: systemConfig.enableWorkSubmission,
          enableRegistration: systemConfig.enableRegistration
        }),
      });
      
      toast.success('系统配置已保存');
    } catch (error) {
      console.error('保存系统配置错误:', error);
      toast.error('保存失败，请重试');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchWorks();
      toast.success('数据已刷新');
    } catch (error) {
      console.error('刷新数据失败:', error);
      toast.error('刷新数据失败');
    } finally {
      setRefreshing(false);
    }
  };
  
  // 选择功能
  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      setSelectedWorks(works.map(w => w.id));
    } else {
      setSelectedWorks([]);
    }
  };

  const handleSelectWork = (workId: number, checked: boolean) => {
    if (checked) {
      setSelectedWorks(prev => [...prev, workId]);
    } else {
      setSelectedWorks(prev => prev.filter(id => id !== workId));
      setSelectAll(false);
    }
  };

  // 弹窗操作
  const openReviewModal = (workIds?: number[]) => {
    const targetWorks = workIds 
      ? works.filter(w => workIds.includes(w.id))
      : works.filter(w => selectedWorks.includes(w.id));
    
    if (targetWorks.length === 0) {
      toast.error('请选择要审核的作品');
      return;
    }
    
    if (targetWorks.length === 1) {
      // 单个审核使用EditModal的readonly模式
      setSelectedWorksForModal(targetWorks);
      setIsReviewMode(true);
      setEditModalOpen(true);
    } else {
      // 批量审核使用原来的ReviewModal
      setSelectedWorksForModal(targetWorks);
      setReviewModalOpen(true);
    }
  };

  const openEditModal = (work: Work) => {
    setSelectedWorksForModal([work]);
    setIsReviewMode(false);
    setIsCreateMode(false);
    setEditModalOpen(true);
  };

  const openCreateModal = () => {
    setSelectedWorksForModal([]);
    setIsReviewMode(false);
    setIsCreateMode(true);
    setEditModalOpen(true);
  };

  // 审核成功回调
  const handleReviewSuccess = (workIds: number[], status: string) => {
    setWorks(prevWorks => 
      prevWorks.map(work => 
        workIds.includes(work.id) ? { ...work, status: status as any } : work
      )
    );
    setSelectedWorks([]);
    setSelectAll(false);
    
    // 更新统计数据
    setWorkStats(prevStats => {
      const newStats = { ...prevStats };
      workIds.forEach(() => {
        if (status === 'approved') {
          newStats.pending = Math.max(0, newStats.pending - 1);
          newStats.approved = newStats.approved + 1;
        } else if (status === 'rejected') {
          newStats.pending = Math.max(0, newStats.pending - 1);
          newStats.rejected = newStats.rejected + 1;
        }
      });
      return newStats;
    });
  };

  // 编辑成功回调
  const handleEditSuccess = (updatedWork: Work) => {
    setWorks(prevWorks => 
      prevWorks.map(work => 
        work.id === updatedWork.id ? { ...updatedWork, ...work } : work
      )
    );
  };

  // 创建成功回调
  const handleCreateSuccess = (newWork: Work) => {
    setWorks(prevWorks => [newWork, ...prevWorks]);
    // 只有在显示全部数据时才更新totalWorks
    if (statusFilter === 'all' && categoryFilter === 'all' && !searchTerm) {
      setTotalWorks(prev => prev + 1);
    }
    
    // 更新统计数据
    setWorkStats(prevStats => ({
      ...prevStats,
      total: prevStats.total + 1,
      pending: prevStats.pending + 1 // 新作品默认是待审核状态
    }));
  };

  // 删除作品
  const handleDeleteWork = async (workId: number) => {
    // 找到要删除的作品以获取其状态
    const workToDelete = works.find(work => work.id === workId);
    
    try {
      // fetchWithLocale 会自动处理响应状态，如果失败会抛出错误
      await fetchWithLocale<any>(`/api/admin/works/${workId}`, {
        method: 'DELETE',
      });

      setWorks(prevWorks => prevWorks.filter(work => work.id !== workId));
      // 只有在显示全部数据时才更新totalWorks
      if (statusFilter === 'all' && categoryFilter === 'all' && !searchTerm) {
        setTotalWorks(prev => prev - 1);
      }
      
      // 更新统计数据
      if (workToDelete) {
        setWorkStats(prevStats => ({
          ...prevStats,
          total: prevStats.total - 1,
          [workToDelete.status]: Math.max(0, prevStats[workToDelete.status as keyof typeof prevStats] - 1)
        }));
      }
      
      toast.success('作品已删除');
    } catch (error) {
      console.error('删除作品失败:', error);
      toast.error('删除作品失败');
    }
  };
  
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <Badge className="bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 border-yellow-200 shadow-sm">
            <AlertCircle className="w-3 h-3 mr-1" />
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
        return <Badge variant="outline">未知</Badge>;
    }
  };

  // 获取分类筛选选项
  const getCategoryOptions = () => {
    const allCategories = ['all', ...categoryStats.map(stat => stat.category)];
    return allCategories.map(category => ({
      value: category,
      label: category === 'all' ? '✨ 全部分类' : `🎮 ${getCategoryName(category)}`,
      count: category === 'all' ? workStats.total : categoryStats.find(s => s.category === category)?._count || 0
    }));
  };
  
  // 分类管理功能
  const handleCategoryEdit = (index: number, field: keyof Category, value: string | number) => {
    const newCategories = [...editingCategories];
    newCategories[index] = { ...newCategories[index], [field]: value };
    setEditingCategories(newCategories);
  };
  
  const handleAddCategory = () => {
    const newCategory: Category = {
      key: `category_${Date.now()}`,
      label: '新分类',
      labelEn: 'New Category',
      order: editingCategories.length
    };
    setEditingCategories([...editingCategories, newCategory]);
  };
  
  const handleRemoveCategory = (index: number) => {
    if (editingCategories[index].key === 'all') {
      toast.error('不能删除"全部分类"选项');
      return;
    }
    const newCategories = editingCategories.filter((_, i) => i !== index);
    // 重新排序
    newCategories.forEach((cat, i) => {
      cat.order = i;
    });
    setEditingCategories(newCategories);
  };
  
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };
  
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    
    const newCategories = [...editingCategories];
    const draggedItem = newCategories[draggedIndex];
    newCategories.splice(draggedIndex, 1);
    newCategories.splice(index, 0, draggedItem);
    
    // 重新排序
    newCategories.forEach((cat, i) => {
      cat.order = i;
    });
    
    setEditingCategories(newCategories);
    setDraggedIndex(index);
  };
  
  const handleDragEnd = () => {
    setDraggedIndex(null);
  };
  
  const handleSaveCategories = async () => {
    // 验证分类数据
    const hasEmptyKey = editingCategories.some(cat => !cat.key.trim());
    const hasEmptyLabel = editingCategories.some(cat => !cat.label.trim() || !cat.labelEn.trim());
    const hasDuplicateKey = new Set(editingCategories.map(cat => cat.key)).size !== editingCategories.length;
    
    if (hasEmptyKey || hasEmptyLabel) {
      toast.error('分类的标识符和名称不能为空');
      return;
    }
    
    if (hasDuplicateKey) {
      toast.error('分类标识符不能重复');
      return;
    }
    
    const success = await updateCategories(editingCategories);
    if (success) {
      toast.success('分类配置已保存');
      setCategoryModalOpen(false);
      // 刷新作品列表以更新分类统计
      fetchWorks();
    }
  };
  
  const handleResetCategories = async () => {
    setResetCategoryConfirm(false);
    
    const success = await resetToDefault();
    if (success) {
      toast.success('已重置为默认分类配置');
      setCategoryModalOpen(false);
      fetchWorks();
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* 现代化顶部横幅 */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 px-8 py-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <FileText className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">作品管理中心</h1>
              <p className="text-blue-100 mt-1">Works Management Center - 高效的审核与修改平台</p>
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
            <Dialog open={categoryModalOpen} onOpenChange={setCategoryModalOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline"
                  className="bg-white/10 border-white/30 text-white hover:bg-white/20"
                >
                  <Tags className="h-4 w-4 mr-2" />
                  分类管理
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="flex items-center">
                    <Tags className="h-5 w-5 mr-2" />
                    作品分类管理
                  </DialogTitle>
                  <DialogDescription>
                    管理作品分类配置，这些分类将在前端展示和投票页面中使用
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-muted-foreground">
                      拖拽分类项可以调整显示顺序
                    </div>
                    <div className="flex space-x-2">
                      <Button 
                        onClick={() => setResetCategoryConfirm(true)}
                        variant="outline"
                        size="sm"
                        className="text-orange-600 border-orange-200 hover:bg-orange-50"
                      >
                        <RotateCcw className="h-4 w-4 mr-1" />
                        重置默认
                      </Button>
                      <Button 
                        onClick={handleAddCategory}
                        size="sm"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        添加分类
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    {editingCategories.map((category, index) => (
                      <div 
                        key={category.key}
                        draggable={category.key !== 'all'}
                        onDragStart={() => handleDragStart(index)}
                        onDragOver={(e) => handleDragOver(e, index)}
                        onDragEnd={handleDragEnd}
                        className={cn(
                          "flex items-center space-x-3 p-3 border rounded-lg bg-muted",
                          category.key !== 'all' && "cursor-move hover:bg-muted",
                          draggedIndex === index && "opacity-50"
                        )}
                      >
                        {category.key !== 'all' && (
                          <GripVertical className="h-4 w-4 text-muted-foreground" />
                        )}
                        
                        <div className="flex-1 grid grid-cols-4 gap-3">
                          <div>
                            <Label className="text-xs text-muted-foreground">标识符</Label>
                            <Input
                              value={category.key}
                              onChange={(e) => handleCategoryEdit(index, 'key', e.target.value)}
                              disabled={category.key === 'all'}
                              className="mt-1"
                              placeholder="category_key"
                            />
                          </div>
                          
                          <div>
                            <Label className="text-xs text-muted-foreground">中文名称</Label>
                            <Input
                              value={category.label}
                              onChange={(e) => handleCategoryEdit(index, 'label', e.target.value)}
                              disabled={category.key === 'all'}
                              className="mt-1"
                              placeholder="分类名称"
                            />
                          </div>
                          
                          <div>
                            <Label className="text-xs text-muted-foreground">英文名称</Label>
                            <Input
                              value={category.labelEn}
                              onChange={(e) => handleCategoryEdit(index, 'labelEn', e.target.value)}
                              disabled={category.key === 'all'}
                              className="mt-1"
                              placeholder="Category Name"
                            />
                          </div>
                          
                          <div>
                            <Label className="text-xs text-muted-foreground">排序</Label>
                            <Input
                              type="number"
                              value={category.order}
                              onChange={(e) => handleCategoryEdit(index, 'order', parseInt(e.target.value) || 0)}
                              disabled={category.key === 'all'}
                              className="mt-1"
                            />
                          </div>
                        </div>
                        
                        {category.key !== 'all' && (
                          <Button
                            onClick={() => handleRemoveCategory(index)}
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex justify-end space-x-2 pt-4 border-t">
                    <Button 
                      onClick={() => setCategoryModalOpen(false)}
                      variant="outline"
                    >
                      取消
                    </Button>
                    <Button 
                      onClick={handleSaveCategories}
                      disabled={categoriesLoading}
                    >
                      <Save className="h-4 w-4 mr-2" />
                      保存配置
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            
            <Button 
              onClick={openCreateModal}
              className="bg-white text-blue-600 hover:bg-blue-50 shadow-lg"
            >
              <Plus className="h-4 w-4 mr-2" />
              添加作品
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* 系统级作品提交功能开关 */}
        <Card className="bg-card shadow-lg border-0 overflow-hidden mb-6">
          <CardHeader className="bg-gradient-to-r from-orange-50 to-red-50 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 bg-orange-500 rounded-lg mr-3 shadow-lg">
                  <Upload className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                    📤 系统级作品提交功能
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    控制整个系统的作品提交功能，关闭后作品上传API将被禁用
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Switch
                  checked={systemConfig.enableWorkSubmission}
                  onCheckedChange={(checked) => 
                    setSystemConfig({ ...systemConfig, enableWorkSubmission: checked })
                  }
                  className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-orange-500 data-[state=checked]:to-red-500"
                />
                <Button 
                  onClick={saveSystemConfig}
                  variant="outline"
                  size="sm"
                  className="border-orange-200 text-orange-600 hover:bg-orange-50"
                >
                  <Save className="mr-2 h-3 w-3" />
                  保存配置
                </Button>
              </div>
            </div>
            {!systemConfig.enableWorkSubmission && (
              <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  ⚠️ 系统级作品提交功能已关闭，用户无法通过前端页面提交新作品
                </p>
              </div>
            )}
          </CardHeader>
        </Card>

        {/* 统计概览卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {loading && (
            <>
              {[...Array(4)].map((_, index) => (
                <Card key={index} className="bg-card border-0 shadow-lg">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <Skeleton className="h-4 w-20 mb-2" />
                        <Skeleton className="h-8 w-16 mb-1" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                      <Skeleton className="h-14 w-14 rounded-xl" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </>
          )}
          
          {!loading && (
            <>
              <Card 
                className="bg-card border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                onClick={() => {
                  setStatusFilter('all');
                  setCategoryFilter('all');
                  setSearchTerm('');
                  setCurrentPage(1);
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">作品总数</p>
                      <p className="text-3xl font-bold text-foreground">{workStats.total}</p>
                      <p className="text-xs text-muted-foreground mt-1">平台总作品数</p>
                      {workStats.total > 0 && (
                        <div className="flex items-center mt-2 text-xs text-blue-600">
                          <span>点击查看全部</span>
                        </div>
                      )}
                    </div>
                    <div className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md">
                      <FileText className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="bg-card border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                onClick={() => {
                  setStatusFilter('pending');
                  setCategoryFilter('all');
                  setCurrentPage(1);
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">待审核</p>
                      <p className="text-3xl font-bold text-yellow-600">{workStats.pending}</p>
                      <p className="text-xs text-muted-foreground mt-1">等待处理</p>
                      {workStats.pending > 0 && (
                        <div className="flex items-center mt-2 text-xs text-yellow-600">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          <span>需要审核</span>
                        </div>
                      )}
                    </div>
                    <div className="p-4 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl shadow-md">
                      <AlertCircle className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="bg-card border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                onClick={() => {
                  setStatusFilter('approved');
                  setCategoryFilter('all');
                  setCurrentPage(1);
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">已通过</p>
                      <p className="text-3xl font-bold text-green-600">{workStats.approved}</p>
                      <p className="text-xs text-muted-foreground mt-1">审核通过</p>
                      {workStats.approved > 0 && (
                        <div className="flex items-center mt-2 text-xs text-green-600">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          <span>可以投票</span>
                        </div>
                      )}
                    </div>
                    <div className="p-4 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl shadow-md">
                      <CheckCircle className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card 
                className="bg-card border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                onClick={() => {
                  setStatusFilter('rejected');
                  setCategoryFilter('all');
                  setCurrentPage(1);
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">已拒绝</p>
                      <p className="text-3xl font-bold text-red-600">{workStats.rejected}</p>
                      <p className="text-xs text-muted-foreground mt-1">审核拒绝</p>
                      {workStats.rejected > 0 && (
                        <div className="flex items-center mt-2 text-xs text-red-600">
                          <XCircle className="h-3 w-3 mr-1" />
                          <span>需要改进</span>
                        </div>
                      )}
                    </div>
                    <div className="p-4 bg-gradient-to-br from-red-500 to-rose-500 rounded-xl shadow-md">
                      <XCircle className="h-6 w-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* 快速操作工具栏 */}
        {workStats.pending > 0 && (
          <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200 mb-6">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-yellow-800">待审核提醒</h3>
                    <p className="text-sm text-yellow-700">
                      当前有 <span className="font-bold">{workStats.pending}</span> 个作品等待审核
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      setStatusFilter('pending');
                      setCategoryFilter('all');
                      setCurrentPage(1);
                    }}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    立即审核
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 主要内容区域 */}
        <Card className="bg-card shadow-lg border-0 overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 pb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg mr-3 shadow-lg">
                  <FileText className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                    🎮 作品列表管理
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    便捷的审核与修改操作平台
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <Badge 
                  variant="outline" 
                  className="text-purple-600 border-purple-200 bg-purple-50 font-bold px-3 py-1"
                >
                  共 {totalWorks} 个作品
                </Badge>
                
                {/* 筛选状态显示 */}
                {(statusFilter !== 'all' || categoryFilter !== 'all' || searchTerm) && (
                  <div className="flex items-center gap-2">
                    {statusFilter !== 'all' && (
                      <Badge variant="secondary" className="text-xs">
                        状态: {statusFilter === 'pending' ? '待审核' : statusFilter === 'approved' ? '已通过' : '已拒绝'}
                      </Badge>
                    )}
                    {categoryFilter !== 'all' && (
                      <Badge variant="secondary" className="text-xs">
                        分类: {getCategoryName(categoryFilter)}
                      </Badge>
                    )}
                    {searchTerm && (
                      <Badge variant="secondary" className="text-xs">
                        搜索: {searchTerm}
                      </Badge>
                    )}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setStatusFilter('all');
                        setCategoryFilter('all');
                        setSearchTerm('');
                        setCurrentPage(1);
                      }}
                      className="h-6 px-2 text-xs"
                    >
                      清除筛选
                    </Button>
                  </div>
                )}
                
                {selectedWorks.length > 0 && (
                  <Badge 
                    variant="outline" 
                    className="text-blue-600 border-blue-200 bg-blue-50 font-bold px-3 py-1"
                  >
                    已选择 {selectedWorks.length} 个
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {/* 搜索和筛选区域 */}
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6 mb-6 border border-gray-100">
              <div className="flex flex-col md:flex-row gap-4 mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="🔍 搜索作品标题或作者..."
                    className="pl-10 bg-card border-border shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="flex gap-3 flex-wrap">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[180px] bg-card border-border shadow-sm">
                      <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="状态筛选" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">✨ 全部状态 ({workStats.total})</SelectItem>
                      <SelectItem value="pending">⏳ 待审核 ({workStats.pending})</SelectItem>
                      <SelectItem value="approved">✅ 已通过 ({workStats.approved})</SelectItem>
                      <SelectItem value="rejected">❌ 已拒绝 ({workStats.rejected})</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-[180px] bg-card border-border shadow-sm">
                      <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="分类筛选" />
                    </SelectTrigger>
                    <SelectContent>
                      {getCategoryOptions().map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label} ({option.count})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[180px] bg-card border-border shadow-sm">
                      <ArrowUpDown className="mr-2 h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="排序方式" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="createdAt">📅 提交时间</SelectItem>
                      <SelectItem value="title">📝 作品标题</SelectItem>
                      <SelectItem value="views">👁️ 浏览量</SelectItem>
                      <SelectItem value="plays">🎮 游玩次数</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Button 
                    variant="outline" 
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="bg-card border-border shadow-sm hover:bg-muted"
                  >
                    {sortOrder === 'asc' ? '⬆️ 升序' : '⬇️ 降序'}
                  </Button>
                </div>
              </div>

              {/* 批量操作按钮 */}
              {selectedWorks.length > 0 && (
                <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-center gap-2 text-blue-700 font-medium">
                    <ClipboardCheck className="h-4 w-4" />
                    已选择 {selectedWorks.length} 个作品
                  </div>
                  <div className="flex gap-2 ml-auto">
                    <Button
                      size="sm"
                      onClick={() => openReviewModal()}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <CheckCircle className="h-4 w-4 mr-1" />
                      批量审核
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelectedWorks([]);
                        setSelectAll(false);
                      }}
                    >
                      取消选择
                    </Button>
                  </div>
                </div>
              )}
            </div>
            
            {/* 表格区域 */}
            <div className="rounded-xl border border-border overflow-hidden shadow-sm">
              <Table>
                <TableHeader className="bg-gradient-to-r from-gray-50 to-blue-50">
                  <TableRow className="border-border">
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectAll}
                        onCheckedChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead className="font-semibold text-foreground">ID</TableHead>
                    <TableHead className="font-semibold text-foreground">封面</TableHead>
                    <TableHead className="font-semibold text-foreground">作品标题</TableHead>
                    <TableHead className="font-semibold text-foreground">作者</TableHead>
                    <TableHead className="font-semibold text-foreground">状态</TableHead>
                    <TableHead className="font-semibold text-foreground">提交时间</TableHead>
                    <TableHead className="font-semibold text-foreground">数据统计</TableHead>
                    <TableHead className="text-center font-semibold text-foreground w-32">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="bg-card">
                  {loading ? (
                    <TableSkeleton 
                      rowCount={5} 
                      columnCount={9} 
                      cellWidths={['w-4', 'w-8', 'w-12', 'w-40', 'w-20', 'w-16', 'w-24', 'w-16', 'w-32']} 
                    />
                  ) : works.length > 0 ? (
                    works.map((work, index) => (
                      <TableRow 
                        key={work.id} 
                        className={cn(
                          "border-gray-100 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200",
                          index % 2 === 0 ? "bg-card" : "bg-muted/50",
                          selectedWorks.includes(work.id) && "bg-blue-50 border-blue-200"
                        )}
                      >
                        <TableCell>
                          <Checkbox
                            checked={selectedWorks.includes(work.id)}
                            onCheckedChange={(checked) => handleSelectWork(work.id, checked as boolean)}
                          />
                        </TableCell>
                        <TableCell className="font-medium text-foreground">#{work.id}</TableCell>
                        <TableCell>
                          <div className="h-12 w-12 rounded-lg overflow-hidden shadow-md ring-2 ring-gray-100">
                            <img 
                              src={work.coverImage || '/images/works/default-cover.svg'} 
                              alt={work.title}
                              className="h-full w-full object-cover hover:scale-110 transition-transform duration-200"
                            />
                          </div>
                        </TableCell>
                        <TableCell className="font-medium text-foreground max-w-xs">
                          <div className="truncate" title={work.title}>
                            {work.title}
                          </div>
                        </TableCell>
                        <TableCell className="text-foreground">{work.author}</TableCell>
                        <TableCell>{getStatusBadge(work.status)}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(work.createdAt).toLocaleDateString('zh-CN')}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1 text-sm">
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                              👁️ {work.views || 0}
                            </span>
                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs font-medium">
                              🎮 {work.plays || 0}
                            </span>
                            {work.isActive && work.status === 'approved' && (
                              <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs font-medium">
                                🗳️ 投票中
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center justify-center gap-1">
                            {/* 审核按钮 */}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openReviewModal([work.id])}
                              className="h-8 w-8 p-0 bg-green-50 border-green-200 hover:bg-green-100 text-green-600"
                              title="审核"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            
                            {/* 修改按钮 */}
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openEditModal(work)}
                              className="h-8 w-8 p-0 bg-purple-50 border-purple-200 hover:bg-purple-100 text-purple-600"
                              title="修改"
                            >
                              <Edit3 className="h-4 w-4" />
                            </Button>
                            

                            
                            {/* 删除按钮 */}
                              <Button 
                              size="sm"
                              variant="outline"
                              onClick={() => setDeleteConfirm({ open: true, id: work.id })}
                              className="h-8 w-8 p-0 bg-red-50 border-red-200 hover:bg-red-100 text-red-600"
                              title="删除"
                              >
                              <Trash2 className="h-4 w-4" />
                              </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-12">
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                            <FileText className="h-8 w-8 text-muted-foreground" />
                          </div>
                          <p className="text-muted-foreground text-lg font-medium">没有找到符合条件的作品</p>
                          <p className="text-muted-foreground text-sm mt-1">尝试调整搜索条件或筛选器</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            
            {/* 分页区域 */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-100">
                <p className="text-sm text-muted-foreground font-medium">
                  📊 共 <span className="text-blue-600 font-bold">{totalWorks}</span> 个作品，
                  第 <span className="text-purple-600 font-bold">{currentPage}</span> 页 / 
                  共 <span className="text-indigo-600 font-bold">{totalPages}</span> 页
                </p>
                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="bg-card border-border shadow-sm hover:bg-muted disabled:opacity-50"
                  >
                    ⬅️ 上一页
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="bg-card border-border shadow-sm hover:bg-muted disabled:opacity-50"
                  >
                    下一页 ➡️
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 底部状态栏 */}
        <div className="mt-8 bg-card rounded-xl shadow-sm border p-4">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-6 text-muted-foreground">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                作品管理系统：正常运行
              </div>
              <div className="flex items-center">
                <RefreshCw className="h-4 w-4 mr-1" />
                最后更新：--
              </div>
              <div className="flex items-center">
                <Activity className="h-4 w-4 mr-1" />
                便捷的审核与修改平台
              </div>
            </div>
            <div className="flex items-center text-muted-foreground">
              <Settings className="h-4 w-4 mr-1" />
              <span>高效的作品管理平台</span>
            </div>
          </div>
        </div>
      </div>

      {/* 批量审核弹窗 */}
      <BatchReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        works={selectedWorksForModal}
        onReviewSuccess={handleReviewSuccess}
      />

      {/* 作品详情弹窗（审核/编辑/创建） */}
      <WorkDetailModal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setIsReviewMode(false);
          setIsCreateMode(false);
          setSelectedWorksForModal([]); // 清空选中的作品数据
        }}
        work={selectedWorksForModal[0] || null}
        onEditSuccess={handleEditSuccess}
        readonly={isReviewMode}
        onReviewSuccess={handleReviewSuccess}
        isCreate={isCreateMode}
        onCreateSuccess={handleCreateSuccess}
      />

      {/* 删除作品确认对话框 */}
      <AlertDialog open={deleteConfirm.open} onOpenChange={(open) => setDeleteConfirm(prev => ({ ...prev, open }))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确定要删除这个作品吗？</AlertDialogTitle>
            <AlertDialogDescription>
              此操作不可撤销。删除后该作品将从系统中永久移除。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => {
                if (deleteConfirm.id !== null) {
                  handleDeleteWork(deleteConfirm.id);
                }
              }}
            >
              确定删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 重置分类确认对话框 */}
      <AlertDialog open={resetCategoryConfirm} onOpenChange={setResetCategoryConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确定要重置为默认分类配置吗？</AlertDialogTitle>
            <AlertDialogDescription>
              这将覆盖当前的自定义配置，恢复为系统默认分类。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              className="bg-orange-600 hover:bg-orange-700 text-white"
              onClick={handleResetCategories}
            >
              确定重置
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}