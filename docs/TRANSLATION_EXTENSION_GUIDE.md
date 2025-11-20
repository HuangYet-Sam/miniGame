# Prisma 翻译扩展使用指南

## 概述

本项目使用 Prisma Client Extensions API 实现了自动翻译功能，替代了已废弃的 `$use` 中间件 API。翻译扩展会自动拦截数据库的创建和更新操作，在后台异步执行翻译任务。

## 技术实现

### 从中间件到扩展的迁移

**旧方式 (已废弃):**
```typescript
// Prisma v4 及更早版本
client.$use(async (params, next) => {
  const result = await next(params)
  // 执行翻译逻辑
  return result
})
```

**新方式 (Prisma v5+):**
```typescript
// 使用 Prisma Client Extensions
const translationExtension = Prisma.defineExtension({
  query: {
    $allModels: {
      async create({ args, query, model }) {
        const result = await query(args)
        // 执行翻译逻辑
        return result
      }
    }
  }
})

// 应用扩展
const prisma = new PrismaClient().$extends(translationExtension)
```

## 功能特性

### 1. 自动翻译触发

翻译扩展会自动拦截以下数据库操作：

- ✅ `create` - 创建单条记录
- ✅ `update` - 更新单条记录
- ✅ `upsert` - 创建或更新记录
- ⚠️ `createMany` - 批量创建（性能考虑，不自动翻译）
- ⚠️ `updateMany` - 批量更新（性能考虑，不自动翻译）

### 2. 支持的模型和字段

以下模型的指定字段会自动翻译：

#### Work (作品)
- `title` - 标题
- `description` - 描述
- `tech` - 技术栈
- `reviewFeedback` - 审核反馈

#### Author (作者)
- `name` - 姓名
- `role` - 角色
- `college` - 学院
- `className` - 班级

#### WorkReview (作品评审)
- `feedback` - 反馈内容

#### SystemSettings (系统设置)
- `settingValue` - 设置值
- `description` - 描述

#### ContestConfig (比赛配置)
- 整个 JSON 配置内容

### 3. 翻译缓存机制

- **内存缓存**: 快速访问常用翻译
- **数据库缓存**: 持久化存储，避免重复调用 API
- **自动过期**: 缓存会在设定时间后自动过期
- **命中统计**: 记录缓存使用情况

## 使用方法

### 基础使用

翻译功能默认自动启用，无需额外配置：

```typescript
import { prisma } from '@/lib/prisma'

// 创建作品时自动触发翻译
const work = await prisma.work.create({
  data: {
    title: '我的游戏',
    description: '这是一个很棒的游戏',
    // ... 其他字段
  }
})
// 翻译会在后台异步执行
```

### 禁用自动翻译

如果需要临时禁用自动翻译，可以设置环境变量：

```env
ENABLE_AUTO_TRANSLATION=false
```

### 手动触发翻译

对于批量操作或需要立即翻译的场景：

```typescript
import { autoTranslateData, autoTranslateBatchData } from '@/lib/auto-translation-middleware'

// 单条数据翻译
const work = await prisma.work.create({ data: {...} })
await autoTranslateData('Work', work, 'create')

// 批量数据翻译
const works = await prisma.work.findMany()
await autoTranslateBatchData('Work', works)
```

### 运行时翻译响应数据

在 API 路由中动态翻译返回数据：

```typescript
import { translateResponseData } from '@/lib/auto-translation-middleware'

export async function GET(request: Request) {
  const works = await prisma.work.findMany()
  
  // 根据用户语言偏好翻译
  const locale = request.headers.get('accept-language') === 'en' ? 'en' : 'zh'
  const translatedWorks = await translateResponseData(works, locale)
  
  return Response.json(translatedWorks)
}
```

## 配置说明

### 环境变量

在 `.env.local` 中配置：

```env
# 腾讯云翻译 API 配置（必需）
TENCENT_SECRET_ID=your_secret_id
TENCENT_SECRET_KEY=your_secret_key

# 是否启用自动翻译（可选，默认 true）
ENABLE_AUTO_TRANSLATION=true
```

### 添加新的翻译字段

编辑 `lib/auto-translation-middleware.ts`：

```typescript
const TRANSLATION_CONFIGS: TranslationConfig[] = [
  // 添加新模型的翻译配置
  {
    model: 'YourModel',
    fields: ['field1', 'field2'],
    sourceLocale: 'zh',
    targetLocales: ['en']
  },
  // ... 其他配置
]
```

## 测试

运行测试脚本验证翻译功能：

```bash
node scripts/test-translation-extension.js
```

测试内容包括：
1. 创建数据并触发翻译
2. 更新数据并触发翻译
3. 检查翻译缓存
4. 自动清理测试数据

## 性能优化

### 1. 异步翻译
翻译任务在后台异步执行，不阻塞主流程：

```typescript
async create({ args, query, model }) {
  const result = await query(args)
  
  // 不等待翻译完成，立即返回
  autoTranslateData(model, result, 'create').catch(error => {
    console.error('翻译失败:', error)
  })
  
  return result
}
```

### 2. 智能缓存
- 内存缓存提供毫秒级访问速度
- 数据库缓存避免重复调用 API
- LRU 策略自动淘汰不常用的缓存

### 3. 批量优化
对于批量操作，建议手动调用批量翻译接口：

```typescript
// 不推荐：逐条翻译
for (const item of items) {
  await autoTranslateData('Work', item, 'create')
}

// 推荐：批量翻译
await autoTranslateBatchData('Work', items)
```

## 监控和调试

### 查看翻译统计

```typescript
import { getTranslationStats } from '@/lib/auto-translation-middleware'

const stats = getTranslationStats()
console.log('缓存统计:', stats.cacheStats)
console.log('支持的模型:', stats.supportedModels)
```

### 清理过期缓存

```typescript
import { cleanupTranslationCache } from '@/lib/auto-translation-middleware'

await cleanupTranslationCache()
```

### 日志输出

翻译扩展会输出以下日志：

- ✅ 成功：`Prisma Client initialized with translation extension`
- ⚠️ 警告：`Translation disabled by ENABLE_AUTO_TRANSLATION=false`
- ❌ 错误：`Failed to enable translation extension: ...`

## 故障排除

### 1. 翻译不工作

**症状**: 创建/更新数据后没有生成翻译

**排查步骤**:
1. 检查环境变量是否正确配置
2. 查看控制台日志，确认扩展已启用
3. 检查腾讯云 API 密钥是否有效
4. 验证网络连接是否正常

### 2. 翻译速度慢

**症状**: 响应时间过长

**解决方案**:
1. 检查缓存命中率，确保缓存正常工作
2. 考虑增加缓存大小
3. 使用批量翻译接口替代逐条翻译
4. 优化需要翻译的字段数量

### 3. API 配额超限

**症状**: 翻译失败，提示配额不足

**解决方案**:
1. 启用缓存减少 API 调用
2. 减少翻译频率
3. 升级腾讯云服务套餐
4. 实现请求限流

## 最佳实践

1. **使用缓存**: 始终启用翻译缓存
2. **异步优先**: 不要在用户请求路径中同步等待翻译
3. **批量处理**: 对于大量数据，使用批量翻译接口
4. **错误处理**: 翻译失败不应影响主业务流程
5. **监控日志**: 定期检查翻译日志和统计信息

## 相关文件

- `lib/prisma.ts` - Prisma Client 配置
- `lib/prisma-translation-extension.ts` - 翻译扩展定义
- `lib/auto-translation-middleware.ts` - 翻译逻辑实现
- `lib/translation-service.ts` - 腾讯云翻译服务
- `lib/translation-cache.ts` - 翻译缓存管理

## 参考链接

- [Prisma Client Extensions 文档](https://www.prisma.io/docs/concepts/components/prisma-client/client-extensions)
- [腾讯云翻译 API 文档](https://cloud.tencent.com/document/product/551)
- [Next-intl 国际化文档](https://next-intl-docs.vercel.app/)
