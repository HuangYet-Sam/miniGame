const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkAuthors() {
  try {
    console.log('查询authors表中的数据...');
    
    // 查询所有authors数据
    const authors = await prisma.author.findMany({
      select: {
        id: true,
        name: true,
        role: true,
        workId: true,
        teamType: true,
        college: true,
        className: true
      },
      take: 20 // 限制返回20条记录
    });
    
    console.log('Authors数据:');
    console.table(authors);
    
    // 统计role字段的分布
    const roleStats = await prisma.author.groupBy({
      by: ['role'],
      _count: {
        role: true
      }
    });
    
    console.log('\nRole字段分布:');
    console.table(roleStats);
    
    // 查询role为空的记录
    const emptyRoles = await prisma.author.findMany({
      where: {
        OR: [
          { role: null },
          { role: '' }
        ]
      },
      select: {
        id: true,
        name: true,
        role: true,
        workId: true
      }
    });
    
    console.log('\nRole为空的记录:');
    console.table(emptyRoles);
    
  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkAuthors();