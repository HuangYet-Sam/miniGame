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

interface WorkInfo {
  id: number;
  title: string;
  image: string | null;
  votes: number;
}

export default function MyVotesPage() {
  const [loading, setLoading] = useState(true);
  const [todayVotes, setTodayVotes] = useState(0);
  const [votedWorkIds, setVotedWorkIds] = useState<number[]>([]);
  const [worksMap, setWorksMap] = useState<Record<number, WorkInfo>>({});

  useEffect(() => {
    fetchMyVotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMyVotes = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/vote/my-votes');
      if (!res.ok) throw new Error('获取投票记录失败');
      const data: MyVotesResponse = await res.json();
      setTodayVotes(data.todayVotes);
      setVotedWorkIds(data.votedWorkIds);

      // 批量获取作品详情
      if (data.votedWorkIds.length > 0) {
        fetchWorksInfo(data.votedWorkIds);
      }
    } catch {
      toast.error('获取投票记录失败');
    } finally {
      setLoading(false);
    }
  };

  // 分批获取作品详情，每批最多10个并发请求，避免 N+1 问题
  const fetchWorksBatch = async (ids: number[], batchSize = 10): Promise<Record<number, WorkInfo>> => {
    const results: Record<number, WorkInfo> = {};
    for (let i = 0; i < ids.length; i += batchSize) {
      const batch = ids.slice(i, i + batchSize);
      const responses = await Promise.all(
        batch.map(async (id) => {
          try {
            const res = await fetch(`/api/works/${id}`);
            if (!res.ok) return null;
            return { id, data: await res.json() };
          } catch {
            return null;
          }
        })
      );
      responses.forEach((result) => {
        if (result && result.data) {
          results[result.id] = {
            id: result.data.id,
            title: result.data.title,
            image: result.data.image,
            votes: result.data.votes,
          };
        }
      });
    }
    return results;
  };

  const fetchWorksInfo = async (ids: number[]) => {
    try {
      const worksInfo = await fetchWorksBatch(ids);
      setWorksMap(worksInfo);
    } catch (error) {
      console.error('获取作品信息失败:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
      <div className="max-w-4xl mx-auto px-3 md:px-4 py-4 md:py-8">
        {/* 返回按钮 */}
        <Link href="/profile" className="inline-flex items-center text-purple-400 hover:text-purple-300 mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          返回个人中心
        </Link>

        {/* 标题区域 */}
        <div className="mb-4 md:mb-8">
          <h1 className="text-xl md:text-3xl font-bold text-white flex items-center gap-2 md:gap-3">
            <ThumbsUp className="h-6 w-6 md:h-8 md:w-8 text-purple-400" />
            我的投票记录
          </h1>
          <p className="text-gray-400 mt-1 md:mt-2 text-sm md:text-base">查看您今日为哪些作品投了票</p>
        </div>

        {/* 今日统计 */}
        <Card className="bg-gray-800/50 border-gray-700 mb-6">
          <CardContent className="p-4 md:p-6">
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
            {votedWorkIds.map(id => {
              const work = worksMap[id];
              return (
                <Link key={id} href={`/works/${id}`} className="block">
                  <Card className="bg-gray-800/50 border-gray-700 hover:border-purple-500/50 transition-all hover:shadow-lg hover:shadow-purple-500/10">
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        {/* 封面图 */}
                        <div className="w-16 h-12 md:w-20 md:h-14 rounded-lg overflow-hidden flex-shrink-0 bg-gray-700">
                          {work?.image ? (
                            <img
                              src={work.image}
                              alt={work.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-500 text-xs">
                              🎮
                            </div>
                          )}
                        </div>
                        
                        {/* 作品信息 */}
                        <div className="flex-1 min-w-0 mr-2">
                          <h3 className="text-white font-medium truncate text-sm md:text-base">
                            {work?.title || `作品 #${id}`}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            {work?.votes !== undefined && (
                              <span className="text-gray-400 text-sm">❤️ {work.votes} 票</span>
                            )}
                          </div>
                        </div>

                        {/* 状态 */}
                        <div className="flex items-center gap-2 flex-shrink-0 hidden sm:flex">
                          <Badge variant="outline" className="text-green-400 border-green-500/50 whitespace-nowrap">
                            ✅ 已投票
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
