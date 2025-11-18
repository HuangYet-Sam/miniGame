const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function updateAboutSection() {
  try {
    // 根据截图内容生成的关于赛事信息
    const aboutSection = {
      title: "2025第三届创新迷你游戏挑战赛",
      subtitle: "弘扬中华文化，创新游戏设计，培育数字人才",
      background: "2025第三届创新迷你游戏挑战赛在传承往届大赛精髓的基础上全面升级，以\"中华文化\"为全新主题，在游戏的可玩性、创意性和故事性等方面冲击最大创新。组委会针对校内团队设有赛前培训，助力华商校内参赛者赛前系统预习、备赛。挑战赛以团队赛制进行，每1-3人为一组，通过游戏开发最终评选出优秀作品，优秀作品将与校外高校开发团队同台竞技交流。",
      goals: [
        "弘扬中华文化，传承优秀传统",
        "培养具有创新精神的游戏设计人才",
        "促进校内外高校交流合作",
        "推动游戏产业与教育深度融合",
        "打造具有中国特色的游戏作品"
      ],
      educationalValues: [
        "理论与实践相结合的教学模式",
        "团队协作与创新思维培养",
        "中华文化与现代科技融合",
        "产学研一体化人才培养",
        "国际化视野与本土化实践"
      ]
    };

    // 删除现有的 aboutSection 配置
    await prisma.contestConfig.deleteMany({
      where: {
        configType: 'aboutSection',
        isActive: true
      }
    });

    // 创建新的 aboutSection 配置
    await prisma.contestConfig.create({
      data: {
        configType: 'aboutSection',
        configData: JSON.stringify(aboutSection),
        isActive: true,
        version: '1.0',
        createdBy: 'system',
        description: '根据截图内容生成的关于赛事配置'
      }
    });

    console.log('✅ 关于赛事配置更新成功！');
    console.log('🎯 赛事主题:', aboutSection.title);
    console.log('📝 教育目标数:', aboutSection.goals.length);
    console.log('💡 教育价值数:', aboutSection.educationalValues.length);
    
  } catch (error) {
    console.error('❌ 更新关于赛事配置失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 执行更新
updateAboutSection();