const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// 分类配置数据
const categoriesConfig = {
  categories: [
    { key: 'all', label: '全部', labelEn: 'All', order: 0 },
    { key: 'shooting', label: '射击', labelEn: 'Shooting', order: 1 },
    { key: 'action', label: '动作', labelEn: 'Action', order: 2 },
    { key: 'casual', label: '休闲', labelEn: 'Casual', order: 3 },
    { key: 'survival', label: '生存', labelEn: 'Survival', order: 4 },
    { key: 'puzzle', label: '解谜推理', labelEn: 'Puzzle', order: 5 },
    { key: 'story', label: '剧情', labelEn: 'Story', order: 6 },
    { key: 'simulation', label: '模拟经营', labelEn: 'Simulation', order: 7 },
    { key: 'strategy', label: '策略', labelEn: 'Strategy', order: 8 },
    { key: 'other', label: '其他', labelEn: 'Other', order: 9 }
  ]
};

async function migrateCategoriesConfig() {
  try {
    console.log('开始迁移分类配置到数据库...');
    
    // 检查是否已存在分类配置
    const existingConfig = await prisma.contestConfig.findFirst({
      where: { configKey: 'categories' }
    });
    
    if (existingConfig) {
      console.log('分类配置已存在，更新配置...');
      await prisma.contestConfig.update({
        where: { id: existingConfig.id },
        data: {
          configValue: JSON.stringify(categoriesConfig),
          updatedAt: new Date()
        }
      });
    } else {
      console.log('创建新的分类配置...');
      await prisma.contestConfig.create({
        data: {
          configKey: 'categories',
          configValue: JSON.stringify(categoriesConfig),
          description: '作品分类配置'
        }
      });
    }
    
    console.log('分类配置迁移完成！');
    
    // 验证迁移结果
    const savedConfig = await prisma.contestConfig.findFirst({
      where: { configKey: 'categories' }
    });
    
    if (savedConfig) {
      const parsedConfig = JSON.parse(savedConfig.configValue);
      console.log('已保存的分类配置:', parsedConfig);
      console.log(`共保存了 ${parsedConfig.categories.length} 个分类`);
    }
    
  } catch (error) {
    console.error('迁移分类配置时出错:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// 运行迁移
migrateCategoriesConfig();