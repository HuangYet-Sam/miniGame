const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// 从接口文件导入的默认数据
const aboutSectionData = {
  title: "赛事背景",
  subtitle: "广州华商学院 Mini Game 挑战赛",
  backgroundDescription: "广州华商学院Mini Game挑战赛是一个面向全校学生的游戏开发竞赛，旨在激发学生的创造力和编程热情，提供一个展示游戏设计与开发才能的平台。比赛鼓励参与者在有限的时间内，使用指定的工具和资源，创造出创新、有趣且具有教育意义的小游戏。",
  objectives: [
    "培养学生的游戏开发技能和团队协作能力",
    "促进跨学科合作，结合艺术设计与编程技术",
    "为学生提供展示创意和技术的平台",
    "增强学生解决问题的能力和创新思维"
  ],
  educationalValues: [
    "理论与实践相结合",
    "培养创新思维能力",
    "提升团队协作技能",
    "锻炼项目管理能力",
    "增强技术应用水平"
  ],
  highlights: [
    "创新游戏设计比赛",
    "跨学科团队合作",
    "实践教学新模式",
    "展示学生创意才能"
  ]
};

const organizersSectionData = {
  title: "组织机构",
  subtitle: "齐心协力，共创辉煌，打造游戏教育新标杆",
  organizer: "广州华商学院",
  undertakers: [
    { name: "动漫游戏产业学院", icon: "Gamepad2" },
    { name: "数智文创产业学院", icon: "Palette" },
    { name: "创意与设计学院", icon: "Puzzle" },
    { name: "数字传播学院", icon: "Rocket" },
    { name: "人工智能学院", icon: "Cpu" },
    { name: "产教融合办公室", icon: "Layers" },
    { name: "国际交流与合作处暨港澳台事务办公室", icon: "Globe" }
  ]
};

async function migrateToDatabase() {
  try {
    console.log('开始迁移数据到数据库...');

    // 删除现有的配置
    await prisma.contestConfig.deleteMany({
      where: {
        configType: {
          in: ['aboutSection', 'organizersSection']
        }
      }
    });

    // 保存aboutSection配置
    await prisma.contestConfig.create({
      data: {
        configType: 'aboutSection',
        configData: JSON.stringify(aboutSectionData),
        isActive: true,
        version: '1.0',
        createdBy: 'migration-script',
        description: '从接口文件迁移的关于赛事配置'
      }
    });

    // 保存organizersSection配置
    await prisma.contestConfig.create({
      data: {
        configType: 'organizersSection',
        configData: JSON.stringify(organizersSectionData),
        isActive: true,
        version: '1.0',
        createdBy: 'migration-script',
        description: '从接口文件迁移的组织机构配置'
      }
    });

    console.log('✅ 数据迁移完成！');
    console.log('- aboutSection 配置已保存');
    console.log('- organizersSection 配置已保存');

  } catch (error) {
    console.error('❌ 数据迁移失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

migrateToDatabase();