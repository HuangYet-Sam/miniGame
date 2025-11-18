const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // 创建用户 - 使用upsert避免唯一约束错误
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      name: '测试用户',
      password: '$2a$10$iqJSHD.BGr0E2IxQwYgJmeP3NvhPrXAeLSaGCj6IR/XU5QtjVu5Ku', // "password"的哈希值
      avatar: '/images/avatars/avatar-1.png'
    }
  });

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: { role: 'admin' }, // 确保更新时也设置为管理员
    create: {
      email: 'admin@example.com',
      name: '管理员',
      password: '$2a$10$iqJSHD.BGr0E2IxQwYgJmeP3NvhPrXAeLSaGCj6IR/XU5QtjVu5Ku', // "password"的哈希值
      avatar: '/images/avatars/avatar-2.png',
      role: 'admin' // 设置为管理员角色
    }
  });

  // 创建作品
  // 首先删除所有现有作品以避免重复
  await prisma.work.deleteMany({});
  await prisma.author.deleteMany({});
  await prisma.voteRecord.deleteMany({});
  
  const work1 = await prisma.work.create({
    data: {
      title: '无尽回响',
      year: '2025',
      category: '冒险游戏',
      image: '/images/works/uploads/wujin-huixiang-cover.png',
      views: 120,
      award: '最佳创意奖',
      tech: 'Unity, C#',
      description: '玩家扮演挑战者穿越时空，探索试炼之地，解开祭坛谜团，战胜强大敌人，揭开无尽轮回真相。',
      votes: 45,
      status: 'approved',
      isActive: true,
      submitDate: '2024-06-01',
      demoUrl: 'https://example.com/demo1',
      downloadUrl: 'https://example.com/download1',
      videoUrl: '/videos/works/uploads/wujin-huixiang.mp4',
      plays: 78,
      userId: testUser.id,
      authors: {
        create: [
          { name: '陈恩城', role: '美术', email: 'chenencheng@example.com', avatar: '/images/avatars/avatar-1.png' },
          { name: '张丽婷', role: '策划', email: 'zhanglitong@example.com', avatar: '/images/avatars/avatar-2.png' }
        ]
      }
    }
  });

  const work2 = await prisma.work.create({
    data: {
      title: '爆炸球',
      year: '2025',
      category: '动作游戏',
      image: '/images/works/uploads/baozhaqiu-cover.png',
      views: 100,
      award: '最佳玩法奖',
      tech: 'Unity, C#',
      description: '玩家在方块迷宫中放置炸弹攻击敌人，游戏中有补血剂、加速剂、三角宝石等特殊道具。',
      votes: 30,
      status: 'approved',
      isActive: true,
      submitDate: '2024-06-02',
      demoUrl: 'https://example.com/demo2',
      downloadUrl: 'https://example.com/download2',
      videoUrl: '/videos/works/uploads/baozhaqiu.mp4',
      plays: 60,
      userId: testUser.id,
      authors: {
        create: [
          { name: '王嘉姿', role: '策划', email: 'wangjiazi@example.com', avatar: '/images/avatars/avatar-3.png' },
          { name: '黄伟强', role: '程序', email: 'huangweiqiang@example.com', avatar: '/images/avatars/avatar-4.png' },
          { name: '邱盈', role: '美术', email: 'qiuying@example.com', avatar: '/images/avatars/avatar-5.png' }
        ]
      }
    }
  });

  const work3 = await prisma.work.create({
    data: {
      title: '混沌迷途',
      year: '2025',
      category: '地牢探险游戏',
      image: '/images/works/uploads/hundun-mitu-cover.png',
      views: 110,
      award: '最佳创意奖',
      tech: 'Unity, C#',
      description: '随机地牢探险回合制战斗，玩家在资源有限的挑战中求生，每次死亡即重启冒险，带来无尽变化与独特体验。',
      votes: 40,
      status: 'approved',
      isActive: true,
      submitDate: '2024-06-03',
      demoUrl: 'https://example.com/demo3',
      downloadUrl: 'https://example.com/download3',
      videoUrl: '/videos/works/uploads/hundun-mitu.mp4',
      plays: 65,
      userId: testUser.id,
      authors: {
        create: [
          { name: '林广豪', role: '策划', email: 'linguanghao@example.com', avatar: '/images/avatars/avatar-6.png' },
          { name: '钟文杰', role: '程序', email: 'zhongwenjie@example.com', avatar: '/images/avatars/avatar-7.png' },
          { name: '黄浩彬', role: '美术', email: 'huanghaobin@example.com', avatar: '/images/avatars/avatar-8.png' }
        ]
      }
    }
  });

  const work4 = await prisma.work.create({
    data: {
      title: '浮生',
      year: '2025',
      category: '动作游戏',
      image: '/images/works/uploads/fusheng-cover.png',
      views: 130,
      award: '最佳玩法奖',
      tech: 'Unity, C#',
      description: '动作类型游戏，玩家通过收集金币和经验值提升角色等级，增强角色属性，通过打怪提高闯关难度。',
      votes: 50,
      status: 'approved',
      isActive: true,
      submitDate: '2024-06-04',
      demoUrl: 'https://example.com/demo4',
      downloadUrl: 'https://example.com/download4',
      videoUrl: '/videos/works/uploads/fusheng.mp4',
      plays: 80,
      userId: testUser.id,
      authors: {
        create: [
          { name: '林尹聪', role: '策划', email: 'linyintong@example.com', avatar: '/images/avatars/avatar-9.png' },
          { name: '李宏亮', role: '程序', email: 'lihongliang@example.com', avatar: '/images/avatars/avatar-10.png' },
          { name: '刘微', role: '美术', email: 'liuwei@example.com', avatar: '/images/avatars/avatar-11.png' }
        ]
      }
    }
  });

  const work5 = await prisma.work.create({
    data: {
      title: '寻药',
      year: '2025',
      category: '冒险游戏',
      image: '/images/works/uploads/moshixunyaolu-cover.png',
      views: 140,
      award: '最佳创意奖',
      tech: 'Unity, C#',
      description: '小女孩在房间中寻找电池、手电筒、地图和迷宫答案，收集齐后出门寻找药物，拯救患病的家人。',
      votes: 55,
      status: 'approved',
      isActive: true,
      submitDate: '2024-06-05',
      demoUrl: 'https://example.com/demo5',
      downloadUrl: 'https://example.com/download5',
      videoUrl: '/videos/works/uploads/moshixunyaolu.mp4',
      plays: 85,
      userId: testUser.id,
      authors: {
        create: [
          { name: '林湘', role: '策划', email: 'linxiang@example.com', avatar: '/images/avatars/avatar-12.png' },
          { name: '黄汶婷', role: '程序、美术', email: 'huangwenting@example.com', avatar: '/images/avatars/avatar-13.png' }
        ]
      }
    }
  });

  const work6 = await prisma.work.create({
    data: {
      title: '梦成',
      year: '2024',
      category: '战斗游戏',
      image: '/images/works/uploads/mengcheng-cover.png',
      views: 150,
      award: '最佳玩法奖',
      tech: 'Unity, C#',
      description: '闯关战斗游戏，玩家在特定区域击败数波敌人，最后战胜BOSS。',
      votes: 60,
      status: 'approved',
      isActive: false,
      submitDate: '2024-06-06',
      demoUrl: 'https://example.com/demo6',
      downloadUrl: 'https://example.com/download6',
      videoUrl: '/videos/works/uploads/mengcheng.mp4',
      plays: 90,
      userId: testUser.id,
      authors: {
        create: [
          { name: '杨凡', role: '策划', email: 'yangfan@example.com', avatar: '/images/avatars/avatar-14.png' },
          { name: '郑智壕', role: '美术', email: 'zhengzhihao@example.com', avatar: '/images/avatars/avatar-15.png' },
          { name: '林显恒', role: '程序', email: 'linxianheng@example.com', avatar: '/images/avatars/avatar-16.png' }
        ]
      }
    }
  });

  const work7 = await prisma.work.create({
    data: {
      title: '暗影猎人',
      year: '2024',
      category: '动作游戏',
      image: '/images/works/uploads/anyin-lieren-cover.png',
      views: 160,
      award: '最佳创意奖',
      tech: 'Unity, C#',
      description: '玩家在敌群中求生，收集道具和武器强化角色。',
      votes: 65,
      status: 'approved',
      isActive: false,
      submitDate: '2024-06-07',
      demoUrl: 'https://example.com/demo7',
      downloadUrl: 'https://example.com/download7',
      videoUrl: '/videos/works/uploads/anyin-lieren.mp4',
      plays: 95,
      userId: testUser.id,
      authors: {
        create: [
          { name: '刘淮', role: '策划', email: 'liuhuai@example.com', avatar: '/images/avatars/avatar-17.png' },
          { name: '李心怡', role: '美术', email: 'lixinyi@example.com', avatar: '/images/avatars/avatar-18.png' }
        ]
      }
    }
  });

  const work8 = await prisma.work.create({
    data: {
      title: '脑洞莱',
      year: '2024',
      category: '益智游戏',
      image: '/images/works/uploads/naodong-lai-cover.png',
      views: 170,
      award: '最佳玩法奖',
      tech: 'Unity, C#',
      description: '解密益智小游戏，玩家操控主角小莱找回名画失去的色彩，点亮梵高的画作。',
      votes: 70,
      status: 'approved',
      isActive: false,
      submitDate: '2024-06-08',
      demoUrl: 'https://example.com/demo8',
      downloadUrl: 'https://example.com/download8',
      videoUrl: '/videos/works/uploads/naodong-lai.mp4',
      plays: 100,
      userId: testUser.id,
      authors: {
        create: [
          { name: '洪怀茂', role: '程序、策划', email: 'honghuimao@example.com', avatar: '/images/avatars/avatar-19.png' },
          { name: '曾灿', role: '美术、策划', email: 'zengcan@example.com', avatar: '/images/avatars/avatar-20.png' }
        ]
      }
    }
  });

  const work9 = await prisma.work.create({
    data: {
      title: '南越王的剑',
      year: '2024',
      category: '互动游戏',
      image: '/images/works/uploads/nanyuewang-jian.png',
      views: 180,
      award: '最佳创意奖',
      tech: 'Unity, C#',
      description: '双人互动游戏，玩家通过掷骰子使人物前进，可选择路线，先到达终点者获胜。',
      votes: 75,
      status: '已通过',
      isActive: false,
      submitDate: '2024-06-09',
      demoUrl: 'https://example.com/demo9',
      downloadUrl: 'https://example.com/download9',
      videoUrl: '/videos/works/uploads/nanyuewang.mp4',
      plays: 105,
      userId: testUser.id,
      authors: {
        create: [
          { name: '冯天明', role: '个人', email: 'fengtianming@example.com', avatar: '/images/avatars/avatar-21.png' }
        ]
      }
    }
  });

  const work10 = await prisma.work.create({
    data: {
      title: '打败心魔',
      year: '2024',
      category: '冒险游戏',
      image: '/images/works/uploads/shuangsheng-cover.png',
      views: 190,
      award: '最佳玩法奖',
      tech: 'Unity, C#',
      description: '闯关小游戏，玩家通过打败心魔，寻找真正的自我。',
      votes: 80,
      status: '已通过',
      isActive: false,
      submitDate: '2024-06-10',
      demoUrl: 'https://example.com/demo10',
      downloadUrl: 'https://example.com/download10',
      videoUrl: '/videos/works/uploads/shuangsheng.mp4',
      plays: 110,
      userId: testUser.id,
      authors: {
        create: [
          { name: '林湘', role: '策划', email: 'linxiang@example.com', avatar: '/images/avatars/avatar-22.png' },
          { name: '黄汶婷', role: '程序、美术', email: 'huangwenting@example.com', avatar: '/images/avatars/avatar-23.png' }
        ]
      }
    }
  });

  // 添加一些投票记录
  await prisma.voteRecord.createMany({
    data: [
      { ip: '192.168.1.1', workId: work1.id },
      { ip: '192.168.1.2', workId: work1.id },
      { ip: '192.168.1.3', workId: work1.id },
      { ip: '192.168.1.1', workId: work2.id },
      { ip: '192.168.1.2', workId: work2.id },
      { ip: '192.168.1.1', workId: work3.id },
      { ip: '192.168.1.2', workId: work4.id },
      { ip: '192.168.1.3', workId: work5.id },
      { ip: '192.168.1.4', workId: work6.id },
      { ip: '192.168.1.5', workId: work7.id },
      { ip: '192.168.1.6', workId: work8.id },
      { ip: '192.168.1.7', workId: work9.id },
      { ip: '192.168.1.8', workId: work10.id }
    ]
  });

  console.log('数据库种子数据已创建');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });