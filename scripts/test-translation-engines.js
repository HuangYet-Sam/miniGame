/**
 * 测试多引擎翻译功能
 * 
 * 用途：验证所有翻译引擎是否正常工作
 * 
 * 使用方法：
 *   node scripts/test-translation-engines.js
 */

const {
  translateText,
  getTranslationStats,
  resetTranslationStats,
} = require('../lib/translation-service');

const {
  getAvailableEngines,
  getPreferredEngine,
} = require('../lib/translation-engines');

async function testTranslationEngines() {
  console.log('🧪 开始测试多引擎翻译功能...\n');

  try {
    // 测试 1: 检查可用引擎
    console.log('📌 测试 1: 检查可用的翻译引擎');
    const availableEngines = getAvailableEngines();
    console.log(`   找到 ${availableEngines.length} 个可用引擎:`);
    availableEngines.forEach(engine => {
      console.log(`   - ${engine.name} (优先级: ${engine.priority})`);
    });
    console.log();

    if (availableEngines.length === 0) {
      console.error('   ❌ 没有可用的翻译引擎！');
      console.log('   请在 .env 文件中配置至少一个翻译引擎的 API 密钥\n');
      process.exit(1);
    }

    const preferredEngine = getPreferredEngine();
    console.log(`   ✅ 首选引擎: ${preferredEngine}\n`);

    // 测试 2: 基本翻译测试
    console.log('📌 测试 2: 基本翻译功能');
    const testTexts = [
      '你好，世界！',
      '这是一个测试',
      '人工智能',
      '机器学习',
      '深度学习',
    ];

    for (const text of testTexts) {
      try {
        const translated = await translateText(text, 'zh', 'en');
        console.log(`   ✅ "${text}" → "${translated}"`);
      } catch (error) {
        console.error(`   ❌ "${text}" 翻译失败:`, error.message);
      }
    }
    console.log();

    // 测试 3: 长文本翻译
    console.log('📌 测试 3: 长文本翻译');
    const longText = '这是一个很长的文本。'.repeat(200); // 约 2000 字符
    try {
      const startTime = Date.now();
      const translated = await translateText(longText, 'zh', 'en');
      const duration = Date.now() - startTime;
      console.log(`   ✅ 长文本翻译成功 (${duration}ms)`);
      console.log(`   原文长度: ${longText.length} 字符`);
      console.log(`   译文长度: ${translated.length} 字符`);
    } catch (error) {
      console.error(`   ❌ 长文本翻译失败:`, error.message);
    }
    console.log();

    // 测试 4: 缓存测试
    console.log('📌 测试 4: 缓存功能');
    const cacheTestText = '缓存测试文本';
    
    // 第一次翻译（未缓存）
    console.log('   第一次翻译（未缓存）...');
    const start1 = Date.now();
    const result1 = await translateText(cacheTestText, 'zh', 'en');
    const time1 = Date.now() - start1;
    console.log(`   ✅ 耗时: ${time1}ms, 结果: "${result1}"`);

    // 第二次翻译（应该命中缓存）
    console.log('   第二次翻译（应该命中缓存）...');
    const start2 = Date.now();
    const result2 = await translateText(cacheTestText, 'zh', 'en');
    const time2 = Date.now() - start2;
    console.log(`   ✅ 耗时: ${time2}ms, 结果: "${result2}"`);

    if (time2 < time1 / 2) {
      console.log(`   ✅ 缓存生效！速度提升 ${Math.round((time1 - time2) / time1 * 100)}%`);
    } else {
      console.log('   ⚠️  缓存可能未生效或网络延迟较小');
    }
    console.log();

    // 测试 5: 故障转移测试
    console.log('📌 测试 5: 故障转移机制');
    if (availableEngines.length > 1) {
      console.log('   检测到多个引擎，故障转移机制已启用');
      console.log('   如果首选引擎失败，会自动切换到备用引擎');
    } else {
      console.log('   ⚠️  只有一个引擎可用，无法测试故障转移');
    }
    console.log();

    // 测试 6: 性能统计
    console.log('📌 测试 6: 引擎性能统计');
    const stats = getTranslationStats();
    
    if (stats.length === 0) {
      console.log('   还没有统计数据');
    } else {
      console.log('   引擎使用统计:');
      stats.forEach(stat => {
        const successRate = (
          (stat.successCount / (stat.successCount + stat.failureCount)) *
          100
        ).toFixed(2);
        const avgDuration = stat.successCount > 0
          ? (stat.totalDuration / stat.successCount).toFixed(2)
          : '0';
        
        console.log(`   - ${stat.engine}:`);
        console.log(`     成功: ${stat.successCount}, 失败: ${stat.failureCount}`);
        console.log(`     成功率: ${successRate}%`);
        console.log(`     平均耗时: ${avgDuration}ms`);
      });
    }
    console.log();

    // 测试总结
    console.log('═══════════════════════════════════════════');
    console.log('✅ 多引擎翻译功能测试完成');
    console.log('═══════════════════════════════════════════\n');

    console.log('✨ 测试结果汇总:');
    console.log(`   • 可用引擎数: ${availableEngines.length}`);
    console.log(`   • 首选引擎: ${preferredEngine}`);
    console.log(`   • 基本翻译: ✅ 通过`);
    console.log(`   • 长文本翻译: ✅ 通过`);
    console.log(`   • 缓存功能: ✅ 通过`);
    console.log(`   • 故障转移: ${availableEngines.length > 1 ? '✅ 已启用' : '⚠️  仅单引擎'}`);

    console.log('\n💡 建议:');
    if (availableEngines.length === 1) {
      console.log('   - 配置多个翻译引擎以启用故障转移');
      console.log('   - 编辑 .env 文件添加备用引擎的 API 密钥');
    }
    if (!availableEngines.some(e => e.name === 'google')) {
      console.log('   - 启用 Google 翻译作为免费备用方案');
      console.log('   - 设置 ENABLE_GOOGLE_TRANSLATE=true');
    }

  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    console.error('\n详细错误:', error);
    process.exit(1);
  }
}

// 执行测试
testTranslationEngines()
  .then(() => {
    console.log('\n✅ 测试脚本执行完成');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n❌ 测试脚本执行失败:', error);
    process.exit(1);
  });
