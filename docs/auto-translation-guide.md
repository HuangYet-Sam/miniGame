# 自动翻译功能使用指南

## 概述

本项目实现了基于腾讯云翻译API的自动翻译功能，支持中英双语国际化。当内容在后台管理端更新时，系统会自动进行翻译并缓存结果，减少重复的API调用。

## 功能特性

### 1. 自动翻译触发
- 当在后台管理端创建或更新内容时，系统自动触发翻译
- 支持的模型：Work、Author、WorkReview、SystemSettings、ContestConfig
- 异步执行翻译，不阻塞主业务流程

### 2. 智能缓存机制
- **内存缓存**：快速访问，最大1000条记录
- **数据库缓存**：持久化存储，7天有效期
- **缓存复用**：相同内容避免重复翻译
- **自动清理**：定期清理过期和低频缓存

### 3. API限流控制
- 控制腾讯云翻译API调用频率
- 避免超出API配额限制
- 智能等待和重试机制

## 配置说明

### 环境变量配置

在 `.env.local` 文件中配置腾讯云翻译API密钥：

```env
TENCENT_SECRET_ID=your_secret_id
TENCENT_SECRET_KEY=your_secret_key
```

### 翻译配置

翻译配置在 `lib/auto-translation-middleware.ts` 中定义：

```typescript
const TRANSLATION_CONFIGS: TranslationConfig[] = [
  {
    model: 'Work',
    fields: ['title', 'description', 'tech', 'reviewFeedback'],
    sourceLocale: 'zh',
    targetLocales: ['en']
  },
  // 其他模型配置...
];
```

## 使用方法

### 1. 自动翻译（推荐）

系统已集成Prisma中间件，无需手动调用：

```typescript
// 创建作品时自动触发翻译
const work = await prisma.work.create({
  data: {
    title: '我的游戏作品',
    description: '这是一个很棒的游戏',
    // 其他字段...
  }
});
// 系统会自动翻译 title 和 description 字段
```

### 2. 手动翻译API

#### 翻译单个文本

```typescript
const response = await fetch('/api/translation', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    type: 'text',
    data: '你好世界',
    sourceLocale: 'zh',
    targetLocale: 'en'
  })
});
```

#### 翻译对象字段

```typescript
const response = await fetch('/api/translation', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    type: 'object',
    data: { title: '我的作品', description: '作品描述' },
    fields: ['title', 'description'],
    sourceLocale: 'zh',
    targetLocale: 'en'
  })
});
```

#### 批量翻译

```typescript
const response = await fetch('/api/translation', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    type: 'array',
    data: [{ title: '作品1' }, { title: '作品2' }],
    fields: ['title'],
    sourceLocale: 'zh',
    targetLocale: 'en'
  })
});
```

### 3. 前端使用翻译

在API路由中获取翻译后的内容：

```typescript
// app/api/works/route.ts
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const locale = searchParams.get('locale') || 'zh';
  
  const works = await prisma.work.findMany();
  
  if (locale === 'en') {
    // 返回翻译后的内容
    return NextResponse.json({
      works: await translateObjects(works, ['title', 'description'], 'zh', 'en')
    });
  }
  
  return NextResponse.json({ works });
}
```

## 管理功能

### 翻译管理后台

访问 `/admin/translation` 查看：
- 缓存统计信息
- 支持的模型配置
- 数据库统计
- 热门翻译内容

### 缓存管理

#### 获取统计信息
```typescript
const stats = await fetch('/api/translation?action=stats');
```

#### 清理过期缓存
```typescript
const cleanup = await fetch('/api/translation?action=cleanup');
```

#### 批量预翻译
```typescript
const preTranslate = await fetch('/api/translation', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    modelName: 'Work',
    data: worksArray
  })
});
```

## 数据库结构

### TranslationCache 表

```sql
CREATE TABLE `TranslationCache` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `cacheKey` VARCHAR(191) NOT NULL,
    `sourceText` TEXT NOT NULL,
    `translatedText` TEXT NOT NULL,
    `sourceLocale` VARCHAR(191) NOT NULL,
    `targetLocale` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `expiresAt` DATETIME(3) NOT NULL,
    `hitCount` INTEGER NOT NULL DEFAULT 0,
    `lastUsedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    
    UNIQUE INDEX `TranslationCache_cacheKey_key`(`cacheKey`),
    INDEX `TranslationCache_sourceLocale_targetLocale_idx`(`sourceLocale`, `targetLocale`),
    INDEX `TranslationCache_expiresAt_idx`(`expiresAt`),
    INDEX `TranslationCache_lastUsedAt_idx`(`lastUsedAt`),
    PRIMARY KEY (`id`)
);
```

## 性能优化

### 1. 缓存策略
- 内存缓存优先，数据库缓存备用
- LRU算法管理内存缓存
- 定期清理过期和低频缓存

### 2. API优化
- 批量翻译减少API调用
- 限流控制避免超配额
- 异步执行不阻塞主流程

### 3. 数据库优化
- 合理的索引设计
- 定期清理过期数据
- 统计信息监控

## 监控和维护

### 1. 日志监控
- 翻译API调用日志
- 缓存命中率统计
- 错误和异常监控

### 2. 定期维护
- 清理过期缓存
- 监控API使用量
- 检查翻译质量

### 3. 故障处理
- API调用失败时返回原文
- 缓存服务异常时降级处理
- 数据库连接问题的容错机制

## 扩展功能

### 1. 支持更多语言
修改 `TRANSLATION_CONFIGS` 添加新的目标语言：

```typescript
{
  model: 'Work',
  fields: ['title', 'description'],
  sourceLocale: 'zh',
  targetLocales: ['en', 'ja', 'ko'] // 添加日语、韩语
}
```

### 2. 自定义翻译字段
为新模型添加翻译配置：

```typescript
{
  model: 'NewModel',
  fields: ['name', 'content'],
  sourceLocale: 'zh',
  targetLocales: ['en']
}
```

### 3. 翻译质量控制
- 添加翻译结果审核机制
- 支持手动修正翻译
- 翻译质量评分系统

## 注意事项

1. **API配额管理**：注意腾讯云翻译API的使用配额
2. **缓存有效期**：默认7天，可根据需要调整
3. **数据一致性**：确保翻译内容与原文同步更新
4. **性能影响**：大量翻译可能影响响应时间
5. **错误处理**：翻译失败时应有合适的降级策略

## 故障排除

### 常见问题

1. **翻译不生效**
   - 检查环境变量配置
   - 确认模型在翻译配置中
   - 查看控制台错误日志

2. **API调用失败**
   - 验证腾讯云密钥
   - 检查网络连接
   - 确认API配额

3. **缓存问题**
   - 清理过期缓存
   - 重启应用重置内存缓存
   - 检查数据库连接

4. **性能问题**
   - 监控API调用频率
   - 优化缓存策略
   - 考虑异步处理