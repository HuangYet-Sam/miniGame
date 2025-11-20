# 投票配置修复文档

## 问题描述

### 1️⃣ 日期字段解析错误
```
解析配置失败: startDate SyntaxError: Unexpected non-whitespace character after JSON at position 4
```

**原因**: 数据库中的 `startDate` 和 `endDate` 字段存储的是普通字符串格式（如 `2025-09-02T00:00`），而代码尝试用 `JSON.parse()` 解析所有配置值。

### 2️⃣ 未登录用户仍可投票
```
投票配置: {
  requireLogin: false,  // ❌ 应该为 true
  ...
}
```

**原因**: 数据库中 `requireLogin` 配置为 `false`，导致未登录用户可以投票。

---

## 修复方案

### 1. 优化配置解析逻辑

**文件**: `app/api/vote/route.ts`

**修改**: 为每个配置项添加独立的错误处理

```typescript
// 之前：统一用 JSON.parse() 解析所有字段
const parsedValue = JSON.parse(value)
switch (setting.settingKey) {
  case 'startDate':
    config.startDate = parsedValue ? new Date(parsedValue) : null
    break
}

// 现在：根据字段类型分别处理
switch (setting.settingKey) {
  case 'startDate':
    // 日期字段可能是直接的字符串，不是 JSON
    if (value && value !== 'null') {
      try {
        config.startDate = new Date(JSON.parse(value))
      } catch {
        config.startDate = new Date(value) // 降级处理
      }
    }
    break
  case 'requireLogin':
    try {
      const parsedValue = JSON.parse(value)
      config.requireLogin = Boolean(parsedValue)
    } catch {
      config.requireLogin = value === 'true' // 降级处理
    }
    break
}
```

**优点**:
- ✅ 支持 JSON 格式的配置值
- ✅ 支持直接字符串格式的配置值
- ✅ 不会因为解析错误而中断整个配置加载
- ✅ 每个字段独立处理，互不影响

---

### 2. 修复数据库配置值

**脚本**: `scripts/fix-voting-config.js`

```javascript
// 修复 requireLogin 为 true
await prisma.systemSettings.updateMany({
  where: {
    category: 'voting',
    settingKey: 'requireLogin'
  },
  data: {
    settingValue: 'true'
  }
});

// 修复 allowMultipleVotes 为 false
await prisma.systemSettings.updateMany({
  where: {
    category: 'voting',
    settingKey: 'allowMultipleVotes'
  },
  data: {
    settingValue: 'false'
  }
});

// 修复 showRealTimeResults 为 false
await prisma.systemSettings.updateMany({
  where: {
    category: 'voting',
    settingKey: 'showRealTimeResults'
  },
  data: {
    settingValue: 'false'
  }
});
```

---

## 修复结果

### 修复前
```
当前配置:
  startDate: 2025-09-02T00:00
  endDate: 2025-11-27T01:00
  maxVotesPerUser: 10
  requireLogin: false          ❌
  allowMultipleVotes: true     ❌
  showRealTimeResults: true    ❌
```

### 修复后
```
修复后的配置:
  startDate: 2025-09-02T00:00
  endDate: 2025-11-27T01:00
  maxVotesPerUser: 10
  requireLogin: true           ✅
  allowMultipleVotes: false    ✅
  showRealTimeResults: false   ✅
```

---

## 功能验证

### 1️⃣ 登录验证
- ✅ 未登录用户访问投票 API 返回 401 错误
- ✅ 已登录用户可以正常投票
- ✅ 投票记录关联用户 ID

### 2️⃣ 配置解析
- ✅ 日期字段正常解析，不再报错
- ✅ 布尔值字段正常解析
- ✅ 数值字段正常解析

### 3️⃣ 投票限制
- ✅ 不允许对同一作品重复投票
- ✅ 每日投票次数限制生效（10票/天）
- ✅ 投票数和排行榜默认不显示

---

## 使用说明

### 运行修复脚本
```bash
node scripts/fix-voting-config.js
```

### 在管理后台修改配置
1. 访问 `http://localhost:3000/admin/voting`
2. 在"投票设置"标签页修改配置
3. 点击"保存设置"按钮

### 验证配置
投票时查看后端日志，应该看到：
```
投票配置: {
  maxVotesPerUser: 10,
  requireLogin: true,
  allowMultipleVotes: false,
  showRealTimeResults: false,
  startDate: 2025-09-02T00:00:00.000Z,
  endDate: 2025-11-27T01:00:00.000Z
}
```

---

## 技术细节

### 数据库 Schema
```prisma
model SystemSettings {
  id           Int      @id @default(autoincrement())
  settingKey   String   @unique
  settingValue String?  @db.Text
  category     String?
  description  String?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
}
```

**注意**: `settingKey` 是唯一约束，不是 `(category, settingKey)` 组合约束。

### 配置值格式

| 配置项 | 类型 | 存储格式 | 示例 |
|--------|------|----------|------|
| maxVotesPerUser | Number | JSON 字符串 | `"10"` |
| requireLogin | Boolean | JSON 字符串 | `"true"` 或 `true` |
| allowMultipleVotes | Boolean | JSON 字符串 | `"false"` 或 `false` |
| showRealTimeResults | Boolean | JSON 字符串 | `"false"` 或 `false` |
| startDate | Date | ISO 字符串 | `"2025-09-02T00:00"` |
| endDate | Date | ISO 字符串 | `"2025-11-27T01:00"` |

---

## 相关文件

- `app/api/vote/route.ts` - 投票 API 核心逻辑
- `scripts/fix-voting-config.js` - 配置修复脚本
- `app/admin/voting/page.tsx` - 管理后台配置页面
- `VOTING_CONFIG_IMPLEMENTATION.md` - 完整实现文档
- `VOTING_RULES_GUIDE.md` - 用户使用指南
