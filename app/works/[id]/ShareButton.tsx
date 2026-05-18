'use client';
import { useState } from 'react';

export default function ShareButton({ workTitle }: { workTitle: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      onClick={handleShare}
      className="px-5 py-2.5 text-sm rounded-lg bg-gray-700/60 border border-gray-600/50 hover:bg-gray-600/60 text-white transition-all"
    >
      {copied ? '✓ 链接已复制' : '🔗 分享'}
    </button>
  );
}
