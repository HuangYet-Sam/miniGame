const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // 删除现有的 ContestConfig 记录
  await prisma.contestConfig.deleteMany({});

  // 创建默认的 heroSlides 配置
  await prisma.contestConfig.create({
    data: {
      configType: 'heroSlides',
      configData: JSON.stringify([
        {
          id: '1',
          title: '2025 游戏创意大赛',
          subtitle: '挑战创新，突破界限',
          description: '欢迎参加2025年度游戏创意大赛，展示你的创意和技术，赢取丰厚奖品！',
          imageUrl: '/images/contest/hero-1.jpg'
        },
        {
          id: '2',
          title: '参赛作品展示',
          subtitle: '创意无限，精彩纷呈',
          description: '浏览历届参赛作品，感受游戏创作的无限可能！',
          imageUrl: '/images/contest/hero-2.jpg'
        }
      ]),
      isActive: true,
      version: '1.0',
      description: '首页轮播图配置'
    }
  });

  // 创建默认的 eventInfo 配置
  await prisma.contestConfig.create({
    data: {
      configType: 'eventInfo',
      configData: JSON.stringify({
        title: '2025 游戏创意大赛',
        subtitle: '挑战创新，突破界限',
        description: '欢迎参加2025年度游戏创意大赛，展示你的创意和技术，赢取丰厚奖品！',
        startDate: '2025-01-01',
        endDate: '2025-12-31',
        registrationDeadline: '2025-06-30',
        submissionDeadline: '2025-10-31',
        location: '线上',
        organizer: '游戏创意协会',
        contactEmail: 'contact@gamecontest.example.com',
        contactPhone: '123-456-7890',
        timeline: [
          {
            id: '1',
            title: '报名开始',
            date: '2025-01-01',
            description: '参赛者可以开始报名参加比赛'
          },
          {
            id: '2',
            title: '报名截止',
            date: '2025-06-30',
            description: '报名阶段结束'
          },
          {
            id: '3',
            title: '作品提交',
            date: '2025-07-01',
            description: '参赛者开始提交作品'
          },
          {
            id: '4',
            title: '提交截止',
            date: '2025-10-31',
            description: '作品提交阶段结束'
          },
          {
            id: '5',
            title: '评审阶段',
            date: '2025-11-01',
            description: '评委开始评审作品'
          },
          {
            id: '6',
            title: '结果公布',
            date: '2025-12-15',
            description: '公布比赛结果和获奖名单'
          },
          {
            id: '7',
            title: '颁奖典礼',
            date: '2025-12-31',
            description: '举行颁奖典礼，表彰获奖者'
          }
        ]
      }),
      isActive: true,
      version: '1.0',
      description: '活动基本信息配置'
    }
  });

  // 创建默认的 judges 配置
  await prisma.contestConfig.create({
    data: {
      configType: 'judges',
      configData: JSON.stringify([
        {
          id: '1',
          name: '张教授',
          title: '游戏设计专家',
          bio: '资深游戏设计师，拥有20年行业经验，曾参与多款知名游戏的开发。',
          avatarUrl: '/images/contest/judge-1.jpg'
        },
        {
          id: '2',
          name: '李博士',
          title: '游戏技术专家',
          bio: '游戏引擎开发专家，专注于游戏性能优化和创新技术应用。',
          avatarUrl: '/images/contest/judge-2.jpg'
        },
        {
          id: '3',
          name: '王总监',
          title: '游戏艺术总监',
          bio: '知名游戏公司艺术总监，擅长游戏视觉设计和艺术风格塑造。',
          avatarUrl: '/images/contest/judge-3.jpg'
        }
      ]),
      isActive: true,
      version: '1.0',
      description: '评委信息配置'
    }
  });

  // 创建默认的 aboutSection 配置
  await prisma.contestConfig.create({
    data: {
      configType: 'aboutSection',
      configData: JSON.stringify({
        title: '关于比赛',
        content: '游戏创意大赛旨在发掘和培养游戏开发人才，推动游戏产业创新发展。参赛者可以自由发挥创意，设计和开发各类游戏作品，展示自己的才华和技术。比赛设有多个奖项，包括最佳创意奖、最佳技术奖、最佳艺术奖等，获奖者将获得丰厚奖金和行业资源支持。',
        imageUrl: '/images/contest/about.jpg'
      }),
      isActive: true,
      version: '1.0',
      description: '关于比赛部分配置'
    }
  });

  // 创建默认的 organizersSection 配置
  await prisma.contestConfig.create({
    data: {
      configType: 'organizersSection',
      configData: JSON.stringify({
        title: '主办方介绍',
        content: '游戏创意协会是一家致力于推动游戏产业发展的非营利组织，成立于2010年，拥有丰富的行业资源和专业团队。协会定期举办各类游戏相关活动，包括游戏创意大赛、开发者论坛、行业交流会等，为游戏开发者提供展示和交流的平台。',
        organizers: [
          {
            id: '1',
            name: '游戏创意协会',
            logo: '/images/contest/organizer-1.png',
            website: 'https://gameassociation.example.com'
          },
          {
            id: '2',
            name: '创新科技公司',
            logo: '/images/contest/organizer-2.png',
            website: 'https://techcompany.example.com'
          },
          {
            id: '3',
            name: '游戏开发者联盟',
            logo: '/images/contest/organizer-3.png',
            website: 'https://gamedevalliance.example.com'
          }
        ]
      }),
      isActive: true,
      version: '1.0',
      description: '主办方信息配置'
    }
  });

  console.log('ContestConfig 种子数据已创建');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });