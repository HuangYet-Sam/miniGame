"use client";

import React, { useState, useEffect } from "react";
import { 
  PlusCircle, 
  Gamepad2, 
  BarChart3, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Pencil, 
  Trash2, 
  Eye, 
  Play, 
  Vote,
  Upload,
  ArrowUpRight,
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useNextAuth";
import WorkCard, { Work } from "@/components/works/WorkCard";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useSystemConfig } from '@/hooks/useSystemConfig';
import { useLanguage } from "@/lib/i18n/language-context";
import { useDebounceCallback } from "@/hooks/useDebounce";


export default function WorksPage() {
  const { user } = useAuth();
  const [works, setWorks] = useState<Work[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedWorkId, setSelectedWorkId] = useState<number | null>(null);
  const [stats, setStats] = useState({
    totalViews: 0,
    totalVotes: 0,
    totalPlays: 0,
    pendingCount: 0,
    approvedCount: 0,
    rejectedCount: 0,
    topRankedWork: null as Work | null
  });
  const router = useRouter();
  
  // 获取系统配置
  const { isFeatureEnabled } = useSystemConfig(false); // 禁用自动刷新
  
  // 使用语言上下文
  const { fetchWithLocale, getApiUrl, t } = useLanguage();

  // 审批状态映射
  const statusMap: Record<string, { icon: React.ReactNode, color: string, label: string }> = {
    "pending": { 
      icon: <Clock className="w-4 h-4" />, 
      color: "bg-yellow-100 text-yellow-800 border-yellow-200", 
      label: t('account.works.status.pending') 
    },
    "approved": { 
      icon: <CheckCircle2 className="w-4 h-4" />, 
      color: "bg-green-100 text-green-800 border-green-200", 
      label: t('account.works.status.approved') 
    },
    "rejected": { 
      icon: <XCircle className="w-4 h-4" />, 
      color: "bg-red-100 text-red-800 border-red-200", 
      label: t('account.works.status.rejected') 
    },
    "draft": { 
      icon: <Pencil className="w-4 h-4" />, 
      color: "bg-muted text-foreground border-border", 
      label: t('account.works.status.draft') 
    },
    "inactive": { 
      icon: <AlertCircle className="w-4 h-4" />, 
      color: "bg-muted text-foreground border-border", 
      label: t('account.works.status.inactive') 
    }
  };

  // 获取用户作品
  useEffect(() => {
    const fetchWorks = async () => {
      try {
        setIsLoading(true);
        
        // 使用主works API路由，添加user=true参数获取当前用户的作品
        // 使用 fetchWithLocale 方法获取作品数据，自动添加当前语言参数
        const data = await fetchWithLocale<{
          works: Work[],
          total: number,
          hasMore: boolean
        }>('/api/works?user=true');
        
        if (data && Array.isArray(data.works)) {
          setWorks(data.works);
          calculateStats(data.works);
        } else {
          console.warn('API返回数据格式异常:', data);
          setWorks([]);
          calculateStats([]);
        }
        
      } catch (error) {
        console.error('获取作品失败:', error);
        toast.error(t('account.works.errors.fetchFailed'));
        // 设置空数组避免界面异常
        setWorks([]);
        calculateStats([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    // 计算统计数据的函数
    const calculateStats = (worksData: Work[]) => {
      const totalViews = worksData.reduce((sum, work) => sum + work.views, 0);
      const totalVotes = worksData.reduce((sum, work) => sum + work.votes, 0);
      const totalPlays = worksData.reduce((sum, work) => sum + work.plays, 0);
      const pendingCount = worksData.filter((work) => work.status === 'pending').length;
      const approvedCount = worksData.filter((work) => work.status === 'approved').length;
      const rejectedCount = worksData.filter((work) => work.status === 'rejected').length;
      
      // 找出排名最高的作品
      let topRankedWork: Work | null = null;
      const rankedWorks = worksData.filter(work => typeof work.voteRank === 'number' && work.voteRank <= 3);
      
      if (rankedWorks.length > 0) {
        // 按排名排序，取排名最高的作品
        rankedWorks.sort((a, b) => {
          const rankA = a.voteRank || 999;
          const rankB = b.voteRank || 999;
          return rankA - rankB;
        });
        topRankedWork = rankedWorks[0];
      }
      
      setStats({
        totalViews,
        totalVotes,
        totalPlays,
        pendingCount,
        approvedCount,
        rejectedCount,
        topRankedWork
      });
    };
    
    fetchWorks();
  }, [user]);

  const handleCreateWork = () => {
    // 检查作品提交功能是否开启
    if (!isFeatureEnabled('workSubmission')) {
      toast.error(t('account.works.errors.submissionDisabled'));
      return;
    }
    
    setIsCreateDialogOpen(true);
  };
  
  const handleEditWork = (workId: number) => {
    // 跳转到编辑页面，使用查询参数
    router.push(`/account/works/edit?id=${workId}`);
  };
  
  const handleDeleteWork = (workId: number) => {
    setSelectedWorkId(workId);
    setIsDeleteDialogOpen(true);
  };
  
  const confirmDeleteWork = useDebounceCallback(async () => {
    if (!selectedWorkId) return;
    
    try {
      // 尝试调用API删除
      try {
        const response = await fetch(getApiUrl(`/api/works/${selectedWorkId}`), {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include', // 确保发送认证信息
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || '删除失败，请稍后再试');
        }
        
        // API成功，更新本地状态
        setWorks(works.filter(work => work.id !== selectedWorkId));
        toast.success(t('account.works.messages.deleteSuccess'));
      } catch (apiError: any) {
        console.error('API删除失败:', apiError);
        toast.error(apiError.message || t('account.works.errors.deleteFailed'));
        
        // 仅在开发环境模拟成功
        if (process.env.NODE_ENV === 'development') {
          setWorks(works.filter(work => work.id !== selectedWorkId));
          toast.success(t('account.works.messages.deleteSuccessDev'));
        } else {
          return; // 生产环境中直接返回，不更新状态
        }
      }
      
      setIsDeleteDialogOpen(false);
    } catch (error) {
      console.error('删除作品失败:', error);
      toast.error(t('account.works.errors.deleteFailed'));
    }
  }, 300);

  // 空状态组件
  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      <div className="bg-blue-50 p-6 rounded-full mb-4">
        <Gamepad2 className="h-12 w-12 text-blue-500" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">{t('account.works.empty.title')}</h3>
      <p className="text-muted-foreground max-w-md mb-6">
        {t('account.works.empty.description')}
      </p>
      <Button onClick={handleCreateWork} className="flex items-center gap-2">
        <PlusCircle className="h-4 w-4" />
        <span>{t('account.works.actions.createNew')}</span>
      </Button>
    </div>
  );

  // 加载状态
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 animate-pulse">
          {[1, 2, 3].map(i => (
            <div key={i} className="bg-card/80 backdrop-blur-md rounded-xl h-32"></div>
          ))}
        </div>
        <div className="bg-card/80 backdrop-blur-md rounded-xl h-96"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      {/* 数据统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mb-8">
        <Card className="bg-card/80 backdrop-blur-md border border-border shadow-sm hover:shadow-md transition-all duration-300">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-500" />
              <span>{t('account.works.stats.totalViews')}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalViews.toLocaleString()}</div>
            <p className="text-sm text-muted-foreground mt-1">{t('account.works.stats.totalViewsDesc')}</p>
          </CardContent>
        </Card>
        
        <Card className="bg-card/80 backdrop-blur-md border border-border shadow-sm hover:shadow-md transition-all duration-300">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Vote className="h-5 w-5 text-purple-500" />
              <span>{t('account.works.stats.totalVotes')}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalVotes.toLocaleString()}</div>
            <p className="text-sm text-muted-foreground mt-1">{t('account.works.stats.totalVotesDesc')}</p>
            {stats.topRankedWork && (
              <div className="mt-2 pt-2 border-t border-gray-100">
                <div className="flex items-center text-sm">
                  <div className={`mr-2 px-2 py-0.5 rounded-full text-xs font-medium ${
                    stats.topRankedWork.voteRank === 1 
                      ? "bg-yellow-100 text-yellow-800" 
                      : stats.topRankedWork.voteRank === 2 
                      ? "bg-muted text-foreground"
                      : stats.topRankedWork.voteRank === 3
                      ? "bg-amber-100 text-amber-800"
                      : "bg-blue-50 text-blue-800"
                  }`}>
                    {stats.topRankedWork.voteRank ? `第${stats.topRankedWork.voteRank}名` : t('account.works.stats.unranked')}
                  </div>
                  <span className="text-muted-foreground truncate">{stats.topRankedWork.title}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        
        <Card className="bg-card/80 backdrop-blur-md border border-border shadow-sm hover:shadow-md transition-all duration-300">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Play className="h-5 w-5 text-green-500" />
              <span>{t('account.works.stats.totalPlays')}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalPlays.toLocaleString()}</div>
            <p className="text-sm text-muted-foreground mt-1">{t('account.works.stats.totalPlaysDesc')}</p>
          </CardContent>
        </Card>
      </div>

      {/* 作品管理区域 */}
      <div className="bg-card/80 backdrop-blur-md rounded-xl border border-border shadow-md overflow-hidden mb-8">
        <div className="p-4 sm:p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
              <Gamepad2 className="h-5 w-5 text-blue-600" />
              {t('account.works.title')}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">{t('account.works.description')}</p>
          </div>
          <Button onClick={handleCreateWork} className="shrink-0">
            <PlusCircle className="h-4 w-4 mr-2" />
            {t('account.works.actions.createNew')}
          </Button>
        </div>

        {/* 作品列表与标签页 */}
        <Tabs defaultValue="all" className="px-4 sm:px-6 pb-6">
          <TabsList className="mb-4 bg-muted/50">
            <TabsTrigger value="all" className="data-[state=active]:bg-white">{t('account.works.tabs.all')}</TabsTrigger>
            <TabsTrigger value="pending" className="data-[state=active]:bg-white">
              {t('account.works.tabs.pending')}
              {stats.pendingCount > 0 && (
                <Badge className="ml-2 bg-yellow-500">{stats.pendingCount}</Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="approved" className="data-[state=active]:bg-white">{t('account.works.tabs.approved')}</TabsTrigger>
            <TabsTrigger value="rejected" className="data-[state=active]:bg-white">{t('account.works.tabs.rejected')}</TabsTrigger>
          </TabsList>
          
          {works.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <TabsContent value="all" className="mt-0">
                <div className="space-y-6">
                  {works.map(work => (
                    <WorkItem
                      key={work.id}
                      work={work}
                      onEdit={() => handleEditWork(work.id)}
                      onDelete={() => handleDeleteWork(work.id)}
                    />
                  ))}
                </div>
              </TabsContent>
              
              <TabsContent value="pending" className="mt-0">
                <div className="space-y-6">
                  {works.filter(w => w.status === 'pending').map(work => (
                    <WorkItem
                      key={work.id}
                      work={work}
                      onEdit={() => handleEditWork(work.id)}
                      onDelete={() => handleDeleteWork(work.id)}
                    />
                  ))}
                  {works.filter(w => w.status === 'pending').length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <AlertCircle className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                      <p>{t('account.works.empty.noPending')}</p>
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="approved" className="mt-0">
                <div className="space-y-6">
                  {works.filter(w => w.status === 'approved').map(work => (
                    <WorkItem
                      key={work.id}
                      work={work}
                      onEdit={() => handleEditWork(work.id)}
                      onDelete={() => handleDeleteWork(work.id)}
                    />
                  ))}
                  {works.filter(w => w.status === 'approved').length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <CheckCircle2 className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                      <p>{t('account.works.empty.noApproved')}</p>
                    </div>
                  )}
                </div>
              </TabsContent>
              
              <TabsContent value="rejected" className="mt-0">
                <div className="space-y-6">
                  {works.filter(w => w.status === 'rejected').map(work => (
                    <WorkItem
                      key={work.id}
                      work={work}
                      onEdit={() => handleEditWork(work.id)}
                      onDelete={() => handleDeleteWork(work.id)}
                    />
                  ))}
                  {works.filter(w => w.status === 'rejected').length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <XCircle className="h-12 w-12 mx-auto mb-2 text-muted-foreground" />
                      <p>{t('account.works.empty.noRejected')}</p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </>
          )}
        </Tabs>
      </div>

      {/* 创建作品对话框 */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <PlusCircle className="h-5 w-5 text-blue-600" />
              {t('account.works.dialogs.create.title')}
            </DialogTitle>
            <DialogDescription>
              {t('account.works.dialogs.create.description')}
            </DialogDescription>
          </DialogHeader>
          <div className="py-6">
            <div className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-border rounded-lg bg-muted text-center">
              <Upload className="h-10 w-10 text-muted-foreground mb-2" />
              <p className="text-sm font-medium text-foreground">{t('account.works.dialogs.create.clickToStart')}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('account.works.dialogs.create.guidanceText')}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button onClick={() => {
              // 再次检查作品提交功能是否开启
              if (!isFeatureEnabled('workSubmission')) {
                toast.error(t('account.works.errors.submissionDisabled'));
                setIsCreateDialogOpen(false);
                return;
              }
              
              setIsCreateDialogOpen(false);
              router.push('/account/works/new');
            }}>
              {t('account.works.actions.startCreate')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认对话框 */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <Trash2 className="h-5 w-5" />
              {t('account.works.dialogs.delete.title')}
            </DialogTitle>
            <DialogDescription>
              {t('account.works.dialogs.delete.description')}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <div className="bg-red-50 p-4 rounded-md border border-red-100 mb-4">
              <p className="text-red-800 text-sm">
                <strong>{t('common.warning')}：</strong> {t('account.works.dialogs.delete.warning')}
              </p>
              {works.find(w => w.id === selectedWorkId)?.status === 'approved' && (
                <p className="text-red-700 text-sm mt-2">
                  <strong>{t('common.notice')}：</strong> {t('account.works.dialogs.delete.approvedWarning')}
                </p>
              )}
            </div>
            <p className="text-foreground">
              {t('account.works.dialogs.delete.confirm')}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button variant="destructive" onClick={confirmDeleteWork}>
              {t('account.works.actions.confirmDelete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// 作品项组件
interface WorkItemProps {
  work: Work;
  onEdit: () => void;
  onDelete: () => void;
}

const WorkItem: React.FC<WorkItemProps> = ({ work, onEdit, onDelete }) => {
  const { t } = useLanguage();
  
  // 审批状态映射
  const statusMap: Record<string, { icon: React.ReactNode, color: string, label: string }> = {
    "pending": { 
      icon: <Clock className="w-4 h-4" />, 
      color: "bg-yellow-100 text-yellow-800 border-yellow-200", 
      label: t('account.works.status.pending') 
    },
    "approved": { 
      icon: <CheckCircle2 className="w-4 h-4" />, 
      color: "bg-green-100 text-green-800 border-green-200", 
      label: t('account.works.status.approved') 
    },
    "rejected": { 
      icon: <XCircle className="w-4 h-4" />, 
      color: "bg-red-100 text-red-800 border-red-200", 
      label: t('account.works.status.rejected') 
    },
    "draft": { 
      icon: <Pencil className="w-4 h-4" />, 
      color: "bg-muted text-foreground border-border", 
      label: t('account.works.status.draft') 
    },
    "inactive": { 
      icon: <AlertCircle className="w-4 h-4" />, 
      color: "bg-muted text-foreground border-border", 
      label: t('account.works.status.inactive') 
    }
  };
  
  const statusInfo = statusMap[work.status] || statusMap.pending;
  
  // 检查作品是否可编辑/删除
  const canEditOrDelete = work.status === 'draft' || work.status === 'rejected';
  
  // 获取状态徽章
  const getStatusBadge = (status: string) => {
    const statusInfo = statusMap[status] || statusMap.pending;
    
    return (
      <Badge variant="outline" className={`flex items-center gap-1 ${statusInfo.color}`}>
        {statusInfo.icon}
        <span>{statusInfo.label}</span>
      </Badge>
    );
  };
  
  // 获取云盘类型标签
  const getCloudTypeLabel = (cloudType: string | null | undefined) => {
    if (!cloudType) return t('account.works.cloudTypes.default');
    
    switch (cloudType) {
      case "baidu":
        return t('account.works.cloudTypes.baidu');
      case "aliyun":
        return t('account.works.cloudTypes.aliyun');
      case "weiyun":
        return t('account.works.cloudTypes.weiyun');
      default:
        return t('account.works.cloudTypes.default');
    }
  };
  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-all duration-300">
      <div className="flex flex-col sm:flex-row">
        {/* 作品封面 */}
        <div className="sm:w-48 h-40 sm:h-auto relative overflow-hidden">
          <img
            src={work.image || '/images/works/default-cover.svg'}
            alt={work.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = '/images/works/default-cover.svg';
            }}
          />
          {work.award && (
            <div className="absolute top-2 left-2">
              <div className="flex items-center bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 text-xs px-2 py-0.5 rounded-full font-semibold shadow-sm">
                <Sparkles className="w-3 h-3 mr-1" />
                {work.award}
              </div>
            </div>
          )}
          
          {work.voteRank && work.voteRank <= 3 && (
            <div className="absolute bottom-2 left-2">
              <div className={`flex items-center ${
                work.voteRank === 1 
                  ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900" 
                  : work.voteRank === 2 
                  ? "bg-gradient-to-r from-gray-300 to-gray-400 text-foreground"
                  : "bg-gradient-to-r from-amber-600 to-amber-700 text-amber-100"
              } text-xs px-2 py-0.5 rounded-full font-semibold shadow-sm`}>
                <Vote className="w-3 h-3 mr-1" />
                {`第${work.voteRank}名`}
              </div>
            </div>
          )}
        </div>
        
        {/* 作品信息 */}
        <div className="flex-1 p-4 flex flex-col">
          <div className="flex items-start justify-between mb-2">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-foreground">{work.title}</h3>
                {work.voteRank && work.voteRank <= 10 && (
                  <div className={`flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${
                    work.voteRank === 1 
                      ? "bg-yellow-100 text-yellow-800 border border-yellow-200" 
                      : work.voteRank === 2 
                      ? "bg-red-100 text-foreground border border-border"
                      : work.voteRank === 3
                      ? "bg-amber-100 text-amber-800 border border-amber-200"
                      : "bg-blue-50 text-blue-700 border border-blue-100"
                  }`}>
                    <Vote className="w-3 h-3 mr-0.5" />
                    {`第${work.voteRank}名`}
                  </div>
                )}
              </div>
              <div className="text-sm text-muted-foreground">{work.category} · {work.year}</div>
            </div>
            <div>
              {getStatusBadge(work.status)}
            </div>
          </div>
          
          <p className="text-sm text-muted-foreground mb-4 flex-grow line-clamp-2">{work.description}</p>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center">
                <Eye className="w-4 h-4 mr-1 text-muted-foreground" />
                {work.views.toLocaleString()}
              </div>
              <div className="flex items-center">
                <Vote className="w-4 h-4 mr-1 text-purple-500" />
                {work.votes}
                {work.voteRank && work.voteRank <= 20 && (
                  <span className="ml-1 text-xs font-medium px-1 py-0.5 rounded bg-purple-50 text-purple-700">
                    {t('account.works.stats.ranking')}: {work.voteRank}
                  </span>
                )}
              </div>
              <div className="flex items-center">
                <Play className="w-4 h-4 mr-1 text-green-500" />
                {work.plays}
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={onEdit}
                disabled={!canEditOrDelete}
                className={!canEditOrDelete ? "opacity-50 cursor-not-allowed" : ""}
              >
                <Pencil className="h-3.5 w-3.5 mr-1" />
                {t('common.edit')}
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className={`${!canEditOrDelete ? "opacity-50 cursor-not-allowed" : "text-red-600 hover:text-red-700 hover:bg-red-50"}`}
                onClick={canEditOrDelete ? onDelete : undefined}
                disabled={!canEditOrDelete}
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                {t('common.delete')}
              </Button>
              {work.demoUrl && (
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={() => window.open(work.demoUrl || '', '_blank')}>
                  <ArrowUpRight className="h-3.5 w-3.5 mr-1" />
                  {t('common.demo')}
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* 审批反馈信息 - 仅在被拒绝时显示 */}
      {work.status === 'rejected' && (
        <div className="bg-red-50 p-3 border-t border-red-100">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <h4 className="font-medium text-red-800 text-sm">{t('account.works.status.rejectedTitle')}</h4>
              <p className="text-xs text-red-700 mt-1">
                {t('account.works.status.rejectedMessage')}
              </p>
              {work.reviewFeedback && (
                <div className="mt-2 p-2 bg-white rounded border border-red-200">
                  <p className="text-xs font-medium text-red-800 mb-1">{t('account.works.status.rejectedFeedbackTitle')}：</p>
                  <p className="text-xs text-red-700 whitespace-pre-wrap">{work.reviewFeedback}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* 审批反馈信息 - 审核中 */}
      {work.status === 'pending' && (
        <div className="bg-yellow-50 p-3 border-t border-yellow-100">
          <div className="flex items-start">
            <Clock className="w-5 h-5 text-yellow-500 mr-2 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-yellow-800 text-sm">{t('account.works.status.pendingTitle')}</h4>
              <p className="text-xs text-yellow-700 mt-1">
                {t('account.works.status.pendingMessage')}
                <span className="font-medium block mt-1">{t('account.works.status.pendingNotice')}</span>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
