'use client';
import { useState } from 'react';
import { useSession } from 'next-auth/react';

export default function VoteButton({ workId }: { workId: string }) {
  const { data: session } = useSession();
  const [voted, setVoted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleVote = async () => {
    if (!session) {
      window.location.href = '/login';
      return;
    }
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
      } else {
        alert(data.error || '投票失败');
      }
    } catch {
      alert('网络错误');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleVote}
      disabled={voted || loading}
      className={`px-5 py-2.5 text-sm rounded-lg transition-all ${
        voted 
          ? 'bg-green-600/80 text-white cursor-default' 
          : 'bg-academy-blue-600 hover:bg-academy-blue-700 text-white shadow-lg shadow-academy-blue-500/20'
      }`}
    >
      {voted ? '✓ 已投票' : loading ? '投票中...' : '👍 投票'}
    </button>
  );
}
