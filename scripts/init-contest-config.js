const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Hero轮播数据
const heroSlides = [
  {
    id: 1,
    title: "2025 Mini Game 挑战赛 火热进行中",
    subtitle: "2025第三届创新迷你游戏挑战赛",
    description: "以\"中华文化\"为全新主题，在游戏的可玩性、创意性和故事性等方面冲击最大创新。",
    image: "/images/2025-poster.svg",
    cta: "立即报名参赛",
    secondaryCta: "查看赛事详情",
    stats: { prize: "￥30000+" },
    theme: "from-academy-blue-600 via-academy-blue-700 to-academy-blue-900",
    features: ["游戏+传统文化", "中外高校同台竞技", "游戏玩法创新", "行业大咖带队赋能"],
    sponsors: [],
    highlights: ["最高万元奖金", "直通实习岗位", "赛前培训", "官网曝光"]
  },
  {
    id: 2,
    title: "2024 Mini Game 挑战赛回顾",
    subtitle: "精彩瞬间永恒记忆",
    description: "大赛旨在引导大学生动手实践能力，激发大学生的创新思维，开展原创游戏DEMO作品，促进产学研结合，为社会培养在数字文化产业有创意有潜力的优秀青年人才，推动我国游戏产业的发展。",
    image: "/images/2024-poster.svg",
    cta: "作品回顾",
    stats: { participants: "100+", projects: "10+", plays: "400+", viewers: "1W+" },
    theme: "from-soft-gray-700 via-soft-gray-800 to-soft-gray-900",
    features: [],
    sponsors: [],
    highlights: []
  }
];

// 活动信息数据
const eventInfo = {
  date: "2025年6月10日-9月30日",
  location: "中国·广东·广州",
  description: "2025第三届创新迷你游戏挑战赛在传承往届大赛精髓的基础上全面升级，以\"中华文化\"为全新主题，在游戏的可玩性、创意性和故事性等方面冲击最大创新。",
  countdownTarget: "", // 报名截止时间，需在活动管理页面配置，如果为空或已过期则不显示倒计时
  timeline: [
    { phase: "组建战队", date: "6月10日 - 7月9日", status: "current" },
    { phase: "广州华商学院内队伍赛前培训", date: "7月9日 - 7月11日", status: "upcoming" },
    { phase: "提交项目立项书", date: "7月13日", status: "upcoming" },
    { phase: "广州华商学院内队伍暑期创意集中营", date: "7月14日 - 8月30日", status: "upcoming" },
    { phase: "作品提交（广州华商学院内队伍）", date: "9月1日", status: "upcoming" },
    { phase: "作品提交（广州华商学院外队伍）", date: "9月10日", status: "upcoming" },
    { phase: "开放试玩与评选", date: "9月5日 - 9月23日", status: "upcoming" },
    { phase: "颁奖典礼", date: "10月", status: "upcoming" }
  ]
};

// 评委数据
const judges = [
  {
    id: 1,
    name: "张文华",
    title: "首席游戏制作人",
    avatar: "/images/judge-zhang.svg",
    company: "腾讯游戏工作室",
    rating: "9.8",
    isRevealed: true,
    bio: "拥有15年游戏开发经验，曾主导多款现象级手游的开发，在游戏玩法设计和用户体验优化方面有着深厚的造诣。致力于推动中华文化与现代游戏的融合创新。",
    expertise: ["游戏策划", "用户体验设计", "文化融合", "项目管理"],
    achievements: [
      "主导开发的《王者荣耀》累计用户超过8亿",
      "获得2023年度最佳游戏制作人奖",
      "推动传统文化游戏化项目，获得文化部认可",
      "指导超过50个学生游戏项目，多个获得国家级奖项"
    ]
  },
  {
    id: 2,
    name: "李梅芳",
    title: "国家级非遗传承人",
    avatar: "/images/judge-li.svg",
    company: "中国非物质文化遗产保护中心",
    rating: "9.9",
    isRevealed: true,
    bio: "国家级非物质文化遗产传承人，专注于传统文化的数字化传承与创新。在文化内容创作和传统工艺现代化表达方面具有权威地位。",
    expertise: ["非遗文化", "传统工艺", "文化创新", "数字化传承"],
    achievements: [
      "主持完成30余项国家级非遗数字化保护项目",
      "出版《传统文化数字化传承指南》专著",
      "指导多个文化类游戏项目获得联合国教科文组织认可",
      "荣获2024年度文化传承创新奖"
    ]
  },
  {
    id: 3,
    name: "王志强",
    title: "技术总监",
    avatar: "/images/judge-wang.svg",
    company: "网易游戏",
    rating: "9.7",
    isRevealed: true,
    bio: "资深游戏技术专家，在游戏引擎开发、性能优化和跨平台技术方面有着丰富经验。曾参与多个AAA级游戏项目的技术架构设计。",
    expertise: ["游戏引擎", "性能优化", "跨平台开发", "技术架构"],
    achievements: [
      "主导开发的游戏引擎被100+项目采用",
      "发表游戏技术论文20余篇",
      "获得游戏技术创新专利15项",
      "指导技术团队获得多个行业技术奖项"
    ]
  },
  {
    id: 4,
    name: "神秘大咖 A",
    title: "知名独立游戏制作人",
    avatar: "/images/mystery-judge-1.svg",
    company: "待揭晓",
    rating: "?",
    isRevealed: false
  },
  {
    id: 5,
    name: "神秘大咖 B",
    title: "国际游戏发行商高管",
    avatar: "/images/mystery-judge-2.svg",
    company: "待揭晓",
    rating: "?",
    isRevealed: false
  },
  {
    id: 6,
    name: "神秘大咖 C",
    title: "资深游戏投资人",
    avatar: "/images/mystery-judge-3.svg",
    company: "待揭晓",
    rating: "?",
    isRevealed: false
  }
];

async function initContestConfig() {
  try {
    console.log('开始初始化活动配置数据...');

    // 清除现有配置
    await prisma.contestConfig.deleteMany({});
    console.log('已清除现有配置数据');

    // 插入轮播配置
    await prisma.contestConfig.create({
      data: {
        configType: 'heroSlides',
        configData: JSON.stringify(heroSlides),
        isActive: true,
        version: '1.0',
        createdBy: 'system',
        description: '首页轮播图配置'
      }
    });
    console.log('已插入轮播配置');

    // 插入活动信息配置
    await prisma.contestConfig.create({
      data: {
        configType: 'eventInfo',
        configData: JSON.stringify(eventInfo),
        isActive: true,
        version: '1.0',
        createdBy: 'system',
        description: '活动信息配置'
      }
    });
    console.log('已插入活动信息配置');

    // 插入评委配置
    await prisma.contestConfig.create({
      data: {
        configType: 'judges',
        configData: JSON.stringify(judges),
        isActive: true,
        version: '1.0',
        createdBy: 'system',
        description: '评委团配置'
      }
    });
    console.log('已插入评委配置');

    console.log('活动配置数据初始化完成！');
  } catch (error) {
    console.error('初始化配置数据失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

initContestConfig();