import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { verifyJwtToken } from "@/lib/jwt";
import { Prisma } from "@prisma/client";

// 统一的权限验证函数
async function verifyAdminPermission(request: NextRequest) {
  try {
    // 首先尝试NextAuth会话验证
    const session = await auth();
    if (session?.user?.role === 'admin') {
      return { success: true, user: session.user };
    }
    
    // 如果NextAuth验证失败，尝试自定义JWT验证
    const sessionToken = request.cookies.get('next-auth.session-token');
    if (sessionToken) {
      const decoded = await verifyJwtToken(sessionToken.value);
      
      // 验证用户是否为管理员
      const user = await prisma.user.findUnique({
        where: { id: parseInt(decoded.id) },
        select: { id: true, email: true, name: true, role: true }
      });
      
      if (user?.role === 'admin') {
        return { success: true, user: user as any };
      }
    }
    
    return { success: false, error: "需要管理员权限" };
  } catch (error) {
    console.error('权限验证失败:', error);
    return { success: false, error: "权限验证失败" };
  }
}

// 获取异常投票数据
export async function GET(request: NextRequest) {
  try {
    const authResult = await verifyAdminPermission(request);
    
    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: 403 }
      );
    }

    // 获取查询参数
    const searchParams = request.nextUrl.searchParams;
    const threshold = parseInt(searchParams.get('threshold') || '20');
    const timeWindow = parseInt(searchParams.get('timeWindow') || '60'); // 分钟
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    
    // 构建日期过滤条件
    const dateFilter: any = {};
    if (startDate) {
      dateFilter.gte = new Date(startDate);
    }
    if (endDate) {
      dateFilter.lte = new Date(endDate);
    }
    
    // 查询所有投票记录，按IP分组
    const votesByIp = await prisma.$queryRaw`
      SELECT 
        ip, 
        COUNT(*) as vote_count,
        COUNT(DISTINCT workId) as unique_works,
        MIN(voteDate) as first_vote,
        MAX(voteDate) as last_vote
      FROM VoteRecord
      ${Object.keys(dateFilter).length > 0 ? Prisma.sql`WHERE voteDate >= ${dateFilter.gte} AND voteDate <= ${dateFilter.lte}` : Prisma.sql``}
      GROUP BY ip
      HAVING COUNT(*) >= ${threshold}
      ORDER BY vote_count DESC
    `;
    
    // 查询短时间内大量投票的IP
    const rapidVotingIps = await detectRapidVoting(timeWindow, dateFilter);
    
    // 查询单一用户对同一作品多次投票的情况
    const duplicateVotes = await detectDuplicateVotes(dateFilter);
    
    // 查询可疑的投票模式（例如，在短时间内对连续ID的作品进行投票）
    const suspiciousPatterns = await detectSuspiciousPatterns(dateFilter);
    
    return NextResponse.json({
      success: true,
      data: {
        highVolumeIps: votesByIp,
        rapidVotingIps,
        duplicateVotes,
        suspiciousPatterns
      }
    });

  } catch (error) {
    console.error('获取异常投票数据失败:', error);
    return NextResponse.json(
      { error: "获取异常投票数据失败" },
      { status: 500 }
    );
  }
}

// 处理异常投票
export async function POST(request: NextRequest) {
  try {
    const authResult = await verifyAdminPermission(request);
    
    if (!authResult.success) {
      return NextResponse.json(
        { error: authResult.error },
        { status: 403 }
      );
    }

    const body = await request.json();
    
    // 验证请求数据
    if (!body || typeof body !== 'object') {
      return NextResponse.json(
        { error: "无效的请求数据" },
        { status: 400 }
      );
    }

    const { action, ips, userIds, voteIds } = body;
    
    if (!action) {
      return NextResponse.json(
        { error: "缺少操作类型" },
        { status: 400 }
      );
    }
    
    // 根据不同的操作执行相应的功能
    switch (action) {
      case 'removeVotesByIp':
        if (!Array.isArray(ips) || ips.length === 0) {
          return NextResponse.json(
            { error: "缺少IP地址列表" },
            { status: 400 }
          );
        }
        return await removeVotesByIp(ips);
      
      case 'removeVotesByUser':
        if (!Array.isArray(userIds) || userIds.length === 0) {
          return NextResponse.json(
            { error: "缺少用户ID列表" },
            { status: 400 }
          );
        }
        return await removeVotesByUser(userIds);
      
      case 'removeSpecificVotes':
        if (!Array.isArray(voteIds) || voteIds.length === 0) {
          return NextResponse.json(
            { error: "缺少投票ID列表" },
            { status: 400 }
          );
        }
        return await removeSpecificVotes(voteIds);
      
      default:
        return NextResponse.json(
          { error: "不支持的操作" },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('处理异常投票失败:', error);
    return NextResponse.json(
      { error: "处理异常投票失败" },
      { status: 500 }
    );
  }
}

// 检测短时间内大量投票的IP
async function detectRapidVoting(timeWindowMinutes: number, dateFilter: any) {
  // 计算时间窗口（分钟转为毫秒）
  const timeWindowMs = timeWindowMinutes * 60 * 1000;
  
  // 获取所有投票记录
  const votes = await prisma.voteRecord.findMany({
    where: {
      voteDate: dateFilter
    },
    orderBy: {
      voteDate: 'asc'
    },
    select: {
      id: true,
      ip: true,
      voteDate: true,
      workId: true
    }
  });
  
  // 按IP分组
  const votesByIp: Record<string, any[]> = {};
  votes.forEach(vote => {
    if (!votesByIp[vote.ip]) {
      votesByIp[vote.ip] = [];
    }
    votesByIp[vote.ip].push(vote);
  });
  
  // 检测每个IP在时间窗口内的投票数
  const rapidVotingResults: any[] = [];
  
  Object.entries(votesByIp).forEach(([ip, ipVotes]) => {
    // 如果投票数少于3，跳过检查
    if (ipVotes.length < 3) return;
    
    // 对每个投票，检查在其时间窗口内的其他投票
    for (let i = 0; i < ipVotes.length; i++) {
      const currentVote = ipVotes[i];
      const windowEnd = new Date(currentVote.voteDate.getTime() + timeWindowMs);
      
      // 计算在时间窗口内的投票数
      let votesInWindow = 0;
      const votesInWindowIds: number[] = [];
      
      for (let j = i; j < ipVotes.length; j++) {
        if (ipVotes[j].voteDate <= windowEnd) {
          votesInWindow++;
          votesInWindowIds.push(ipVotes[j].id);
        } else {
          break; // 已经超出时间窗口
        }
      }
      
      // 如果在时间窗口内的投票数超过阈值，记录结果
      if (votesInWindow >= 10) { // 阈值设为10，可以根据需要调整
        rapidVotingResults.push({
          ip,
          votesInWindow,
          startTime: currentVote.voteDate,
          endTime: windowEnd,
          voteIds: votesInWindowIds
        });
        
        // 跳过已经计入此窗口的投票
        i += votesInWindow - 1;
      }
    }
  });
  
  // 按投票数量降序排序
  return rapidVotingResults.sort((a, b) => b.votesInWindow - a.votesInWindow);
}

// 检测单一用户对同一作品多次投票的情况
async function detectDuplicateVotes(dateFilter: any) {
  // 查询用户对同一作品的多次投票
  const duplicateVotes = await prisma.$queryRaw<Array<{userId: number, workId: number, vote_count: bigint, first_vote: Date, last_vote: Date}>>`
    SELECT 
      userId, 
      workId, 
      COUNT(*) as vote_count,
      MIN(voteDate) as first_vote,
      MAX(voteDate) as last_vote
    FROM VoteRecord
    WHERE userId IS NOT NULL
    ${Object.keys(dateFilter).length > 0 ? Prisma.sql`AND voteDate >= ${dateFilter.gte} AND voteDate <= ${dateFilter.lte}` : Prisma.sql``}
    GROUP BY userId, workId
    HAVING COUNT(*) > 1
    ORDER BY vote_count DESC
  `;
  
  // 获取详细信息
  const detailedResults = [];
  
  for (const dv of duplicateVotes) {
    const votes = await prisma.voteRecord.findMany({
      where: {
        userId: dv.userId,
        workId: dv.workId,
        voteDate: dateFilter
      },
      orderBy: {
        voteDate: 'asc'
      },
      include: {
        user: {
          select: {
            name: true,
            email: true
          }
        },
        work: {
          select: {
            title: true
          }
        }
      }
    });
    
    detailedResults.push({
      userId: dv.userId,
      userName: votes[0]?.user?.name,
      userEmail: votes[0]?.user?.email,
      workId: dv.workId,
      workTitle: votes[0]?.work?.title,
      voteCount: dv.vote_count,
      firstVote: dv.first_vote,
      lastVote: dv.last_vote,
      votes: votes.map(v => ({
        id: v.id,
        ip: v.ip,
        voteDate: v.voteDate
      }))
    });
  }
  
  return detailedResults;
}

// 检测可疑的投票模式
async function detectSuspiciousPatterns(dateFilter: any) {
  // 获取所有投票记录
  const votes = await prisma.voteRecord.findMany({
    where: {
      voteDate: dateFilter
    },
    orderBy: [
      { ip: 'asc' },
      { voteDate: 'asc' }
    ],
    select: {
      id: true,
      ip: true,
      workId: true,
      voteDate: true
    }
  });
  
  // 按IP分组
  const votesByIp: Record<string, any[]> = {};
  votes.forEach(vote => {
    if (!votesByIp[vote.ip]) {
      votesByIp[vote.ip] = [];
    }
    votesByIp[vote.ip].push(vote);
  });
  
  // 检测连续ID的投票模式
  const suspiciousPatterns: any[] = [];
  
  Object.entries(votesByIp).forEach(([ip, ipVotes]) => {
    // 如果投票数少于5，跳过检查
    if (ipVotes.length < 5) return;
    
    // 检查是否存在连续ID的投票
    let consecutiveCount = 1;
    let patternStart = 0;
    
    for (let i = 1; i < ipVotes.length; i++) {
      // 检查工作ID是否连续或接近连续
      const diff = Math.abs(ipVotes[i].workId - ipVotes[i-1].workId);
      
      if (diff <= 2) { // 允许ID差异不超过2
        consecutiveCount++;
      } else {
        // 如果连续序列中断，检查之前的序列是否足够长
        if (consecutiveCount >= 5) { // 阈值设为5，可以根据需要调整
          suspiciousPatterns.push({
            ip,
            patternType: 'consecutive_ids',
            voteCount: consecutiveCount,
            startWorkId: ipVotes[patternStart].workId,
            endWorkId: ipVotes[i-1].workId,
            startTime: ipVotes[patternStart].voteDate,
            endTime: ipVotes[i-1].voteDate,
            timeSpanSeconds: (ipVotes[i-1].voteDate.getTime() - ipVotes[patternStart].voteDate.getTime()) / 1000,
            voteIds: ipVotes.slice(patternStart, i).map(v => v.id)
          });
        }
        
        // 重置计数器
        consecutiveCount = 1;
        patternStart = i;
      }
    }
    
    // 检查最后一个序列
    if (consecutiveCount >= 5) {
      const lastIndex = ipVotes.length - 1;
      suspiciousPatterns.push({
        ip,
        patternType: 'consecutive_ids',
        voteCount: consecutiveCount,
        startWorkId: ipVotes[patternStart].workId,
        endWorkId: ipVotes[lastIndex].workId,
        startTime: ipVotes[patternStart].voteDate,
        endTime: ipVotes[lastIndex].voteDate,
        timeSpanSeconds: (ipVotes[lastIndex].voteDate.getTime() - ipVotes[patternStart].voteDate.getTime()) / 1000,
        voteIds: ipVotes.slice(patternStart).map(v => v.id)
      });
    }
    
    // 检查投票时间间隔是否过于规律
    if (ipVotes.length >= 10) {
      const intervals: number[] = [];
      
      for (let i = 1; i < ipVotes.length; i++) {
        intervals.push(ipVotes[i].voteDate.getTime() - ipVotes[i-1].voteDate.getTime());
      }
      
      // 计算时间间隔的标准差
      const mean = intervals.reduce((sum, val) => sum + val, 0) / intervals.length;
      const variance = intervals.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / intervals.length;
      const stdDev = Math.sqrt(variance);
      
      // 如果标准差很小（时间间隔很规律），可能是机器人
      if (stdDev / mean < 0.2 && intervals.length >= 5) { // 阈值可以根据需要调整
        suspiciousPatterns.push({
          ip,
          patternType: 'regular_intervals',
          voteCount: ipVotes.length,
          averageIntervalMs: mean,
          stdDeviation: stdDev,
          stdDevRatio: stdDev / mean,
          startTime: ipVotes[0].voteDate,
          endTime: ipVotes[ipVotes.length - 1].voteDate,
          voteIds: ipVotes.map(v => v.id)
        });
      }
    }
  });
  
  return suspiciousPatterns;
}

// 根据IP地址删除投票
async function removeVotesByIp(ips: string[]) {
  try {
    // 使用事务进行批量操作
    const result = await prisma.$transaction(async (tx) => {
      // 查找这些IP的所有投票记录
      const votes = await tx.voteRecord.findMany({
        where: {
          ip: { in: ips }
        },
        select: {
          id: true,
          workId: true
        }
      });
      
      // 按作品ID分组，计算每个作品需要减少的票数
      const votesByWork: Record<number, number> = {};
      votes.forEach(vote => {
        votesByWork[vote.workId] = (votesByWork[vote.workId] || 0) + 1;
      });
      
      // 更新每个作品的票数
      for (const [workId, voteCount] of Object.entries(votesByWork)) {
        await tx.work.update({
          where: { id: parseInt(workId) },
          data: {
            votes: {
              decrement: voteCount
            }
          }
        });
      }
      
      // 删除这些IP的所有投票记录
      const deleteResult = await tx.voteRecord.deleteMany({
        where: {
          ip: { in: ips }
        }
      });
      
      return {
        removedVotes: deleteResult.count,
        affectedWorks: Object.keys(votesByWork).length
      };
    });
    
    return NextResponse.json({
      success: true,
      message: `已删除${result.removedVotes}条投票记录，影响了${result.affectedWorks}个作品`,
      removedVotes: result.removedVotes,
      affectedWorks: result.affectedWorks
    });
  } catch (error) {
    console.error('删除投票记录失败:', error);
    return NextResponse.json(
      { error: "删除投票记录失败" },
      { status: 500 }
    );
  }
}

// 根据用户ID删除投票
async function removeVotesByUser(userIds: number[]) {
  try {
    // 使用事务进行批量操作
    const result = await prisma.$transaction(async (tx) => {
      // 查找这些用户的所有投票记录
      const votes = await tx.voteRecord.findMany({
        where: {
          userId: { in: userIds }
        },
        select: {
          id: true,
          workId: true
        }
      });
      
      // 按作品ID分组，计算每个作品需要减少的票数
      const votesByWork: Record<number, number> = {};
      votes.forEach(vote => {
        votesByWork[vote.workId] = (votesByWork[vote.workId] || 0) + 1;
      });
      
      // 更新每个作品的票数
      for (const [workId, voteCount] of Object.entries(votesByWork)) {
        await tx.work.update({
          where: { id: parseInt(workId) },
          data: {
            votes: {
              decrement: voteCount
            }
          }
        });
      }
      
      // 删除这些用户的所有投票记录
      const deleteResult = await tx.voteRecord.deleteMany({
        where: {
          userId: { in: userIds }
        }
      });
      
      return {
        removedVotes: deleteResult.count,
        affectedWorks: Object.keys(votesByWork).length
      };
    });
    
    return NextResponse.json({
      success: true,
      message: `已删除${result.removedVotes}条投票记录，影响了${result.affectedWorks}个作品`,
      removedVotes: result.removedVotes,
      affectedWorks: result.affectedWorks
    });
  } catch (error) {
    console.error('删除投票记录失败:', error);
    return NextResponse.json(
      { error: "删除投票记录失败" },
      { status: 500 }
    );
  }
}

// 删除特定的投票记录
async function removeSpecificVotes(voteIds: number[]) {
  try {
    // 使用事务进行批量操作
    const result = await prisma.$transaction(async (tx) => {
      // 查找这些投票记录
      const votes = await tx.voteRecord.findMany({
        where: {
          id: { in: voteIds }
        },
        select: {
          id: true,
          workId: true
        }
      });
      
      // 按作品ID分组，计算每个作品需要减少的票数
      const votesByWork: Record<number, number> = {};
      votes.forEach(vote => {
        votesByWork[vote.workId] = (votesByWork[vote.workId] || 0) + 1;
      });
      
      // 更新每个作品的票数
      for (const [workId, voteCount] of Object.entries(votesByWork)) {
        await tx.work.update({
          where: { id: parseInt(workId) },
          data: {
            votes: {
              decrement: voteCount
            }
          }
        });
      }
      
      // 删除这些投票记录
      const deleteResult = await tx.voteRecord.deleteMany({
        where: {
          id: { in: voteIds }
        }
      });
      
      return {
        removedVotes: deleteResult.count,
        affectedWorks: Object.keys(votesByWork).length
      };
    });
    
    return NextResponse.json({
      success: true,
      message: `已删除${result.removedVotes}条投票记录，影响了${result.affectedWorks}个作品`,
      removedVotes: result.removedVotes,
      affectedWorks: result.affectedWorks
    });
  } catch (error) {
    console.error('删除投票记录失败:', error);
    return NextResponse.json(
      { error: "删除投票记录失败" },
      { status: 500 }
    );
  }
}