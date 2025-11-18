import { useState, useEffect, useCallback } from 'react';

export interface VotingSettings {
  startDate: string;
  endDate: string;
  maxVotesPerUser: number;
  requireLogin: boolean;
  allowMultipleVotes: boolean;
  showRealTimeResults: boolean;
}

export function useVotingSettings() {
  const [settings, setSettings] = useState<VotingSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/voting/settings');
      
      if (!response.ok) {
        throw new Error('获取投票设置失败');
      }
      
      const data = await response.json();
      setSettings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取投票设置失败');
      console.error('获取投票设置失败:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const refetch = useCallback(() => {
    fetchSettings();
  }, [fetchSettings]);

  // 检查当前是否在投票时间范围内
  const isVotingTime = useCallback(() => {
    if (!settings || !settings.startDate || !settings.endDate) {
      return false;
    }

    const now = new Date();
    const startDate = new Date(settings.startDate);
    const endDate = new Date(settings.endDate);

    return now >= startDate && now <= endDate;
  }, [settings]);

  return {
    settings,
    loading,
    error,
    refetch,
    isVotingTime
  };
}