# 🚀 翻译引擎快速参考

## 📊 引擎对比表

| 引擎 | 优先级 | 质量 | 速度 | 免费 | API密钥 | 限流 | 推荐场景 |
|------|--------|------|------|------|---------|------|---------|
| 🏆 **Tencent** | 1 | ⭐⭐⭐⭐⭐ | ⚡⚡⚡ | ❌ | ✅ 需要 | 5 req/s | 生产环境主引擎 |
| 🥇 **DeepL** | 2 | ⭐⭐⭐⭐⭐ | ⚡⚡⚡ | ✅ | ❌ 不需要 | 1 req/s | 高质量免费首选 |
| 🥈 **MyMemory** | 3 | ⭐⭐⭐⭐ | ⚡⚡⚡ | ✅ | ❌ 不需要 | 2 req/s | 稳定可靠备份 |
| 🥉 **Google** | 4 | ⭐⭐⭐⭐ | ⚡⚡ | ✅ | ❌ 不需要 | 2 req/s | 广泛支持 |
| 4️⃣ **Bing** | 5 | ⭐⭐⭐⭐ | ⚡⚡⚡ | ✅ | ❌ 不需要 | 2 req/s | Microsoft生态 |
| 5️⃣ **LibreTranslate** | 6 | ⭐⭐⭐ | ⚡⚡ | ✅ | ❌ 不需要 | 无限制 | 开源/自建 |
| 6️⃣ **Papago** | 7 | ⭐⭐⭐⭐ | ⚡⚡⚡ | 部分 | ✅ 需要 | - | 亚洲语言 |
| 7️⃣ **Reverso** | 8 | ⭐⭐⭐ | ⚡⚡ | ✅ | ❌ 不需要 | 无限制 | 上下文翻译 |
| 8️⃣ **Youdao** | 9 | ⭐⭐⭐ | ⚡⚡ | 部分 | ✅ 需要 | - | 中国用户 |
| 9️⃣ **Baidu** | 10 | ⭐⭐⭐ | ⚡⚡ | 部分 | ✅ 需要 | - | 中国用户 |

---

## 🆓 免费引擎速查

### 无需任何配置即可使用

```bash
# 这些引擎默认启用，无需 API 密钥
✅ DeepL          - 质量最高
✅ MyMemory       - 最稳定
✅ Google         - 最广泛
✅ Bing           - 最快速
✅ LibreTranslate - 可自建
✅ Reverso        - 有上下文
```

### 配置方式

```bash
# .env - 所有免费引擎默认启用
ENABLE_DEEPL="true"              # 默认
ENABLE_MYMEMORY="true"           # 默认
ENABLE_GOOGLE_TRANSLATE="true"  # 默认
ENABLE_BING_TRANSLATE="true"    # 默认
ENABLE_LIBRE="true"              # 默认
ENABLE_REVERSO="true"            # 默认
```

---

## 💰 付费引擎速查

### 需要 API 密钥

| 引擎 | 注册地址 | 免费额度 | 配置项 |
|------|---------|---------|--------|
| **Tencent** | [cloud.tencent.com](https://cloud.tencent.com/product/tmt) | 500万字符/月 | `TENCENT_SECRET_ID`<br>`TENCENT_SECRET_KEY` |
| **Papago** | [developers.naver.com](https://developers.naver.com/) | 10,000字符/天 | `PAPAGO_CLIENT_ID`<br>`PAPAGO_CLIENT_SECRET` |
| **Youdao** | [ai.youdao.com](https://ai.youdao.com/) | 100元体验金 | `YOUDAO_APP_KEY`<br>`YOUDAO_APP_SECRET` |
| **Baidu** | [fanyi-api.baidu.com](https://fanyi-api.baidu.com/) | 标准版免费 | `BAIDU_APP_ID`<br>`BAIDU_APP_KEY` |

---

## 📋 常见配置场景

### 1️⃣ 零成本启动（推荐新手）

```bash
# .env - 完全不需要配置，直接运行！
# 所有免费引擎自动启用
npm run dev
```

**效果**：
- ✅ 6 个免费引擎可用
- ✅ 可用性 >99%
- ✅ 零成本

---

### 2️⃣ 高质量生产环境

```bash
# .env
TENCENT_SECRET_ID="AKIDxxxxxxxxxxxx"
TENCENT_SECRET_KEY="xxxxxxxxxxxx"
ENABLE_DEEPL="true"
ENABLE_MYMEMORY="true"
TRANSLATION_STRATEGY="failover"
```

**效果**：
- ✅ Tencent 主引擎（最高质量）
- ✅ DeepL 备份（免费高质量）
- ✅ MyMemory 备份（免费稳定）
- ✅ 3 个引擎故障转移

---

### 3️⃣ 高并发场景

```bash
# .env
# 启用所有免费引擎
ENABLE_DEEPL="true"
ENABLE_MYMEMORY="true"
ENABLE_GOOGLE_TRANSLATE="true"
ENABLE_BING_TRANSLATE="true"
ENABLE_LIBRE="true"
ENABLE_REVERSO="true"
TRANSLATION_STRATEGY="load-balance"
```

**效果**：
- ✅ 6 个引擎负载均衡
- ✅ 分散请求压力
- ✅ 提高并发能力

---

### 4️⃣ 仅使用特定引擎

```bash
# .env
# 禁用其他引擎，只用 DeepL
ENABLE_DEEPL="true"
ENABLE_MYMEMORY="false"
ENABLE_GOOGLE_TRANSLATE="false"
ENABLE_BING_TRANSLATE="false"
ENABLE_LIBRE="false"
ENABLE_REVERSO="false"
TRANSLATION_STRATEGY="preferred-only"
```

---

## 🔧 故障排查

### 问题 1: 所有引擎都失败

**现象**：
```
[Translation] All 3 attempts failed, returning original text
```

**检查清单**：
```bash
# 1. 检查网络连接
curl https://api.mymemory.translated.net/get

# 2. 查看启用的引擎
grep "ENABLE_" .env

# 3. 运行测试脚本
node scripts/test-new-translation-engines.js

# 4. 查看应用日志
docker logs mini-game-app | grep "Translation"
```

---

### 问题 2: 某个引擎超时

**现象**：
```
[Translation] ❌ Google failed: Translation timeout
```

**解决方法**：
```bash
# 该引擎会被自动跳过，使用下一个引擎
# 如果频繁超时，可以禁用该引擎
echo "ENABLE_GOOGLE_TRANSLATE=false" >> .env
```

---

### 问题 3: 配额用完

**现象**：
```
[Translation] ❌ Tencent failed: service free amount of this month has been used up
```

**解决方法**：
```bash
# 系统会自动切换到免费引擎
# 确保至少有 1 个免费引擎启用
ENABLE_DEEPL="true"
ENABLE_MYMEMORY="true"
```

---

## 📊 性能监控

### 查看引擎统计

```typescript
import { getEngineStats } from '@/lib/translation-service-enhanced';

const stats = getEngineStats();
console.log(stats);
```

**输出示例**：
```javascript
[
  {
    engine: 'deepl',
    successCount: 245,
    failureCount: 3,
    totalDuration: 125432,
    avgDuration: 511,  // ms
    lastUsed: 1700123456789
  },
  {
    engine: 'mymemory',
    successCount: 198,
    failureCount: 1,
    totalDuration: 79200,
    avgDuration: 400,  // ms
    lastUsed: 1700123456789
  },
  // ...
]
```

---

## 🎯 推荐配置矩阵

| 场景 | 引擎配置 | 策略 | 说明 |
|------|---------|------|------|
| 🆓 **开发环境** | DeepL + MyMemory + Google | `failover` | 完全免费，快速开发 |
| 🎯 **生产环境** | Tencent + DeepL + MyMemory | `failover` | 高质量 + 高可用 |
| ⚡ **高并发** | 所有免费引擎 | `load-balance` | 负载均衡，分散压力 |
| 🌏 **中国用户** | Tencent + Baidu + Youdao | `failover` | 国内网络友好 |
| 🌍 **国际用户** | DeepL + Google + Bing | `failover` | 国际网络友好 |
| 🔒 **私有部署** | LibreTranslate (自建) | `preferred-only` | 数据安全，自主可控 |

---

## 🧪 测试命令

```bash
# 测试所有引擎
node scripts/test-new-translation-engines.js

# 测试特定文本
node -e "
const { translateText } = require('./lib/translation-service');
translateText('你好，世界', 'zh', 'en').then(console.log);
"

# 查看引擎状态
node -e "
const { getEngineStats } = require('./lib/translation-service-enhanced');
console.log(getEngineStats());
"
```

---

## 📚 更多文档

- 📖 [完整翻译指南](./MULTI_ENGINE_TRANSLATION_GUIDE.md)
- 🚀 [升级总结](../IMPROVEMENTS_SUMMARY.md)
- 📝 [代码库指南](../CODEBUDDY.md)
- 🔧 [翻译服务源码](../lib/translation-service-enhanced.ts)

---

**更新时间**：2025-11-19  
**版本**：v2.1.0  
**维护者**：MiniGame PLUS Team
