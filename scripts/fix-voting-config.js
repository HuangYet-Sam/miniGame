const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function fixVotingConfig() {
  try {
    console.log('正在检查和修复投票配置...\n');
    
    // 获取当前配置
    const settings = await prisma.systemSettings.findMany({
      where: { category: 'voting' }
    });
    
    console.log('当前配置:');
    settings.forEach(s => {
      console.log(`  ${s.settingKey}: ${s.settingValue}`);
    });
    
    // 修复 requireLogin 为 true
    await prisma.systemSettings.updateMany({
      where: {
        category: 'voting',
        settingKey: 'requireLogin'
      },
      data: {
        settingValue: 'true'
      }
    });
    
    // 修复 allowMultipleVotes 为 false
    await prisma.systemSettings.updateMany({
      where: {
        category: 'voting',
        settingKey: 'allowMultipleVotes'
      },
      data: {
        settingValue: 'false'
      }
    });
    
    // 修复 showRealTimeResults 为 false
    await prisma.systemSettings.updateMany({
      where: {
        category: 'voting',
        settingKey: 'showRealTimeResults'
      },
      data: {
        settingValue: 'false'
      }
    });
    
    console.log('\n✅ 配置已修复！');
    console.log('\n修复后的配置:');
    
    const updatedSettings = await prisma.systemSettings.findMany({
      where: { category: 'voting' }
    });
    
    updatedSettings.forEach(s => {
      console.log(`  ${s.settingKey}: ${s.settingValue}`);
    });
    
  } catch (error) {
    console.error('修复配置失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

fixVotingConfig();
