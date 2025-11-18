const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  try {
    // 检查管理员是否已存在
    const existingAdmin = await prisma.user.findUnique({
      where: { email: 'admin@example.com' }
    });

    if (existingAdmin) {
      console.log('管理员用户已存在，更新密码和角色...');
      const hashedPassword = await bcrypt.hash('password', 10);
      await prisma.user.update({
        where: { email: 'admin@example.com' },
        data: { 
          role: 'admin',
          password: hashedPassword
        }
      });
      console.log('管理员用户已更新');
    } else {
      // 创建管理员用户
      const hashedPassword = await bcrypt.hash('password', 10);
      
      const admin = await prisma.user.create({
        data: {
          email: 'admin@example.com',
          name: '系统管理员',
          password: hashedPassword,
          role: 'admin',
        }
      });
      
      console.log('管理员用户已创建:', admin);
    }
  } catch (error) {
    console.error('创建管理员用户时出错:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main(); 