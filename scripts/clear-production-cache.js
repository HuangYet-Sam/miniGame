// 生产环境缓存清除脚本
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function clearProductionCache() {
  console.log('🧹 清除生产环境缓存...');
  
  try {
    // 1. 检查当前数据库中的注册配置
    console.log('\n1. 检查数据库中的注册配置...');
    const registrationSetting = await prisma.systemSettings.findFirst({
      where: {
        settingKey: 'enableRegistration',
        category: 'system'
      }
    });
    
    if (registrationSetting) {
      const value = JSON.parse(registrationSetting.settingValue);
      console.log(`数据库中enableRegistration值: ${value}`);
      console.log(`最后更新时间: ${registrationSetting.updatedAt}`);
    } else {
      console.log('❌ 数据库中未找到enableRegistration配置');
      
      // 创建默认配置
      console.log('\n2. 创建默认注册配置...');
      await prisma.systemSettings.create({
        data: {
          settingKey: 'enableRegistration',
          settingValue: JSON.stringify(true),
          category: 'system',
          description: '是否允许用户注册'
        }
      });
      console.log('✅ 已创建默认注册配置 (启用)');
    }
    
    // 2. 强制更新配置以触发缓存清除
    console.log('\n3. 强制更新配置以清除缓存...');
    await prisma.systemSettings.upsert({
      where: {
        settingKey: 'enableRegistration'
      },
      update: {
        updatedAt: new Date() // 只更新时间戳，触发缓存清除
      },
      create: {
        settingKey: 'enableRegistration',
        settingValue: JSON.stringify(true),
        category: 'system',
        description: '是否允许用户注册'
      }
    });
    
    console.log('✅ 配置已更新，缓存应该已清除');
    
    // 3. 检查其他重要的系统配置
    console.log('\n4. 检查其他系统配置...');
    const allSettings = await prisma.systemSettings.findMany({
      where: {
        category: 'system'
      },
      orderBy: {
        settingKey: 'asc'
      }
    });
    
    console.log('当前系统配置:');
    allSettings.forEach(setting => {
      console.log(`  ${setting.settingKey}: ${setting.settingValue}`);
    });
    
    console.log('\n✅ 生产环境缓存清除完成');
    console.log('\n📝 建议操作:');
    console.log('1. 重启生产环境应用服务器');
    console.log('2. 清除CDN/反向代理缓存');
    console.log('3. 在管理后台重新保存一次系统配置');
    
  } catch (error) {
    console.error('❌ 缓存清除失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  clearProductionCache();
}

module.exports = { clearProductionCache };