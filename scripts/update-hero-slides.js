const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function updateHeroSlides() {
  try {
    // 根据截图内容生成的轮播图配置
    const heroSlides = [
      {
        id: 1,
        title: "2025MiniGame挑战赛",
        subtitle: "火热进行中",
        description: "2025第三届创新迷你游戏挑战赛，以\"中华文化\"为全新主题，在游戏的可玩性、创意性和故事性等方面中击最大创新。",
        image: "/images/contest/hero-2025.svg",
        cta: "立即报名参赛",
        secondaryCta: "查看赛事详情",
        stats: {
          prize: "¥30000+"
        },
        theme: "from-blue-600 via-purple-600 to-blue-800",
        features: [
          "游戏+传统文化",
          "游戏玩法创新",
          "中外高校同台竞技",
          "行业大咖带队赋能"
        ],
        highlights: [
          "最高万元奖金",
          "直通实习岗位",
          "赛前培训",
          "官网曝光"
        ]
      },
      {        id: 2,
        title: "2024MiniGame挑战赛回顾",
        subtitle: "精彩瞬间永恒记忆",
        description: "大赛旨在引导大学生动手实践能力，激发大学生的创新思维，开展原创游戏DEMO作品，促进产学研结合，为社会培养在数字文化产业有创意有潜力的优秀青年人才，推动我国游戏产业的发展。",
        image: "/images/contest/timeline-2024.svg",
        cta: "作品回顾",
        secondaryCta: "查看详情",
        stats: {
          participants: "100+",
          projects: "10+",
          players: "400+",
          viewers: "1W+"
        },
        theme: "from-gray-600 via-gray-700 to-gray-800",
        features: [
          "100+ 参赛者",
          "10+ 项目数",
          "400+ 参与试玩人数",
          "1W+ 观看人数"
        ],
        highlights: [
          "引导大学生动手实践",
          "激发创新思维",
          "促进产学研结合"
        ]
      }
    ];

    // 删除现有的 heroSlides 配置
    await prisma.contestConfig.deleteMany({
      where: {
        configType: 'heroSlides',
        isActive: true
      }
    });

    // 创建新的 heroSlides 配置
    await prisma.contestConfig.create({
      data: {
        configType: 'heroSlides',
        configData: JSON.stringify(heroSlides),
        isActive: true,
        version: '1.0',
        createdBy: 'system',
        description: '根据截图内容生成的轮播图配置'
      }
    });

    console.log('✅ 轮播图配置更新成功！');
    console.log('🎠 轮播图数量:', heroSlides.length);
    console.log('🎯 主题:', heroSlides.map(slide => slide.title).join(', '));
    
  } catch (error) {
    console.error('❌ 更新轮播图配置失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 执行更新
updateHeroSlides();