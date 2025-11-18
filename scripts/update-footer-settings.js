// 更新footer设置到数据库的脚本
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// footer中使用的硬编码内容
const footerSettings = {
  footerDescription: '一个为热爱游戏文化的学生展现才能的平台，激发创新思维，推动游戏产业发展。',
  contactAddress: '广州市增城区荔湖街华商路一号',
  footerCopyright: '© 2025 广州华商学院版权所有',
  icp: '粤ICP备17501289号',
  organizerName: '广州华商学院动漫游戏产业学院',
  organizerWebsite: 'www.gdhsc.edu.cn'
};

async function updateFooterSettings() {
  console.log('开始更新footer设置到数据库...');
  
  try {
    // 使用事务确保所有更新操作要么全部成功，要么全部失败
    await prisma.$transaction(async (tx) => {
      for (const [key, value] of Object.entries(footerSettings)) {
        console.log(`更新设置: ${key}`);
        
        await tx.systemSettings.upsert({
          where: {
            settingKey: key
          },
          update: {
            settingValue: value,
            category: 'site',
            updatedAt: new Date()
          },
          create: {
            settingKey: key,
            settingValue: value,
            category: 'site',
            description: `网站设置 - ${key}`
          }
        });
      }
    });
    
    console.log('footer设置更新成功！');
  } catch (error) {
    console.error('更新footer设置失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 执行更新
updateFooterSettings();