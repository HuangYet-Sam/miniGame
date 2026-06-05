"use client"

import { useState, useEffect, useMemo, useCallback, useRef, memo } from "react"
import {
  Vote,
  Users,
  Clock,
  Target,
  Gamepad2,
  TrendingUp,
  Crown,
  Medal,
  Star,
  ChevronUp,
  ChevronDown,
  Minus,
  Search,
  RefreshCw,
} from "lucide-react"
import WorkCard from "@/components/works/WorkCard"
import { Work } from "@/components/works/WorkCard"
import { toast } from "sonner"
// import { useRealtimeContext } from "./providers" // 已移除实时数据更新
import { useSystemConfig } from "@/hooks/useSystemConfig"
import { useVotingSettings } from "@/hooks/useVotingSettings"
import { useLanguage } from "@/lib/i18n/language-context"
import { getFriendlyErrorMessage } from "@/lib/i18n/error-messages"
import { useCategories } from "@/hooks/useCategories"
import { useDebounce } from "@/hooks/useDebounce"

interface RankingItem {
  id: number
  rank: number
  title: string
  author: string
  category: string
  votes: number
  trend: "up" | "down" | "same"
  trendValue: number
  avatar: string
  badge: string
}

declare global {
  interface Window {
    batchUpdateTimer: ReturnType<typeof setTimeout> | null;
  }
}

if (typeof window !== 'undefined') {
  window.batchUpdateTimer = null;
}

export default function VotingSection() {
  const { t } = useLanguage()
  const [rankings, setRankings] = useState<RankingItem[]>([]) // 显示在排行榜中的前6名
  const [works, setWorks] = useState<Work[]>([]) // 分页显示的作品列表
  const [allWorksForRanking, setAllWorksForRanking] = useState<Work[]>([]) // 所有作品数据，用于完整排序计算
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [rankingRefreshing, setRankingRefreshing] = useState(false) // 独立的排行榜刷新状态
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const debouncedSearchQuery = useDebounce(searchQuery, 500) // 500ms防抖延迟
  const [displayCount, setDisplayCount] = useState(12)
  const [hasMore, setHasMore] = useState(true)
  const [totalVotes, setTotalVotes] = useState(0)
  const [totalParticipants, setTotalParticipants] = useState(0)
  const [totalWorks, setTotalWorks] = useState(0)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [categoryWorkCounts, setCategoryWorkCounts] = useState<Record<string, number>>({})
  
  // 性能优化：使用 ref 追踪滚动位置和防抖
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const loadMoreTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const lastScrollTopRef = useRef(0)
  
    // const { realtimeData, isConnected, error, reconnect } = useRealtimeContext() // 已移除实时数据更新
  
  const { fetchWithLocale, locale } = useLanguage()

  const { loading: configLoading } = useSystemConfig(false) // 禁用自动刷新

  const { settings: votingSettings, loading: votingSettingsLoading } = useVotingSettings()
  
  // 判断是否显示实时结果
  const showRealTimeResults = votingSettings?.showRealTimeResults !== false

  // 完整排序算法：处理所有作品的排序
  const createCompleteRanking = useCallback((allWorks: Work[]): RankingItem[] => {
    if (!allWorks || allWorks.length === 0) return [];
    
    // 完整排序：按票数降序，票数相同时按ID升序（确保稳定排序）
    const sortedWorks = [...allWorks].sort((a, b) => {
      if (b.votes !== a.votes) {
        return b.votes - a.votes; // 票数降序
      }
      return a.id - b.id; // 票数相同时按ID升序，确保排序稳定
    });
    
    // 为所有作品创建排名数据
    const completeRankings: RankingItem[] = sortedWorks.map((work, index) => {
      // 根据排名设置徽章
      let badge = "star";
      if (index === 0) badge = "crown";
      else if (index < 3) badge = "medal";
      
      return {
        id: work.id,
        rank: index + 1,
        title: work.title,
        author: work.authors[0]?.name || t('voting.unknownAuthor'),
        category: work.category,
        votes: work.votes,
        trend: "same" as const,
        trendValue: 0,
        avatar: "/placeholder.svg?height=60&width=60",
        badge
      };
    });
    
    return completeRankings;
  }, [t]);
  
  // 获取所有作品用于排名计算
  const fetchAllWorksForRanking = useCallback(async () => {
    try {
      const searchParams = new URLSearchParams();
      if (selectedCategory !== 'all') searchParams.set('category', selectedCategory);
      if (debouncedSearchQuery) searchParams.set('search', debouncedSearchQuery);
      searchParams.set('locale', locale); // 传递当前语言
      
      // 获取用于排名计算的作品（优化性能：限制在合理范围内）
      searchParams.set('limit', '100'); // 减少到100条以优化性能
      searchParams.set('offset', '0');
      searchParams.set('isActive', '1');
      searchParams.set('status', 'approved');
      
      const response = await fetch(`/api/works?${searchParams.toString()}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const friendlyError = getFriendlyErrorMessage(new Error(`API request failed: ${response.status}`));
        throw new Error(friendlyError);
      }
      
      const data = await response.json() as {
        works: Work[],
        total: number,
        hasMore: boolean
      };
      
      setAllWorksForRanking(data.works);
      
      // 创建完整排名
      const completeRankings = createCompleteRanking(data.works);
      
      // 只显示前6名在排行榜中
      setRankings(completeRankings.slice(0, 6));
      
      return data.works;
    } catch (error) {
      console.error('Failed to fetch all works for ranking:', error);
      return [];
    }
  }, [selectedCategory, debouncedSearchQuery, createCompleteRanking]);
 
   // 获取完整排序结果的hook
   const getCompleteRankings = useCallback((): RankingItem[] => {
     return createCompleteRanking(allWorksForRanking);
   }, [allWorksForRanking, createCompleteRanking]);
   
   // 根据作品ID获取排名
   const getWorkRank = useCallback((workId: number): number => {
     const completeRankings = getCompleteRankings();
     const ranking = completeRankings.find(r => r.id === workId);
     return ranking ? ranking.rank : 0;
   }, [getCompleteRankings]);
 
 
     // 用 ref 追踪 works 长度和加载状态，避免 useCallback 依赖导致回调重建
    const worksLengthRef = useRef(works.length);
    worksLengthRef.current = works.length;

    // 使用 ref 存储加载状态的最新值，避免 stale closure
    const loadingStateRef = useRef({ refreshing, isLoadingMore, loading });
    loadingStateRef.current = { refreshing, isLoadingMore, loading };

    const fetchWorks = useCallback(async (isLoadMore = false, preserveScroll = false) => {
    // 使用 ref 中的最新状态值，避免依赖这些状态导致循环重建
    const { refreshing: isRefreshing, isLoadingMore: isActuallyLoadingMore } = loadingStateRef.current;
    if (isRefreshing || (isLoadMore && isActuallyLoadingMore)) return;
    
    // 保存当前滚动位置
    const currentScrollTop = preserveScroll && scrollContainerRef.current ? 
      scrollContainerRef.current.scrollTop : 0;
    
    if (isLoadMore) {
      setIsLoadingMore(true);
    } else {
      loading ? null : setRefreshing(true);
    }
    
    try {
      const searchParams = new URLSearchParams()
      if (selectedCategory !== 'all') searchParams.set('category', selectedCategory)
      if (debouncedSearchQuery) searchParams.set('search', debouncedSearchQuery)
      searchParams.set('locale', locale) // 传递当前语言
      
      // 优化：分页加载逻辑
      const currentLimit = isLoadMore ? 10 : displayCount;
      const currentOffset = isLoadMore ? worksLengthRef.current : 0;
      

      
      searchParams.set('limit', currentLimit.toString())
      searchParams.set('offset', currentOffset.toString())
      searchParams.set('isActive', '1')
      searchParams.set('status', 'approved')       
      
      const response = await fetch(`/api/works?${searchParams.toString()}`, {
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        const friendlyError = getFriendlyErrorMessage(new Error(`API request failed: ${response.status}`));
        throw new Error(friendlyError);
      }
      
      const data = await response.json() as {
        works: Work[],
        total: number,
        hasMore: boolean
      };
      
      if (isLoadMore) {
        // 加载更多时追加到现有列表，避免重复
        setWorks(prevWorks => {
          const existingIds = new Set(prevWorks.map(w => w.id));
          const newWorks = data.works.filter(w => !existingIds.has(w.id));

          return [...prevWorks, ...newWorks];
        });
      } else {
        // 重新加载时替换整个列表
        setWorks(data.works);
        
        // 恢复滚动位置
        if (preserveScroll && scrollContainerRef.current && currentScrollTop > 0) {
          // 使用双重 requestAnimationFrame 确保 DOM 完全更新后再恢复滚动位置
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              if (scrollContainerRef.current) {
                scrollContainerRef.current.scrollTop = currentScrollTop;
                // 记录恢复的滚动位置
                lastScrollTopRef.current = currentScrollTop;
              }
            });
          });
        }
      }
      
      setHasMore(data.hasMore)
      setTotalWorks(data.total)
      
      // 只在非加载更多模式下更新排名和统计数据
      if (!isLoadMore) {
        // 获取所有作品用于完整排序
        const allWorksForStats = await fetchAllWorksForRanking();
        
        if (allWorksForStats.length > 0) {
          const votesSum = allWorksForStats.reduce((sum: number, work: Work) => sum + work.votes, 0);
          setTotalVotes(votesSum);
          setTotalParticipants(Math.floor(votesSum / 3));
        }
        
        if (refreshing) {
          toast.success(t('voting.dataUpdated'), { 
            position: 'bottom-right',
            duration: 1500
          });
        }
      }
    } catch (error) {
      console.error('Failed to fetch works:', error)
      toast.error(t('voting.fetchError'))
    } finally {
      if (isLoadMore) {
        setIsLoadingMore(false)
      } else {
        setLoading(false)
        setRefreshing(false)
      }
    }
  }, [selectedCategory, debouncedSearchQuery, displayCount, fetchWithLocale, t, fetchAllWorksForRanking, scrollContainerRef]) // refreshing, isLoadingMore, loading 已通过 loadingStateRef 追踪
  
  useEffect(() => {
    setLoading(true);
    setHasMore(true); // 重置hasMore状态
    // 不清空作品列表，而是在fetchWorks中处理，保持滚动位置
    fetchWorks(false, true); // 传入preserveScroll=true保持滚动位置
  }, [selectedCategory, debouncedSearchQuery, locale])
  
  const { getCategoryOptions, getCategoryName } = useCategories()
  
  // 获取每个分类的作品数量
  const fetchCategoryWorkCounts = useCallback(async () => {
    try {
      const allCategories = getCategoryOptions(locale);
      const counts: Record<string, number> = {};
      
      // 获取每个分类的作品数量
      for (const category of allCategories) {
        const searchParams = new URLSearchParams();
        searchParams.set('category', category.value);
        searchParams.set('locale', locale); // 传递当前语言
        searchParams.set('limit', '1');
        searchParams.set('offset', '0');
        searchParams.set('isActive', '1');
        searchParams.set('status', 'approved');
        
        const response = await fetch(`/api/works?${searchParams.toString()}`);
        if (response.ok) {
          const data = await response.json();
          counts[category.value] = data.total || 0;
        }
      }
      
      setCategoryWorkCounts(counts);
    } catch (error) {
      console.error('Failed to fetch category work counts:', error);
    }
  }, [getCategoryOptions, locale]);
  
  // 初始化时获取分类作品数量
  useEffect(() => {
    fetchCategoryWorkCounts();
  }, [fetchCategoryWorkCounts])

  // 已移除实时数据监听useEffect，只保留手动刷新功能

  // 优化滚动处理，防止页面跳转
  const loadMore = useCallback(() => {
    if (loading || !hasMore || isLoadingMore) {
      return;
    }
    fetchWorks(true);
  }, [loading, hasMore, isLoadingMore, fetchWorks])

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget
    lastScrollTopRef.current = scrollTop
    
    // 防抖处理加载更多
    if (loadMoreTimeoutRef.current) {
      clearTimeout(loadMoreTimeoutRef.current)
    }
    
    const scrollThreshold = scrollHeight - scrollTop - clientHeight;
    
    if (scrollThreshold <= 200 && hasMore && !isLoadingMore && !loading) {
      loadMoreTimeoutRef.current = setTimeout(() => {
        loadMore()
      }, 100)
    }
  }, [hasMore, isLoadingMore, loading, loadMore])

  const handleVoteSuccess = useCallback((workId: string) => {
    // 投票成功后只更新本地状态，不刷新整个页面数据
    setWorks(prevWorks => 
      prevWorks.map(work => 
        work.id === parseInt(workId) 
          ? { ...work, votes: work.votes + 1 }
          : work
      )
    );
  }, [])

  // 独立的排行榜刷新函数
  const refreshRankingOnly = useCallback(async () => {
    if (rankingRefreshing) return;
    
    setRankingRefreshing(true);
    try {
      // 重新获取所有作品数据用于排行榜计算
      await fetchAllWorksForRanking();
      toast.success(t('voting.dataUpdated'));
    } catch (error) {
      console.error('刷新排行榜失败:', error);
      toast.error(t('voting.fetchError'));
    } finally {
      setRankingRefreshing(false);
    }
  }, [rankingRefreshing, fetchAllWorksForRanking, t])

  // 生成过滤后的分类列表（包含"全部"且隐藏无作品的分类）
  const categories = useMemo(() => {
    const allCategories = getCategoryOptions(locale);
    
    // 过滤出有作品的分类
    const categoriesWithWorks = allCategories.filter(cat => 
      categoryWorkCounts[cat.value] > 0
    ).map(cat => cat.value);
    
    // 始终在开头添加"全部"选项
    return ['all', ...categoriesWithWorks];
  }, [getCategoryOptions, locale, categoryWorkCounts]);
  
  // 移动端优化：memoized组件
  const MemoizedStatCard = memo(({ stat, index }: { stat: any, index: number }) => {
    const IconComponent = stat.icon;
    return (
      <div
        key={index}
        className="bg-white/10 backdrop-blur-sm rounded-xl overflow-hidden relative group"
        style={{ animationDelay: `${index * 100}ms` }}
      >
        <div className={`absolute inset-0 opacity-20 bg-gradient-to-br ${stat.color}`}></div>
        <div className="absolute -right-6 -top-6 w-20 h-20 bg-white/5 rounded-full transform group-hover:scale-150 transition-transform duration-700"></div>
        
        <div className="p-3 sm:p-4 relative z-10">
          <div className="flex items-center mb-2 sm:mb-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center mr-3">
              <IconComponent className="w-4 h-4 text-white group-hover:text-yellow-400 transition-colors duration-300" />
            </div>
            <p className="text-sm text-white/80 font-medium">{stat.title}</p>
          </div>
          <p className="text-xl sm:text-2xl font-bold text-white group-hover:text-yellow-400 transition-colors duration-300">
            {stat.value}
          </p>
        </div>
      </div>
    );
  });
  
  MemoizedStatCard.displayName = 'MemoizedStatCard';

  const getRankIcon = useCallback((rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-yellow-400" />
    if (rank <= 3) return <Medal className="w-6 h-6 text-orange-400" />
    return <Star className="w-6 h-6 text-academy-blue-400" />
  }, [])

  const getTrendIcon = useCallback((trend: string) => {
    if (trend === "up") return <ChevronUp className="w-4 h-4 text-green-400" />
    if (trend === "down") return <ChevronDown className="w-4 h-4 text-red-400" />
    return <Minus className="w-4 h-4 text-soft-gray-400" />
  }, [])

  const getTrendColor = useCallback((trend: string) => {
    if (trend === "up") return "text-green-400"
    if (trend === "down") return "text-red-400"
    return "text-soft-gray-400"
  }, [])

  const calculateRemainingTime = useCallback(() => {
    try {
      if (votingSettingsLoading || !votingSettings || !votingSettings.endDate) {
        return t('voting.calculating')
      }
      
      const endDate = new Date(votingSettings.endDate)
      const now = new Date()
      
      if (now > endDate) {
        return t('voting.ended')
      }
      
      const diffTime = endDate.getTime() - now.getTime()
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
      const diffHours = Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      
      return `${diffDays}${t('voting.days')}${diffHours}${t('voting.hours')}`
    } catch (error) {
      console.error('Error calculating remaining time:', error)
      return t('voting.calculating')
    }
  }, [votingSettingsLoading, votingSettings, t])
  
  // 优化：memoized统计数据
  const statsData = useMemo(() => {
    const baseStats = [
      { icon: Gamepad2, title: t('voting.entries'), value: totalWorks ? totalWorks.toString() : '0', color: "from-red-500 to-red-700" },
      { icon: Clock, title: t('voting.remainingTime'), value: calculateRemainingTime(), color: "from-green-500 to-green-700" },
    ];
    
    // 只有在showRealTimeResults为true时才显示投票相关统计
    if (showRealTimeResults) {
      baseStats.unshift(
        { icon: Users, title: t('voting.participateVoting'), value: `${totalParticipants ? totalParticipants.toLocaleString() : '0'}+`, color: "from-blue-500 to-blue-700" },
        { icon: Vote, title: t('voting.totalVotes'), value: `${totalVotes ? totalVotes.toLocaleString() : '0'}+`, color: "from-purple-500 to-purple-700" }
      );
    }
    
    return baseStats;
  }, [totalParticipants, totalVotes, totalWorks, calculateRemainingTime, t, showRealTimeResults])

    if (configLoading || votingSettingsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
        <span className="ml-3 text-white">{t('voting.checkingSystemStatus')}</span>
      </div>
    );
  }
  
  
  return (
    <div className="space-y-6 sm:space-y-8 md:space-y-10 lg:space-y-12">
      {/* Section Header */}
      <div className="text-center space-y-3 sm:space-y-4 relative">
        {}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-40 bg-white/5 rounded-full blur-xl opacity-60"></div>
        <div className="absolute -top-5 left-1/3 w-20 h-20 bg-yellow-400/10 rounded-full blur-lg"></div>
        <div className="absolute top-10 right-1/4 w-16 h-16 bg-blue-400/10 rounded-full blur-md"></div>
        
        {}
        <div className="relative">
          <div className="flex items-center justify-center">
            <div className="h-px w-10 bg-gradient-to-r from-transparent to-white/50 mr-4 hidden sm:block"></div>
            <Target className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-400 animate-pulse" />
            <div className="h-px w-10 bg-gradient-to-l from-transparent to-white/50 ml-4 hidden sm:block"></div>
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-pure-white mt-3">
            {t('voting.title')}
          </h2>
          

        </div>
        
        <p className="text-white/80 text-base sm:text-lg max-w-2xl mx-auto relative">
          {t('voting.subtitle')}
        </p>
      </div>

      {/* Statistics - 移动端优化 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {statsData.map((stat, index) => (
          <MemoizedStatCard key={index} stat={stat} index={index} />
        ))}
      </div>

      {/* Category Filter - 移动端优化 */}
      <div className="overflow-x-auto pb-2 hide-scrollbar">
        <div className="flex flex-nowrap justify-start sm:justify-center gap-2 min-w-min px-4 sm:px-0">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 sm:px-4 py-2 sm:py-2 rounded-full text-sm sm:text-sm font-medium transition-all duration-200 whitespace-nowrap min-h-[44px] min-w-[44px] flex items-center justify-center ${
                selectedCategory === category
                ? "bg-white text-academy-blue-600 shadow-md scale-105"
                : "bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm active:scale-95"
              }`}
            >
              {category === 'all' ? t('voting.categories.all') : getCategoryName(category)}
            </button>
          ))}
        </div>
      </div>

      {/* Content - 移动端优化布局 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8">
        {/* Left Column - Rankings - 移动端优先显示 - 根据showRealTimeResults配置控制显示 */}
        {showRealTimeResults && (
          <div className="lg:col-span-4 order-1 lg:order-1">
          <div className="bg-white/10 backdrop-blur-sm border-white/20 shadow-xl rounded-xl overflow-hidden lg:sticky lg:top-4">
            <div className="bg-gradient-to-r from-academy-blue-600 to-academy-blue-800 py-3 px-4 sm:px-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg sm:text-xl font-bold text-white flex items-center">
                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                  {t('voting.ranking')}
                </h3>
                <button 
                  onClick={refreshRankingOnly} 
                  className="flex items-center text-white text-xs bg-white/20 hover:bg-white/30 px-2 py-1 rounded transition-colors"
                  title={t('voting.manualRefresh')}
                  disabled={rankingRefreshing}
                >
                  {rankingRefreshing ? (
                    <>
                      <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                      {t('voting.refreshing')}
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-3 h-3 mr-1" />
                      {t('voting.refresh')}
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 space-y-2 sm:space-y-3 relative">
              {}
              <div className="absolute -right-20 -bottom-20 w-40 h-40 bg-academy-blue-600/10 rounded-full blur-xl"></div>
              
              {loading && rankings.length === 0 ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
                </div>
              ) : rankings.length > 0 ? (
                rankings.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white/10 rounded-lg p-2 sm:p-3 hover:bg-white/20 transition-colors duration-300 backdrop-blur-sm hover:-translate-y-1 hover:shadow-lg transform transition-transform"
                  >
                    <div className="flex items-center">
                      {}
                      <div className="flex items-center mr-3">
                        <div className={`w-6 sm:w-8 h-6 sm:h-8 rounded-full flex items-center justify-center mr-2 sm:mr-3 flex-shrink-0 ${
                          item.rank <= 3 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : 'bg-academy-blue-600'
                        }`}>
                      {getRankIcon(item.rank)}
                    </div>
                    <div className="relative">
                          {item.rank <= 3 && (
                            <div className="absolute inset-0 bg-yellow-400/30 rounded-full animate-ping opacity-70"></div>
                          )}
                        </div>
                    </div>

                      {}
                    <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-white text-sm sm:text-base truncate">{item.title}</h4>
                        <div className="flex items-center text-white/70 text-xs">
                          <span className="truncate">{item.author}</span>
                          <span className="mx-1.5">·</span>
                          <span className="text-xs px-1.5 py-0.5 bg-white/20 rounded-full truncate">
                        {getCategoryName(item.category)}
                      </span>
                    </div>
                    </div>

                      {}
                      <div className="text-right ml-2 flex-shrink-0">
                        <div className="text-white font-bold text-sm sm:text-base">{item.votes.toLocaleString()}</div>
                        <div className={`flex items-center justify-end text-xs ${getTrendColor(item.trend)}`}>
                      {getTrendIcon(item.trend)}
                          <span>{item.trendValue}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-white/70">
                  {t('voting.noRankingData')}
                </div>
              )}
            </div>
      </div>
        </div>
        )}

        {/* Right Column - Current Works */}
        <div className={showRealTimeResults ? "lg:col-span-8 order-2 lg:order-2" : "lg:col-span-12 order-1"}>
          <div className="lg:max-h-[calc(100vh-200px)] lg:flex lg:flex-col">
            {/* Header - 移动端优化 */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-white/5 backdrop-blur-sm rounded-t-xl p-4 lg:sticky lg:top-0 lg:z-10 gap-3 sm:gap-0">
              <h3 className="text-lg sm:text-xl font-bold text-white flex items-center">
                <Gamepad2 className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                {t('voting.currentWorks')}
              </h3>
              
              <div className="relative w-full sm:w-auto">
                <input
                  type="text"
                  placeholder={t('voting.searchPlaceholder')}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white/10 text-white placeholder:text-white/50 rounded-lg pl-10 pr-4 py-2 w-full sm:w-48 md:w-64 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all duration-200 min-h-[44px]"
                />
                <Search className="w-4 h-4 text-white/50 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Works Grid - 移动端垂直滑动优化 */}
            <div 
              ref={scrollContainerRef}
              className="
                /* 移动端：使用视口单位限制高度，自适应内容 */
                max-h-[70dvh] overflow-y-auto scroll-smooth
                /* 桌面端：保持原有布局 */
                sm:h-auto sm:max-h-none sm:space-y-4 lg:space-y-6 lg:overflow-y-auto lg:pr-4
                /* 滚动条样式 */
                [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-white/5 
                [&::-webkit-scrollbar-thumb]:bg-white/20 [&::-webkit-scrollbar-thumb]:rounded-full 
                hover:[&::-webkit-scrollbar-thumb]:bg-white/30
                /* 优化滚动性能 */
                will-change-scroll overscroll-behavior-y-contain
              "
              onScroll={handleScroll}
              style={{ scrollBehavior: 'smooth' }}
            >
              {loading && works.length === 0 ? (
                <div className="p-4">
                  <div className="
                    /* 移动端：垂直单列布局 */
                    flex flex-col space-y-4
                    /* 桌面端：网格布局 */
                    sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0 lg:gap-6
                  ">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="bg-white/5 rounded-xl p-4 animate-pulse h-64">
                        <div className="h-32 bg-white/10 rounded-lg mb-3"></div>
                        <div className="h-4 bg-white/10 rounded mb-2"></div>
                        <div className="h-3 bg-white/10 rounded w-2/3"></div>
                      </div>
                    ))}
                  </div>
                </div>
                ) : works.length > 0 ? (
                <>
                  {/* 作品网格 - 移动端垂直滑动，桌面端网格 */}
                  <div className="
                    /* 移动端：垂直单列布局，便于滑动 */
                    flex flex-col space-y-4 p-4
                    /* 桌面端：网格布局 */
                    sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0 lg:gap-6
                  ">
                    {works.map((work) => (
                      <div 
                        key={work.id}
                        className={`
                          /* 移动端：最小高度保证信息完整显示，允许自适应 */
                          min-h-[24rem] flex-shrink-0
                          /* 桌面端：自适应高度 */
                          sm:min-h-0 sm:h-auto sm:flex-shrink
                        `}
                      >
                        <WorkCard 
                          work={work} 
                          showVoteBtn 
                          onVoteSuccess={handleVoteSuccess}
                        />
                      </div>
                    ))}
                  </div>
                  
                  {/* 加载更多状态 - 移动端优化 */}
                  {isLoadingMore && (
                    <div className="text-center py-4">
                      <div className="flex items-center justify-center gap-2 text-white/70">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span className="text-sm">{t('voting.loadingMore')}</span>
                      </div>
                    </div>
                  )}
                  
                  {/* 加载更多按钮 */}
                  {hasMore && !isLoadingMore && (
                    <div className="text-center py-4">
                      <button
                        onClick={loadMore}
                        className="bg-white/20 hover:bg-white/30 text-white px-6 py-3 rounded-full font-medium transition-all duration-200 flex items-center gap-2 mx-auto min-w-[120px] min-h-[44px] backdrop-blur-sm border border-white/20 hover:border-white/40"
                      >
                        <span>{t('voting.loadMore')}</span>
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-12 text-white/70">
                  <div className="w-16 h-16 mx-auto mb-4 bg-white/10 rounded-full flex items-center justify-center">
                    <Gamepad2 className="w-8 h-8 text-white/60" />
                  </div>
                  <div className="text-lg mb-2">{t('voting.noWorksFound')}</div>
                  <div className="text-sm text-white/50">{t('voting.tryDifferentFilter')}</div>
                </div>
              )}
              
              {/* 底部状态提示 */}
              {!loading && !isLoadingMore && works.length > 0 && !hasMore && (
                <div className="text-center py-4 text-white/70 text-sm">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    {t('voting.allWorksDisplayed')}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="text-center mt-8 sm:mt-10">
        <div className="relative inline-block">
          {}
          <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-1000"></div>
        </div>
      </div>
    </div>
  )
}
