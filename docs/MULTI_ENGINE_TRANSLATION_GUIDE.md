# 多引擎翻译功能使用指南

## 📖 概述

项目现已支持**多引擎翻译功能**，可以使用多个翻译服务提供商，实现自动故障转移和负载均衡。

### 🎯 核心特性

- ✅ **多引擎支持** - 腾讯云、Google、Bing、有道、百度
- ✅ **自动故障转移** - 主引擎失败时自动切换备用引擎
- ✅ **负载均衡** - 智能选择性能最优的引擎
- ✅ **智能缓存** - 双层缓存（内存 + 数据库）
- ✅ **性能监控** - 实时统计各引擎性能指标
- ✅ **无缝升级** - 完全向后兼容旧版 API

---

## 🚀 快速开始

### 1. 安装依赖

所有必需的依赖已包含在 `package.json` 中，无需额外安装。

### 2. 配置环境变量

编辑 `.env` 文件，配置翻译引擎：

```bash
# 翻译策略（可选）
# failover: 故障转移（默认）
# load-balance: 负载均衡
# preferred-only: 仅使用首选引擎
TRANSLATION_STRATEGY="failover"

# 启用自动翻译（可选）
ENABLE_AUTO_TRANSLATION="true"

# ===== 腾讯云翻译（主要引擎）=====
TENCENT_SECRET_ID="your-secret-id"
TENCENT_SECRET_KEY="your-secret-key"

# ===== Google 翻译（免费备用）=====
# 使用免费 API，无需配置密钥
ENABLE_GOOGLE_TRANSLATE="true"

# ===== Bing 翻译（可选）=====
ENABLE_BING_TRANSLATE="false"

# ===== 有道翻译（可选）=====
# 注册地址: https://ai.youdao.com/
YOUDAO_APP_KEY=""
YOUDAO_APP_SECRET=""

# ===== 百度翻译（可选）=====
# 注册地址: https://fanyi-api.baidu.com/
BAIDU_APP_ID=""
BAIDU_APP_KEY=""
```

### 3. 测试翻译功能

```bash
# 运行测试脚本
node scripts/test-translation-engines.js
```

---

## 📚 支持的翻译引擎

### 1. 腾讯云翻译 (Tencent Cloud TMT)

**优先级**: 1（最高）  
**费用**: 按字符计费  
**配置要求**: `TENCENT_SECRET_ID` + `TENCENT_SECRET_KEY`

**优点**:
- ✅ 翻译质量高
- ✅ 支持专业术语
- ✅ 稳定可靠

**缺点**:
- ❌ 需要 API 密钥
- ❌ 收费服务

**获取密钥**: https://cloud.tencent.com/product/tmt

---

### 2. Google 翻译 (Google Translate)

**优先级**: 2（备用）  
**费用**: 免费（非官方 API）  
**配置要求**: 无（默认启用）

**优点**:
- ✅ 完全免费
- ✅ 无需 API 密钥
- ✅ 翻译质量好

**缺点**:
- ❌ 非官方接口，可能不稳定
- ❌ 有限流风险

**禁用方法**: 设置 `ENABLE_GOOGLE_TRANSLATE=false`

---

### 3. Bing 翻译 (Microsoft Translator)

**优先级**: 3  
**费用**: 免费（非官方 API）  
**配置要求**: 无

**优点**:
- ✅ 免费使用
- ✅ 微软技术支持

**缺点**:
- ❌ 非官方接口
- ❌ 默认禁用

**启用方法**: 设置 `ENABLE_BING_TRANSLATE=true`

---

### 4. 有道翻译 (Youdao Translate)

**优先级**: 4  
**费用**: 有免费额度  
**配置要求**: `YOUDAO_APP_KEY` + `YOUDAO_APP_SECRET`

**优点**:
- ✅ 支持中文习语
- ✅ 有免费额度

**缺点**:
- ❌ 需要注册账号
- ❌ 超额收费

**获取密钥**: https://ai.youdao.com/

---

### 5. 百度翻译 (Baidu Translate)

**优先级**: 5  
**费用**: 有免费额度  
**配置要求**: `BAIDU_APP_ID` + `BAIDU_APP_KEY`

**优点**:
- ✅ 免费额度充足
- ✅ 中文翻译优秀

**缺点**:
- ❌ 需要注册账号
- ❌ 需要实名认证

**获取密钥**: https://fanyi-api.baidu.com/

---

## 🔧 翻译策略详解

### 1. 故障转移 (failover) - 默认

**工作原理**:
1. 按优先级尝试引擎（腾讯云 → Google → Bing → 有道 → 百度）
2. 如果当前引擎失败，自动切换到下一个
3. 所有引擎都失败时返回原文

**适用场景**:
- ✅ 追求高可用性
- ✅ 多引擎环境
- ✅ 生产环境推荐

**配置**:
```bash
TRANSLATION_STRATEGY="failover"
```

**示例**:
```typescript
import { translateText } from '@/lib/translation-service';

// 自动使用故障转移策略
const result = await translateText('你好', 'zh', 'en');
// 如果腾讯云失败，会自动尝试 Google
```

---

### 2. 负载均衡 (load-balance)

**工作原理**:
1. 根据引擎性能指标（成功率、响应时间）选择最优引擎
2. 动态调整引擎使用顺序
3. 失败时回退到故障转移策略

**适用场景**:
- ✅ 高并发环境
- ✅ 追求最佳性能
- ✅ 多引擎环境

**配置**:
```bash
TRANSLATION_STRATEGY="load-balance"
```

**示例**:
```typescript
import { translateText } from '@/lib/translation-service';

// 自动选择性能最优的引擎
const result = await translateText('你好', 'zh', 'en');
```

---

### 3. 仅首选引擎 (preferred-only)

**工作原理**:
1. 只使用首选引擎（通常是腾讯云）
2. 失败后不切换到其他引擎
3. 失败时返回原文

**适用场景**:
- ✅ 追求翻译质量一致性
- ✅ 单一引擎环境
- ✅ 开发调试

**配置**:
```bash
TRANSLATION_STRATEGY="preferred-only"
```

**示例**:
```typescript
import { translateText } from '@/lib/translation-service';

// 指定仅使用 Google 翻译
const result = await translateText('你好', 'zh', 'en', {
  strategy: 'preferred-only',
  preferredEngine: 'google',
});
```

---

## 💻 代码示例

### 基本翻译

```typescript
import { translateText } from '@/lib/translation-service';

// 简单翻译
const result = await translateText('你好，世界！', 'zh', 'en');
console.log(result); // "Hello, world!"
```

### 指定引擎

```typescript
import { translateText } from '@/lib/translation-service';

// 使用 Google 翻译
const result = await translateText('你好', 'zh', 'en', {
  preferredEngine: 'google',
  strategy: 'preferred-only',
});
```

### 批量翻译

```typescript
import { translateTexts } from '@/lib/translation-service';

const texts = ['你好', '世界', '人工智能'];
const results = await translateTexts(texts, 'zh', 'en');
console.log(results); // ["Hello", "world", "artificial intelligence"]
```

### 对象字段翻译

```typescript
import { translateObjects } from '@/lib/translation-service';

const works = [
  { id: 1, title: '我的游戏', description: '很有趣' },
  { id: 2, title: '另一个游戏', description: '更有趣' },
];

const translated = await translateObjects(
  works,
  ['title', 'description'],
  'zh',
  'en'
);

console.log(translated);
// [
//   { id: 1, title: 'My Game', description: 'Very fun' },
//   { id: 2, title: 'Another Game', description: 'More fun' }
// ]
```

### 长文本翻译

```typescript
import { translateLongText } from '@/lib/translation-service';

const longText = '这是一个很长的文本...'.repeat(1000);

// 自动分块处理
const result = await translateLongText(longText, 'zh', 'en', 5000);
```

### 自定义选项

```typescript
import { translateText } from '@/lib/translation-service';

const result = await translateText('你好', 'zh', 'en', {
  strategy: 'load-balance',      // 使用负载均衡
  preferredEngine: 'tencent',    // 首选腾讯云
  maxRetries: 5,                  // 最多重试 5 次
  timeout: 15000,                 // 超时 15 秒
  useCache: true,                 // 使用缓存
});
```

---

## 📊 性能监控

### 查看引擎统计

```typescript
import { getTranslationStats } from '@/lib/translation-service';

const stats = getTranslationStats();

stats.forEach(stat => {
  console.log(`引擎: ${stat.engine}`);
  console.log(`成功次数: ${stat.successCount}`);
  console.log(`失败次数: ${stat.failureCount}`);
  console.log(`平均耗时: ${stat.totalDuration / stat.successCount}ms`);
  console.log(`上次使用: ${new Date(stat.lastUsed).toLocaleString()}`);
});
```

### 重置统计

```typescript
import { resetTranslationStats } from '@/lib/translation-service';

resetTranslationStats();
console.log('统计已重置');
```

---

## 🔍 故障排查

### 问题 1: 所有引擎都不可用

**症状**: 
```
Error: All translation engines failed
```

**原因**: 
- 所有配置的引擎都失败了
- 没有配置任何引擎

**解决方法**:
1. 检查网络连接
2. 验证 API 密钥是否正确
3. 至少启用一个免费引擎（Google 或 Bing）

```bash
# 启用 Google 翻译作为备用
ENABLE_GOOGLE_TRANSLATE=true
```

---

### 问题 2: 腾讯云翻译失败

**症状**: 
```
Translation with tencent failed: ...
```

**原因**:
- API 密钥错误
- 账户余额不足
- 超出限流

**解决方法**:
```bash
# 检查密钥
echo $TENCENT_SECRET_ID
echo $TENCENT_SECRET_KEY

# 检查账户余额
# 访问: https://console.cloud.tencent.com/

# 启用 Google 作为备用
ENABLE_GOOGLE_TRANSLATE=true
```

---

### 问题 3: Google 翻译被限流

**症状**: 
```
Google translation failed: HTTP error! status: 429
```

**原因**: 
- 请求过于频繁
- IP 被暂时封禁

**解决方法**:
1. 减慢请求频率
2. 启用其他引擎分担负载
3. 使用负载均衡策略

```bash
TRANSLATION_STRATEGY="load-balance"
ENABLE_BING_TRANSLATE="true"
```

---

### 问题 4: 翻译结果不理想

**症状**: 翻译质量差

**解决方法**:
```typescript
// 指定使用高质量引擎
const result = await translateText('专业术语', 'zh', 'en', {
  preferredEngine: 'tencent',  // 使用腾讯云
  strategy: 'preferred-only',   // 不回退到其他引擎
});
```

---

## 🎯 最佳实践

### 1. 生产环境配置

```bash
# 使用付费引擎作为主引擎
TENCENT_SECRET_ID="your-id"
TENCENT_SECRET_KEY="your-key"

# 启用免费引擎作为备用
ENABLE_GOOGLE_TRANSLATE="true"
ENABLE_BING_TRANSLATE="true"

# 使用故障转移策略
TRANSLATION_STRATEGY="failover"

# 启用自动翻译
ENABLE_AUTO_TRANSLATION="true"
```

### 2. 开发环境配置

```bash
# 使用免费引擎节省成本
ENABLE_GOOGLE_TRANSLATE="true"

# 禁用付费引擎
TENCENT_SECRET_ID=""
TENCENT_SECRET_KEY=""

# 仅首选引擎（更快）
TRANSLATION_STRATEGY="preferred-only"
```

### 3. 高并发场景

```bash
# 启用所有引擎
TENCENT_SECRET_ID="..."
TENCENT_SECRET_KEY="..."
ENABLE_GOOGLE_TRANSLATE="true"
ENABLE_BING_TRANSLATE="true"
YOUDAO_APP_KEY="..."
YOUDAO_APP_SECRET="..."

# 使用负载均衡
TRANSLATION_STRATEGY="load-balance"
```

### 4. 监控和调试

```typescript
// 定期检查引擎性能
setInterval(() => {
  const stats = getTranslationStats();
  console.log('Translation engine stats:', stats);
  
  // 如果某个引擎失败率过高，可以发送告警
  stats.forEach(stat => {
    const failureRate = stat.failureCount / (stat.successCount + stat.failureCount);
    if (failureRate > 0.1) {
      console.warn(`Engine ${stat.engine} has high failure rate: ${failureRate * 100}%`);
    }
  });
}, 60000); // 每分钟检查一次
```

---

## 📝 更新日志

### 2024-11-19 - v2.0.0

- ✅ 新增多引擎翻译支持
- ✅ 支持 5 个翻译引擎（腾讯云、Google、Bing、有道、百度）
- ✅ 新增故障转移策略
- ✅ 新增负载均衡策略
- ✅ 新增引擎性能监控
- ✅ 完全向后兼容旧版 API

---

## 🔗 相关资源

### 官方文档
- [腾讯云翻译](https://cloud.tencent.com/document/product/551)
- [有道智云翻译](https://ai.youdao.com/doc.s#guide)
- [百度翻译](https://fanyi-api.baidu.com/doc/21)

### 项目文档
- [`TRANSLATION_MIDDLEWARE_FIX.md`](./TRANSLATION_MIDDLEWARE_FIX.md) - 翻译中间件修复文档
- [`TRANSLATION_MIGRATION_SUMMARY.md`](../TRANSLATION_MIGRATION_SUMMARY.md) - 迁移总结
- [`CODEBUDDY.md`](../CODEBUDDY.md) - 代码库指南

### 测试脚本
- `scripts/test-translation-engines.js` - 引擎测试
- `scripts/test-translation-extension.js` - 扩展测试

---

## ❓ 常见问题

### Q: 需要配置所有引擎吗？

A: 不需要。至少配置一个引擎即可。建议配置：
- 腾讯云（主要，质量高）
- Google（备用，免费）

### Q: 免费引擎稳定吗？

A: Google 和 Bing 使用的是非官方接口，存在以下风险：
- 可能被限流
- API 可能变更
- 建议仅作为备用

### Q: 如何选择翻译策略？

A: 
- **生产环境**: failover（高可用）
- **高并发**: load-balance（性能优先）
- **开发测试**: preferred-only（简单直接）

### Q: 缓存会自动清理吗？

A: 会的。缓存过期时间：
- 内存缓存: 30 分钟
- 数据库缓存: 7 天

### Q: 如何禁用自动翻译？

A: 设置环境变量：
```bash
ENABLE_AUTO_TRANSLATION=false
```

---

**文档版本**: 2.0.0  
**更新日期**: 2024-11-19  
**维护者**: Development Team
