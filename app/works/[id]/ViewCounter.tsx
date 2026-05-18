'use client';
import { useEffect } from 'react';

export default function ViewCounter({ workId }: { workId: string }) {
  useEffect(() => {
    fetch('/api/works/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workId }),
    }).catch(() => {});
  }, [workId]);
  
  return null;
}
