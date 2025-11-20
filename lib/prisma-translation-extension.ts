import { Prisma } from '@prisma/client'
import { autoTranslateData, autoTranslateBatchData } from './auto-translation-middleware'

/**
 * Prisma Client Extension for automatic translation
 * 使用 Prisma Client Extensions API 实现自动翻译功能
 * 替代已废弃的 $use 中间件 API
 */
export const translationExtension = Prisma.defineExtension({
  name: 'translation',
  
  query: {
    // 应用于所有模型的通用查询扩展
    $allModels: {
      // 拦截 create 操作
      async create({ args, query, model }) {
        // 执行原始查询
        const result = await query(args)
        
        // 异步执行翻译，不阻塞主流程
        if (result) {
          autoTranslateData(model, result, 'create').catch(error => {
            console.error(`[Translation Extension] 异步翻译 ${model} 数据失败:`, error)
          })
        }
        
        return result
      },
      
      // 拦截 update 操作
      async update({ args, query, model }) {
        const result = await query(args)
        
        if (result) {
          autoTranslateData(model, result, 'update').catch(error => {
            console.error(`[Translation Extension] 异步翻译 ${model} 数据失败:`, error)
          })
        }
        
        return result
      },
      
      // 拦截 upsert 操作
      async upsert({ args, query, model }) {
        const result = await query(args)
        
        if (result) {
          autoTranslateData(model, result, 'create').catch(error => {
            console.error(`[Translation Extension] 异步翻译 ${model} 数据失败:`, error)
          })
        }
        
        return result
      },
      
      // 拦截 createMany 操作
      async createMany({ args, query, model }) {
        const result = await query(args)
        
        // createMany 返回的是 { count: number }，需要重新查询数据才能翻译
        // 为了性能考虑，这里不自动触发翻译
        // 如果需要，可以在应用层手动调用翻译
        
        return result
      },
      
      // 拦截 updateMany 操作
      async updateMany({ args, query, model }) {
        const result = await query(args)
        
        // 同 createMany，不自动触发翻译
        
        return result
      },
    },
  },
})

/**
 * 创建包含翻译扩展的 Prisma Client 类型
 * 用于类型推断
 */
export type ExtendedPrismaClient = ReturnType<typeof createExtendedClient>

/**
 * 创建扩展后的 Prisma Client 实例的辅助函数
 * @param client 原始 Prisma Client 实例
 * @returns 扩展后的 Prisma Client 实例
 */
export function createExtendedClient<T extends Prisma.DefaultPrismaClient>(client: T) {
  return client.$extends(translationExtension)
}
