const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyWorksStats() {
  try {
    console.log('=== 验证作品统计数据 ===\n');
    
    // 1. 获取所有作品的总数
    const totalWorks = await prisma.work.count();
    console.log(`数据库中作品总数: ${totalWorks}`);
    
    // 2. 按状态分组统计
    const statusStats = await prisma.work.groupBy({
      by: ['status'],
      _count: true
    });
    
    console.log('\n按状态分组统计:');
    let calculatedTotal = 0;
    const statusCounts = { pending: 0, approved: 0, rejected: 0 };
    
    statusStats.forEach(stat => {
      console.log(`  ${stat.status}: ${stat._count}`);
      calculatedTotal += stat._count;
      statusCounts[stat.status] = stat._count;
    });
    
    console.log(`\n计算的总数: ${calculatedTotal}`);
    console.log(`数据库总数: ${totalWorks}`);
    console.log(`数据是否一致: ${calculatedTotal === totalWorks ? '✅ 是' : '❌ 否'}`);
    
    // 3. 按分类分组统计
    const categoryStats = await prisma.work.groupBy({
      by: ['category'],
      _count: true
    });
    
    console.log('\n按分类分组统计:');
    let categoryTotal = 0;
    categoryStats.forEach(stat => {
      console.log(`  ${stat.category}: ${stat._count}`);
      categoryTotal += stat._count;
    });
    
    console.log(`\n分类统计总数: ${categoryTotal}`);
    console.log(`与总数是否一致: ${categoryTotal === totalWorks ? '✅ 是' : '❌ 否'}`);
    
    // 4. 检查是否有空状态或异常数据
    const worksWithNullStatus = await prisma.work.count({
      where: {
        status: null
      }
    });
    
    const worksWithEmptyStatus = await prisma.work.count({
      where: {
        status: ''
      }
    });
    
    console.log(`\n数据质量检查:`);
    console.log(`  状态为null的作品: ${worksWithNullStatus}`);
    console.log(`  状态为空字符串的作品: ${worksWithEmptyStatus}`);
    
    // 5. 列出所有唯一的状态值
    const uniqueStatuses = await prisma.work.findMany({
      select: {
        status: true
      },
      distinct: ['status']
    });
    
    console.log(`\n所有唯一状态值:`);
    uniqueStatuses.forEach(work => {
      console.log(`  "${work.status}"`);
    });
    
    // 6. 模拟API查询
    console.log('\n=== 模拟API查询结果 ===');
    
    const apiResult = {
      totalAll: totalWorks,
      statuses: statusStats,
      categories: categoryStats
    };
    
    console.log('API返回的统计数据:');
    console.log(JSON.stringify(apiResult, null, 2));
    
  } catch (error) {
    console.error('验证过程中出错:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyWorksStats();