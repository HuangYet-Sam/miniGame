import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import PlayButton from './PlayButton';
import ViewCounter from './ViewCounter';
import VoteButton from './VoteButton';
import ShareButton from './ShareButton';

// 获取作品详情
async function getWork(id: number) {
  const work = await prisma.work.findUnique({
    where: { id },
    include: {
      authors: true,
      user: {
        select: { id: true, name: true, email: true, avatar: true }
      },
      _count: {
        select: {
          voteRecords: true,
          viewRecords: true,
          playRecords: true
        }
      }
    }
  });
  return work;
}

// 生成元数据
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const work = await getWork(parseInt(resolvedParams.id));
  if (!work) return { title: '作品未找到' };

  return {
    title: `${work.title} - Mini Game PLUS`,
    description: work.description?.substring(0, 160) || '游戏开发比赛作品',
  };
}

export default async function WorkDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const workId = parseInt(resolvedParams.id);

  if (isNaN(workId)) return notFound();

  const work = await getWork(workId);
  if (!work || work.status !== 'approved') return notFound();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
      <ViewCounter workId={String(work.id)} />
      <div className="max-w-4xl mx-auto px-3 md:px-4 py-4 md:py-8">
        {/* 返回按钮 */}
        <Link href="/" className="inline-flex items-center text-purple-400 hover:text-purple-300 mb-4 md:mb-6 text-sm md:text-base">
          ← 返回首页
        </Link>

        {/* 作品封面 */}
        {work.image && (
          <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-4 md:mb-8">
            <img src={work.image} alt={work.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* 作品标题和基本信息 */}
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-3 md:mb-4">{work.title}</h1>

        <div className="flex flex-wrap gap-2 md:gap-4 text-xs md:text-sm text-gray-400 mb-4 md:mb-6">
          {work.year && <span>📅 {work.year}</span>}
          {work.category && <span>🏷️ {work.category}</span>}
          <span>👁️ {work._count?.viewRecords || work.views} 次浏览</span>
          <span>❤️ {work._count?.voteRecords || work.votes} 票</span>
          <span>🎮 {work._count?.playRecords || work.plays} 次试玩</span>
          {work.award && <span>🏆 {work.award}</span>}
        </div>

        {/* 作者信息 */}
        {work.authors && work.authors.length > 0 && (
          <div className="bg-gray-800/50 rounded-xl p-4 md:p-6 mb-4 md:mb-6">
            <h2 className="text-base md:text-lg font-semibold text-white mb-3 md:mb-4">👨‍💻 团队成员</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {work.authors.map((author) => (
                <div key={author.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-600/30 flex items-center justify-center text-purple-300">
                    {author.name?.charAt(0) || '?'}
                  </div>
                  <div>
                    <p className="text-white font-medium">{author.name}</p>
                    <p className="text-gray-400 text-sm">{author.role}{author.teamType ? ` · ${author.teamType}` : ''}</p>
                    {author.college && <p className="text-gray-500 text-xs">{author.college}{author.className ? ` ${author.className}` : ''}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 作品描述 */}
        <div className="bg-gray-800/50 rounded-xl p-4 md:p-6 mb-4 md:mb-6">
          <h2 className="text-base md:text-lg font-semibold text-white mb-2 md:mb-3">📝 作品简介</h2>
          <p className="text-gray-300 whitespace-pre-wrap">{work.description}</p>
        </div>

        {/* 技术栈和资源 */}
        {(work.tech || work.thirdPartyResources || work.aiResources) && (
          <div className="bg-gray-800/50 rounded-xl p-4 md:p-6 mb-4 md:mb-6">
            <h2 className="text-base md:text-lg font-semibold text-white mb-2 md:mb-3">🔧 技术信息</h2>
            {work.tech && (
              <div className="mb-3">
                <span className="text-gray-400 text-sm">技术栈: </span>
                <span className="text-gray-200">{work.tech}</span>
              </div>
            )}
            {work.thirdPartyResources && (
              <div className="mb-3">
                <span className="text-gray-400 text-sm">第三方资源: </span>
                <span className="text-gray-200">{work.thirdPartyResources}</span>
              </div>
            )}
            {work.aiResources && (
              <div>
                <span className="text-gray-400 text-sm">AI 资源: </span>
                <span className="text-gray-200">{work.aiResources}</span>
              </div>
            )}
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex flex-wrap gap-2 md:gap-3 mt-4 md:mt-6">
          {work.demoUrl && (
            <PlayButton workId={work.id} demoUrl={work.demoUrl} />
          )}
          {work.videoUrl && (
            <a href={work.videoUrl} target="_blank" rel="noopener noreferrer"
              className="px-4 py-2 md:px-5 md:py-2.5 bg-purple-600/80 hover:bg-purple-600 text-white rounded-lg text-sm font-medium transition-colors inline-flex items-center">
              🎬 观看视频
            </a>
          )}
          {work.downloadUrl && (
            <a href={work.downloadUrl} target="_blank" rel="noopener noreferrer"
              className="px-4 py-2 md:px-5 md:py-2.5 bg-gray-700/60 hover:bg-gray-600 text-gray-200 rounded-lg text-sm font-medium transition-colors inline-flex items-center border border-gray-600/50">
              📥 下载游戏
            </a>
          )}
          {work.cloudUrl && (
            <a href={work.cloudUrl} target="_blank" rel="noopener noreferrer"
              className="px-4 py-2 md:px-5 md:py-2.5 bg-gray-700/60 hover:bg-gray-600 text-gray-200 rounded-lg text-sm font-medium transition-colors inline-flex items-center border border-gray-600/50">
              ☁️ {work.cloudType || '云盘'}下载
            </a>
          )}
          <VoteButton workId={String(work.id)} />
          <ShareButton workTitle={work.title} />
        </div>
      </div>
    </div>
  );
}
