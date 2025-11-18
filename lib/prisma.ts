import { PrismaClient } from '@prisma/client'
// import { createTranslationMiddleware } from './auto-translation-middleware' // 暂时注释掉以避免 edge runtime 冲突

// 确保 Prisma 不在 Edge Runtime 中运行
if (process.env.NEXT_RUNTIME === 'edge') {
  throw new Error('PrismaClient cannot be used in Edge Runtime. Use Node.js runtime instead.');
}

// PrismaClient是一个重量级对象，应该在应用程序中重用
// 这里我们创建一个全局变量来存储PrismaClient实例
// 这样在开发环境中热重载时不会创建多个实例

declare global {
  var prisma: PrismaClient | undefined
}

function createPrismaClient() {
  // 优化数据库连接配置
  const databaseUrl = process.env.DATABASE_URL
  const optimizedUrl = databaseUrl?.includes('?') 
    ? `${databaseUrl}&connection_limit=20&pool_timeout=20&socket_timeout=60&connect_timeout=60`
    : `${databaseUrl}?connection_limit=20&pool_timeout=20&socket_timeout=60&connect_timeout=60`

  const client = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: optimizedUrl,
      },
    },
  })
  
  // 添加翻译中间件 - 暂时注释掉以避免 edge runtime 冲突
  // client.$use(createTranslationMiddleware())
  
  // 添加性能监控中间件
  client.$use(async (params, next) => {
    const before = Date.now()
    const result = await next(params)
    const after = Date.now()
    
    // 降低慢查询阈值，更早发现性能问题
    if (after - before > 500) {
      console.log(`Slow query detected: ${params.model}.${params.action} took ${after - before}ms`)
      // 在开发环境下输出查询详情
      if (process.env.NODE_ENV === 'development') {
        console.log('Query params:', JSON.stringify(params, null, 2))
      }
    }
    
    return result
  })
  
  return client
}

export const prisma = global.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') global.prisma = prisma