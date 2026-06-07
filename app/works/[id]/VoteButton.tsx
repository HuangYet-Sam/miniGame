'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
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

interface VoteStatus {
  todayVotes: number;
  remainingVotes: number;
  maxVotesPerDay: number;
  canVote: boolean;
}

export default function VoteButton({ workId }: { workId: string }) {
  const { data: session } = useSession();
  const [voted, setVoted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [voteStatus, setVoteStatus] = useState<VoteStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);

  // 获取投票状态
  useEffect(() => {
    const fetchVoteStatus = async () => {
      try {
        const res = await fetch('/api/vote/status');
        const data = await res.json();
        if (data.success) {
          setVoteStatus(data.data);
        }
      } catch (error) {
        console.error('获取投票状态失败:', error);
      } finally {
        setStatusLoading(false);
      }
    };

    fetchVoteStatus();
  }, [voted]); // 投票后重新获取状态

  const handleVoteClick = () => {
    if (!session) {
      window.location.href = '/login';
      return;
    }

    if (voteStatus && !voteStatus.canVote) {
      toast.error('今日投票次数已用完', {
        description: `每日最多可投 ${voteStatus.maxVotesPerDay} 票，请明天再来`,
      });
      return;
    }

    setShowConfirm(true);
  };

  const handleConfirmVote = async () => {
    setShowConfirm(false);
    setLoading(true);

    try {
      const res = await fetch('/api/vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workId }),
      });
      const data = await res.json();

      if (data.success) {
        setVoted(true);
        toast.success('投票成功！', {
          description: data.remainingVotes > 0
            ? `今日剩余票数：${data.remainingVotes} 票`
            : '今日票数已用完',
        });
      } else {
        toast.error('投票失败', {
          description: data.error || '未知错误',
        });
      }
    } catch {
      toast.error('网络错误', {
        description: '请检查网络连接后重试',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handleVoteClick}
        disabled={voted || loading || statusLoading}
        className={`px-5 py-2.5 text-sm rounded-lg transition-all ${
          voted
            ? 'bg-green-600/80 text-white cursor-default'
            : 'bg-academy-blue-600 hover:bg-academy-blue-700 text-white shadow-lg shadow-academy-blue-500/20'
        } ${loading || statusLoading ? 'opacity-70 cursor-wait' : ''}`}
      >
        {voted ? '✓ 已投票' : loading ? '投票中...' : statusLoading ? '加载中...' : '👍 投票'}
      </button>

      {/* 投票确认对话框 */}
      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent className="sm:max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle>确认投票</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-2">
                <p>您确定要为这个作品投票吗？</p>
                {voteStatus && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">今日剩余票数：</span>
                    <span className="font-semibold text-academy-blue-600">
                      {voteStatus.remainingVotes} / {voteStatus.maxVotesPerDay}
                    </span>
                  </div>
                )}
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmVote}
              className="bg-academy-blue-600 hover:bg-academy-blue-700"
            >
              确认投票
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
