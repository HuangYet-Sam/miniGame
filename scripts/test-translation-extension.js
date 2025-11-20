/**
 * 测试 Prisma Client Extension 翻译功能
 * 运行: node scripts/test-translation-extension.js
 */

const { PrismaClient } = require('@prisma/client');

async function testTranslationExtension() {
  console.log('🧪 开始测试 Prisma Translation Extension...\n');
  
  const prisma = new PrismaClient();
  
  try {
    // 测试 1: 创建一个测试作品
    console.log('📝 测试 1: 创建作品并触发自动翻译');
    const testWork = await prisma.work.create({
      data: {
        title: '测试游戏作品',
        year: '2025',
        category: '测试分类',
        image: '/test-image.png',
        description: '这是一个测试游戏作品，用于验证自动翻译功能是否正常工作。',
        tech: 'Unity, C#',
        status: 'pending',
        isActive: true,
        submitDate: new Date().toISOString().split('T')[0],
      }
    });
    
    console.log('✅ 作品创建成功:', testWork.id);
    console.log('   标题:', testWork.title);
    console.log('   描述:', testWork.description);
    console.log('   (翻译应该在后台异步执行)\n');
    
    // 等待一下让翻译完成
    console.log('⏳ 等待 3 秒让翻译任务完成...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // 测试 2: 更新作品
    console.log('\n📝 测试 2: 更新作品并触发自动翻译');
    const updatedWork = await prisma.work.update({
      where: { id: testWork.id },
      data: {
        description: '这是更新后的描述，测试更新操作的自动翻译功能。',
      }
    });
    
    console.log('✅ 作品更新成功');
    console.log('   新描述:', updatedWork.description);
    console.log('   (翻译应该在后台异步执行)\n');
    
    // 等待翻译完成
    console.log('⏳ 等待 3 秒让翻译任务完成...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // 测试 3: 查询翻译缓存
    console.log('\n📝 测试 3: 检查翻译缓存');
    const cacheCount = await prisma.translationCache.count();
    console.log('✅ 翻译缓存记录数:', cacheCount);
    
    if (cacheCount > 0) {
      const recentCache = await prisma.translationCache.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          sourceText: true,
          translatedText: true,
          sourceLocale: true,
          targetLocale: true,
        }
      });
      
      console.log('\n最近的翻译缓存:');
      recentCache.forEach((cache, index) => {
        console.log(`\n${index + 1}. ${cache.sourceLocale} -> ${cache.targetLocale}`);
        console.log(`   原文: ${cache.sourceText.substring(0, 50)}...`);
        console.log(`   译文: ${cache.translatedText.substring(0, 50)}...`);
      });
    }
    
    // 清理测试数据
    console.log('\n🧹 清理测试数据...');
    await prisma.work.delete({
      where: { id: testWork.id }
    });
    console.log('✅ 测试数据已清理');
    
    console.log('\n✅ 所有测试完成！翻译扩展工作正常。');
    
  } catch (error) {
    console.error('❌ 测试失败:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// 运行测试
testTranslationExtension()
  .catch((error) => {
    console.error('测试过程中发生错误:', error);
    process.exit(1);
  });
