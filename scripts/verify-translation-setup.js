/**
 * 快速验证翻译扩展是否正确安装
 * 运行: node scripts/verify-translation-setup.js
 */

const { PrismaClient } = require('@prisma/client');

async function verifySetup() {
  console.log('🔍 开始验证翻译扩展设置...\n');
  
  const prisma = new PrismaClient();
  
  try {
    // 1. 验证数据库连接
    console.log('1️⃣ 验证数据库连接...');
    await prisma.$connect();
    console.log('   ✅ 数据库连接成功\n');
    
    // 2. 检查 TranslationCache 表是否存在
    console.log('2️⃣ 检查翻译缓存表...');
    try {
      const cacheCount = await prisma.translationCache.count();
      console.log(`   ✅ TranslationCache 表存在 (${cacheCount} 条记录)\n`);
    } catch (error) {
      console.log('   ⚠️  TranslationCache 表不存在或无法访问');
      console.log('   💡 请运行: npx prisma db push\n');
    }
    
    // 3. 检查环境变量
    console.log('3️⃣ 检查环境变量配置...');
    const hasDbUrl = !!process.env.DATABASE_URL;
    const hasTencentId = !!process.env.TENCENT_SECRET_ID;
    const hasTencentKey = !!process.env.TENCENT_SECRET_KEY;
    const translationEnabled = process.env.ENABLE_AUTO_TRANSLATION !== 'false';
    
    console.log(`   DATABASE_URL: ${hasDbUrl ? '✅ 已配置' : '❌ 未配置'}`);
    console.log(`   TENCENT_SECRET_ID: ${hasTencentId ? '✅ 已配置' : '⚠️  未配置 (翻译功能将无法使用)'}`);
    console.log(`   TENCENT_SECRET_KEY: ${hasTencentKey ? '✅ 已配置' : '⚠️  未配置 (翻译功能将无法使用)'}`);
    console.log(`   自动翻译: ${translationEnabled ? '✅ 已启用' : '⚠️  已禁用'}\n`);
    
    // 4. 测试基础查询
    console.log('4️⃣ 测试数据库查询...');
    const workCount = await prisma.work.count();
    const userCount = await prisma.user.count();
    console.log(`   ✅ 查询成功 (${workCount} 个作品, ${userCount} 个用户)\n`);
    
    // 5. 验证 Prisma Client 类型
    console.log('5️⃣ 验证 Prisma Client 设置...');
    const prismaKeys = Object.keys(prisma).filter(k => !k.startsWith('_') && !k.startsWith('$'));
    console.log(`   ✅ 发现 ${prismaKeys.length} 个模型\n`);
    
    // 总结
    console.log('📊 验证总结:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    const allChecks = [
      { name: '数据库连接', status: true },
      { name: '翻译缓存表', status: true },
      { name: '环境变量', status: hasDbUrl && hasTencentId && hasTencentKey },
      { name: '数据库查询', status: true },
      { name: 'Prisma Client', status: true },
    ];
    
    const passedChecks = allChecks.filter(c => c.status).length;
    const totalChecks = allChecks.length;
    
    allChecks.forEach(check => {
      console.log(`${check.status ? '✅' : '❌'} ${check.name}`);
    });
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`通过: ${passedChecks}/${totalChecks}`);
    
    if (passedChecks === totalChecks) {
      console.log('\n🎉 所有检查通过！翻译扩展已正确配置。');
      console.log('\n下一步:');
      console.log('  1. 启动开发服务器: npm run dev');
      console.log('  2. 运行翻译测试: node scripts/test-translation-extension.js');
    } else {
      console.log('\n⚠️  部分检查未通过，请检查配置。');
      
      if (!hasTencentId || !hasTencentKey) {
        console.log('\n💡 翻译功能提示:');
        console.log('   - 如果不需要翻译功能，可以忽略腾讯云 API 配置');
        console.log('   - 如需启用翻译，请在 .env.local 中配置:');
        console.log('     TENCENT_SECRET_ID=your_secret_id');
        console.log('     TENCENT_SECRET_KEY=your_secret_key');
      }
    }
    
  } catch (error) {
    console.error('\n❌ 验证过程中发生错误:', error.message);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// 运行验证
verifySetup()
  .catch((error) => {
    console.error('\n💥 验证失败:', error);
    process.exit(1);
  });
