"use client"

import { useState, useEffect, useMemo, useCallback, useRef } from "react"
import { Eye, Heart, Award, ExternalLink, Gamepad2, Trophy, Star, Search, ChevronDown, RefreshCw } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import WorkCard from "@/components/works/WorkCard"
import { Work } from "@/components/works/WorkCard"
import { toast } from "sonner"
import { useLanguage } from "@/lib/i18n/language-context"
import { useCategories } from "@/hooks/useCategories"

export default function PastWorksGallery() {
  const [works, setWorks] = useState<Work[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false) // 移动端加载更多状态
  const [selectedWork, setSelectedWork] = useState<number | null>(null)
  const [filter, setFilter] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [displayCount, setDisplayCount] = useState(100) // 获取更多作品用于分页显示
  const [hasMore, setHasMore] = useState(true)
  const [selectedYear, setSelectedYear] = useState("all")
  const [total, setTotal] = useState(0)
  const [availableYears, setAvailableYears] = useState<string[]>([])
  const [yearsLoading, setYearsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1) // 桌面端分页状态
  const itemsPerPage = 6 // 每页显示 6 个作品

  // 滚动容器 ref
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const loadMoreTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const { fetchWithLocale, t, locale } = useLanguage()

  const { getCategoryOptions } = useCategories()
  
  const categories = useMemo(() => {
    const categoryOptions = getCategoryOptions(locale)
    return [
      { value: 'all', label: t('pastWorks.all') },
      ...categoryOptions
    ]
  }, [getCategoryOptions, locale, t])
  
  // 动态生成年份选项
  const years = useMemo(() => {
    const yearOptions = [{ value: 'all', label: t('pastWorks.allYears') }]
    
    // 将年份按降序排列（最新的年份在前）
    const sortedYears = [...availableYears].sort((a, b) => parseInt(b) - parseInt(a))
    
    sortedYears.forEach(year => {
      yearOptions.push({
        value: year,
        label: t('pastWorks.year').replace('{{year}}', year)
      })
    })
    
    return yearOptions
  }, [availableYears, t, locale])

    const statusMap = useMemo(() => ({
    all: t('pastWorks.all'),
    draft: t('voting.status.draft'),
    pending: t('voting.status.pending'),
    approved: t('voting.status.approved'),
    rejected: t('voting.status.rejected')
  }), [t, locale]);

  // 获取所有可用的年份
  const fetchAvailableYears = async () => {
    try {
      setYearsLoading(true)
      const searchParams = new URLSearchParams()
      searchParams.set('isActive', '0')
      searchParams.set('status', 'approved')
      searchParams.set('getYears', 'true') // 添加特殊标记用于获取年份
      searchParams.set('_t', Date.now().toString())
      
      const data = await fetchWithLocale<{
        years?: string[];
        works?: Work[];
      }>(`/api/works?${searchParams.toString()}`, {
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      })
      
      // 如果API返回了years字段
      if (data.years && Array.isArray(data.years)) {
        setAvailableYears(data.years)
      } else {
        // 降级方案：从作品列表中提取年份
        const years = new Set<string>()
        if (data.works && Array.isArray(data.works)) {
          data.works.forEach((work: Work) => {
            if (work.year) {
              years.add(work.year.toString())
            }
          })
        }
        setAvailableYears(Array.from(years))
      }
    } catch (error) {
      console.error('获取年份失败:', error)
      // 失败时使用当前年份作为默认值
      const currentYear = new Date().getFullYear().toString()
      setAvailableYears([currentYear])
    } finally {
      setYearsLoading(false)
    }
  }

    const fetchWorks = async (isLoadMore = false) => {
    if (refreshing || (isLoadMore && isLoadingMore)) return;
    if (isLoadMore) {
      setIsLoadingMore(true);
    } else {
      loading ? null : setRefreshing(true);
    }

    try {
      const searchParams = new URLSearchParams()
      if (filter !== 'all') searchParams.set('category', filter)
      if (selectedYear !== 'all') searchParams.set('year', selectedYear)
      if (searchQuery) searchParams.set('search', searchQuery)

      // 加载更多时追加，否则重置
      const currentLimit = isLoadMore ? 10 : displayCount;
      const currentOffset = isLoadMore ? works.length : 0;

      searchParams.set('limit', currentLimit.toString())
      searchParams.set('offset', currentOffset.toString())
      searchParams.set('isActive', '0')
      searchParams.set('status', 'approved')
      searchParams.set('_t', Date.now().toString())

            const data = await fetchWithLocale<{
        works: Work[],
        total: number,
        hasMore: boolean
      }>(`/api/works?${searchParams.toString()}`, {
        cache: 'no-cache',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      })

      if (isLoadMore) {
        // 追加新作品，避免重复
        setWorks(prevWorks => {
          const existingIds = new Set(prevWorks.map(w => w.id));
          const newWorks = data.works.filter(w => !existingIds.has(w.id));
          return [...prevWorks, ...newWorks];
        });
      } else {
        setWorks(data.works)
        setTotal(data.total)
      }

      setHasMore(data.hasMore)

            if (refreshing) {
        toast.success(t('pastWorks.dataUpdated'), {
          position: 'bottom-right',
          duration: 1500
        });
      }
    } catch (error) {
      console.error('获取作品失败:', error)
      toast.error(t('pastWorks.fetchError'))
    } finally {
      if (isLoadMore) {
        setIsLoadingMore(false);
      } else {
        setLoading(false)
        setRefreshing(false)
      }
    }
  }

  // 移动端加载更多
  const loadMore = useCallback(() => {
    if (loading || !hasMore || isLoadingMore) {
      return;
    }
    fetchWorks(true);
  }, [loading, hasMore, isLoadingMore]);

  // 滚动处理
  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;

    // 防抖处理加载更多
    if (loadMoreTimeoutRef.current) {
      clearTimeout(loadMoreTimeoutRef.current);
    }

    const scrollThreshold = scrollHeight - scrollTop - clientHeight;

    if (scrollThreshold <= 200 && hasMore && !isLoadingMore && !loading) {
      loadMoreTimeoutRef.current = setTimeout(() => {
        loadMore();
      }, 100);
    }
  }, [hasMore, isLoadingMore, loading, loadMore]);
  
  // 初始化时获取可用年份
  useEffect(() => {
    fetchAvailableYears()
  }, [locale])
  
    useEffect(() => {
    setLoading(true);
    fetchWorks();
  }, [filter, searchQuery, selectedYear, displayCount, locale])
  


  const handleVoteSuccess = (workId: string) => {
    // 更新对应作品的投票数
    setWorks(prev => prev.map(work => 
      work.id === parseInt(workId) 
        ? { ...work, votes: work.votes + 1 }
        : work
    ))
  }

  return (
    <div className="space-y-8 sm:space-y-12 animate-slide-up">
      {/* Section Header */}
      <div className="text-center space-y-3 sm:space-y-4 relative">
        {}
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-40 bg-soft-gray-200/50 rounded-full blur-xl opacity-40"></div>
        <div className="absolute -top-5 left-1/3 w-20 h-20 bg-academy-blue-100/30 rounded-full blur-lg"></div>
        <div className="absolute top-10 right-1/4 w-16 h-16 bg-academy-blue-200/20 rounded-full blur-md"></div>
        
        {}
        <div className="relative">
          <div className="flex items-center justify-center">
            <div className="h-px w-10 bg-gradient-to-r from-transparent to-academy-blue-300 mr-4 hidden sm:block"></div>
            <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-academy-blue-600" />
            <div className="h-px w-10 bg-gradient-to-l from-transparent to-academy-blue-300 ml-4 hidden sm:block"></div>
          </div>
          <div className="flex items-center justify-center mt-3">
            <h2 className="text-3xl sm:text-4xl font-bold text-soft-gray-900">
              {t('pastWorks.title')}
            </h2>
            {/* <button
              onClick={fetchWorks}
              className="ml-4 flex items-center text-academy-blue-600 text-xs bg-academy-blue-100 hover:bg-academy-blue-200 px-2 py-1 rounded-full transition-colors"
              title={t('pastWorks.refreshTitle')}
              disabled={refreshing}
            >
              {refreshing ? (
                <>
                  <RefreshCw className="w-3 h-3 mr-1 animate-spin" />
                  {t('pastWorks.refreshing')}
                </>
              ) : (
                <>
                  <RefreshCw className="w-3 h-3 mr-1" />
                  {t('pastWorks.refresh')}
                </>
              )}
            </button> */}
          </div>
          
          {}
          {/* <div className="flex items-center justify-center mt-2">
            {isConnected ? (
              <div className="flex items-center text-green-600 text-xs">
                <Wifi className="w-3 h-3 mr-1 animate-pulse" />
                {t('pastWorks.connected')}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="flex items-center text-red-600 text-xs">
                  <WifiOff className="w-3 h-3 mr-1" />
                  {error || t('pastWorks.disconnected')}
                </div>
                <button 
                  onClick={() => reconnect()}
                  className="text-xs bg-academy-blue-100 hover:bg-academy-blue-200 text-academy-blue-600 px-2 py-0.5 rounded-full transition-colors"
                >
                  {t('pastWorks.reconnect')}
                </button>
              </div>
            )}
          </div> */}
        </div>
        
        <p className="text-soft-gray-600 text-base sm:text-lg max-w-2xl mx-auto relative">
          {t('pastWorks.subtitle')}
        </p>
      </div>

      {/* Category Filter and Search */}
      <div className="space-y-4">
        {/* Category Filter and Year Select */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Category Filter */}
          <div className="overflow-x-auto pb-2 hide-scrollbar flex-1">
            <div className="flex flex-nowrap justify-start sm:justify-center gap-2 min-w-min">
              {categories.map((category) => (
                <button
                  key={category.value}
                  onClick={() => setFilter(category.value)}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap touch-target-larger ${
                    filter === category.value
                      ? "bg-academy-blue-600 text-pure-white shadow-md"
                      : "bg-pure-white text-soft-gray-700 hover:text-academy-blue-600 hover:bg-academy-blue-50 border border-soft-gray-200"
                  }`}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          {/* Year Select */}
          <div className="relative w-full sm:w-40">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full appearance-none bg-card text-foreground rounded-lg pl-4 pr-10 py-2 focus:outline-none focus:ring-2 focus:ring-academy-blue-200 border border-border transition-all duration-200"
            >
              {years.map(year => (
                <option key={year.value} value={year.value}>{year.label}</option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-soft-gray-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Search Box */}
        <div className="flex justify-center">
          <div className="relative w-full max-w-md">
            <input
              type="text"
              placeholder={t('pastWorks.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-card text-foreground placeholder:text-muted-foreground rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-academy-blue-200 border border-border transition-all duration-200"
            />
            <Search className="w-4 h-4 text-soft-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      {/* Works Grid - 移动端滚动，桌面端分页 */}
      <div className="space-y-6">
        {loading && works.length === 0 ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-academy-blue-600"></div>
          </div>
        ) : works.length > 0 ? (
          <>
            {/* 作品网格容器 - 移动端滚动，桌面端分页 */}
            <div
              ref={scrollContainerRef}
              className="
                /* 移动端：使用视口单位限制高度，启用滚动 */
                max-h-[70dvh] overflow-y-auto scroll-smooth sm:max-h-none sm:overflow-visible
                /* 滚动条样式 */
                [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-soft-gray-100
                [&::-webkit-scrollbar-thumb]:bg-soft-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full
                hover:[&::-webkit-scrollbar-thumb]:bg-soft-gray-400
                /* 优化滚动性能 */
                overscroll-behavior-y-contain
                /* 间距 */
                p-4 sm:p-0
              "
              onScroll={handleScroll}
              style={{ scrollBehavior: 'smooth' }}
            >
              {/* 作品网格 - 移动端显示全部，桌面端分页 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {works.map((work, index) => {
                  // 移动端：显示全部作品
                  // 桌面端：只显示当前页的作品
                  const startIdx = (currentPage - 1) * itemsPerPage
                  const endIdx = startIdx + itemsPerPage
                  const showOnDesktop = index >= startIdx && index < endIdx

                  return (
                    <div
                      key={work.id}
                      className={`
                        /* 移动端：显示全部 */
                        /* 桌面端分页控制：隐藏不在当前页的作品 */
                        sm:${showOnDesktop ? 'block' : 'hidden'}
                      `}
                    >
                      <WorkCard
                        work={work}
                        onVoteSuccess={handleVoteSuccess}
                      />
                    </div>
                  )
                })}
              </div>

              {/* 加载更多状态 - 移动端 */}
              {isLoadingMore && (
                <div className="text-center py-4 sm:hidden">
                  <div className="flex items-center justify-center gap-2 text-soft-gray-600">
                    <div className="w-4 h-4 border-2 border-soft-gray-300 border-t-academy-blue-600 rounded-full animate-spin"></div>
                    <span className="text-sm">{t('voting.loadingMore')}</span>
                  </div>
                </div>
              )}

              {/* 加载更多按钮 - 移动端 */}
              {hasMore && !isLoadingMore && (
                <div className="text-center py-4 sm:hidden">
                  <button
                    onClick={loadMore}
                    className="bg-academy-blue-600 hover:bg-academy-blue-700 text-white px-6 py-3 rounded-full font-medium transition-all duration-200 flex items-center gap-2 mx-auto min-w-[120px] min-h-[44px]"
                  >
                    <span>{t('voting.loadMore')}</span>
                  </button>
                </div>
              )}

              {/* 底部状态提示 - 移动端 */}
              {!loading && !isLoadingMore && works.length > 0 && !hasMore && (
                <div className="text-center py-4 text-soft-gray-600 text-sm sm:hidden">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    {t('voting.allWorksDisplayed')}
                  </div>
                </div>
              )}
            </div>

            {/* 桌面端分页导航 - 仅桌面端显示 */}
            {works.length > itemsPerPage && (
              <div className="hidden sm:block">
                <div className="flex items-center justify-center gap-2 py-4 flex-wrap">
                  {/* 首页按钮 */}
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-soft-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[44px]"
                  >
                    {t('voting.pagination.firstPage')}
                  </button>

                  {/* 上一页按钮 */}
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-soft-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[44px]"
                  >
                    {t('voting.pagination.prevPage')}
                  </button>

                  {/* 页码按钮 */}
                  {(() => {
                    const totalPages = Math.ceil(works.length / itemsPerPage)
                    const pages = []
                    // 显示最多 5 个页码
                    let startPage = Math.max(1, currentPage - 2)
                    const endPage = Math.min(totalPages, startPage + 4)

                    if (endPage - startPage < 4) {
                      startPage = Math.max(1, endPage - 4)
                    }

                    for (let i = startPage; i <= endPage; i++) {
                      pages.push(i)
                    }

                    return pages.map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-4 py-2 rounded-lg transition-colors min-w-[44px] ${
                          currentPage === page
                            ? 'bg-academy-blue-600 text-white font-bold'
                            : 'bg-white/10 hover:bg-white/20 text-soft-gray-900'
                        }`}
                      >
                        {page}
                      </button>
                    ))
                  })()}

                  {/* 下一页按钮 */}
                  <button
                    onClick={() => setCurrentPage(p => Math.min(Math.ceil(works.length / itemsPerPage), p + 1))}
                    disabled={currentPage >= Math.ceil(works.length / itemsPerPage)}
                    className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-soft-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[44px]"
                  >
                    {t('voting.pagination.nextPage')}
                  </button>

                  {/* 末页按钮 */}
                  <button
                    onClick={() => setCurrentPage(Math.ceil(works.length / itemsPerPage))}
                    disabled={currentPage >= Math.ceil(works.length / itemsPerPage)}
                    className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-soft-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[44px]"
                  >
                    {t('voting.pagination.lastPage')}
                  </button>

                  {/* 页码信息 */}
                  <span className="text-soft-gray-600 text-sm px-2">
                    {t('voting.pagination.page').replace('{{current}}', currentPage.toString()).replace('{{total}}', Math.ceil(works.length / itemsPerPage).toString())}
                  </span>
                </div>
              </div>
            )}

            {/* Total count display */}
            <div className="text-center text-sm text-soft-gray-500 py-2">
              {t('pastWorks.totalWorks')}: {total}
            </div>
          </>
        ) : (
          <div className="text-center py-12 text-soft-gray-600">
            {t('pastWorks.noWorksFound')}
          </div>
        )}
      </div>
    </div>
  )
}
