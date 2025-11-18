'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Loader2,
  FileText,
  Users,
  Calendar,
  Eye,
  Play,
  Vote,
  Star,
  ImageIcon,
  Video,
  Download,
  ExternalLink,
  Info
} from 'lucide-react';
import { toast } from 'sonner';
import { getTeamTypeChineseName, isInternalTeam } from '@/lib/teamTypeMapping';

interface Work {
  id: number;
  title: string;
  author: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  coverImage?: string;
  description?: string;
  category?: string;
  views?: number;
  plays?: number;
  votes?: number;
  demoUrl?: string;
  videoUrl?: string;
  downloadUrl?: string;
  tech?: string;
  authors?: Array<{
    name: string;
    role: string;
    teamType?: string;
    college?: string;
    className?: string;
  }>;
}

interface BatchReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  works: Work[];
  onReviewSuccess: (workIds: number[], status: string) => void;
}

export function BatchReviewModal({ isOpen, onClose, works, onReviewSuccess }: BatchReviewModalProps) {
  const [feedback, setFeedback] = useState('');
  const [reviewStatus, setReviewStatus] = useState<'approved' | 'rejected' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isActive, setIsActive] = useState(true); // 新增：是否参与本期投票
  const [expandedWork, setExpandedWork] = useState<number | null>(null);

  // 当审核状态变化时自动设置默认反馈
  const handleReviewStatusChange = (status: 'approved' | 'rejected') => {
    setReviewStatus(status);
    if (status === 'approved') {
      setFeedback('通过。');
    } else {
      setFeedback('');
    }
  };

  const handleSubmit = async () => {
    if (!reviewStatus) {
      toast.error('请选择审核结果');
      return;
    }

    if (!feedback.trim()) {
      toast.error('请输入审核反馈');
      return;
    }

    setIsSubmitting(true);

    try {
      const workIds = works.map(w => w.id);
      const response = await fetch('/api/admin/works/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: reviewStatus === 'approved' ? 'approve' : 'reject',
          workIds,
          data: {
            status: reviewStatus,
            feedback: feedback.trim(),
            isActive: reviewStatus === 'approved' ? isActive : false // 只有通过的作品才能设置为活跃
          }
        }),
      });

      if (!response.ok) {
        throw new Error('批量审核失败');
      }

      const activeText = reviewStatus === 'approved' 
        ? (isActive ? '，已设为参与本期投票' : '，已设为不参与本期投票')
        : '';
      
      toast.success(`已${reviewStatus === 'approved' ? '通过' : '拒绝'} ${works.length} 个作品的审核${activeText}`);
      onReviewSuccess(workIds, reviewStatus);
      handleClose();
    } catch (error) {
      console.error('批量审核失败:', error);
      toast.error(error instanceof Error ? error.message : '批量审核失败');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFeedback('');
    setReviewStatus(null);
    setIsActive(true);
    setExpandedWork(null);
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

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, string> = {
      '射击': 'bg-red-100 text-red-700 border-red-200',
      '动作': 'bg-orange-100 text-orange-700 border-orange-200',
      '休闲': 'bg-green-100 text-green-700 border-green-200',
      '生存': 'bg-purple-100 text-purple-700 border-purple-200',
      '解谜推理': 'bg-blue-100 text-blue-700 border-blue-200',
      '剧情': 'bg-pink-100 text-pink-700 border-pink-200',
      '模拟经营': 'bg-yellow-100 text-yellow-700 border-yellow-200',
      '策略': 'bg-indigo-100 text-indigo-700 border-indigo-200',
      '其他': 'bg-gray-100 text-gray-700 border-gray-200'
    };
    
    return (
      <Badge className={`${colors[category] || colors['其他']} text-xs`}>
        {category}
      </Badge>
    );
  };

  const toggleExpandWork = (workId: number) => {
    setExpandedWork(expandedWork === workId ? null : workId);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[95vh] overflow-y-auto">
        <DialogHeader className="pb-4">
          <DialogTitle className="flex items-center gap-3 text-xl">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-md">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <span className="text-gray-900">🔍 批量审核作品</span>
                <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                  {works.length} 个作品
                </Badge>
              </div>
              <DialogDescription className="text-gray-600 mt-1">
                仔细查看作品信息，设置审核结果和投票参与状态
              </DialogDescription>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* 作品列表 */}
          <div className="space-y-4">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              待审核作品列表
            </h3>
            
            <div className="max-h-96 overflow-y-auto space-y-3 border rounded-xl p-4 bg-gradient-to-br from-gray-50 to-white">
              {works.map((work) => (
                <div key={work.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-200">
                  {/* 作品基本信息 */}
                  <div className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4 flex-1">
                        {/* 封面图片 */}
                        <div className="relative h-16 w-16 rounded-xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 shadow-sm">
                          <img 
                            src={work.coverImage || '/images/works/default-cover.svg'} 
                            alt={work.title}
                            className="h-full w-full object-cover"
                          />
                          {work.videoUrl && (
                            <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
                              <Video className="h-4 w-4 text-white" />
                            </div>
                          )}
                        </div>
                        
                        {/* 作品信息 */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-semibold text-gray-900 text-base truncate">{work.title}</h4>
                              <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                                <span className="flex items-center">
                                  <Users className="h-3 w-3 mr-1" />
                                  {work.author}
                                </span>
                                <span className="flex items-center">
                                  <Calendar className="h-3 w-3 mr-1" />
                                  {new Date(work.createdAt).toLocaleDateString('zh-CN')}
                                </span>
                              </div>
                              
                              {/* 分类和状态 */}
                              <div className="flex items-center gap-2 mt-2">
                                {work.category && getCategoryBadge(work.category)}
                                {getStatusBadge(work.status)}
                              </div>
                            </div>
                            
                            {/* 统计数据 */}
                            <div className="flex items-center gap-4 text-xs text-gray-500 ml-4">
                              {work.views !== undefined && (
                                <span className="flex items-center">
                                  <Eye className="h-3 w-3 mr-1" />
                                  {work.views}
                                </span>
                              )}
                              {work.plays !== undefined && (
                                <span className="flex items-center">
                                  <Play className="h-3 w-3 mr-1" />
                                  {work.plays}
                                </span>
                              )}
                              {work.votes !== undefined && (
                                <span className="flex items-center">
                                  <Vote className="h-3 w-3 mr-1" />
                                  {work.votes}
                                </span>
                              )}
                            </div>
                          </div>
                          
                          {/* 简短描述 */}
                          {work.description && (
                            <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                              {work.description}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      {/* 展开按钮 */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleExpandWork(work.id)}
                        className="ml-2 text-gray-400 hover:text-gray-600"
                      >
                        <Info className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* 展开的详细信息 */}
                  {expandedWork === work.id && (
                    <div className="border-t border-gray-100 bg-gray-50 p-4 space-y-3">
                      {/* 技术栈 */}
                      {work.tech && (
                        <div>
                          <Label className="text-xs font-medium text-gray-700">技术栈</Label>
                          <p className="text-sm text-gray-600 mt-1">{work.tech}</p>
                        </div>
                      )}
                      
                      {/* 团队成员 */}
                      {work.authors && work.authors.length > 0 && (
                        <div>
                          <Label className="text-xs font-medium text-gray-700">团队成员</Label>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {work.authors.map((author, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {author.name} - {author.role}
                                {author.teamType && ` [${getTeamTypeChineseName(author.teamType)}]`}
                                {isInternalTeam(author.teamType) && author.college && ` (${author.college})`}
                                {isInternalTeam(author.teamType) && author.className && ` - ${author.className}`}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {/* 链接资源 */}
                      <div className="flex flex-wrap gap-2">
                        {work.demoUrl && (
                          <Button size="sm" variant="outline" className="text-xs h-7">
                            <ExternalLink className="h-3 w-3 mr-1" />
                            演示链接
                          </Button>
                        )}
                        {work.downloadUrl && (
                          <Button size="sm" variant="outline" className="text-xs h-7">
                            <Download className="h-3 w-3 mr-1" />
                            下载链接
                          </Button>
                        )}
                        {work.videoUrl && (
                          <Button size="sm" variant="outline" className="text-xs h-7">
                            <Video className="h-3 w-3 mr-1" />
                            演示视频
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 审核操作 */}
          <div className="space-y-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-blue-600" />
              审核操作设置
            </h3>
            
            <div className="space-y-4">
              {/* 审核反馈 */}
              <div className="space-y-2">
                <Label htmlFor="feedback" className="text-sm font-medium">
                  审核反馈 <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="feedback"
                  placeholder="请输入对这批作品的审核意见和建议，包括优点、不足以及改进建议..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={4}
                  required
                  className="border-blue-200 focus:border-blue-400 resize-none"
                />
              </div>
              
              {/* 审核结果 */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">
                  审核结果 <span className="text-red-500">*</span>
                </Label>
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
                    批量通过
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
                    批量拒绝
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
            </div>
          </div>
        </div>

        <DialogFooter className="gap-3 pt-6 border-t border-gray-200">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
            className="px-6"
          >
            取消
          </Button>
          
          <Button
            onClick={handleSubmit}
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
                确认{reviewStatus === 'approved' ? '通过' : '拒绝'} ({works.length} 个)
                {reviewStatus === 'approved' && (
                  <span className="ml-1 text-xs opacity-90">
                    {isActive ? '并参与投票' : '不参与投票'}
                  </span>
                )}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}