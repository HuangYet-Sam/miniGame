# 🌐 自动翻译扩展 - 使用说明

## ✅ 安装状态

恭喜！自动翻译扩展已成功安装并配置。

### 验证结果

```
✅ 数据库连接 - 正常
✅ 翻译缓存表 - 已创建
✅ 环境变量 - 已配置
✅ 数据库查询 - 正常
✅ Prisma Client - 正常
```

## 🚀 快速开始

### 1. 启动项目

```bash
# 启动 MySQL 数据库 (Docker)
docker-compose up -d db

# 启动 Next.js 开发服务器
npm run dev
```

### 2. 访问应用

在浏览器中打开：
- **本地**: http://localhost:3000
- **网络**: http://198.18.0.1:3000

### 3. 登录测试

使用以下账户登录：

**管理员账户**:
- 邮箱: `admin@example.com`
- 密码: `password`

**普通用户**:
- 邮箱: `test@example.com`
- 密码: `password`

## 🎯 翻译功能使用

### 自动翻译

翻译功能默认已启用，无需额外配置。当你创建或更新以下内容时，系统会自动在后台翻译：

**支持的内容类型**:
- ✅ 作品标题和描述
- ✅ 作者信息
- ✅ 评审反馈
- ✅ 系统设置
- ✅ 比赛配置

**示例**:

```typescript
// 创建作品 - 自动触发翻译
const work = await prisma.work.create({
  data: {
    title: '我的游戏作品',
    description: '这是一个很棒的游戏',
    // ... 其他字段
  }
})
// 翻译会在后台异步执行，不影响响应速度
```

### 测试翻译功能

运行测试脚本验证翻译是否正常工作：

```bash
node scripts/test-translation-extension.js
```

测试脚本会：
1. 创建一个测试作品
2. 触发自动翻译
3. 更新作品内容
4. 再次触发翻译
5. 检查翻译缓存
6. 清理测试数据

### 查看翻译缓存

```bash
# 方式 1: 通过管理后台
访问 http://localhost:3000/admin/translation

# 方式 2: 通过数据库
使用数据库客户端查看 TranslationCache 表
```

## ⚙️ 配置选项

### 环境变量

在 `.env.local` 文件中配置：

```env
# 数据库连接（必需）
DATABASE_URL="mysql://minigame:HSxy@123@localhost:3306/minigame_db"

# 腾讯云翻译 API（必需）
TENCENT_SECRET_ID="your_secret_id"
TENCENT_SECRET_KEY="your_secret_key"

# 启用/禁用自动翻译（可选，默认启用）
ENABLE_AUTO_TRANSLATION=true
```

### 禁用自动翻译

如果需要临时禁用自动翻译：

```env
ENABLE_AUTO_TRANSLATION=false
```

### 添加新的翻译字段

编辑 `lib/auto-translation-middleware.ts`：

```typescript
const TRANSLATION_CONFIGS: TranslationConfig[] = [
  {
    model: 'YourModel',           // 模型名称
    fields: ['field1', 'field2'],  // 需要翻译的字段
    sourceLocale: 'zh',            // 源语言
    targetLocales: ['en']          // 目标语言
  },
  // ... 其他配置
]
```

## 📊 监控和管理

### 查看翻译统计

访问管理后台的翻译管理页面：

```
http://localhost:3000/admin/translation
```

你可以查看：
- 📈 缓存命中率
- 📊 翻译调用统计
- 💾 缓存使用情况
- 🔧 支持的模型和字段

### 清理过期缓存

翻译缓存会自动过期，你也可以手动清理：

```typescript
import { cleanupTranslationCache } from '@/lib/auto-translation-middleware'

await cleanupTranslationCache()
```

## 🔧 技术实现

### 架构说明

```
┌─────────────────────────────────────────┐
│  Prisma Client Extensions API           │
│  ┌───────────────────────────────────┐  │
│  │  Translation Extension            │  │
│  │  - 拦截 create/update 操作        │  │
│  │  - 异步执行翻译                   │  │
│  │  - 不阻塞主流程                   │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
            ↓
┌─────────────────────────────────────────┐
│  Translation Service                     │
│  ┌───────────────────────────────────┐  │
│  │  腾讯云翻译 API                   │  │
│  │  - 文本翻译                       │  │
│  │  - 批量翻译                       │  │
│  │  - 智能缓存                       │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
            ↓
┌─────────────────────────────────────────┐
│  Translation Cache                       │
│  ┌─────────────┐  ┌──────────────────┐  │
│  │  内存缓存   │  │   数据库缓存     │  │
│  │  - LRU算法  │  │ - 持久化存储     │  │
│  │  - 快速访问 │  │ - 长期缓存       │  │
│  └─────────────┘  └──────────────────┘  │
└─────────────────────────────────────────┘
```

### 关键文件

```
lib/
├── prisma.ts                        # Prisma Client 初始化
├── prisma-translation-extension.ts # 翻译扩展定义 ⭐
├── auto-translation-middleware.ts  # 翻译逻辑实现
├── translation-service.ts          # 腾讯云翻译服务
└── translation-cache.ts            # 缓存管理

scripts/
├── verify-translation-setup.js     # 验证安装
└── test-translation-extension.js   # 功能测试

docs/
└── TRANSLATION_EXTENSION_GUIDE.md  # 详细指南
```

## 🐛 故障排除

### 问题 1: 翻译不工作

**症状**: 创建内容后没有看到翻译

**解决方法**:
1. 检查环境变量配置
2. 查看控制台日志
3. 验证腾讯云 API 密钥
4. 运行验证脚本

```bash
node scripts/verify-translation-setup.js
```

### 问题 2: 服务器启动错误

**症状**: `client.$use is not a function`

**解决方法**:
1. 确保使用了新的扩展 API（已修复）
2. 清理构建缓存
3. 重新安装依赖

```bash
rm -rf .next node_modules
npm install --legacy-peer-deps
npm run dev
```

### 问题 3: 翻译速度慢

**症状**: 响应时间长

**解决方法**:
1. 检查缓存命中率
2. 启用数据库缓存
3. 使用批量翻译
4. 优化网络连接

### 问题 4: API 配额超限

**症状**: 翻译失败，提示配额不足

**解决方法**:
1. 启用缓存（默认已启用）
2. 减少翻译频率
3. 升级腾讯云套餐
4. 实现请求限流

## 📚 扩展阅读

### 官方文档

- [Prisma Client Extensions](https://www.prisma.io/docs/concepts/components/prisma-client/client-extensions)
- [腾讯云翻译 API](https://cloud.tencent.com/document/product/551)
- [Next-intl 国际化](https://next-intl-docs.vercel.app/)

### 项目文档

- [详细使用指南](docs/TRANSLATION_EXTENSION_GUIDE.md)
- [迁移总结](TRANSLATION_MIGRATION_SUMMARY.md)
- [功能审计报告](FEATURE_IMPLEMENTATION_AUDIT.md)

## 💡 最佳实践

### 1. 性能优化

- ✅ 启用缓存（默认已启用）
- ✅ 使用异步翻译（默认已启用）
- ✅ 批量翻译大量数据
- ✅ 监控缓存命中率

### 2. 质量保证

- ✅ 定期检查翻译质量
- ✅ 使用术语库（待实现）
- ✅ 人工校对重要内容
- ✅ 收集用户反馈

### 3. 成本控制

- ✅ 充分利用缓存
- ✅ 避免重复翻译
- ✅ 监控 API 使用量
- ✅ 设置合理的缓存过期时间

### 4. 安全性

- ✅ 保护 API 密钥
- ✅ 使用环境变量
- ✅ 不在代码中硬编码
- ✅ 定期轮换密钥

## 🎯 下一步

### 立即可用

1. ✅ 自动翻译已启用
2. ✅ 数据库已配置
3. ✅ 缓存已优化
4. ✅ 测试工具已准备

### 建议操作

1. 📝 创建几个测试作品
2. 🧪 运行翻译测试脚本
3. 👀 查看翻译缓存统计
4. 📊 监控翻译质量

### 未来改进

- [ ] 添加更多语言支持
- [ ] 实现翻译质量评估
- [ ] 添加人工校对功能
- [ ] 建立翻译术语库
- [ ] 优化批量翻译性能

## 🆘 需要帮助？

如遇到问题，请：

1. 📖 查看 [详细使用指南](docs/TRANSLATION_EXTENSION_GUIDE.md)
2. 🧪 运行验证脚本诊断问题
3. 📝 查看控制台日志
4. 💬 联系技术支持

---

**当前版本**: v2.0.0 (使用 Prisma Client Extensions)  
**最后更新**: 2025-11-19  
**兼容性**: Prisma ^5.0.0, Next.js ^15.0.0

🎉 祝使用愉快！
