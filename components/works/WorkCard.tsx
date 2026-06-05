import React, { useState, useEffect } from "react"
import { Eye, Award, ExternalLink, Vote, Play, Video } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { toast } from "sonner"
import { useSystemConfig } from "@/hooks/useSystemConfig"
import { useLanguage } from "@/lib/i18n/language-context"
import { useAuth } from "@/hooks/useNextAuth"
import { useVoteStatus } from "@/hooks/useVoteStatus"
import { getFriendlyErrorMessage } from "@/lib/i18n/error-messages"
import { useVotingSettings } from "@/hooks/useVotingSettings"

interface Author {
  id: number
  name: string
  role: string
  workId: number
  teamType?: string | null
  college?: string | null
  className?: string | null
  email?: string | null
  avatar?: string | null
}

export interface Work {
  id: number
  title: string
  year: string
  category: string
  image: string
  views: number
  votes: number
  plays: number
  award: string | null
  tech: string | null
  authors: Author[]
  description: string
  status: string
  isActive: boolean
  submitDate: string
  demoUrl: string | null
  videoUrl: string | null
  downloadUrl?: string | null
  cloudUrl?: string | null
  cloudType?: string | null
  thirdPartyResources?: string | null
  aiResources?: string | null
  reviewFeedback?: string | null
  createdAt?: string
  updatedAt?: string
  voteRank?: number | null
  user?: {
    id: number
    name: string
    email: string
    avatar?: string
  }
}

interface WorkCardProps {
  work: Work
  showVoteBtn?: boolean
  showDemoBtn?: boolean
  onVoteSuccess?: (workId: string) => void
}

// 获取云盘类型标签
const getCloudTypeLabel = (cloudType: string | null | undefined, t: any) => {
  if (!cloudType) return t('workCard.cloudDownload');
  
  switch (cloudType) {
    case "baidu":
      return t('workCard.baiduPan');
    case "aliyun":
      return t('workCard.aliPan');
    case "weiyun":
      return t('workCard.weiyun');
    default:
      return t('workCard.cloudDownload');
  }
};

// 获取状态标签
const getStatusLabel = (status: string, t: any): string => {
  const statusMap: Record<string, string> = {
    "pending": t('voting.status.pending') || t('workCard.status.pending'),
    "approved": t('voting.status.approved') || t('workCard.status.approved'),
    "rejected": t('voting.status.rejected') || t('workCard.status.rejected'),
    "draft": t('voting.status.draft') || t('workCard.status.draft'),
    "inactive": t('workCard.status.inactive')
  };
  return statusMap[status] || status;
};

const WorkCard: React.FC<WorkCardProps> = ({ 
  work, 
  showVoteBtn = false, 
  showDemoBtn = true,
  onVoteSuccess 
}) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isVideoOpen, setIsVideoOpen] = useState(false)
  const [isVoting, setIsVoting] = useState(false)
  const [isLoginDialogOpen, setIsLoginDialogOpen] = useState(false)
  const { isAuthenticated, login } = useAuth()
  const [voteCount, setVoteCount] = useState(work.votes)
  const [votingEnabled, setVotingEnabled] = useState(false)
  const [playCount, setPlayCount] = useState(work.plays)
  const [viewCount, setViewCount] = useState(work.views)
  const { voteStatus, fetchVoteStatus, updateVoteStatus } = useVoteStatus()
  const imgSrc = work.image && !work.image.includes('placeholder.svg') ? work.image : '/images/works/default-cover.svg'
  
  // 获取系统配置和翻译函数
  const { isFeatureEnabled } = useSystemConfig(false) // 禁用自动刷新
  const { t, fetchWithLocale } = useLanguage()
  
  // 获取投票设置
  const { settings: votingSettings } = useVotingSettings()
  
  // 检查投票功能是否启用和获取投票状态
  useEffect(() => {
    const checkVotingEnabled = async () => {
      try {
        const enabled = await isFeatureEnabled('voting')
        setVotingEnabled(enabled)
      } catch (error) {
        console.error(t('workCard.checkVotingFailed'), error)
        setVotingEnabled(false)
      }
    }
    
    checkVotingEnabled()
  }, [isFeatureEnabled])

  // 检查是否有任何可用的试玩或下载链接
  const hasPlayableLinks = work.demoUrl || work.downloadUrl || work.cloudUrl

  const handleVote = async () => {
    // 检查是否需要登录才能投票
    if (votingSettings?.requireLogin && !isAuthenticated) {
      setIsLoginDialogOpen(true)
      return
    }

    setIsVoting(true)
    try {
      // 如果还没有投票状态，先获取投票状态
      let currentStatus = voteStatus
      if (!currentStatus) {
        currentStatus = await fetchVoteStatus()
        if (!currentStatus?.canVote) {
          toast.error(t('workCard.voteLimitReached'))
          return
        }
      } else if (!currentStatus.canVote) {
        toast.error(t('workCard.voteLimitReached'))
        return
      }

      const data = await fetchWithLocale<{ error?: string; success?: boolean }>('/api/vote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ workId: work.id }),
      })

      // 检查API返回的错误
      if (data.error || data.success === false) {
        // 如果是未登录错误，显示登录弹窗
        if (data.error?.includes('登录') || data.error?.includes('unauthorized')) {
          setIsLoginDialogOpen(true)
          return
        }
        toast.error(data.error || t('workCard.voteFailed'))
        return
      }
      
      toast.success(t('workCard.voteSuccess'))
      // 更新本地投票数显示
      setVoteCount(prev => prev + 1)
      
      // 更新投票状态
      if (voteStatus) {
        updateVoteStatus(prev => ({
          ...prev,
          todayVotes: prev.todayVotes + 1,
          remainingVotes: Math.max(0, prev.remainingVotes - 1),
          canVote: prev.remainingVotes > 1
        }))
      }
      
      // 通知父组件投票成功
      if (onVoteSuccess) {
        onVoteSuccess(work.id.toString())
      }
      
    } catch (error) {
      // 使用友好的错误消息
      const errorMessage = getFriendlyErrorMessage(error);
      
      // 针对429错误和投票次数上限提供额外提示
      if (errorMessage.includes('频繁') || errorMessage.includes('上限') || errorMessage.includes('明天')) {
        toast.error(errorMessage, {
          duration: 5000,
          description: t('workCard.voteSupportThanks')
        })
      } else {
        toast.error(errorMessage)
      }
    } finally {
      setIsVoting(false)
    }
  }
  

  
  const handlePlayClick = async () => {
    // 先立即更新本地试玩次数显示，提供即时反馈
    setPlayCount(prev => prev + 1)
    
    // 打开弹窗
    setIsDialogOpen(true)
    
    try {
      // 获取当前域名和端口
      const baseUrl = window.location.origin;
      console.log('Current domain and port:', baseUrl);
      
      // 记录试玩次数
      const data = await fetchWithLocale<{ success: boolean; error?: string }>(`${baseUrl}/api/works/play`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ workId: work.id }),
      })
      
      console.log('API response data:', data);
    } catch (error) {
      console.error('Failed to record play:', error instanceof Error ? error.message : error);
      // 如果发生异常，回滚本地计数
      setPlayCount(prev => prev - 1)
    }
  }

  const handleVideoView = async () => {
    // 先立即更新本地观看次数显示，提供即时反馈
    setViewCount(prev => prev + 1)
    
    // 打开视频弹窗
    setIsVideoOpen(true)
    
    try {
      // 获取当前域名和端口
      const baseUrl = window.location.origin;
      
      // 记录观看次数
      const data = await fetchWithLocale<{ success: boolean; error?: string }>(`${baseUrl}/api/works/view`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ workId: work.id }),
      })
    } catch (error) {
      console.error('Failed to record view:', error instanceof Error ? error.message : error);
      // 如果发生异常，回滚本地计数
      setViewCount(prev => prev - 1)
    }
  }

  const handleDirectDownload = (url: string) => {
    if (!isAuthenticated) {
      setIsLoginDialogOpen(true);
      return;
    }
    window.open(url, '_blank');
  };

  const handleLoginConfirm = () => {
    setIsLoginDialogOpen(false);
    // 重定向到登录页面而不是直接调用login函数
    window.location.href = '/login';
  };

  return (
    <div
      className="
        bg-card border border-border shadow-lg hover:shadow-xl 
        transition-all duration-300 cursor-pointer group overflow-hidden rounded-xl
        /* 移动端：固定高度以适应滑动容器 */
        h-full flex flex-col
        /* 桌面端：自适应高度 */
        sm:h-auto sm:block
      "
    >
      <div className="
        relative overflow-hidden
        /* 移动端：flex布局中的固定高度，进一步增加图片区域高度 */
        flex-shrink-0 h-48
        /* 桌面端：保持原有高度 */
        sm:h-auto
      ">
        <img
          src={imgSrc}
          alt={work.title}
          loading="lazy"
          className="
            w-full object-cover transition-transform duration-500 group-hover:scale-110
            /* 移动端：适应容器高度 */
            h-full
            /* 桌面端：固定高度 */
            sm:h-40 lg:h-48
          "
          onError={e => {
            const target = e.currentTarget as HTMLImageElement
            if (!target.src.endsWith('/images/works/default-cover.svg')) {
              target.src = '/images/works/default-cover.svg'
            }
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-soft-gray-900/80 via-soft-gray-900/30 to-transparent"></div>
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3">
          <span className="bg-gradient-to-r from-academy-blue-600 to-academy-blue-700 text-pure-white text-xs px-2 py-0.5 sm:py-1 rounded-full font-medium shadow-sm transform group-hover:scale-110 transition-transform duration-300">
            {work.year}
          </span>
        </div>
 
        {work.award && (
          <div className="absolute top-2 left-2 sm:top-3 sm:left-3 transform group-hover:scale-125 transition-transform duration-300">
            <div className="flex items-center bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-semibold shadow-sm">
              <Award className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />
              {work.award}
            </div>
          </div>
        )}
        
        {work.voteRank && work.voteRank <= 3 && (
          <div className="absolute bottom-2 left-2 transform group-hover:scale-125 transition-transform duration-300">
            <div className={`flex items-center ${
                              work.voteRank === 1 
                  ? "bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900" 
                  : work.voteRank === 2 
                  ? "bg-gradient-to-r from-blue-300 to-blue-400 text-blue-800"
                  : "bg-gradient-to-r from-amber-600 to-amber-700 text-amber-100"
            } text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full font-semibold shadow-sm`}>
              <Vote className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />
              {/* 第{work.voteRank}名 */}
            </div>
          </div>
        )}

        {showVoteBtn && votingEnabled && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
            <div className="flex flex-col items-center space-y-1">
              <Button
                size="sm"
                aria-label={t('workCard.voteFor', { title: work.title })}
                className="bg-gradient-to-r from-academy-blue-600 to-academy-blue-700 text-white text-xs px-3 py-1 rounded-full shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  handleVote()
                }}
                disabled={isVoting || (voteStatus && !voteStatus.canVote) || false}
              >
                <Vote className={`w-3 h-3 mr-1 ${isVoting ? 'animate-bounce' : ''}`} />
                {isVoting ? t('workCard.voting') : 
                 (voteStatus && !voteStatus.canVote) ? t('workCard.voteLimitReached') : t('workCard.vote')}
              </Button>

            </div>
          </div>
        )}
      </div>
      <div className="
        p-3 sm:p-4 space-y-2 sm:space-y-3 relative
        /* 移动端：flex布局中填充剩余空间 */
        flex-1 flex flex-col justify-between
        /* 桌面端：保持原有布局 */
        sm:block sm:flex-none
      ">
        {/* 上部：标题和作者 */}
        <div className="relative z-10 flex-shrink-0">
          <h3 className="font-bold text-soft-gray-900 group-hover:text-academy-blue-600 transition-colors duration-300 mb-0.5 sm:mb-1 line-clamp-1">
            {work.title}
          </h3>
          <div className="flex flex-wrap gap-1">
            {work.authors.map((member) => (
              <span key={member.id} className="text-academy-blue-600 text-xs sm:text-sm font-medium flex items-center">
                {member.name}
                <span className="ml-1 px-1.5 py-0.5 bg-academy-blue-50 text-academy-blue-700 text-[10px] sm:text-xs rounded border border-academy-blue-200 font-normal">{t("works."+member.role)}</span>
              </span>
            ))}
          </div>
        </div>
        
        {/* 中部：描述 */}
        <p className="
          text-soft-gray-600 text-xs sm:text-sm leading-relaxed relative z-10
          /* 移动端：在更大高度中可以显示更多描述内容 */
          line-clamp-4 flex-1
          /* 桌面端：保持原有显示 */
          sm:flex-none
        ">{work.description}</p>
        {/* 底部：统计信息 */}
        <div className="
          flex items-center justify-between text-[10px] sm:text-xs text-soft-gray-500 
          pt-1.5 sm:pt-2 border-t border-soft-gray-200 relative z-10
          /* 移动端：固定在底部 */
          flex-shrink-0
        ">
          <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-3 flex-1 min-w-0">
            <div className="flex items-center group-hover:text-academy-blue-600 transition-colors duration-300">
              <Eye className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1" />
              {viewCount.toLocaleString()}
            </div>
            {/* 根据showRealTimeResults配置决定是否显示投票数 */}
            {votingSettings?.showRealTimeResults !== false && (
              <div className="flex items-center group-hover:text-academy-blue-600 transition-colors duration-300">
                <Vote className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1 text-academy-blue-600" />
                {voteCount}
                {work.voteRank && (
                  <span className={`ml-1 px-1 py-0.5 rounded-full text-[8px] sm:text-[10px] ${
                    work.voteRank === 1 
                      ? "bg-yellow-100 text-yellow-800 border border-yellow-200" 
                      : work.voteRank === 2 
                      ? "bg-blue-50 text-blue-700 border border-blue-200"
                      : work.voteRank === 3
                      ? "bg-amber-100 text-amber-800 border border-amber-200"
                      : "bg-soft-gray-100 text-soft-gray-700 border border-soft-gray-200"
                  }`}>
                    {/* 第{work.voteRank}名 */}
                  </span>
                )}
              </div>
            )}
            <div className="flex items-center group-hover:text-green-600 transition-colors duration-300">
              <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 mr-0.5 sm:mr-1 text-green-600" />
              {playCount}
            </div>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
            {work.videoUrl && (
              <div
                role="button"
                tabIndex={0}
                aria-label={`${t('workCard.watchVideo')}: ${work.title}`}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  handleVideoView()
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleVideoView()
                  }
                }}
                className="
                  group-hover:text-academy-blue-600 flex items-center group transition-colors duration-300 cursor-pointer
                  /* 移动端：确保按钮始终可见 */
                  text-[10px] sm:text-xs
                  /* 移动端：紧凑布局 */
                  min-w-0 flex-shrink-0
                "
              >
                <Video className="w-2.5 h-2.5 sm:w-3 sm:h-3 transform group-hover:scale-125 transition-all duration-300 flex-shrink-0" />
                <span className="ml-0.5 sm:ml-1 whitespace-nowrap">{t('workCard.video')}</span>
              </div>
            )}
            {showDemoBtn && hasPlayableLinks && (
              <div
                role="button"
                tabIndex={0}
                aria-label={`${t('workCard.tryPlay')}: ${work.title}`}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  handlePlayClick()
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handlePlayClick()
                  }
                }}
                className="
                  group-hover:text-academy-blue-600 flex items-center group transition-colors duration-300 cursor-pointer
                  /* 移动端：确保按钮始终可见 */
                  text-[10px] sm:text-xs
                  /* 移动端：紧凑布局 */
                  min-w-0 flex-shrink-0
                "
              >
                <Play className="w-2.5 h-2.5 sm:w-3 sm:h-3 transform group-hover:scale-125 transition-all duration-300 flex-shrink-0" />
                <span className="ml-0.5 sm:ml-1 whitespace-nowrap">{t('workCard.tryPlay')}</span>
              </div>
            )}
          </div>
        </div>
        <div className="
          flex items-center justify-between mt-1 text-[10px] sm:text-xs text-soft-gray-400
          /* 移动端：确保底部信息始终可见 */
          flex-shrink-0
        ">
          <span className="truncate">{t('workCard.statusLabel')}{getStatusLabel(work.status, t)}</span>
          <span className="truncate ml-2">{t('workCard.submitted')}{work.submitDate}</span>
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('workCard.playTitle')}{work.title}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <h4 className="text-sm font-medium">{t('workCard.selectPlayMode')}</h4>
              <div className="flex flex-col gap-3">
                <Button 
                  className="w-full"
                  onClick={() => window.open(work.demoUrl || '', '_blank')}
                  disabled={!work.demoUrl}
                >
                  <Play className="w-4 h-4 mr-2" />
                  {t('workCard.onlinePlay')}
                </Button>
                <div className="flex gap-3">
                  <Button 
                  variant="outline"
                  className="flex-1"
                  onClick={() => work.downloadUrl && handleDirectDownload(work.downloadUrl)}
                  disabled={!work.downloadUrl}
                >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    {t('workCard.directDownload')}
                  </Button>
                  {work.cloudUrl && (
                    <Button 
                      variant="outline"
                      className="flex-1"
                      onClick={() => window.open(work.cloudUrl || '', '_blank')}
                    >
                      <span className={`mr-2 ${
                        work.cloudType === 'baidu' ? 'text-[#2932e1]' :
                        work.cloudType === 'aliyun' ? 'text-[#ff6a00]' :
                        work.cloudType === 'weiyun' ? 'text-[#2b87ff]' : ''
                      }`}>
                        {getCloudTypeLabel(work.cloudType, t)}
                      </span>
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>
              {(!work.demoUrl && !work.downloadUrl && !work.cloudUrl) && (
                <p className="text-sm text-soft-gray-500 mt-2">{t('workCard.noPlayLinks')}</p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isVideoOpen} onOpenChange={setIsVideoOpen}>
        <DialogContent className="sm:max-w-4xl bg-soft-gray-900 border-soft-gray-800 max-h-[95vh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader className="space-y-4 sticky top-0 bg-soft-gray-900 z-10 pb-4">
            <DialogTitle className="text-lg sm:text-xl font-bold text-pure-white flex items-center">
              <Video className="w-4 h-4 sm:w-5 sm:h-5 mr-2 text-academy-blue-400" />
              {work.title}{t('workCard.promoVideo')}
            </DialogTitle>
            <div className="flex items-center space-x-4 text-sm text-soft-gray-400">
              <div className="flex items-center">
                <Eye className="w-4 h-4 mr-1" />
                {viewCount.toLocaleString()}{t('workCard.views')}
              </div>
            </div>
          </DialogHeader>
          <div className="relative pt-[56.25%] w-full bg-black rounded-lg overflow-hidden mb-4">
            {work.videoUrl?.includes('bilibili.com') ? (
              <iframe
                className="absolute top-0 left-0 w-full h-full"
                src={work.videoUrl.replace('https://www.bilibili.com/video/', 'https://player.bilibili.com/player.html?bvid=')}
                allowFullScreen
              />
            ) : work.videoUrl?.includes('youtube.com') ? (
              <iframe
                className="absolute top-0 left-0 w-full h-full"
                src={work.videoUrl.replace('https://www.youtube.com/watch?v=', 'https://www.youtube.com/embed/')}
                allowFullScreen
              />
            ) : (
              <video
                className="absolute top-0 left-0 w-full h-full"
                src={work.videoUrl || undefined}
                controls
                autoPlay
                playsInline
              />
            )}
          </div>
          <div className="space-y-4 pb-4">
            <div className="flex flex-wrap gap-2">
              {work.authors.map((member) => (
                <div key={member.id} className="flex items-center bg-soft-gray-800 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full">
                  <span className="text-pure-white font-medium text-sm">{member.name}</span>
                  <span className="ml-1 sm:ml-2 px-1.5 sm:px-2 py-0.5 bg-academy-blue-900/50 text-academy-blue-300 text-xs rounded-full">
                    {member.role}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-soft-gray-300 text-sm leading-relaxed">{work.description}</p>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4 text-sm text-soft-gray-400 pt-4 border-t border-soft-gray-800">
              <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                <span>{t('workCard.statusLabel')}{getStatusLabel(work.status, t)}</span>
                <span>{t('workCard.submitted')}{work.submitDate}</span>
              </div>
              {work.award && (
                <div className="flex items-center bg-gradient-to-r from-yellow-400 to-yellow-500 text-yellow-900 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm">
                  <Award className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                  {work.award}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 登录提示弹窗 */}
      <Dialog open={isLoginDialogOpen} onOpenChange={setIsLoginDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('workCard.loginRequired.title')}</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              {t('workCard.loginRequired.message')}
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setIsLoginDialogOpen(false)}
            >
              {t('workCard.loginRequired.cancel')}
            </Button>
            <Button onClick={handleLoginConfirm}>
              {t('workCard.loginRequired.loginButton')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default WorkCard