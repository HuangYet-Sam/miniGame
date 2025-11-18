const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function updateContestInfo() {
  try {
    // 根据截图内容生成的活动信息
    const eventInfo = {
      date: "2025年6月10日-9月30日",
      location: "中国·广东·广州",
      description: "2025第三届创新迷你游戏挑战赛在传承往届大赛精髓的基础上全面升级，以\"中华文化\"为全新主题，在游戏的可玩性、创意性和故事性等方面冲击最大创新，组委会针对校内团队设有赛前培训，助力华商校内参赛者赛前系统预习、备赛。挑战赛以团队赛制进行，每1-3人为一组，通过游戏开发最终评选出优秀作品，优秀作品将与校外高校开发团队同台竞技交流。",
      countdownTarget: "2025-07-09T24:00:00",
      importantNotice: "距离报名截止还有不要错过这个机会！",
      timeline: [
        {
          phase: "组建战队",
          date: "6月10日 - 7月9日",
          status: "current",
          description: "团队组建阶段，招募队友，确定参赛方向",
          icon: "Users"
        },
        {
          phase: "广州华商学院内队伍赛前培训",
          date: "7月9日 - 7月11日",
          status: "upcoming",
          description: "针对校内团队的专业培训，提升开发技能",
          icon: "GraduationCap"
        },
        {
          phase: "提交项目立项书",
          date: "7月13日",
          status: "upcoming",
          description: "提交详细的项目计划和立项申请",
          icon: "FileText"
        },
        {
          phase: "广州华商学院内队伍期创意集中营",
          date: "7月14日 - 8月30日",
          status: "upcoming",
          description: "集中开发阶段，实现游戏创意",
          icon: "Lightbulb"
        },
        {
          phase: "作品提交（广州华商学院内队伍）",
          date: "9月1日",
          status: "upcoming",
          description: "校内队伍作品提交截止日期",
          icon: "Upload"
        },
        {
          phase: "作品提交（广州华商学院外队伍）",
          date: "9月10日",
          status: "upcoming",
          description: "校外队伍作品提交截止日期",
          icon: "Upload"
        },
        {
          phase: "开放试玩与评选",
          date: "9月5日 - 9月23日",
          status: "upcoming",
          description: "作品公开展示，专家评审和公众投票",
          icon: "Star"
        },
        {
          phase: "颁奖典礼",
          date: "10月",
          status: "upcoming",
          description: "公布获奖结果，举行颁奖仪式",
          icon: "Trophy"
        }
      ]
    };

    // 删除现有的 eventInfo 配置
    await prisma.contestConfig.deleteMany({
      where: {
        configType: 'eventInfo',
        isActive: true
      }
    });

    // 创建新的 eventInfo 配置
    await prisma.contestConfig.create({
      data: {
        configType: 'eventInfo',
        configData: JSON.stringify(eventInfo),
        isActive: true,
        version: '1.0',
        createdBy: 'system',
        description: '根据截图内容生成的活动信息配置'
      }
    });

    console.log('✅ 活动信息配置更新成功！');
    console.log('📅 比赛时间:', eventInfo.date);
    console.log('📍 举办地点:', eventInfo.location);
    console.log('📋 赛程阶段数:', eventInfo.timeline.length);
    
  } catch (error) {
    console.error('❌ 更新活动信息配置失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 执行更新
updateContestInfo();