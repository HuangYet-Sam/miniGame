'use client';

import { useState } from 'react';

interface PlayButtonProps {
  workId: number;
  demoUrl: string;
  label?: string;
}

export default function PlayButton({ workId, demoUrl, label = '🎮 在线试玩' }: PlayButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // 先记录试玩
      await fetch('/api/works/play', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workId }),
      });
    } catch (error) {
      console.error('记录试玩失败:', error);
    } finally {
      // 无论记录成功与否，都跳转到试玩页面
      window.open(demoUrl, '_blank');
      setLoading(false);
    }
  };

  return (
    <a
      href={demoUrl}
      onClick={handleClick}
      className={`px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors inline-flex items-center ${loading ? 'opacity-70 pointer-events-none' : ''}`}
    >
      {loading ? '正在跳转...' : label}
    </a>
  );
}
