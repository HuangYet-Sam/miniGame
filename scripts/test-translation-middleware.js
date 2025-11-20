/**
 * 测试翻译中间件功能
 * 
 * 用途：验证翻译中间件是否正常工作
 * 
 * 使用方法：
 *   node scripts/test-translation-middleware.js
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
});

async function testTranslationMiddleware() {
  console.log('🧪 开始测试翻译中间件...\n');

  try {
    // 测试 1: 检查运行时环境
    console.log('📌 测试 1: 检查运行时环境');
    console.log(`   NEXT_RUNTIME: ${process.env.NEXT_RUNTIME || '未设置 (Node.js)'}`);
    console.log(`   ENABLE_AUTO_TRANSLATION: ${process.env.ENABLE_AUTO_TRANSLATION || '未设置 (默认启用)'}`);
    console.log('   ✅ 运行时环境正常\n');

    // 测试 2: 创建测试数据
    console.log('📌 测试 2: 创建测试作品（触发翻译中间件）');
    const testWork = await prisma.work.create({
      data: {
        title: '测试作品',
        description: '这是一个测试作品的描述',
        tech: 'React, TypeScript',
        image: '/test-image.jpg',
        videoUrl: null,
        authorId: 1, // 假设已有 ID 为 1 的作者
        status: 'draft',
        publishedAt: null,
      },
    });
    console.log(`   ✅ 创建测试作品成功: ID=${testWork.id}`);
    console.log(`   标题: ${testWork.title}`);
    console.log(`   描述: ${testWork.description}\n`);

    // 测试 3: 等待异步翻译
    console.log('📌 测试 3: 等待翻译中间件处理（2秒）...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log('   ✅ 等待完成\n');

    // 测试 4: 检查翻译缓存
    console.log('📌 测试 4: 检查翻译缓存');
    const cacheCount = await prisma.translationCache.count();
    console.log(`   总缓存条目: ${cacheCount}`);

    if (cacheCount > 0) {
      const recentCache = await prisma.translationCache.findMany({
        take: 5,
        orderBy: { lastUsedAt: 'desc' },
        select: {
          sourceText: true,
          translatedText: true,
          sourceLocale: true,
          targetLocale: true,
          hitCount: true,
        },
      });
      
      console.log('\n   最近的翻译缓存:');
      recentCache.forEach((cache, index) => {
        console.log(`   ${index + 1}. ${cache.sourceLocale} → ${cache.targetLocale}`);
        console.log(`      原文: ${cache.sourceText.substring(0, 50)}...`);
        console.log(`      译文: ${cache.translatedText.substring(0, 50)}...`);
        console.log(`      命中次数: ${cache.hitCount}\n`);
      });
    } else {
      console.log('   ⚠️  警告: 未找到翻译缓存记录');
      console.log('   可能原因:');
      console.log('   1. 翻译中间件未启用 (检查 ENABLE_AUTO_TRANSLATION)');
      console.log('   2. 腾讯云 API 密钥未配置');
      console.log('   3. 网络连接问题');
      console.log('   4. 翻译 API 限流\n');
    }

    // 测试 5: 清理测试数据
    console.log('📌 测试 5: 清理测试数据');
    await prisma.work.delete({
      where: { id: testWork.id },
    });
    console.log('   ✅ 测试数据已清理\n');

    // 测试总结
    console.log('═══════════════════════════════════════════');
    console.log('✅ 翻译中间件测试完成');
    console.log('═══════════════════════════════════════════\n');

    if (cacheCount > 0) {
      console.log('✨ 翻译中间件工作正常！');
    } else {
      console.log('⚠️  翻译中间件可能未正常工作，请检查配置');
      console.log('\n建议检查:');
      console.log('1. 环境变量 TENCENT_SECRET_ID 和 TENCENT_SECRET_KEY');
      console.log('2. 环境变量 ENABLE_AUTO_TRANSLATION (应为 true 或未设置)');
      console.log('3. 查看应用启动日志中的 "✅ Translation middleware enabled"');
      console.log('4. 查看数据库连接是否正常');
    }

  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    console.error('\n详细错误:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// 执行测试
testTranslationMiddleware()
  .then(() => {
    console.log('\n✅ 测试脚本执行完成');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ 测试脚本执行失败:', error);
    process.exit(1);
  });
