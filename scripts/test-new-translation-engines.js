/**
 * 新翻译引擎测试脚本
 * 测试所有免费翻译引擎的可用性和质量
 */

// 模拟浏览器环境的 fetch 和 AbortController
if (typeof fetch === 'undefined') {
  global.fetch = require('node-fetch');
  global.AbortController = require('abort-controller');
}

const engines = [
  { name: 'deepl', enabled: 'ENABLE_DEEPL' },
  { name: 'mymemory', enabled: 'ENABLE_MYMEMORY' },
  { name: 'google', enabled: 'ENABLE_GOOGLE_TRANSLATE' },
  { name: 'bing', enabled: 'ENABLE_BING_TRANSLATE' },
  { name: 'libre', enabled: 'ENABLE_LIBRE' },
  { name: 'reverso', enabled: 'ENABLE_REVERSO' },
];

const testTexts = [
  { zh: '你好，世界！', en: 'Hello, World!', description: '简单问候' },
  { zh: '这是一个很棒的游戏作品', en: 'This is a great game work', description: '中等长度' },
  { zh: '人工智能技术正在改变我们的生活方式', en: 'AI technology is changing the way we live', description: '技术相关' },
];

async function testEngine(engineName) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`🧪 测试引擎: ${engineName.toUpperCase()}`);
  console.log('='.repeat(60));

  try {
    // 动态导入引擎
    const { createEngine } = require('../lib/translation-engines.ts');
    const engine = createEngine(engineName);

    if (!engine) {
      console.log(`❌ 引擎 ${engineName} 创建失败（可能未配置）`);
      return { engine: engineName, success: false, reason: '未配置' };
    }

    let successCount = 0;
    let failCount = 0;
    const results = [];

    for (const testText of testTexts) {
      process.stdout.write(`\n测试: "${testText.zh}" (${testText.description})\n`);
      const startTime = Date.now();

      try {
        const translated = await engine.translate(testText.zh, 'zh', 'en');
        const duration = Date.now() - startTime;

        console.log(`✅ 翻译结果: "${translated}"`);
        console.log(`⏱️  耗时: ${duration}ms`);

        successCount++;
        results.push({
          text: testText.zh,
          result: translated,
          duration,
          success: true,
        });
      } catch (error) {
        const duration = Date.now() - startTime;
        console.log(`❌ 翻译失败: ${error.message}`);
        console.log(`⏱️  耗时: ${duration}ms`);

        failCount++;
        results.push({
          text: testText.zh,
          error: error.message,
          duration,
          success: false,
        });
      }

      // 等待一秒避免限流
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    console.log(`\n📊 统计: 成功 ${successCount}/${testTexts.length}, 失败 ${failCount}`);

    return {
      engine: engineName,
      success: successCount > 0,
      successCount,
      failCount,
      results,
    };
  } catch (error) {
    console.log(`❌ 引擎初始化失败: ${error.message}`);
    return { engine: engineName, success: false, reason: error.message };
  }
}

async function main() {
  console.log('\n');
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║      新增翻译引擎测试 - 免费引擎可用性检查                ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  
  console.log('\n📋 将测试以下引擎:');
  engines.forEach(e => {
    const envValue = process.env[e.enabled] || 'true (默认)';
    console.log(`  • ${e.name.padEnd(12)} - ${e.enabled}: ${envValue}`);
  });

  const results = [];

  // 测试所有引擎
  for (const engineConfig of engines) {
    const result = await testEngine(engineConfig.name);
    results.push(result);
    
    // 引擎之间等待 2 秒
    console.log('\n⏳ 等待 2 秒后测试下一个引擎...');
    await new Promise(resolve => setTimeout(resolve, 2000));
  }

  // 总结报告
  console.log('\n\n');
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║                     测试总结报告                           ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  console.log('\n📊 引擎可用性统计:\n');

  const available = results.filter(r => r.success);
  const unavailable = results.filter(r => !r.success);

  console.log(`✅ 可用引擎 (${available.length}/${results.length}):`);
  available.forEach(r => {
    console.log(`  • ${r.engine.padEnd(12)} - 成功 ${r.successCount}/${testTexts.length} 次`);
  });

  if (unavailable.length > 0) {
    console.log(`\n❌ 不可用引擎 (${unavailable.length}):`);
    unavailable.forEach(r => {
      console.log(`  • ${r.engine.padEnd(12)} - ${r.reason || '测试失败'}`);
    });
  }

  // 性能对比
  console.log('\n⚡ 性能对比 (平均响应时间):');
  available
    .filter(r => r.results && r.results.length > 0)
    .map(r => {
      const avgDuration = r.results
        .filter(t => t.success)
        .reduce((sum, t) => sum + t.duration, 0) / r.successCount;
      return { engine: r.engine, avgDuration };
    })
    .sort((a, b) => a.avgDuration - b.avgDuration)
    .forEach((r, index) => {
      const medal = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '  ';
      console.log(`  ${medal} ${r.engine.padEnd(12)} - ${Math.round(r.avgDuration)}ms`);
    });

  // 推荐配置
  console.log('\n\n💡 推荐配置:');
  console.log('\n如果您看到多个引擎可用，建议在 .env 中配置：');
  console.log('```');
  console.log('TRANSLATION_STRATEGY="failover"  # 故障转移模式');
  available.slice(0, 3).forEach(r => {
    console.log(`ENABLE_${r.engine.toUpperCase()}="true"`);
  });
  console.log('```');

  console.log('\n✅ 测试完成！');
  console.log(`   现在有 ${available.length} 个翻译引擎可用，大大提高了系统可用性！\n`);
}

// 运行测试
main().catch(error => {
  console.error('\n❌ 测试运行失败:', error);
  process.exit(1);
});
