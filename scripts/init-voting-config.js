const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function initVotingConfig() {
  try {
    console.log('开始初始化投票配置...');
    
    // 删除现有的投票相关配置
    await prisma.systemSettings.deleteMany({
      where: {
        OR: [
          { category: 'voting' },
          { settingKey: 'enableVoting' }
        ]
      }
    });
    
    // 创建系统配置 - 启用投票功能
    await prisma.systemSettings.create({
      data: {
        settingKey: 'enableVoting',
        settingValue: 'true',
        category: 'system',
        description: '是否启用投票功能'
      }
    });
    
    // 创建投票设置 - 开始时间（当前时间）
    const now = new Date();
    const startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 昨天开始
    const endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30天后结束
    
    await prisma.systemSettings.createMany({
      data: [
        {
          settingKey: 'startDate',
          settingValue: JSON.stringify(startDate.toISOString()),
          category: 'voting',
          description: '投票开始时间'
        },
        {
          settingKey: 'endDate', 
          settingValue: JSON.stringify(endDate.toISOString()),
          category: 'voting',
          description: '投票结束时间'
        },
        {
          settingKey: 'maxVotesPerUser',
          settingValue: JSON.stringify(3),
          category: 'voting',
          description: '每用户最大投票数'
        },
        {
          settingKey: 'requireLogin',
          settingValue: JSON.stringify(false),
          category: 'voting', 
          description: '是否要求登录才能投票'
        },
        {
          settingKey: 'allowMultipleVotes',
          settingValue: JSON.stringify(false),
          category: 'voting',
          description: '是否允许多次投票'
        },
        {
          settingKey: 'showRealTimeResults',
          settingValue: JSON.stringify(true),
          category: 'voting',
          description: '是否实时显示投票结果'
        }
      ]
    });
    
    console.log('投票配置初始化完成！');
    console.log(`投票开始时间: ${startDate.toLocaleString()}`);
    console.log(`投票结束时间: ${endDate.toLocaleString()}`);
    
  } catch (error) {
    console.error('初始化投票配置失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

initVotingConfig();