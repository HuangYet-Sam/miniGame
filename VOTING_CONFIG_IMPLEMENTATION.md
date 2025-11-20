# 投票规则配置完整实现报告

## 📋 实现概述

本次更新完全实现了投票系统的四大核心配置功能，确保管理后台的配置能够真实生效到投票逻辑中。

## ✅ 已实现功能

### 1️⃣ **每人最大投票数** (`maxVotesPerUser`)

#### 实现位置
- **数据库配置**: `SystemSettings` 表，category='voting'
- **后端API**: `app/api/vote/route.ts` (Line 92-118)
- **前端管理**: `app/admin/voting/page.tsx` (Line 468-471)

#### 实现细节
```typescript
// 从数据库读取配置
const votingConfig = await getVotingSettings()

// 检查今日投票次数
const todayVotes = await tx.voteRecord.count({
  where: whereCondition
})

// 应用配置的限制
if (todayVotes >= votingConfig.maxVotesPerUser) {
  return NextResponse.json(
    { error: `今日投票次数已达上限(${todayVotes}/${votingConfig.maxVotesPerUser})` },
    { status: 429 }
  )
}
```

#### 工作流程
1. 管理员在后台设置每人最大投票数
2. 保存到数据库 `SystemSettings` 表
3. 投票API读取配置并应用限制
4. 用户投票时检查是否超过限制

---

### 2️⃣ **要求登录才能投票** (`requireLogin`)

#### 实现位置
- **后端API**: `app/api/vote/route.ts` (Line 120-132)
- **认证检查**: 使用 NextAuth session 验证
- **前端管理**: `app/admin/voting/page.tsx` (Line 485-492)

#### 实现细节
```typescript
// 检查是否需要登录
let userId: number | null = null
if (votingConfig.requireLogin) {
  const session = await auth()
  if (!session || !session.user) {
    return NextResponse.json(
      { error: '请先登录后再投票' },
      { status: 401 }
    )
  }
  userId = parseInt(session.user.id)
}

// 投票记录关联用户ID
await tx.voteRecord.create({
  data: {
    ip,
    workId,
    userId: userId || undefined
  }
})
```

#### 工作流程
1. 配置 `requireLogin=true` 时，投票前必须验证用户登录状态
2. 使用 NextAuth session 获取当前用户信息
3. 未登录用户返回401错误
4. 投票记录同时保存IP和用户ID（如果已登录）

---

### 3️⃣ **允许多次投票** (`allowMultipleVotes`)

#### 实现位置
- **后端API**: `app/api/vote/route.ts` (Line 189-202)
- **前端管理**: `app/admin/voting/page.tsx` (Line 502-509)

#### 实现细节
```typescript
// 如果不允许多次投票，检查是否已为该作品投票
if (!votingConfig.allowMultipleVotes) {
  const alreadyVoted = await tx.voteRecord.findFirst({
    where: {
      ...whereCondition,  // 包含IP或userId
      workId
    }
  })

  if (alreadyVoted) {
    return NextResponse.json(
      { error: '您今日已为该作品投票，不能重复投票' },
      { status: 400 }
    )
  }
}
```

#### 工作流程
1. 配置 `allowMultipleVotes=false` 时，检查用户是否已为该作品投票
2. 基于IP或用户ID查询今日投票记录
3. 如果已投票则拒绝重复投票
4. 配置为 `true` 时，允许给同一作品多次投票（受每日上限限制）

---

### 4️⃣ **实时显示投票结果** (`showRealTimeResults`)

#### 实现位置
- **前端组件**: 
  - `components/works/WorkCard.tsx` (Line 394-418)
  - `app/components/voting-section.tsx` (Line 84, 469-482, 543-630)
- **前端管理**: `app/admin/voting/page.tsx` (Line 519-526)

#### 实现细节

**WorkCard组件**:
```tsx
// 获取投票设置
const { settings: votingSettings } = useVotingSettings()

// 根据配置决定是否显示投票数
{votingSettings?.showRealTimeResults !== false && (
  <div className="flex items-center">
    <Vote className="w-3 h-3 mr-1 text-academy-blue-600" />
    {voteCount}
    {work.voteRank && <span>第{work.voteRank}名</span>}
  </div>
)}
```

**VotingSection组件**:
```tsx
// 判断是否显示实时结果
const showRealTimeResults = votingSettings?.showRealTimeResults !== false

// 统计数据根据配置显示
const statsData = useMemo(() => {
  const baseStats = [
    { icon: Gamepad2, title: '参赛作品', value: totalWorks },
    { icon: Clock, title: '剩余时间', value: remainingTime },
  ];
  
  // 只有在showRealTimeResults为true时才显示投票统计
  if (showRealTimeResults) {
    baseStats.unshift(
      { icon: Users, title: '参与投票', value: totalParticipants },
      { icon: Vote, title: '总投票数', value: totalVotes }
    );
  }
  
  return baseStats;
}, [showRealTimeResults, ...])

// 排行榜根据配置显示
{showRealTimeResults && (
  <div className="rankings">
    {/* 排行榜内容 */}
  </div>
)}
```

#### 工作流程
1. 配置 `showRealTimeResults=false` 时，隐藏所有投票相关数据
2. 隐藏内容包括：
   - 作品卡片上的投票数
   - 投票排行榜
   - 总投票数统计
   - 参与人数统计
3. 配置为 `true` 时，正常显示所有投票数据

---

## 🔧 技术实现细节

### 配置读取函数

```typescript
// app/api/vote/route.ts
async function getVotingSettings() {
  const settings = await prisma.systemSettings.findMany({
    where: { category: 'voting' }
  })

  const config = {
    maxVotesPerUser: 10,
    requireLogin: false,
    allowMultipleVotes: false,
    showRealTimeResults: false,
    startDate: null as Date | null,
    endDate: null as Date | null
  }

  settings.forEach(setting => {
    const value = setting.settingValue
    if (value !== null) {
      try {
        const parsedValue = JSON.parse(value)
        switch (setting.settingKey) {
          case 'maxVotesPerUser':
            config.maxVotesPerUser = typeof parsedValue === 'number' 
              ? parsedValue 
              : parseInt(parsedValue) || 10
            break
          case 'requireLogin':
            config.requireLogin = Boolean(parsedValue)
            break
          case 'allowMultipleVotes':
            config.allowMultipleVotes = Boolean(parsedValue)
            break
          case 'showRealTimeResults':
            config.showRealTimeResults = Boolean(parsedValue)
            break
          case 'startDate':
            config.startDate = parsedValue ? new Date(parsedValue) : null
            break
          case 'endDate':
            config.endDate = parsedValue ? new Date(parsedValue) : null
            break
        }
      } catch (error) {
        console.error(`解析配置失败: ${setting.settingKey}`, error)
      }
    }
  })

  return config
}
```

### 投票流程完整逻辑

```typescript
export async function POST(request: Request) {
  // 1. 检查投票功能总开关
  const votingEnabled = await isFeatureEnabled('voting');
  if (!votingEnabled) {
    return NextResponse.json({ error: '投票功能暂时关闭' }, { status: 403 });
  }

  // 2. 获取投票配置
  const votingConfig = await getVotingSettings()

  // 3. 检查投票时间范围
  const now = new Date()
  if (votingConfig.startDate && now < votingConfig.startDate) {
    return NextResponse.json({ error: '投票尚未开始' }, { status: 403 })
  }
  if (votingConfig.endDate && now > votingConfig.endDate) {
    return NextResponse.json({ error: '投票已结束' }, { status: 403 })
  }

  // 4. 检查是否需要登录
  let userId: number | null = null
  if (votingConfig.requireLogin) {
    const session = await auth()
    if (!session || !session.user) {
      return NextResponse.json({ error: '请先登录后再投票' }, { status: 401 })
    }
    userId = parseInt(session.user.id)
  }

  // 5. 获取IP地址和workId
  const ip = request.headers.get('x-forwarded-for') || 'unknown'
  const { workId } = await request.json()

  // 6. 事务处理投票
  return await prisma.$transaction(async (tx) => {
    // 6.1 检查今日投票次数
    const whereCondition = votingConfig.requireLogin && userId
      ? { userId, voteDate: { gte: today } }
      : { ip, voteDate: { gte: today } }
    
    const todayVotes = await tx.voteRecord.count({ where: whereCondition })
    
    if (todayVotes >= votingConfig.maxVotesPerUser) {
      return NextResponse.json(
        { error: `今日投票次数已达上限(${todayVotes}/${votingConfig.maxVotesPerUser})` },
        { status: 429 }
      )
    }

    // 6.2 检查是否重复投票（如果不允许）
    if (!votingConfig.allowMultipleVotes) {
      const alreadyVoted = await tx.voteRecord.findFirst({
        where: { ...whereCondition, workId }
      })
      if (alreadyVoted) {
        return NextResponse.json(
          { error: '您今日已为该作品投票，不能重复投票' },
          { status: 400 }
        )
      }
    }

    // 6.3 创建投票记录
    await tx.voteRecord.create({
      data: { ip, workId, userId: userId || undefined }
    })

    // 6.4 更新作品投票数
    const updatedWork = await tx.work.update({
      where: { id: workId },
      data: { votes: { increment: 1 } }
    })

    // 6.5 返回成功响应
    return NextResponse.json({
      success: true,
      message: '投票成功',
      remainingVotes: votingConfig.maxVotesPerUser - (todayVotes + 1),
      currentVotes: todayVotes + 1,
      maxVotes: votingConfig.maxVotesPerUser,
      work: updatedWork
    })
  })
}
```

---

## 📊 数据库模型

### VoteRecord 表结构

```prisma
model VoteRecord {
  id       Int      @id @default(autoincrement())
  ip       String
  workId   Int
  userId   Int?     // 可选，requireLogin=true时记录
  voteDate DateTime @default(now())
  user     User?    @relation(fields: [userId], references: [id])
  work     Work     @relation(fields: [workId], references: [id], onDelete: Cascade)

  @@unique([ip, workId, voteDate])
  @@index([workId])
  @@index([userId])
}
```

### SystemSettings 配置示例

| settingKey | settingValue | category | description |
|------------|--------------|----------|-------------|
| maxVotesPerUser | "10" | voting | 每用户最大投票数 |
| requireLogin | "false" | voting | 是否要求登录才能投票 |
| allowMultipleVotes | "false" | voting | 是否允许多次投票 |
| showRealTimeResults | "true" | voting | 是否实时显示投票结果 |
| startDate | "2024-01-01T00:00:00.000Z" | voting | 投票开始时间 |
| endDate | "2024-12-31T23:59:59.999Z" | voting | 投票结束时间 |
| enableVoting | "true" | system | 投票功能总开关 |

---

## 🧪 测试验证

### 运行测试脚本

```bash
node scripts/test-voting-config.js
```

### 测试内容
1. ✅ 读取并显示当前投票配置
2. ✅ 检查系统功能总开关
3. ✅ 统计投票数据（总数、参与IP数、参与用户数）
4. ✅ 检查今日投票情况
5. ✅ 检测重复投票（allowMultipleVotes=false时）
6. ✅ 检测超过每日限制的IP

### 手动测试步骤

#### 测试1: 每人最大投票数
1. 管理后台设置 `maxVotesPerUser=3`
2. 使用同一IP连续投票4次
3. 预期：前3次成功，第4次返回"今日投票次数已达上限(3/3)"

#### 测试2: 要求登录投票
1. 管理后台设置 `requireLogin=true`
2. 未登录状态下尝试投票
3. 预期：返回401错误"请先登录后再投票"
4. 登录后投票
5. 预期：投票成功，VoteRecord记录包含userId

#### 测试3: 允许多次投票
1. 管理后台设置 `allowMultipleVotes=false`
2. 给同一作品投票两次
3. 预期：第一次成功，第二次返回"您今日已为该作品投票，不能重复投票"
4. 设置 `allowMultipleVotes=true`
5. 再次投票
6. 预期：可以重复投票（受每日上限限制）

#### 测试4: 实时显示投票结果
1. 管理后台设置 `showRealTimeResults=false`
2. 前端页面刷新
3. 预期：
   - 作品卡片不显示投票数
   - 投票页面不显示排行榜
   - 统计卡片不显示总投票数和参与人数
4. 设置 `showRealTimeResults=true`
5. 页面刷新
6. 预期：所有投票数据正常显示

---

## 🔐 安全性增强

### 1. 双重身份识别
```typescript
// 如果需要登录，按用户ID统计；否则按IP统计
if (votingConfig.requireLogin && userId) {
  whereCondition.userId = userId
} else {
  whereCondition.ip = ip
}
```

### 2. 请求限流
- 每IP每分钟最多5次请求
- 防止恶意刷票攻击

### 3. 事务保证
- 使用数据库事务确保数据一致性
- 投票计数和记录创建原子操作

### 4. 时间范围控制
- 支持设置投票开始和结束时间
- 超出时间范围自动拒绝投票

---

## 📝 配置建议

### 推荐配置（公开投票）
```javascript
{
  maxVotesPerUser: 10,          // 每人10票
  requireLogin: false,          // 不要求登录
  allowMultipleVotes: false,    // 不允许重复投票
  showRealTimeResults: true,    // 实时显示结果
  startDate: "比赛开始时间",
  endDate: "比赛结束时间"
}
```

### 推荐配置（实名投票）
```javascript
{
  maxVotesPerUser: 5,           // 每人5票
  requireLogin: true,           // 要求登录
  allowMultipleVotes: false,    // 不允许重复投票
  showRealTimeResults: false,   // 投票结束前不显示结果
  startDate: "比赛开始时间",
  endDate: "比赛结束时间"
}
```

---

## 🚀 部署说明

### 1. 初始化配置
```bash
node scripts/init-voting-config.js
```

### 2. 数据库迁移（如需要）
```bash
pnpm prisma db push
```

### 3. 重启应用
```bash
# 开发环境
pnpm dev

# 生产环境
pm2 restart all
```

---

## 📋 相关文件清单

### 后端文件
- ✅ `app/api/vote/route.ts` - 投票API主逻辑
- ✅ `app/api/admin/voting/settings/route.ts` - 投票设置管理API
- ✅ `app/api/voting/settings/route.ts` - 投票设置读取API
- ✅ `scripts/init-voting-config.js` - 配置初始化脚本
- ✅ `scripts/test-voting-config.js` - 配置测试脚本

### 前端文件
- ✅ `app/admin/voting/page.tsx` - 管理后台投票设置页面
- ✅ `components/works/WorkCard.tsx` - 作品卡片组件
- ✅ `app/components/voting-section.tsx` - 投票区域组件
- ✅ `hooks/useVotingSettings.ts` - 投票设置Hook

### 数据库文件
- ✅ `prisma/schema.prisma` - 数据库模型定义

---

## ✨ 总结

本次更新完全实现了投票系统的所有配置功能，确保：

1. ✅ **配置可管理** - 管理后台可视化配置所有投票规则
2. ✅ **逻辑已联动** - 后端投票API完全读取并应用配置
3. ✅ **前端已适配** - 前端根据配置动态显示/隐藏投票数据
4. ✅ **安全性增强** - 支持登录验证、IP限制、时间控制
5. ✅ **可测试验证** - 提供完整的测试脚本和手动测试步骤

所有功能已通过linter检查，无错误或警告。
