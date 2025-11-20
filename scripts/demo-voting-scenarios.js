/**
 * 投票场景演示脚本
 * 
 * 演示不同配置下的投票规则效果
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// 场景配置
const scenarios = {
  '公开投票': {
    maxVotesPerUser: 10,
    requireLogin: false,
    allowMultipleVotes: false,
    showRealTimeResults: true
  },
  '实名投票': {
    maxVotesPerUser: 5,
    requireLogin: true,
    allowMultipleVotes: false,
    showRealTimeResults: false
  },
  '自由投票': {
    maxVotesPerUser: 20,
    requireLogin: false,
    allowMultipleVotes: true,
    showRealTimeResults: true
  },
  '严格投票': {
    maxVotesPerUser: 3,
    requireLogin: true,
    allowMultipleVotes: false,
    showRealTimeResults: false
  }
};

async function applyScenario(scenarioName) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`🎯 应用场景: ${scenarioName}`);
  console.log('='.repeat(60));
  
  const config = scenarios[scenarioName];
  
  if (!config) {
    console.log('❌ 未找到该场景配置');
    return;
  }
  
  try {
    // 更新配置
    await prisma.$transaction(async (tx) => {
      for (const [key, value] of Object.entries(config)) {
        await tx.systemSettings.upsert({
          where: { settingKey: key },
          update: {
            settingValue: JSON.stringify(value),
            category: 'voting',
            updatedAt: new Date()
          },
          create: {
            settingKey: key,
            settingValue: JSON.stringify(value),
            category: 'voting',
            description: getSettingDescription(key)
          }
        });
      }
    });
    
    console.log('\n✅ 配置已应用:');
    console.log(`   📊 每人最大投票数: ${config.maxVotesPerUser}`);
    console.log(`   🔐 要求登录: ${config.requireLogin ? '是' : '否'}`);
    console.log(`   🔄 允许多次投票: ${config.allowMultipleVotes ? '是' : '否'}`);
    console.log(`   📈 实时显示结果: ${config.showRealTimeResults ? '是' : '否'}`);
    
    console.log('\n💡 场景说明:');
    switch (scenarioName) {
      case '公开投票':
        console.log('   适用于：公开的游戏评选活动');
        console.log('   特点：不需要登录，每人10票，不能给同一作品重复投票');
        console.log('   优点：降低参与门槛，鼓励更多人参与');
        break;
      case '实名投票':
        console.log('   适用于：正式比赛、学术评选');
        console.log('   特点：必须登录，每人5票，投票结果保密');
        console.log('   优点：确保投票真实性，防止刷票');
        break;
      case '自由投票':
        console.log('   适用于：娱乐性投票、人气评选');
        console.log('   特点：不需要登录，可以给喜欢的作品多次投票');
        console.log('   优点：最大化用户参与自由度');
        break;
      case '严格投票':
        console.log('   适用于：重要奖项评选、官方竞赛');
        console.log('   特点：必须登录，每人仅3票，结果保密');
        console.log('   优点：最严格的投票控制，确保公平性');
        break;
    }
    
    console.log('\n🎬 模拟投票行为:');
    simulateVotingBehavior(config);
    
  } catch (error) {
    console.error('❌ 应用场景失败:', error);
  }
}

function simulateVotingBehavior(config) {
  console.log('\n   场景1: 用户尝试投票');
  console.log(`   - ${config.requireLogin ? '需要先登录 → 检查session' : '无需登录 → 基于IP限制'}`);
  
  console.log('\n   场景2: 用户投了3票后...');
  if (config.maxVotesPerUser > 3) {
    console.log(`   ✅ 还可以继续投票 (剩余${config.maxVotesPerUser - 3}票)`);
  } else {
    console.log(`   ❌ 已达到每日上限`);
  }
  
  console.log('\n   场景3: 用户想给同一作品再投一票');
  if (config.allowMultipleVotes) {
    console.log('   ✅ 允许重复投票 (受每日总票数限制)');
  } else {
    console.log('   ❌ 不允许重复投票');
  }
  
  console.log('\n   场景4: 用户想查看投票结果');
  if (config.showRealTimeResults) {
    console.log('   ✅ 可以看到实时排行榜和投票数');
  } else {
    console.log('   ❌ 投票数据被隐藏，需等待公布');
  }
}

function getSettingDescription(key) {
  const descriptions = {
    maxVotesPerUser: '每用户最大投票数',
    requireLogin: '是否要求登录才能投票',
    allowMultipleVotes: '是否允许多次投票',
    showRealTimeResults: '是否实时显示投票结果',
    startDate: '投票开始时间',
    endDate: '投票结束时间'
  };
  return descriptions[key] || `投票设置项：${key}`;
}

async function showMenu() {
  console.log('\n' + '='.repeat(60));
  console.log('🗳️  投票场景演示系统');
  console.log('='.repeat(60));
  console.log('\n可用场景:');
  console.log('  1. 公开投票 - 适合大众参与的投票活动');
  console.log('  2. 实名投票 - 适合正式比赛评选');
  console.log('  3. 自由投票 - 适合娱乐性人气评选');
  console.log('  4. 严格投票 - 适合重要奖项评选');
  console.log('\n使用方法:');
  console.log('  node scripts/demo-voting-scenarios.js [场景名称]');
  console.log('\n示例:');
  console.log('  node scripts/demo-voting-scenarios.js 公开投票');
  console.log('  node scripts/demo-voting-scenarios.js 实名投票');
}

async function main() {
  const scenarioName = process.argv[2];
  
  if (!scenarioName) {
    await showMenu();
  } else if (scenarios[scenarioName]) {
    await applyScenario(scenarioName);
    console.log('\n✨ 配置已生效！请刷新前端页面查看效果。\n');
  } else {
    console.log(`\n❌ 未找到场景 "${scenarioName}"`);
    await showMenu();
  }
  
  await prisma.$disconnect();
}

main();
