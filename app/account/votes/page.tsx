'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ThumbsUp, ArrowLeft, Calendar } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

interface MyVotesResponse {
  votedWorkIds: number[];
  todayVotes: number;
}

export default function MyVotesPage() {
  const [loading, setLoading] = useState(true);
  const [todayVotes, setTodayVotes] = useState(0);
  const [votedWorkIds, setVotedWorkIds] = useState<number[]>([]);

  useEffect(() => {
    fetchMyVotes();
  }, []);

  const fetchMyVotes = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/vote/my-votes');
      if (!res.ok) throw new Error('获取投票记录失败');
      const data: MyVotesResponse = await res.json();
      setTodayVotes(data.todayVotes);
      setVotedWorkIds(data.votedWorkIds);
    } catch (error) {
      toast.error('获取投票记录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* 返回按钮 */}
        <Link href="/profile" className="inline-flex items-center text-purple-400 hover:text-purple-300 mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回个人中心
        </Link>

        {/* 标题区域 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <ThumbsUp className="h-8 w-8 text-purple-400" />
            我的投票记录
          </h1>
          <p className="text-gray-400 mt-2">查看您今日为哪些作品投了票</p>
        </div>

        {/* 今日统计 */}
        <Card className="bg-gray-800/50 border-gray-700 mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-purple-400" />
                <span className="text-gray-300">今日投票</span>
              </div>
              <Badge className="bg-purple-600 text-white text-lg px-3 py-1">
                {loading ? <Skeleton className="w-8 h-6" /> : `${todayVotes} 票`}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* 投票记录列表 */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : votedWorkIds.length === 0 ? (
          <Card className="bg-gray-800/50 border-gray-700">
            <CardContent className="p-12 text-center">
              <ThumbsUp className="mx-auto h-12 w-12 mb-4 text-gray-600" />
              <p className="text-gray-400 text-lg">今日还没有投票</p>
              <p className="text-gray-500 text-sm mt-2">去首页为喜欢的作品投票吧！</p>
              <Link href="/">
                <Button className="mt-4 bg-purple-600 hover:bg-purple-700">
                  浏览作品
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {votedWorkIds.map(id => (
              <Card key={id} className="bg-gray-800/50 border-gray-700 hover:border-purple-500/50 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">作品 #{id}</span>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-green-400 border-green-500/50">
                        ✅ 已投票
                      </Badge>
                      <Link href={`/works/${id}`}>
                        <Button variant="outline" size="sm" className="text-purple-400 border-purple-500/50 hover:bg-purple-600/20">
                          查看作品
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
