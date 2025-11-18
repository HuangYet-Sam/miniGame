const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function debugAuthors() {
  try {
    console.log('=== 查询所有作品及其作者信息 ===');
    
    const works = await prisma.work.findMany({
      include: {
        authors: true
      },
      take: 5
    });
    
    console.log(`找到 ${works.length} 个作品`);
    
    works.forEach((work, index) => {
      console.log(`\n作品 ${index + 1}: ${work.title}`);
      console.log(`作者数量: ${work.authors.length}`);
      
      work.authors.forEach((author, authorIndex) => {
        console.log(`  作者 ${authorIndex + 1}:`);
        console.log(`    姓名: ${author.name}`);
        console.log(`    岗位: "${author.role}" (类型: ${typeof author.role})`);
        console.log(`    岗位长度: ${author.role ? author.role.length : 'null'}`);
        console.log(`    团队类型: ${author.teamType}`);
        console.log(`    学院: ${author.college}`);
        console.log(`    班级: ${author.className}`);
      });
    });
    
    console.log('\n=== 统计role字段情况 ===');
    const allAuthors = await prisma.author.findMany();
    const roleStats = {};
    let emptyRoles = 0;
    let nullRoles = 0;
    
    allAuthors.forEach(author => {
      if (author.role === null) {
        nullRoles++;
      } else if (author.role === '') {
        emptyRoles++;
      } else {
        roleStats[author.role] = (roleStats[author.role] || 0) + 1;
      }
    });
    
    console.log('Role统计:');
    console.log(`  null值: ${nullRoles}`);
    console.log(`  空字符串: ${emptyRoles}`);
    Object.entries(roleStats).forEach(([role, count]) => {
      console.log(`  "${role}": ${count}`);
    });
    
  } catch (error) {
    console.error('查询失败:', error);
  } finally {
    await prisma.$disconnect();
  }
}

debugAuthors();