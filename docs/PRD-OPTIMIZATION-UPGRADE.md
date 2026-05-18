# Mini Game PLUS 全面优化升级 — 产品需求文档 (PRD)

**文档版本**: v1.0  
**创建日期**: 2026-05-18  
**文档负责人**: 产品经理  
**项目技术栈**: Next.js 15.2.6 + React 19 + TypeScript + Prisma 6.9 + MySQL 8.0 + TailwindCSS + Radix UI + Docker  
**基准审查报告**: `PROJECT_AUDIT_REPORT.md`（安全性 6/10 · 性能 6.5/10 · 架构 7.5/10）

---

## 目录

1. [项目背景与目标](#1-项目背景与目标)
2. [升级范围与优先级总览](#2-升级范围与优先级总览)
3. [P0 — 紧急安全修复](#3-p0--紧急安全修复)
4. [P1 — 性能优化](#4-p1--性能优化)
5. [P2 — 架构改进](#5-p2--架构改进)
6. [风险评估与应对策略](#6-风险评估与应对策略)
7. [里程碑规划](#7-里程碑规划)
8. [附录](#8-附录)

---

## 1. 项目背景与目标

### 1.1 项目简介

Mini Game PLUS 是一个面向高校的游戏开发比赛展示平台，核心功能涵盖：用户认证、作品管理、投票系统、管理后台、国际化（中英双语）、数据分析与可视化。当前部署形态为 Docker 容器化，前端使用 Next.js SSR/SSG，后端通过 Prisma ORM 连接 MySQL 8.0。

### 1.2 升级背景

项目于 2025-11-19 进行了全面审查（详见 `PROJECT_AUDIT_REPORT.md` 和 `FEATURE_IMPLEMENTATION_AUDIT.md`），审查发现以下关键问题：

| 维度 | 当前评分 | 目标评分 | 差距说明 |
|------|---------|---------|---------|
| 安全性 | ⭐⭐⭐ (6/10) | ⭐⭐⭐⭐⭐ (9/10) | 存在路径遍历漏洞、生产 Debug 泄露、Cookie 配置不完整、限流器失效 |
| 性能表现 | ⭐⭐⭐ (6.5/10) | ⭐⭐⭐⭐ (8.5/10) | 翻译中间件被禁用、缺少数据库索引、N+1 查询、缓存无预热 |
| 架构设计 | ⭐⭐⭐⭐ (7.5/10) | ⭐⭐⭐⭐⭐ (9/10) | 类型定义缺失、无病毒扫描、无连接池健康检查、缺少统一错误处理 |
| 功能完成度 | 85% | 98% | 翻译功能失效（中间件被注释）、登录安全增强缺失 |

### 1.3 升级目标

#### 核心目标

1. **消除所有已知安全漏洞** — 确保生产环境零高危安全风险
2. **恢复翻译中间件功能** — 国际化系统从 80% 完成度恢复至 95%+
3. **提升系统性能 50%+** — 通过数据库索引、查询优化、缓存预热实现
4. **加固架构基座** — 统一错误处理、完善类型系统、建立健康检查机制

#### 可量化目标

| 指标 | 当前值 | 目标值 | 测量方法 |
|------|--------|--------|---------|
| 安全漏洞数（高危） | 5 项 | 0 项 | 安全审计扫描 |
| 作品列表 API 响应时间 (P95) | ~800ms | <200ms | 压测工具 (k6/ab) |
| 投票 API 响应时间 (P95) | ~500ms | <150ms | 压测工具 |
| 翻译缓存命中率 | ~60% | >90% | 应用日志统计 |
| 首页首屏加载时间 (LCP) | ~3.5s | <2.0s | Lighthouse |
| 数据库慢查询 (>500ms) | 频繁 | 零 | Prisma 慢查询日志 |
| TypeScript 严格模式通过率 | 编译被跳过 | 100% | `tsc --noEmit` |

---

## 2. 升级范围与优先级总览

### 2.1 总览矩阵

| 编号 | 修复/优化项 | 优先级 | 影响范围 | 预估工时 |
|------|-----------|--------|---------|---------|
| S-01 | 关闭生产环境 Auth Debug 模式 | P0 🔴 | 认证系统 | 0.5h |
| S-02 | 修复文件上传路径遍历漏洞 | P0 🔴 | 文件上传 | 2h |
| S-03 | 修复内存限流器多实例失效 | P0 🔴 | 投票系统 | 4h |
| S-04 | 修复投票唯一性约束不足 | P0 🔴 | 投票系统 | 3h |
| S-05 | 增强 Cookie 安全配置 | P0 🔴 | 认证系统 | 1h |
| S-06 | 移除 docker-compose.yml 硬编码密钥 | P0 🔴 | 部署安全 | 1h |
| S-07 | 修复 next.config.mjs 安全配置 | P0 🔴 | 构建安全 | 0.5h |
| S-08 | 添加登录失败次数限制 | P0 🔴 | 认证系统 | 2h |
| P-01 | 重新启用翻译中间件 | P1 🟠 | 国际化 | 3h |
| P-02 | 添加数据库索引 | P1 🟠 | 全局性能 | 4h |
| P-03 | 翻译缓存预热机制 | P1 🟠 | 国际化性能 | 3h |
| P-04 | 修复 N+1 查询问题 | P1 🟠 | 作品列表 | 3h |
| P-05 | 前端资源加载优化 | P1 🟠 | 用户体验 | 6h |
| A-01 | 翻译系统类型定义补全 | P2 🟡 | 开发体验 | 2h |
| A-02 | 文件上传病毒扫描机制 | P2 🟡 | 安全增强 | 6h |
| A-03 | 数据库连接池健康检查 | P2 🟡 | 运维监控 | 3h |
| A-04 | 统一错误处理框架 | P2 🟡 | 全局架构 | 4h |
| A-05 | 统一日志系统 (Pino) | P2 🟡 | 运维可观测 | 4h |
| A-06 | 环境变量 Zod 验证 | P2 🟡 | 开发体验 | 2h |
| A-07 | API 请求参数验证 (Zod) | P2 🟡 | 安全增强 | 4h |

**总计**: 20 项任务 | P0: 8 项 | P1: 5 项 | P2: 7 项 | 预估总工时: ~57.5h

---

## 3. P0 — 紧急安全修复

> **目标**: 消除所有已知安全漏洞，确保生产环境安全基线达标  
> **交付要求**: 每个 P0 项必须附有安全测试验证截图或自动化测试结果

---

### S-01: 关闭生产环境 Auth Debug 模式

#### 用户故事

> **作为** 系统管理员，  
> **我希望** 生产环境的认证调试模式被自动关闭，  
> **以便** 防止敏感的认证流程信息（JWT 结构、Session 内容、数据库查询）被泄露到控制台和网络请求中。

#### 问题描述

```typescript
// auth.config.ts — 当前代码
debug: true,  // ❌ 在生产环境持续输出认证流程日志
```

`debug: true` 会导致 NextAuth 在所有环境（含生产）中输出详细的认证流程日志，包括：
- JWT Token 签发与验证过程
- Session 数据内容
- 数据库查询参数
- 加密/解密操作细节

#### 修复方案

```typescript
// auth.config.ts
debug: process.env.NODE_ENV === 'development',
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | `debug` 配置使用环境变量判断 | 代码审查：`grep "debug:" auth.config.ts` |
| AC-2 | 生产环境构建后无认证调试日志输出 | 部署后在浏览器 DevTools Console 中无 `[next-auth]` 调试输出 |
| AC-3 | 开发环境仍保留调试功能 | `NODE_ENV=development` 时控制台可见调试日志 |

---

### S-02: 修复文件上传路径遍历漏洞

#### 用户故事

> **作为** 系统安全工程师，  
> **我希望** 文件上传接口对所有文件名进行严格校验，  
> **以便** 阻止攻击者通过构造恶意文件名（如 `../../etc/passwd.png`）实施路径遍历攻击。

#### 问题描述

```typescript
// app/api/works/upload/route.ts — 当前代码
const fileExt = file.name.split(".").pop()  // ❌ 未验证文件名合法性
const fileName = `${uuidv4()}.${fileExt}`
```

攻击者可构造如下文件名进行路径遍历：
- `../../../etc/passwd` → 提取 `passwd` 作为扩展名
- `test.php.jpg` → 绕过扩展名检查
- `file\x00.jpg` → 利用空字节截断

#### 修复方案

新增安全文件扩展名提取函数，采用白名单 + 字符清洗双重防护：

```typescript
function getSafeFileExtension(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase()
  const allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'mp4', 'webm', 'ogg', 'zip', 'rar', '7z']
  if (!ext || !allowedExts.includes(ext)) {
    throw new Error(`不支持的文件类型: .${ext || 'unknown'}`)
  }
  return ext.replace(/[^a-z0-9]/g, '')
}
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 上传文件名 `test.jpg` 正常处理，返回 UUID 文件名 | 自动化测试 / Postman |
| AC-2 | 上传文件名 `../../etc/passwd` 被拒绝，返回 400 | 单元测试断言 |
| AC-3 | 上传文件名 `test.php` 被拒绝，返回 400 | 单元测试断言 |
| AC-4 | 所有文件名中的特殊字符被清除 | `ext.replace(/[^a-z0-9]/g, '')` 覆盖率 100% |
| AC-5 | 扩展名白名单可配置化 | 白名单定义在常量/配置文件中 |

---

### S-03: 修复内存限流器多实例失效问题

#### 用户故事

> **作为** 平台运维工程师，  
> **我希望** 投票限流器在 Docker 多实例部署下仍能正确限制频率，  
> **以便** 阻止攻击者通过负载均衡轮询绕过限流。

#### 问题描述

```typescript
// app/api/vote/route.ts — 当前代码
const rateLimiter = {
  requests: new Map<string, number[]>(),  // ❌ 仅存储在单个进程内存
}
```

在 Docker Compose 多副本（`replicas: N`）或 Kubernetes 多 Pod 部署下：
- 每个容器有独立的内存空间
- `Map` 数据不跨实例共享
- 攻击者可通过不同请求命中不同容器，将实际限制放大 N 倍

#### 修复方案

**推荐方案**: 数据库限流（无需引入额外中间件，与当前技术栈一致）

```typescript
async function isRateLimited(ip: string): Promise<boolean> {
  const oneMinuteAgo = new Date(Date.now() - 60000)
  const recentVotes = await prisma.voteRecord.count({
    where: {
      ip,
      voteDate: { gte: oneMinuteAgo }
    }
  })
  return recentVotes >= 5
}
```

**备选方案**: Redis 限流（适用于更高性能需求场景）

```typescript
// 需引入 ioredis 依赖
import { Redis } from 'ioredis'
const redis = new Redis(process.env.REDIS_URL)
```

> **决策依据**: 当前项目无 Redis 依赖，引入数据库限流方案维护成本最低，且投票频率限制（5次/分钟）对数据库压力可控。

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 单实例下限流逻辑正常：6 次请求中第 6 次被拒绝 | 自动化 API 测试 |
| AC-2 | 多实例下限流逻辑一致：无论请求落在哪个容器，第 6 次请求被拒绝 | Docker Compose `replicas: 2` 压测 |
| AC-3 | 无 `new Map()` 内存存储残留 | `grep "new Map" app/api/vote/route.ts` 无结果 |
| AC-4 | 限流查询使用索引（配合 P-02） | `EXPLAIN` 验证查询走索引 |
| AC-5 | 限流失败返回 429 状态码和友好的中文提示 | HTTP 响应验证 |

---

### S-04: 修复投票唯一性约束不足

#### 用户故事

> **作为** 平台管理员，  
> **我希望** 每个 IP 地址每天对同一作品只能投一票，  
> **以便** 确保投票结果的真实性和公平性，防止刷票行为。

#### 问题描述

```prisma
// prisma/schema.prisma — 当前定义
model VoteRecord {
  @@unique([ip, workId, voteDate])  // ❌ voteDate 精度到毫秒
}
```

`voteDate` 类型为 `DateTime`，Prisma 映射到 MySQL 的 `DATETIME(3)`（毫秒精度），同一 IP 在同一毫秒内可创建多条记录，唯一约束形同虚设。

#### 修复方案

新增 `voteDay` 字段（`String`，格式 `YYYY-MM-DD`），以日为粒度约束唯一性：

```prisma
model VoteRecord {
  id       Int      @id @default(autoincrement())
  ip       String
  workId   Int
  userId   Int?
  voteDate DateTime @default(now())
  voteDay  String   // 新增：格式 YYYY-MM-DD
  user     User?    @relation(fields: [userId], references: [id])
  work     Work     @relation(fields: [workId], references: [id], onDelete: Cascade)

  @@unique([ip, workId, voteDay])  // ✅ 按天唯一
  @@index([ip, voteDay])
  @@index([workId, voteDay])
}
```

需同步修改投票 API，在创建记录时填充 `voteDay` 字段：

```typescript
voteDay: new Date().toISOString().split('T')[0]  // "2026-05-18"
```

#### 数据迁移说明

- 对已有数据，需执行迁移脚本回填 `voteDay` 字段
- 迁移后清理重复记录（保留最早一条）

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 同一 IP 同一作品同天第二次投票被拒绝 | API 测试：连续两次 POST |
| AC-2 | 同一 IP 同一作品不同天投票成功 | 跨日测试或 Mock 日期 |
| AC-3 | `voteDay` 格式为 `YYYY-MM-DD` | 数据库记录检查 |
| AC-4 | 已有数据迁移完整，无数据丢失 | 迁移前后记录数对比 |
| AC-5 | 唯一约束冲突返回 409 状态码 | HTTP 响应验证 |

---

### S-05: 增强 Cookie 安全配置

#### 用户故事

> **作为** 系统安全工程师，  
> **我希望** 会话 Cookie 在生产环境启用 Secure 和 Domain 限制，  
> **以便** 防止 Cookie 在 HTTP 明文中传输和跨域窃取。

#### 问题描述

当前 `auth.config.ts` 中 Cookie 配置缺少：
- `Secure` 属性 — Cookie 不会通过 HTTPS 发送，可被中间人截获
- `Domain` 限制 — Cookie 发送到所有子域名，增加攻击面
- 生产环境应使用 `__Secure-` 前缀强化安全性

#### 修复方案

```typescript
// auth.config.ts
cookies: {
  sessionToken: {
    name: process.env.NODE_ENV === 'production' 
      ? '__Secure-next-auth.session-token' 
      : 'next-auth.session-token',
    options: {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      domain: process.env.NODE_ENV === 'production' 
        ? '.gdhsc.edu.cn' 
        : undefined
    }
  }
}
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 生产环境 Cookie 包含 `Secure` 属性 | 浏览器 DevTools > Application > Cookies |
| AC-2 | 生产环境 Cookie Domain 限制为 `.gdhsc.edu.cn` | 同上 |
| AC-3 | 生产环境 Cookie 名称以 `__Secure-` 开头 | 同上 |
| AC-4 | 开发环境不受影响（无 Secure、无 Domain 限制） | `NODE_ENV=development` 验证 |
| AC-5 | 登录/登出流程正常 | 端到端测试 |

---

### S-06: 移除 docker-compose.yml 硬编码密钥

#### 用户故事

> **作为** DevOps 工程师，  
> **我希望** Docker Compose 配置文件中不再包含任何明文密钥，  
> **以便** 配置文件可安全提交到版本控制系统，且密钥不被泄露。

#### 问题描述

```yaml
# docker-compose.yml — 当前代码
environment:
  TENCENT_SECRET_ID: "AKIDBUdbNvIUYP5vhHeppdEbnpeGgw3xeBYi"   # ❌ 明文暴露
  TENCENT_SECRET_KEY: "0qVyMZlmaBaprgIj00rUzIONLApIapum"       # ❌ 明文暴露
  NEXTAUTH_SECRET: "d5c7e5f3c9b8a2e4d6c7b8a9e5f3c2d1..."       # ❌ 明文暴露
```

所有密钥明文存储在 docker-compose.yml 中，已提交到 Git 仓库。

#### 修复方案

1. 将所有硬编码密钥替换为 `${VAR}` 环境变量引用
2. 创建 `.env.example` 模板（不含真实密钥）
3. 确保 `.env`、`.env.local`、`.env.production` 在 `.gitignore` 中
4. **轮换所有已泄露的密钥**（腾讯云 API 密钥、NEXTAUTH_SECRET）

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | docker-compose.yml 中无明文密钥 | `grep -E '(AKID|SKID|secret|password|token).*:' docker-compose.yml` 无结果 |
| AC-2 | `.env.example` 存在且不含真实密钥 | 文件存在且内容为占位符 |
| AC-3 | `.gitignore` 包含 `.env*` 规则 | `cat .gitignore \| grep env` |
| AC-4 | 腾讯云 API 密钥已轮换 | 腾讯云控制台验证旧密钥已禁用 |
| AC-5 | `docker compose up` 正常启动（使用 .env 文件） | 本地部署验证 |

---

### S-07: 修复 next.config.mjs 安全配置

#### 用户故事

> **作为** 前端开发者，  
> **我希望** 构建配置不再无条件跳过 ESLint 和 TypeScript 检查，  
> **以便** 在 CI/CD 流水线中捕获潜在的安全漏洞和类型错误。

#### 问题描述

```javascript
// next.config.mjs — 当前代码
eslint: { ignoreDuringBuilds: true },       // ❌ 无条件跳过
typescript: { ignoreBuildErrors: true },     // ❌ 无条件跳过
```

这导致：
- ESLint 安全规则（如 `no-eval`、`no-implied-eval`）被跳过
- TypeScript 类型错误被忽略，可能在运行时抛出异常
- CI/CD 无法捕获代码质量问题

#### 修复方案

```javascript
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: process.env.SKIP_LINT === 'true',
  },
  typescript: {
    ignoreBuildErrors: process.env.SKIP_TYPE_CHECK === 'true',
  },
}
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 默认构建（无环境变量）执行 ESLint 和 TypeScript 检查 | `npm run build` |
| AC-2 | `SKIP_LINT=true npm run build` 仍可构建成功 | 命令行验证 |
| AC-3 | 现有代码无 TypeScript 错误 | `npm run typecheck` 通过 |

---

### S-08: 添加登录失败次数限制

#### 用户故事

> **作为** 系统管理员，  
> **我希望** 连续登录失败 5 次后账户被临时锁定 15 分钟，  
> **以便** 防止暴力破解攻击。

#### 修复方案

在 `auth.ts` 中实现基于内存的登录失败计数器（单实例部署下有效）：

```typescript
const loginAttempts = new Map<string, { count: number; lockedUntil: number }>()

function checkLoginAttempts(email: string): { allowed: boolean; remainingMs?: number } {
  // ...检查是否被锁定
}

function recordLoginFailure(email: string): void {
  // ...累计失败次数，5次后锁定15分钟
}
```

> **注意**: 此方案为短期修复。在多实例部署场景下，需结合 S-03 的数据库限流思路，将失败记录持久化到数据库。

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 连续 5 次密码错误后，第 6 次请求被拒绝 | 自动化测试：连续 POST 错误密码 |
| AC-2 | 锁定时间 15 分钟，超时后可重新尝试 | Mock 时间或等待验证 |
| AC-3 | 锁定期返回明确提示（"账户已锁定，请 N 分钟后重试"） | HTTP 响应内容检查 |
| AC-4 | 正确密码登录成功后清除失败计数 | 测试：5次错误 → 1次正确 → 再5次错误 |

---

## 4. P1 — 性能优化

> **目标**: 消除性能瓶颈，关键 API 响应时间降低 50%+  
> **前置条件**: P0 安全修复全部完成并通过验收

---

### P-01: 重新启用翻译中间件

#### 用户故事

> **作为** 国际用户（英文使用者），  
> **我希望** 平台内容能自动翻译为英文，  
> **以便** 我能无障碍地浏览游戏作品和参与投票。

#### 问题描述

```typescript
// lib/prisma.ts
// import { createTranslationMiddleware } from './auto-translation-middleware' 
// 暂时注释掉以避免 edge runtime 冲突
```

翻译中间件因 Edge Runtime 兼容性问题被完全禁用，导致：
- 自动翻译功能完全失效（国际化完成度从 95% 降至 80%）
- 英文用户看到大量未翻译的中文内容
- 翻译缓存数据无法被填充和利用

#### 修复方案

添加运行时检查，仅在 Node.js Runtime 下启用中间件：

```typescript
// lib/prisma.ts
function createPrismaClient() {
  const client = new PrismaClient({ /* ... */ })
  
  // ✅ 仅在 Node.js Runtime 下启用翻译中间件
  if (process.env.NEXT_RUNTIME !== 'edge') {
    const { createTranslationMiddleware } = require('./auto-translation-middleware')
    client.$use(createTranslationMiddleware())
  }
  
  return client
}
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 翻译中间件在 Node.js Runtime 正常工作 | 创建/更新含中文的内容后，英文版自动翻译 |
| AC-2 | Edge Runtime 路由（如 middleware.ts）不报错 | 无 Prisma 客户端错误日志 |
| AC-3 | 翻译请求被缓存后不重复调用翻译 API | 日志中同一文本仅翻译一次 |
| AC-4 | 翻译 API 限流正常（5次/秒，100次/分钟） | 超限返回 429 |

---

### P-02: 添加数据库索引

#### 用户故事

> **作为** 平台用户，  
> **我希望** 作品列表页面在大量数据下仍能快速加载，  
> **以便** 获得流畅的浏览体验。

#### 问题描述

以下高频查询缺少索引，导致全表扫描：

| 查询场景 | 缺少索引 | 影响表 | 预估数据量 |
|---------|---------|--------|-----------|
| 投票限流查询（配合 S-03） | `(ip, voteDate)` | VoteRecord | 10万+ |
| 按作品统计投票 | `(workId, voteDate)` | VoteRecord | 10万+ |
| 按状态筛选作品 | `(status, isActive)` | Work | 1000+ |
| 按分类和年份筛选 | `(category, year)` | Work | 1000+ |
| 翻译缓存查找 | `(sourceLocale, targetLocale, expiresAt)` | TranslationCache | 5万+ |

#### 修复方案

```sql
-- 投票记录查询优化
CREATE INDEX idx_vote_ip_date ON VoteRecord(ip, voteDate);
CREATE INDEX idx_vote_work_date ON VoteRecord(workId, voteDate);

-- 作品查询优化
CREATE INDEX idx_work_status_active ON Work(status, isActive);
CREATE INDEX idx_work_category_year ON Work(category, year);
CREATE INDEX idx_work_created ON Work(createdAt DESC);

-- 翻译缓存优化
CREATE INDEX idx_translation_cache_lookup ON TranslationCache(sourceLocale, targetLocale, expiresAt);

-- 用户查询优化
CREATE INDEX idx_user_role_status ON User(role, status);
```

同步更新 Prisma Schema 中的 `@@index` 声明。

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 所有索引已创建 | `SHOW INDEX FROM VoteRecord` / `SHOW INDEX FROM Work` |
| AC-2 | 投票限流查询走索引 | `EXPLAIN SELECT ... WHERE ip=? AND voteDate >= ?` → type=ref |
| AC-3 | 作品列表查询走索引 | `EXPLAIN` 验证 |
| AC-4 | 索引创建后查询时间降低 >50% | 压测对比（优化前/后） |
| AC-5 | Prisma Schema 与实际数据库索引一致 | `npx prisma validate` + `npx prisma db push --preview-feature` |

---

### P-03: 翻译缓存预热机制

#### 用户故事

> **作为** 平台运维人员，  
> **我希望** 应用冷启动后翻译缓存立即可用，  
> **以便** 首批用户访问时不需要等待翻译 API 调用。

#### 问题描述

```typescript
// lib/translation-cache.ts
class TranslationCacheService {
  private memoryCache: MemoryCache = {}  // ❌ 冷启动时为空
}
```

应用重启或新实例上线后，内存缓存为空，导致：
- 首批用户请求触发大量翻译 API 调用
- 翻译 API 费用飙升（腾讯云按字符计费）
- 响应时间显著增加（首次翻译需等待 API 返回）

#### 修复方案

在 Prisma Client 初始化后，预加载高频翻译到内存：

```typescript
class TranslationCacheService {
  private initialized = false

  async warmup(): Promise<void> {
    if (this.initialized) return
    const popular = await prisma.translationCache.findMany({
      orderBy: { hitCount: 'desc' },
      take: 500,
      where: { expiresAt: { gte: new Date() } }
    })
    // ...加载到 memoryCache
    this.initialized = true
  }
}
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 应用启动后 5 秒内缓存预热完成 | 启动日志包含 "Cache warmed up with N entries" |
| AC-2 | 预热后首个翻译请求直接命中内存缓存 | 日志显示 cache hit |
| AC-3 | 预热加载条数可配置（默认 500） | 环境变量 `TRANSLATION_CACHE_WARMUP_SIZE` |
| AC-4 | 预热失败不阻塞应用启动 | 错误被 catch，应用正常运行 |

---

### P-04: 修复 N+1 查询问题

#### 用户故事

> **作为** 平台用户，  
> **我希望** 作品列表页面在 1000+ 作品的情况下仍能在 1 秒内加载完成，  
> **以便** 获得流畅的浏览体验。

#### 问题描述

```typescript
// app/api/works/route.ts — 当前代码
const works = await prisma.work.findMany({ where, take: limit, skip, orderBy })
// ❌ 后续循环中单独查询每个作品的作者
for (const work of works) {
  const authors = await prisma.author.findMany({ where: { workId: work.id } })
}
```

当作品列表有 N 条记录时，会执行 1 + N 次数据库查询：
- 1 次查询作品列表
- N 次查询每个作品的作者

在 50 条/页的情况下，共 51 次数据库查询。

#### 修复方案

```typescript
const works = await prisma.work.findMany({
  where,
  take: limit,
  skip,
  orderBy,
  include: {
    authors: true,
    _count: {
      select: {
        voteRecords: true,
        viewRecords: true,
        playRecords: true
      }
    }
  }
})
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 作品列表 API 仅执行 1 次数据库查询 | Prisma 查询日志计数 |
| AC-2 | 50 条作品查询时间 < 100ms | 性能测试 |
| AC-3 | 返回数据包含作者信息和统计数据 | API 响应 JSON 结构验证 |
| AC-4 | 无循环内的 `prisma.author.findMany` 调用 | 代码审查 |

---

### P-05: 前端资源加载优化

#### 用户故事

> **作为** 移动端用户，  
> **我希望** 平台首页在 3G 网络下也能快速加载，  
> **以便** 在任何网络环境下都能浏览游戏作品。

#### 优化范围

1. **图片优化**
   - 上传图片自动转换为 WebP 格式（使用 `sharp` 库）
   - 实现响应式图片（`srcset` + `sizes`）
   - 懒加载非首屏图片（`loading="lazy"`）

2. **代码分割**
   - 按路由实现动态导入（`next/dynamic`）
   - ECharts 图表库按需加载
   - 管理后台页面独立打包

3. **资源预加载**
   - 首屏关键 CSS 内联
   - 字体预加载（`<link rel="preload">`）
   - 关键路由预获取

4. **缓存策略**
   - 静态资源添加 hash 文件名
   - 配置 CDN 缓存头（`Cache-Control: max-age=31536000`）

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | Lighthouse Performance 评分 ≥ 80 | Lighthouse CI |
| AC-2 | LCP (Largest Contentful Paint) < 2.5s | Lighthouse |
| AC-3 | FID (First Input Delay) < 100ms | Lighthouse |
| AC-4 | CLS (Cumulative Layout Shift) < 0.1 | Lighthouse |
| AC-5 | 首页 JS Bundle 大小 < 200KB (gzip) | `next build` 输出 |
| AC-6 | 图片资源使用 WebP 格式 | Network 面板检查 Content-Type |

---

## 5. P2 — 架构改进

> **目标**: 提升系统可维护性、可观测性和开发效率  
> **前置条件**: P0 和 P1 全部完成

---

### A-01: 翻译系统类型定义补全

#### 用户故事

> **作为** 前端开发者，  
> **我希望** 翻译系统有完整的 TypeScript 类型定义，  
> **以便** 在开发时获得类型提示和编译时错误检查。

#### 问题描述

```typescript
// lib/translation-service.ts
import type { Locale } from './i18n';  // ❌ 文件不存在
```

多处翻译相关文件引用不存在的类型定义，导致：
- TypeScript 编译错误（被 `ignoreBuildErrors: true` 掩盖）
- IDE 无法提供类型提示
- 运行时可能抛出 undefined 错误

#### 修复方案

创建统一的类型定义文件：

```typescript
// lib/types/i18n.ts
export type Locale = 'zh' | 'en'
export type TranslationSource = 'memory' | 'database' | 'api'
export interface TranslationResult {
  text: string
  source: TranslationSource
  fromCache: boolean
}
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | `Locale` 类型在所有翻译文件中正确引用 | `tsc --noEmit` 无错误 |
| AC-2 | IDE 自动补全正常工作 | 手动验证 |
| AC-3 | 无 `any` 类型在翻译模块中使用 | `grep "any" lib/translation*.ts` |

---

### A-02: 文件上传病毒扫描机制

#### 用户故事

> **作为** 平台管理员，  
> **我希望** 用户上传的文件自动进行病毒扫描，  
> **以便** 防止恶意文件被分发到其他用户。

#### 修复方案

集成 ClamAV 开源扫描引擎（Docker 侧car 部署）：

```yaml
# docker-compose.yml
services:
  clamav:
    image: clamav/clamav:latest
    restart: always
    ports:
      - "3310:3310"
```

```typescript
// lib/virus-scanner.ts
import { NodeClam } from 'clamscan'

export async function scanFile(buffer: Buffer): Promise<boolean> {
  const clamscan = new NodeClam({ host: 'clamav', port: 3310 })
  const { isInfected } = await clamscan.scanBuffer(buffer)
  return !isInfected
}
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 上传文件自动触发扫描 | 上传 EICAR 测试文件被拦截 |
| AC-2 | 扫描失败（服务不可用）时文件不被保存 | 停止 ClamAV 容器后上传失败 |
| AC-3 | 扫描超时 30 秒后返回安全失败 | 配置验证 |
| AC-4 | 扫描结果记录到日志 | 日志包含扫描结果 |

---

### A-03: 数据库连接池健康检查

#### 用户故事

> **作为** 运维工程师，  
> **我希望** 有一个健康检查端点实时反映数据库连接状态，  
> **以便** 在连接池耗尽前收到告警并采取措施。

#### 修复方案

实现 `/api/health` 端点，包含数据库连接检查：

```typescript
// app/api/health/route.ts
export async function GET() {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    services: { database: 'unknown', translation: 'unknown' }
  }
  try {
    await prisma.$queryRaw`SELECT 1`
    health.services.database = 'ok'
  } catch {
    health.services.database = 'error'
    health.status = 'degraded'
  }
  return NextResponse.json(health, { status: health.status === 'ok' ? 200 : 503 })
}
```

#### 验收标准

| 编号 | 验收条件 | 频率方法 |
|------|---------|---------|
| AC-1 | `/api/health` 返回 200 + `status: "ok"` | `curl /api/health` |
| AC-2 | 数据库不可用时返回 503 + `status: "degraded"` | 停止 MySQL 后验证 |
| AC-3 | 响应时间 < 50ms | 压测 |
| AC-4 | 可作为 Docker 健康检查使用 | `docker inspect` 验证 healthcheck |

---

### A-04: 统一错误处理框架

#### 用户故事

> **作为** 后端开发者，  
> **我希望** 所有 API 路由使用统一的错误处理机制，  
> **以便** 减少代码重复并保证错误响应格式一致。

#### 修复方案

```typescript
// lib/error-handler.ts
export class APIError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: any
  ) { super(message) }
}

export function handleAPIError(error: unknown): NextResponse {
  // 统一日志格式
  console.error('[API Error]', {
    timestamp: new Date().toISOString(),
    error: error instanceof Error ? error.message : String(error),
  })
  if (error instanceof APIError) {
    return NextResponse.json({ error: error.message, code: error.code }, { status: error.statusCode })
  }
  return NextResponse.json({ error: '服务器内部错误', code: 'INTERNAL_ERROR' }, { status: 500 })
}
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 所有 API 路由使用 `handleAPIError` | 代码审查 |
| AC-2 | 错误响应格式统一为 `{ error, code, timestamp }` | 自动化测试 |
| AC-3 | 500 错误不暴露堆栈信息给客户端 | 响应内容检查 |

---

### A-05: 统一日志系统 (Pino)

#### 用户故事

> **作为** 运维工程师，  
> **我希望** 应用使用结构化日志系统，  
> **以便** 日志可以被 ELK/Loki 等工具收集和分析。

#### 问题描述

全项目有 **136+** 个 `console.log/warn/error` 调用，问题包括：
- 生产环境性能影响
- 日志格式不统一
- 缺少日志级别控制
- 敏感信息可能被记录

#### 修复方案

引入 `pino` 结构化日志：

```typescript
// lib/logger.ts
import pino from 'pino'

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: process.env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
  redact: ['password', 'token', 'secret', 'authorization'],
})
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 所有 `console.log` 替换为 `logger.info/debug` | `grep "console.log" --include="*.ts" \| wc -l` = 0 |
| AC-2 | 生产日志为 JSON 格式 | 日志输出验证 |
| AC-3 | 敏感字段（password/token）自动脱敏 | 日志中无明文密码 |
| AC-4 | 日志级别可通过 `LOG_LEVEL` 环境变量配置 | 环境变量测试 |

---

### A-06: 环境变量 Zod 验证

#### 用户故事

> **作为** 开发者，  
> **我希望** 应用启动时自动验证所有必需的环境变量，  
> **以便** 配置错误能被尽早发现而不是运行时崩溃。

#### 修复方案

```typescript
// lib/env.ts
import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  NEXTAUTH_URL: z.string().url(),
  NEXTAUTH_SECRET: z.string().min(32),
  NODE_ENV: z.enum(['development', 'production', 'test']),
  TENCENT_SECRET_ID: z.string().optional(),
  TENCENT_SECRET_KEY: z.string().optional(),
})

export const env = envSchema.parse(process.env)
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 缺少 `DATABASE_URL` 时应用无法启动 | 删除变量后启动失败 |
| AC-2 | `NEXTAUTH_SECRET` 长度不足时启动失败 | 设置短密钥后验证 |
| AC-3 | 所有验证错误信息明确指向缺失/无效变量 | 错误消息检查 |

---

### A-07: API 请求参数验证 (Zod)

#### 用户故事

> **作为** 后端开发者，  
> **我希望** 所有 API 端点使用 Zod Schema 统一验证请求参数，  
> **以便** 减少手动验证代码并保证参数校验的一致性。

#### 修复方案

```typescript
// lib/validators.ts
import { z } from 'zod'

export const createWorkSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().min(10).max(5000),
  category: z.string(),
  year: z.string().regex(/^\d{4}$/),
})

export const voteSchema = z.object({
  workId: z.number().int().positive(),
})
```

#### 验收标准

| 编号 | 验收条件 | 验证方法 |
|------|---------|---------|
| AC-1 | 核心 API（works、vote、auth）使用 Zod 验证 | 代码审查 |
| AC-2 | 参数验证失败返回 400 + 详细错误信息 | 发送无效参数测试 |
| AC-3 | 错误响应包含字段级错误信息 | `{ field: "title", message: "..." }` |

---

## 6. 风险评估与应对策略

### 6.1 高风险项

| 风险 | 影响程度 | 发生概率 | 应对策略 |
|------|---------|---------|---------|
| **投票 Schema 变更导致数据丢失** | 🔴 高 | 🟡 中 | 修复前完整备份数据库；编写可逆迁移脚本；先在 staging 环境验证 |
| **翻译中间件重新启用后性能下降** | 🟠 中 | 🟡 中 | 添加开关（环境变量控制）；监控翻译 API 调用量和响应时间 |
| **Cookie Domain 修改导致现有用户掉线** | 🟠 中 | 🟡 中 | 分阶段部署：先添加新 Cookie，等待旧 Cookie 过期后再移除 |
| **密钥轮换期间服务中断** | 🔴 高 | 🟢 低 | 在低峰期执行；提前准备好新密钥；旧密钥保留 24 小时过渡期 |

### 2.2 中等风险项

| 风险 | 影响程度 | 发生概率 | 应对策略 |
|------|---------|---------|---------|
| **数据库索引创建锁表** | 🟡 中 | 🟡 中 | 使用 `ALGORITHM=INPLACE`；在低峰期执行；对大表使用 `pt-online-schema-change` |
| **Pino 日志替换遗漏** | 🟢 低 | 🟠 中高 | 分批替换，每批验证；保留 `console.log` 兼容层过渡 |
| **ClamAV 集成增加部署复杂度** | 🟡 中 | 🟢 低 | 提供无 ClamAV 的降级模式（跳过扫描但记录警告） |
| **TypeScript 严格模式暴露大量类型错误** | 🟠 中 | 🟠 高 | 渐进式修复：先 `strict: false` → 逐步开启严格选项 |

### 2.3 回滚策略

每个阶段的部署必须满足以下回滚条件：

1. **数据库迁移**: 所有 Schema 变更必须可逆，`prisma migrate` 生成 `down` 迁移
2. **Docker 部署**: 保留前一个版本的 Docker Image Tag，5 分钟内可回滚
3. **功能开关**: 关键功能变更通过环境变量控制，支持即时关闭
4. **数据备份**: 每个 Phase 执行前完整备份数据库

---

## 7. 里程碑规划

### 总体时间线

```
Week 1           Week 2           Week 3           Week 4           Week 5
├────────────────┼────────────────┼────────────────┼────────────────┼────────────────┤
│  Phase 1: P0   │  Phase 2: P1   │  Phase 2: P1   │  Phase 3: P2   │  Phase 3: P2   │
│  安全修复       │  性能优化       │  性能优化       │  架构改进       │  架构改进       │
│  (5天)         │  (5天)         │  (缓冲+验证)    │  (5天)         │  (缓冲+验证)    │
└────────────────┴────────────────┴────────────────┴────────────────┴────────────────┘
```

### Phase 1: 安全修复 (P0) — 第 1 周

| 日期 | 任务 | 负责人 | 交付物 |
|------|------|--------|--------|
| Day 1 上午 | S-06: 移除硬编码密钥 + S-07: 修复 next.config.mjs | DevOps | docker-compose.yml + .env.example + 密钥轮换 |
| Day 1 下午 | S-01: 关闭 Debug 模式 + S-05: Cookie 安全配置 | 后端 | auth.config.ts 修改 |
| Day 2 上午 | S-02: 修复路径遍历漏洞 | 后端 | upload route.ts + 单元测试 |
| Day 2 下午 | S-08: 登录失败限制 | 后端 | auth.ts 修改 + 集成测试 |
| Day 3 | S-03: 内存限流器改造 + S-04: 投票唯一性修复 | 后端 | vote route.ts + schema 迁移 |
| Day 4 | P0 全面回归测试 + 安全审计验证 | QA | 测试报告 |
| Day 5 | 修复遗留问题 + 部署到 Staging | 全员 | Staging 环境验证通过 |

**Phase 1 里程碑**: ✅ 安全评分从 6/10 提升至 9/10

### Phase 2: 性能优化 (P1) — 第 2-3 周

| 日期 | 任务 | 负责人 | 交付物 |
|------|------|--------|--------|
| Week 2 Day 1 | P-01: 重新启用翻译中间件 | 后端 | prisma.ts + 运行时检查 |
| Week 2 Day 2-3 | P-02: 数据库索引添加 | DBA | 索引 SQL + Prisma Schema + 性能对比报告 |
| Week 2 Day 3-4 | P-04: 修复 N+1 查询 | 后端 | works API 重构 + 性能测试 |
| Week 2 Day 4-5 | P-03: 翻译缓存预热 | 后端 | cache service 修改 + 预热脚本 |
| Week 3 Day 1-3 | P-05: 前端资源优化 | 前端 | WebP 转换 + 代码分割 + Lighthouse 报告 |
| Week 3 Day 4-5 | P1 全面性能测试 + 调优 | QA | 压测报告 + Lighthouse 评分 |

**Phase 2 里程碑**: ✅ 性能评分从 6.5/10 提升至 8.5/10

### Phase 3: 架构改进 (P2) — 第 4-5 周

| 日期 | 任务 | 负责人 | 交付物 |
|------|------|--------|--------|
| Week 4 Day 1 | A-01: 翻译类型定义补全 + A-06: 环境变量验证 | 后端 | 类型文件 + env.ts |
| Week 4 Day 2-3 | A-04: 统一错误处理 + A-07: Zod 参数验证 | 后端 | error-handler.ts + validators.ts |
| Week 4 Day 3-4 | A-05: Pino 日志系统 | 后端 | logger.ts + 全局替换 |
| Week 4 Day 5 | A-03: 数据库健康检查 | 后端 | /api/health + Docker healthcheck |
| Week 5 Day 1-3 | A-02: ClamAV 病毒扫描 | DevOps | Docker Compose + virus-scanner.ts |
| Week 5 Day 4-5 | 全量回归测试 + 生产环境部署 | 全员 | 发布报告 |

**Phase 3 里程碑**: ✅ 架构评分从 7.5/10 提升至 9/10

### 最终交付

| 里程碑 | 目标日期 | 交付标准 |
|--------|---------|---------|
| Phase 1 完成 | 第 1 周末 | 0 个高危安全漏洞 |
| Phase 2 完成 | 第 3 周末 | API P95 响应时间 < 200ms |
| Phase 3 完成 | 第 5 周末 | TypeScript 严格模式通过 |
| 生产发布 | 第 5 周末 | 全部验收标准通过 + 灰度发布 24h 无异常 |

---

## 8. 附录

### 8.1 技术决策记录

| 决策编号 | 决策内容 | 备选方案 | 选择理由 |
|---------|---------|---------|---------|
| D-01 | 投票限流使用数据库而非 Redis | Redis / 内存 | 无需引入新依赖，维护成本低 |
| D-02 | 翻译缓存预热条数默认 500 | 1000 / 动态计算 | 500 条约占 5MB 内存，命中率高且内存友好 |
| D-03 | 病毒扫描使用 ClamAV 侧car | 云服务 / 无扫描 | 开源免费，Docker 原生集成 |
| D-04 | 日志系统使用 Pino | Winston / Bunyan | 性能最优（JSON 序列化），Next.js 生态兼容 |

### 8.2 依赖变更清单

| 变更类型 | 包名 | 版本 | 用途 |
|---------|------|------|------|
| 新增 | `sharp` | ^0.33 | 图片压缩和 WebP 转换 |
| 新增 | `pino` | ^9.0 | 结构化日志 |
| 新增 | `pino-pretty` | ^11.0 | 开发环境日志美化 |
| 新增 | `clamscan` (可选) | ^2.3 | 病毒扫描客户端 |
| 已有 | `zod` | ^3.24 | 参数验证（已安装） |
| 已有 | `@prisma/client` | ^6.9 | ORM（已安装） |

### 8.3 环境变量清单

Phase 完成后需配置的环境变量：

```bash
# .env.production

# === 核心配置 ===
DATABASE_URL="mysql://user:pass@db:3306/minigame_db"
NEXTAUTH_URL="https://minigame.gdhsc.edu.cn"
NEXTAUTH_SECRET="<32位随机字符串>"
NEXT_PUBLIC_APP_URL="https://minigame.gdhsc.edu.cn"
NODE_ENV="production"

# === 数据库 ===
MYSQL_DATABASE="minigame_db"
MYSQL_USER="minigame"
MYSQL_PASSWORD="<强密码>"
MYSQL_ROOT_PASSWORD="<强密码>"

# === 翻译服务（腾讯云）===
TENCENT_SECRET_ID="${TENCENT_SECRET_ID}"
TENCENT_SECRET_KEY="${TENCENT_SECRET_KEY}"

# === 功能开关 ===
SKIP_LINT="false"
SKIP_TYPE_CHECK="false"
LOG_LEVEL="info"
TRANSLATION_CACHE_WARMUP_SIZE="500"

# === 可选 ===
# REDIS_URL="redis://redis:6379"  # 未来可选
```

### 8.4 参考文档

- [PROJECT_AUDIT_REPORT.md](../PROJECT_AUDIT_REPORT.md) — 项目全面审查报告
- [FEATURE_IMPLEMENTATION_AUDIT.md](../FEATURE_IMPLEMENTATION_AUDIT.md) — 功能实现审查报告
- [docs/plans/2026-05-18-full-upgrade.md](plans/2026-05-18-full-upgrade.md) — 升级执行计划
- [Next.js 15 文档](https://nextjs.org/docs)
- [Prisma 文档](https://www.prisma.io/docs)
- [NextAuth.js v5 文档](https://next-auth.js.org/)

---

**文档变更历史**

| 版本 | 日期 | 变更内容 | 作者 |
|------|------|---------|------|
| v1.0 | 2026-05-18 | 初始版本，基于审查报告创建 | 产品经理 |

---

> **下一步行动**: 本 PRD 经团队评审通过后，按照里程碑规划执行。Phase 1 (P0) 安全修复为最高优先级，建议评审通过后立即启动。
