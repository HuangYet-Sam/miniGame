import { PrismaClient } from '@prisma/client'
import { translationExtension, type ExtendedPrismaClient } from './prisma-translation-extension'

// 确保 Prisma 不在 Edge Runtime 中运行
if (process.env.NEXT_RUNTIME === 'edge') {
  throw new Error('PrismaClient cannot be used in Edge Runtime. Use Node.js runtime instead.');
}

// PrismaClient是一个重量级对象，应该在应用程序中重用
// 这里我们创建一个全局变量来存储PrismaClient实例
// 这样在开发环境中热重载时不会创建多个实例

declare global {
  var prisma: ExtendedPrismaClient | undefined
}

function createPrismaClient() {
  // 优化数据库连接配置
  const databaseUrl = process.env.DATABASE_URL
  const optimizedUrl = databaseUrl?.includes('?') 
    ? `${databaseUrl}&connection_limit=20&pool_timeout=20&socket_timeout=60&connect_timeout=60`
    : `${databaseUrl}?connection_limit=20&pool_timeout=20&socket_timeout=60&connect_timeout=60`

  // 创建基础 Prisma Client
  const baseClient = new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: optimizedUrl,
      },
    },
  })
  
  // 应用翻译扩展
  let client = baseClient as ExtendedPrismaClient
  
  if (process.env.ENABLE_AUTO_TRANSLATION !== 'false') {
    try {
      client = baseClient.$extends(translationExtension) as ExtendedPrismaClient
      console.log('✅ Prisma Client initialized with translation extension')
    } catch (error) {
      console.error('❌ Failed to enable translation extension:', error)
      console.log('⚠️  Prisma Client initialized without translation')
    }
  } else {
    console.log('✅ Prisma Client initialized (translation disabled)')
  }
  
  return client
}

export const prisma = global.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') global.prisma = prisma