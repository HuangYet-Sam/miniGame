import { PrismaClient } from '@prisma/client';
import { createTranslationMiddleware } from './auto-translation-middleware';

// 创建 Prisma 客户端实例
const prisma = new PrismaClient();

// 添加翻译中间件
prisma.$use(createTranslationMiddleware());

// 添加日志中间件（可选）
prisma.$use(async (params, next) => {
  const before = Date.now();
  const result = await next(params);
  const after = Date.now();
  
  // 记录慢查询
  if (after - before > 1000) {
    console.log(`慢查询检测: ${params.model}.${params.action} 耗时 ${after - before}ms`);
  }
  
  return result;
});

// 导出配置好的 Prisma 客户端
export { prisma };
export default prisma;