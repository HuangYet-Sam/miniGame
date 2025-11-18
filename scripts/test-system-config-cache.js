const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function testSystemConfigCache() {
  console.log('🧪 测试系统配置缓存清除功能...');
  
  try {
    // 1. 检查当前enableRegistration状态
    console.log('\n1. 检查当前注册功能状态...');
    const currentSetting = await prisma.systemSettings.findFirst({
      where: {
        settingKey: 'enableRegistration',
        category: 'system'
      }
    });
    
    const currentValue = currentSetting ? JSON.parse(currentSetting.settingValue) : true;
    console.log(`当前enableRegistration值: ${currentValue}`);
    
    // 2. 获取前端API响应
    console.log('\n2. 测试前端API响应...');
    const response = await fetch('http://localhost:3001/api/system-config');
    const data = await response.json();
    console.log(`前端API返回的enableRegistration: ${data.data.enableRegistration}`);
    
    // 3. 检查是否一致
    if (currentValue === data.data.enableRegistration) {
      console.log('✅ 数据库和API响应一致');
    } else {
      console.log('❌ 数据库和API响应不一致，可能存在缓存问题');
    }
    
    // 4. 测试更新配置
    console.log('\n3. 测试更新配置...');
    const newValue = !currentValue;
    
    // 直接更新数据库
    await prisma.systemSettings.upsert({
      where: {
        settingKey: 'enableRegistration'
      },
      update: {
        settingValue: JSON.stringify(newValue),
        updatedAt: new Date()
      },
      create: {
        settingKey: 'enableRegistration',
        settingValue: JSON.stringify(newValue),
        category: 'system',
        description: '是否允许用户注册'
      }
    });
    
    console.log(`已将enableRegistration更新为: ${newValue}`);
    
    // 5. 等待一秒后再次检查API
    console.log('\n4. 等待1秒后检查API响应...');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const response2 = await fetch('http://localhost:3001/api/system-config', {
      headers: {
        'Cache-Control': 'no-cache'
      }
    });
    const data2 = await response2.json();
    console.log(`更新后API返回的enableRegistration: ${data2.data.enableRegistration}`);
    
    // 6. 检查更新是否生效
    if (newValue === data2.data.enableRegistration) {
      console.log('✅ 配置更新成功，缓存清除正常');
    } else {
      console.log('❌ 配置更新后API仍返回旧值，缓存清除可能有问题');
    }
    
    // 7. 恢复原始值
    console.log('\n5. 恢复原始配置...');
    await prisma.systemSettings.upsert({
      where: {
        settingKey: 'enableRegistration'
      },
      update: {
        settingValue: JSON.stringify(currentValue),
        updatedAt: new Date()
      },
      create: {
        settingKey: 'enableRegistration',
        settingValue: JSON.stringify(currentValue),
        category: 'system',
        description: '是否允许用户注册'
      }
    });
    
    console.log(`已恢复enableRegistration为原始值: ${currentValue}`);
    console.log('\n✅ 测试完成');
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  testSystemConfigCache();
}

module.exports = { testSystemConfigCache };