import { useState, useEffect, useCallback } from 'react'
import { useLanguage } from '@/lib/i18n/language-context'

interface VoteStatus {
  todayVotes: number
  remainingVotes: number
  maxVotesPerDay: number
  canVote: boolean
}

// 全局投票状态管理
let globalVoteStatus: VoteStatus | null = null
let isLoading = false
let listeners: Set<(status: VoteStatus | null) => void> = new Set()

export function useVoteStatus() {
  const [voteStatus, setVoteStatus] = useState<VoteStatus | null>(globalVoteStatus)
  const [loading, setLoading] = useState(false)
  const { fetchWithLocale } = useLanguage()

  // 订阅全局状态变化
  useEffect(() => {
    const listener = (status: VoteStatus | null) => {
      setVoteStatus(status)
    }
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }, [])

  const fetchVoteStatus = useCallback(async () => {
    if (isLoading || globalVoteStatus) {
      return globalVoteStatus
    }

    isLoading = true
    setLoading(true)
    
    try {
      const response = await fetchWithLocale<{ success: boolean; data: VoteStatus }>('/api/vote/status')
      if (response.success) {
        globalVoteStatus = response.data
        // 通知所有监听器
        listeners.forEach(listener => listener(globalVoteStatus))
        return globalVoteStatus
      }
    } catch (error) {
      console.error('获取投票状态失败:', error)
    } finally {
      isLoading = false
      setLoading(false)
    }
    
    return null
  }, [fetchWithLocale])

  const updateVoteStatus = useCallback((updater: (prev: VoteStatus) => VoteStatus) => {
    if (globalVoteStatus) {
      globalVoteStatus = updater(globalVoteStatus)
      // 通知所有监听器
      listeners.forEach(listener => listener(globalVoteStatus))
    }
  }, [])

  return {
    voteStatus,
    loading,
    fetchVoteStatus,
    updateVoteStatus
  }
}