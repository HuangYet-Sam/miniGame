/**
 * 投票配置功能测试脚本
 * 
 * 用于测试投票规则配置是否正确应用
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function testVotingConfig() {
  console.log('🧪 开始测试投票配置功能...\n');
  
  try {
    // 1. 读取当前投票配置
    console.log('📖 读取当前投票配置...');
    const settings = await prisma.systemSettings.findMany({
      where: {
        category: 'voting'
      }
    });
    
    console.log('✅ 找到配置项:', settings.length);
    
    const config = {
      maxVotesPerUser: 10,
      requireLogin: false,
      allowMultipleVotes: false,
      showRealTimeResults: false,
      startDate: null,
      endDate: null
    };
    
    settings.forEach(setting => {
      const value = setting.settingValue;
      if (value !== null) {
        try {
          const parsedValue = JSON.parse(value);
          config[setting.settingKey] = parsedValue;
        } catch (error) {
          config[setting.settingKey] = value;
        }
      }
    });
    
    console.log('\n当前投票配置:');
    console.log('━'.repeat(50));
    console.log(`📊 每人最大投票数: ${config.maxVotesPerUser}`);
    console.log(`🔐 要求登录才能投票: ${config.requireLogin ? '是' : '否'}`);
    console.log(`🔄 允许多次投票: ${config.allowMultipleVotes ? '是' : '否'}`);
    console.log(`📈 实时显示投票结果: ${config.showRealTimeResults ? '是' : '否'}`);
    console.log(`⏰ 投票开始时间: ${config.startDate || '未设置'}`);
    console.log(`⏱️  投票结束时间: ${config.endDate || '未设置'}`);
    console.log('━'.repeat(50));
    
    // 2. 检查系统配置
    console.log('\n📋 检查系统配置...');
    const systemConfig = await prisma.systemSettings.findFirst({
      where: {
        settingKey: 'enableVoting'
      }
    });
    
    if (systemConfig) {
      const enabled = JSON.parse(systemConfig.settingValue || 'false');
      console.log(`✅ 投票功能总开关: ${enabled ? '开启' : '关闭'}`);
    } else {
      console.log('⚠️  未找到投票功能总开关配置');
    }
    
    // 3. 检查投票记录统计
    console.log('\n📊 投票数据统计...');
    const totalVotes = await prisma.voteRecord.count();
    const uniqueIPs = await prisma.voteRecord.groupBy({
      by: ['ip'],
      _count: {
        ip: true
      }
    });
    const uniqueUsers = await prisma.voteRecord.groupBy({
      by: ['userId'],
      where: {
        userId: {
          not: null
        }
      },
      _count: {
        userId: true
      }
    });
    
    console.log(`📈 总投票数: ${totalVotes}`);
    console.log(`🌐 参与投票的IP数: ${uniqueIPs.length}`);
    console.log(`👤 参与投票的用户数: ${uniqueUsers.length}`);
    
    // 4. 检查今日投票情况
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayVotes = await prisma.voteRecord.count({
      where: {
        voteDate: {
          gte: today
        }
      }
    });
    
    console.log(`📅 今日投票数: ${todayVotes}`);
    
    // 5. 检查是否有重复投票（如果不允许多次投票）
    if (!config.allowMultipleVotes) {
      console.log('\n🔍 检查重复投票...');
      
      const duplicateVotes = await prisma.$queryRaw`
        SELECT ip, workId, COUNT(*) as count
        FROM VoteRecord
        WHERE DATE(voteDate) = CURDATE()
        GROUP BY ip, workId
        HAVING count > 1
      `;
      
      if (duplicateVotes.length > 0) {
        console.log(`⚠️  发现 ${duplicateVotes.length} 个IP有重复投票行为`);
        duplicateVotes.forEach((dup, index) => {
          if (index < 5) { // 只显示前5个
            console.log(`   - IP: ${dup.ip}, 作品ID: ${dup.workId}, 投票次数: ${dup.count}`);
          }
        });
        if (duplicateVotes.length > 5) {
          console.log(`   ... 还有 ${duplicateVotes.length - 5} 个`);
        }
      } else {
        console.log('✅ 未发现重复投票');
      }
    }
    
    // 6. 检查超过每日限制的IP
    console.log('\n🚨 检查超过每日限制的IP...');
    const ipVoteCounts = await prisma.$queryRaw`
      SELECT ip, COUNT(*) as count
      FROM VoteRecord
      WHERE DATE(voteDate) = CURDATE()
      GROUP BY ip
      HAVING count >= ${config.maxVotesPerUser}
      ORDER BY count DESC
    `;
    
    if (ipVoteCounts.length > 0) {
      console.log(`⚠️  发现 ${ipVoteCounts.length} 个IP已达到或超过每日限制 (${config.maxVotesPerUser}票)`);
      ipVoteCounts.forEach((ip, index) => {
        if (index < 5) {
          console.log(`   - IP: ${ip.ip}, 今日投票数: ${ip.count}`);
        }
      });
      if (ipVoteCounts.length > 5) {
        console.log(`   ... 还有 ${ipVoteCounts.length - 5} 个`);
      }
    } else {
      console.log('✅ 暂无IP达到每日限制');
    }
    
    console.log('\n✅ 测试完成！');
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testVotingConfig();
