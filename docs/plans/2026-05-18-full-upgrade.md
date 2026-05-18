# Mini Game PLUS 全面升级计划

> **For Hermes:** 使用 subagent-driven-development skill 逐任务执行。编码任务用 `claude -p` 分发给 Claude Code。

**Goal:** 根据审查报告，全面修复安全漏洞、性能瓶颈、架构缺陷，恢复翻译中间件，统一代码质量。

**Architecture:** Next.js 15 + Prisma + MySQL + Docker。升级按安全性→性能→功能→架构四阶段执行，每阶段完成后验证。

**Tech Stack:** Next.js 15.2.6, React 19, Prisma 6.9, MySQL 8.0, Docker, TypeScript 5

---

## 📋 升级总览

| 阶段 | 优先级 | 任务数 | 预计耗时 |
|------|--------|--------|---------|
| Phase 1: 安全修复 | P0 🔴 | 7 tasks | 1-2天 |
| Phase 2: 性能优化 | P1 🟠 | 8 tasks | 2-3天 |
| Phase 3: 功能恢复/升级 | P1 🟠 | 5 tasks | 2-3天 |
| Phase 4: 架构改进 | P2 🟡 | 8 tasks | 3-5天 |

---

## Phase 1: 安全修复 (P0 🔴)

> 目标：消除所有已知安全漏洞，确保生产环境安全

### Task 1.1: 移除 docker-compose.yml 中硬编码的密钥

**Objective:** 将所有硬编码密钥改为环境变量引用，防止密钥泄露

**Files:**
- Modify: `docker-compose.yml:13-18` (build args), `docker-compose.yml:25-41` (environment)

**Step 1: 修改 docker-compose.yml**

```yaml
# docker-compose.yml
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
      args:
        DATABASE_URL: ${DATABASE_URL}
        NEXTAUTH_SECRET: ${NEXTAUTH_SECRET}
        NEXTAUTH_URL: ${NEXTAUTH_URL}
        NEXT_PUBLIC_APP_URL: ${NEXT_PUBLIC_APP_URL}
    restart: always
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: ${DATABASE_URL}
      NEXTAUTH_URL: ${NEXTAUTH_URL}
      NEXTAUTH_SECRET: ${NEXTAUTH_SECRET}
      NEXT_PUBLIC_APP_URL: ${NEXT_PUBLIC_APP_URL}
    env_file:
      - .env.production
    depends_on:
      - db
    networks:
      - minigames-net
  db:
    image: mysql:8.0
    restart: always
    environment:
      MYSQL_DATABASE: ${MYSQL_DATABASE}
      MYSQL_USER: ${MYSQL_USER}
      MYSQL_PASSWORD: ${MYSQL_PASSWORD}
      MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
    volumes:
      - mysql-data:/var/lib/mysql
    ports:
      - "3306:3306"
    networks:
      - minigames-net
```

**Step 2: 创建 .env.example**

```bash
# .env.example - 环境变量模板（不包含真实密钥）
DATABASE_URL="mysql://minigame:your-password@db:3306/minigame_db"
NEXTAUTH_URL="https://minigame.gdhsc.edu.cn"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXT_PUBLIC_APP_URL="https://minigame.gdhsc.edu.cn"
MYSQL_DATABASE="minigame_db"
MYSQL_USER="minigame"
MYSQL_PASSWORD="your-strong-password"
MYSQL_ROOT_PASSWORD="your-root-password"
```

**Step 3: 确保 .env 在 .gitignore 中**

```bash
# .gitignore 应包含
.env
.env.local
.env.production
.env.*.local
```

**Step 4: 验证**

```bash
# 确认 docker-compose.yml 无硬编码密钥
grep -E '(AKID|SKID|secret|password|token)' docker-compose.yml
# 预期：无匹配或仅引用 ${VAR}
```

---

### Task 1.2: 关闭生产环境 auth debug 模式

**Objective:** 防止生产环境泄露敏感认证信息

**Files:**
- Modify: `auth.config.ts:45`

**Step 1: 修改 debug 配置**

```typescript
// auth.config.ts:45
// 修改前:
debug: true,

// 修改后:
debug: process.env.NODE_ENV === 'development',
```

**Step 2: 验证**

```bash
grep "debug:" auth.config.ts
# 预期: debug: process.env.NODE_ENV === 'development',
```

---

### Task 1.3: 修复文件上传路径遍历漏洞

**Objective:** 防止恶意文件名导致的目录遍历攻击

**Files:**
- Modify: `app/api/works/upload/route.ts`

**Step 1: 找到文件扩展名提取代码**

```bash
grep -n "file.name" app/api/works/upload/route.ts
grep -n "split.*pop" app/api/works/upload/route.ts
```

**Step 2: 添加安全文件扩展名提取函数**

在 `app/api/works/upload/route.ts` 顶部添加:

```typescript
// 安全的文件扩展名提取
function getSafeFileExtension(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase()
  const allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'mp4', 'webm', 'ogg', 'zip', 'rar', '7z', 'exe']
  if (!ext || !allowedExts.includes(ext)) {
    throw new Error(`不支持的文件类型: .${ext || 'unknown'}`)
  }
  // 移除任何特殊字符（双重保险）
  return ext.replace(/[^a-z0-9]/g, '')
}
```

**Step 3: 替换不安全的扩展名提取**

将所有类似 `file.name.split(".").pop()` 的代码替换为 `getSafeFileExtension(file.name)`

**Step 4: 验证**

```bash
# 确认不再有不安全的扩展名提取
grep -n "split.*pop" app/api/works/upload/route.ts
# 预期：仅在 getSafeFileExtension 函数内部
```

---

### Task 1.4: 修复投票限流器多实例失效问题

**Objective:** 将内存限流器改为数据库实现，确保多实例部署一致性

**Files:**
- Modify: `app/api/vote/route.ts`

**Step 1: 找到当前限流器实现**

```bash
grep -n "rateLimiter\|new Map" app/api/vote/route.ts
```

**Step 2: 替换内存限流器为数据库限流**

```typescript
// 替换内存限流器为数据库查询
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

**Step 3: 验证**

```bash
# 确认没有内存限流器
grep -n "new Map" app/api/vote/route.ts
# 预期：无匹配
```

---

### Task 1.5: 修复 next.config.mjs 安全配置

**Objective:** 不再无条件跳过 ESLint 和 TypeScript 检查

**Files:**
- Modify: `next.config.mjs:2-8`

**Step 1: 修改配置**

```javascript
// next.config.mjs
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: process.env.SKIP_LINT === 'true',
  },
  typescript: {
    ignoreBuildErrors: process.env.SKIP_TYPE_CHECK === 'true',
  },
  // ... 其余配置不变
}
```

**Step 2: 验证**

```bash
head -10 next.config.mjs
# 预期: ignoreDuringBuilds 和 ignoreBuildErrors 都引用环境变量
```

---

### Task 1.6: 添加登录失败次数限制

**Objective:** 防止暴力破解密码

**Files:**
- Modify: `auth.ts`

**Step 1: 在 auth.ts 中添加登录失败限制**

```typescript
// auth.ts 顶部添加
const loginAttempts = new Map<string, { count: number; lockedUntil: number }>()

function checkLoginAttempts(email: string): { allowed: boolean; remainingMs?: number } {
  const now = Date.now()
  const attempts = loginAttempts.get(email)
  
  if (attempts?.lockedUntil && attempts.lockedUntil > now) {
    return { allowed: false, remainingMs: attempts.lockedUntil - now }
  }
  
  // 清理过期记录
  if (attempts?.lockedUntil && attempts.lockedUntil <= now) {
    loginAttempts.delete(email)
  }
  
  return { allowed: true }
}

function recordLoginFailure(email: string): void {
  const now = Date.now()
  const attempts = loginAttempts.get(email) || { count: 0, lockedUntil: 0 }
  attempts.count++
  
  if (attempts.count >= 5) {
    // 锁定 15 分钟
    attempts.lockedUntil = now + 15 * 60 * 1000
    attempts.count = 0
  }
  
  loginAttempts.set(email, attempts)
}
```

**Step 2: 在 authorize 回调中使用**

```typescript
// 在 credentials 验证之前
const { allowed, remainingMs } = checkLoginAttempts(credentials.email)
if (!allowed) {
  throw new CredentialsSignin(`账户已锁定，请 ${Math.ceil((remainingMs || 0) / 60000)} 分钟后重试`)
}

// 密码验证失败时
if (!result) {
  recordLoginFailure(credentials.email)
  throw new CredentialsSignin('邮箱或密码错误')
}
```

**Step 3: 验证**

```bash
grep -n "checkLoginAttempts\|recordLoginFailure" auth.ts
# 预期：两处都有引用
```

---

### Task 1.7: 增强 Cookie 安全配置

**Objective:** 为生产环境添加域限制

**Files:**
- Modify: `auth.config.ts:6-34`

**Step 1: 更新 cookie domain 配置**

```typescript
// auth.config.ts cookies 部分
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
  },
  // ... callbackUrl 和 csrfToken 类似
}
```

**Step 2: 验证**

```bash
grep -A5 "domain:" auth.config.ts
# 预期：包含 '.gdhsc.edu.cn'
```

---

## Phase 2: 性能优化 (P1 🟠)

> 目标：消除 N+1 查询、添加数据库索引、优化缓存

### Task 2.1: 添加数据库索引

**Objective:** 为高频查询添加复合索引

**Files:**
- Create: `scripts/apply-indexes-upgrade.js`
- Modify: `prisma/schema.prisma`

**Step 1: 更新 Prisma Schema 添加索引**

```prisma
// prisma/schema.prisma - VoteRecord model
model VoteRecord {
  id       Int      @id @default(autoincrement())
  ip       String
  workId   Int
  userId   Int?
  voteDate DateTime @default(now())
  user     User?    @relation(fields: [userId], references: [id])
  work     Work     @relation(fields: [workId], references: [id], onDelete: Cascade)

  @@unique([ip, workId, voteDate])
  @@index([workId], map: "VoteRecord_workId_fkey")
  @@index([userId], map: "VoteRecord_userId_fkey")
  // 新增索引：
  @@index([ip, voteDate], map: "idx_vote_ip_date")
  @@index([workId, voteDate], map: "idx_vote_work_date")
}

// Work model 新增索引：
model Work {
  // ... 现有字段不变
  @@index([userId], map: "Work_userId_fkey")
  // 新增索引：
  @@index([status, isActive], map: "idx_work_status_active")
  @@index([category, year], map: "idx_work_category_year")
  @@index([createdAt], map: "idx_work_created")
}

// TranslationCache model 新增索引：
model TranslationCache {
  // ... 现有字段不变
  @@index([sourceLocale, targetLocale])
  @@index([expiresAt])
  @@index([lastUsedAt])
  // 新增复合索引：
  @@index([sourceLocale, targetLocale, expiresAt], map: "idx_translation_cache_lookup")
  @@map("TranslationCache")
}
```

**Step 2: 创建索引迁移脚本**

```javascript
// scripts/apply-indexes-upgrade.js
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function applyIndexes() {
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_vote_ip_date ON VoteRecord(ip, voteDate)',
    'CREATE INDEX IF NOT EXISTS idx_vote_work_date ON VoteRecord(workId, voteDate)',
    'CREATE INDEX IF NOT EXISTS idx_work_status_active ON Work(status, isActive)',
    'CREATE INDEX IF NOT EXISTS idx_work_category_year ON Work(category, year)',
    'CREATE INDEX IF NOT EXISTS idx_work_created ON Work(createdAt)',
    'CREATE INDEX IF NOT EXISTS idx_translation_cache_lookup ON TranslationCache(sourceLocale, targetLocale, expiresAt)',
  ]
  
  for (const sql of indexes) {
    try {
      await prisma.$executeRawUnsafe(sql)
      console.log(`✅ ${sql.split(' ON ')[1]?.split(' ')[0] || sql}`)
    } catch (error) {
      if (error.message.includes('Duplicate')) {
        console.log(`⏭️  Index already exists`)
      } else {
        console.error(`❌ Error:`, error.message)
      }
    }
  }
  
  await prisma.$disconnect()
}

applyIndexes()
```

**Step 3: 执行索引**

```bash
cd /home/yetsam/桌面/miniGame
npx prisma db push
node scripts/apply-indexes-upgrade.js
```

**Step 4: 验证**

```bash
node -e "
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.\$queryRaw\`SHOW INDEX FROM VoteRecord\`.then(r => console.log(JSON.stringify(r, null, 2))).then(() => p.\$disconnect());
"
```

---

### Task 2.2: 修复 N+1 查询问题（作品列表）

**Objective:** 使用 include 预加载关联数据，消除 N+1 查询

**Files:**
- Modify: `app/api/works/route.ts`

**Step 1: 找到当前的 N+1 查询模式**

```bash
grep -n "findMany\|for.*const work" app/api/works/route.ts | head -20
```

**Step 2: 替换为 include 预加载**

将：
```typescript
const works = await prisma.work.findMany({
  where,
  take: limit,
  skip,
  orderBy,
})
// 后续循环中单独查询 authors
```

替换为：
```typescript
const works = await prisma.work.findMany({
  where,
  take: limit,
  skip,
  orderBy,
  include: {
    authors: true,
    user: {
      select: { id: true, name: true, email: true, avatar: true }
    },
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

**Step 3: 删除后续的单独查询循环**

**Step 4: 验证**（通过 dev server 日志确认查询次数减少）

---

### Task 2.3: 添加作品列表分页缓存

**Objective:** 为高频访问的作品列表添加内存缓存

**Files:**
- Create: `lib/cache.ts`
- Modify: `app/api/works/route.ts`

**Step 1: 创建通用缓存模块**

```typescript
// lib/cache.ts
class LRUCache<T> {
  private cache = new Map<string, { data: T; expires: number }>()
  private maxSize: number
  private defaultTTL: number

  constructor(maxSize: number = 100, defaultTTL: number = 5 * 60 * 1000) {
    this.maxSize = maxSize
    this.defaultTTL = defaultTTL
  }

  get(key: string): T | undefined {
    const entry = this.cache.get(key)
    if (!entry) return undefined
    if (Date.now() > entry.expires) {
      this.cache.delete(key)
      return undefined
    }
    return entry.data
  }

  set(key: string, data: T, ttl?: number): void {
    if (this.cache.size >= this.maxSize) {
      // 删除最早的条目
      const firstKey = this.cache.keys().next().value
      if (firstKey) this.cache.delete(firstKey)
    }
    this.cache.set(key, { data, expires: Date.now() + (ttl || this.defaultTTL) })
  }

  invalidate(prefix?: string): void {
    if (!prefix) {
      this.cache.clear()
      return
    }
    for (const key of this.cache.keys()) {
      if (key.startsWith(prefix)) this.cache.delete(key)
    }
  }

  get size(): number {
    return this.cache.size
  }
}

export const worksCache = new LRUCache<any>(100, 5 * 60 * 1000)  // 5分钟
export const systemConfigCache = new LRUCache<any>(50, 10 * 60 * 1000)  // 10分钟
```

**Step 2: 在 works API 中使用缓存**

```typescript
import { worksCache } from '@/lib/cache'

// 在查询前
const cacheKey = `works:${JSON.stringify({ status, page, limit, sort, category, year, search })}`
const cached = worksCache.get(cacheKey)
if (cached) {
  return NextResponse.json(cached)
}

// 查询后
worksCache.set(cacheKey, result)
```

**Step 3: 在作品创建/更新/删除时清除缓存**

```typescript
worksCache.invalidate('works:')
```

---

### Task 2.4: 优化图片处理（WebP 转换）

**Objective:** 上传图片时自动转换为 WebP 格式，减小文件体积

**Files:**
- Modify: `app/api/works/upload/route.ts`

**Step 1: 安装 sharp**

```bash
cd /home/yetsam/桌面/miniGame
npm install sharp
```

**Step 2: 添加图片处理函数**

```typescript
// app/api/works/upload/route.ts
import sharp from 'sharp'

async function processImage(buffer: Buffer): Promise<{ buffer: Buffer; ext: string }> {
  try {
    const processed = await sharp(buffer)
      .resize(1920, 1080, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer()
    return { buffer: processed, ext: 'webp' }
  } catch {
    // 如果处理失败，返回原始数据
    return { buffer, ext: '' }
  }
}
```

**Step 3: 在上传逻辑中对图片文件调用处理函数**

---

### Task 2.5: 添加翻译缓存预热

**Objective:** 应用启动时预加载高频翻译缓存

**Files:**
- Modify: `lib/translation-cache.ts`

**Step 1: 添加 warmup 方法**

```typescript
// lib/translation-cache.ts - 在 TranslationCacheService 类中
private initialized = false

async warmup(): Promise<void> {
  if (this.initialized) return
  try {
    const popular = await prisma.translationCache.findMany({
      orderBy: { hitCount: 'desc' },
      take: 500,
      where: { expiresAt: { gte: new Date() } }
    })
    
    for (const item of popular) {
      const key = this.generateCacheKey(
        item.sourceText,
        item.sourceLocale as Locale,
        item.targetLocale as Locale
      )
      this.memoryCache[key] = {
        text: item.translatedText,
        timestamp: Date.now(),
        hitCount: item.hitCount
      }
    }
    
    this.initialized = true
    console.log(`✅ Translation cache warmed up: ${popular.length} entries`)
  } catch (error) {
    console.error('Cache warmup failed:', error)
  }
}
```

**Step 2: 在 prisma.ts 初始化后调用**

```typescript
// lib/prisma.ts 末尾添加
if (process.env.NEXT_RUNTIME !== 'edge') {
  import('./translation-cache').then(({ translationCacheService }) => {
    translationCacheService.warmup().catch(console.error)
  })
}
```

---

### Task 2.6: 优化数据库连接池配置

**Objective:** 根据环境动态调整连接池大小

**Files:**
- Modify: `lib/prisma.ts:17-22`

**Step 1: 动态连接池配置**

```typescript
// lib/prisma.ts
function createPrismaClient() {
  const databaseUrl = process.env.DATABASE_URL
  const isProduction = process.env.NODE_ENV === 'production'
  const connectionLimit = isProduction ? 50 : 10
  const poolTimeout = isProduction ? 30 : 20
  
  const optimizedUrl = databaseUrl?.includes('?') 
    ? `${databaseUrl}&connection_limit=${connectionLimit}&pool_timeout=${poolTimeout}&socket_timeout=120&connect_timeout=60`
    : `${databaseUrl}?connection_limit=${connectionLimit}&pool_timeout=${poolTimeout}&socket_timeout=120&connect_timeout=60`
  // ... 其余不变
}
```

---

### Task 2.7: 前端加载优化

**Objective:** 添加代码分割和懒加载

**Files:**
- Modify: 多个页面组件

**Step 1: 懒加载重型组件**

```typescript
// 使用 dynamic import 懒加载重型库
import dynamic from 'next/dynamic'

const ReactECharts = dynamic(() => import('echarts-for-react'), { ssr: false })
const WorkCard = dynamic(() => import('@/components/works/WorkCard'), { ssr: false })
```

**Step 2: 为图片添加优化**

```typescript
// 使用 Next.js Image 组件
import Image from 'next/image'

// 替换所有 <img> 标签为 <Image>
<Image src={work.image} alt={work.title} width={400} height={300} loading="lazy" />
```

---

### Task 2.8: 修复投票唯一性约束

**Objective:** 投票按天唯一而非按毫秒时间戳

**Files:**
- Modify: `prisma/schema.prisma` (VoteRecord model)
- Modify: `app/api/vote/route.ts`

**Step 1: 添加 voteDay 字段到 VoteRecord**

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

  @@unique([ip, workId, voteDay])
  @@index([workId], map: "VoteRecord_workId_fkey")
  @@index([userId], map: "VoteRecord_userId_fkey")
  @@index([ip, voteDate], map: "idx_vote_ip_date")
  @@index([workId, voteDate], map: "idx_vote_work_date")
}
```

**Step 2: 在投票 API 中设置 voteDay**

```typescript
const voteDay = new Date().toISOString().split('T')[0] // "2026-05-18"
// 在创建 VoteRecord 时:
voteDay: voteDay
```

---

## Phase 3: 功能恢复/升级 (P1 🟠)

> 目标：恢复翻译中间件、添加健康检查端点

### Task 3.1: 恢复翻译中间件

**Objective:** 安全地重新启用 Prisma 翻译扩展（已有 prisma-translation-extension）

**Files:**
- Review: `lib/prisma-translation-extension.ts`
- Review: `lib/prisma.ts`

**Step 1: 审查当前翻译扩展实现**

```bash
cat lib/prisma-translation-extension.ts | head -50
```

**Step 2: 确认 prisma.ts 已正确应用翻译扩展**

当前 `lib/prisma.ts:37-44` 已经尝试加载翻译扩展。需要确认：
1. `prisma-translation-extension.ts` 无 edge runtime 依赖
2. 环境变量 `ENABLE_AUTO_TRANSLATION` 默认启用
3. 错误处理不影响主功能

**Step 3: 测试翻译功能**

```bash
npm run dev
# 访问英文页面，确认自动翻译工作
```

---

### Task 3.2: 添加健康检查端点

**Objective:** 为运维监控提供健康检查 API

**Files:**
- Create: `app/api/health/route.ts`

**Step 1: 创建健康检查端点**

```typescript
// app/api/health/route.ts
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '0.1.0',
    services: {
      database: 'unknown',
      translation: 'unknown',
    }
  }

  // 检查数据库连接
  try {
    await prisma.$queryRaw`SELECT 1`
    health.services.database = 'ok'
  } catch {
    health.services.database = 'error'
    health.status = 'degraded'
  }

  // 检查翻译配置
  const translationEngines = [
    process.env.TENCENT_SECRET_ID && 'tencent',
    process.env.ENABLE_DEEPL !== 'false' && 'deepl',
    process.env.ENABLE_MYMEMORY !== 'false' && 'mymemory',
    process.env.ENABLE_GOOGLE_TRANSLATE !== 'false' && 'google',
    process.env.ENABLE_BING_TRANSLATE !== 'false' && 'bing',
  ].filter(Boolean)

  health.services.translation = translationEngines.length > 0 
    ? `ok (${translationEngines.length} engines)` 
    : 'not_configured'

  return NextResponse.json(health, {
    status: health.status === 'ok' ? 200 : 503
  })
}
```

**Step 2: 验证**

```bash
curl http://localhost:3000/api/health
# 预期：{"status":"ok","services":{"database":"ok",...}}
```

---

### Task 3.3: 添加环境变量验证

**Objective:** 启动时验证必要的环境变量

**Files:**
- Create: `lib/env.ts`

**Step 1: 创建环境变量验证**

```typescript
// lib/env.ts
const requiredEnvVars = ['DATABASE_URL', 'NEXTAUTH_SECRET', 'NEXTAUTH_URL'] as const

export function validateEnv(): void {
  const missing = requiredEnvVars.filter(key => !process.env[key])
  if (missing.length > 0) {
    console.error(`❌ Missing required environment variables: ${missing.join(', ')}`)
    if (process.env.NODE_ENV === 'production') {
      throw new Error(`Missing environment variables: ${missing.join(', ')}`)
    }
  }
  
  // 验证 NEXTAUTH_SECRET 长度
  if (process.env.NEXTAUTH_SECRET && process.env.NEXTAUTH_SECRET.length < 32) {
    console.warn('⚠️  NEXTAUTH_SECRET should be at least 32 characters')
  }
}

// 自动验证
validateEnv()
```

**Step 2: 在应用入口引入**

---

### Task 3.4: 添加 CORS 配置

**Objective:** 为 API 路由添加正确的 CORS 头

**Files:**
- Modify: `middleware.ts`

**Step 1: 在 middleware.ts 添加安全头**

```typescript
// middleware.ts - 在所有响应中添加安全头
export async function middleware(request: NextRequest) {
  const response = pathname.startsWith('/admin') || pathname.startsWith('/account')
    ? // ... 现有认证逻辑
    : NextResponse.next()

  // 添加安全头
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  return response
}
```

---

### Task 3.5: 清理调试文件和冗余文档

**Objective:** 移除不应出现在生产仓库中的调试文件

**Files:**
- Remove: `check_authors.js`, `debug_authors.js`, `debug-config.js`, `create-test-video.js`
- Remove: `test_api.html`
- Move docs: 多余的 SUMMARY/README 文件到 docs/ 目录

**Step 1: 添加到 .gitignore**

```bash
# 调试和测试文件
debug-*.js
check_*.js
test_*.html
create-test-*.js
```

**Step 2: 从 Git 中删除调试文件**

```bash
git rm check_authors.js debug_authors.js debug-config.js create-test-video.js test_api.html
```

---

## Phase 4: 架构改进 (P2 🟡)

> 目标：统一错误处理、日志系统、代码复用

### Task 4.1: 创建统一错误处理

**Objective:** 统一所有 API 的错误响应格式

**Files:**
- Create: `lib/error-handler.ts`

```typescript
// lib/error-handler.ts
import { NextResponse } from 'next/server'

export class APIError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: any
  ) {
    super(message)
    this.name = 'APIError'
  }
}

export function handleAPIError(error: unknown): NextResponse {
  console.error('[API Error]', {
    timestamp: new Date().toISOString(),
    error: error instanceof Error ? error.message : String(error),
    stack: error instanceof Error ? error.stack : undefined
  })

  if (error instanceof APIError) {
    return NextResponse.json(
      { error: error.message, code: error.code, details: error.details },
      { status: error.statusCode }
    )
  }

  return NextResponse.json(
    { error: '服务器内部错误', code: 'INTERNAL_ERROR' },
    { status: 500 }
  )
}

// 便捷方法
export const APIErrors = {
  unauthorized: (msg = '未授权访问') => new APIError(401, 'UNAUTHORIZED', msg),
  forbidden: (msg = '禁止访问') => new APIError(403, 'FORBIDDEN', msg),
  notFound: (msg = '资源不存在') => new APIError(404, 'NOT_FOUND', msg),
  badRequest: (msg: string, details?: any) => new APIError(400, 'BAD_REQUEST', msg, details),
}
```

---

### Task 4.2: 创建认证中间件辅助函数

**Objective:** 消除 API 路由中的重复认证代码

**Files:**
- Create: `lib/api-helpers.ts`

```typescript
// lib/api-helpers.ts
import { NextResponse } from 'next/server'
import { getUserFromRequest } from './auth-server'
import { APIErrors, handleAPIError } from './error-handler'

type AuthenticatedHandler = (
  request: Request,
  user: NonNullable<Awaited<ReturnType<typeof getUserFromRequest>>>
) => Promise<NextResponse>

export function withAuth(handler: AuthenticatedHandler) {
  return async (request: Request): Promise<NextResponse> => {
    try {
      const user = await getUserFromRequest(request)
      if (!user) throw APIErrors.unauthorized()
      return handler(request, user)
    } catch (error) {
      return handleAPIError(error)
    }
  }
}

export function withAdmin(handler: AuthenticatedHandler) {
  return withAuth(async (request, user) => {
    if (user.role !== 'admin') throw APIErrors.forbidden()
    return handler(request, user)
  })
}
```

---

### Task 4.3: 创建结构化日志模块

**Objective:** 替换 136+ 个 console.log 为结构化日志

**Files:**
- Create: `lib/logger.ts`

```typescript
// lib/logger.ts
type LogLevel = 'debug' | 'info' | 'warn' | 'error'

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0, info: 1, warn: 2, error: 3
}

const currentLevel = LOG_LEVELS[(process.env.LOG_LEVEL as LogLevel) || 'info']

function formatMessage(level: LogLevel, message: string, data?: any): string {
  const timestamp = new Date().toISOString()
  const prefix = `[${timestamp}] [${level.toUpperCase()}]`
  if (data) return `${prefix} ${message} ${JSON.stringify(data)}`
  return `${prefix} ${message}`
}

export const logger = {
  debug: (msg: string, data?: any) => currentLevel <= LOG_LEVELS.debug && console.log(formatMessage('debug', msg, data)),
  info: (msg: string, data?: any) => currentLevel <= LOG_LEVELS.info && console.log(formatMessage('info', msg, data)),
  warn: (msg: string, data?: any) => currentLevel <= LOG_LEVELS.warn && console.warn(formatMessage('warn', msg, data)),
  error: (msg: string, data?: any) => currentLevel <= LOG_LEVELS.error && console.error(formatMessage('error', msg, data)),
}
```

---

### Task 4.4: 添加 Zod Schema 验证

**Objective:** 为关键 API 路由添加请求体验证

**Files:**
- Create: `lib/validators.ts`

```typescript
// lib/validators.ts
import { z } from 'zod'

export const createWorkSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(100),
  description: z.string().min(10, '描述至少10个字符').max(5000),
  category: z.string().min(1),
  year: z.string().regex(/^\d{4}$/, '年份格式错误'),
  tech: z.string().optional(),
  demoUrl: z.string().url().optional().or(z.literal('')),
  videoUrl: z.string().url().optional().or(z.literal('')),
  authors: z.array(z.object({
    name: z.string().min(1),
    role: z.string().min(1),
    email: z.string().email().optional(),
  })).min(1, '至少需要一名作者'),
  aiResources: z.string().optional(),
  thirdPartyResources: z.string().optional(),
})

export const voteSchema = z.object({
  workId: z.number().int().positive(),
})

export const registerSchema = z.object({
  email: z.string().email('邮箱格式错误'),
  password: z.string().min(6, '密码至少6位').max(100),
  name: z.string().min(1, '姓名不能为空').max(50),
})
```

---

### Task 4.5: 改进 TypeScript 类型定义

**Objective:** 消除 `any` 类型，添加 API 响应类型

**Files:**
- Create: `types/api.ts`
- Modify: `lib/types.ts`

```typescript
// types/api.ts
export interface APIResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  code?: string
  timestamp?: string
}

export interface PaginatedResponse<T> extends APIResponse<T[]> {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface WorkListItem {
  id: number
  title: string
  description: string
  category: string
  year: string
  image: string
  votes: number
  views: number
  plays: number
  status: string
  authors: AuthorItem[]
}

export interface AuthorItem {
  id: number
  name: string
  role: string
  email?: string
  className?: string
  college?: string
}
```

---

### Task 4.6: 添加 API 响应封装类

**Objective:** 统一成功/失败响应格式

**Files:**
- Create: `lib/api-response.ts`

```typescript
// lib/api-response.ts
import { NextResponse } from 'next/server'

export class APIResponseBuilder {
  static success<T>(data: T, message?: string): NextResponse {
    return NextResponse.json({
      success: true,
      data,
      ...(message && { message }),
      timestamp: new Date().toISOString()
    })
  }

  static error(message: string, statusCode: number = 500, code?: string): NextResponse {
    return NextResponse.json(
      { success: false, error: message, code: code || 'ERROR', timestamp: new Date().toISOString() },
      { status: statusCode }
    )
  }

  static paginated<T>(data: T[], page: number, limit: number, total: number): NextResponse {
    return NextResponse.json({
      success: true,
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      timestamp: new Date().toISOString()
    })
  }
}
```

---

### Task 4.7: 添加全局速率限制

**Objective:** 为所有 API 路由添加基础速率限制

**Files:**
- Modify: `middleware.ts`

**Step 1: 使用简单的内存限流（单实例场景）**

```typescript
// middleware.ts - 添加全局 API 限流
const apiLimits = new Map<string, { count: number; resetTime: number }>()
const API_LIMIT = 100  // 每分钟 100 次
const API_WINDOW = 60 * 1000  // 1 分钟

function checkAPIRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = apiLimits.get(ip)
  
  if (!entry || now > entry.resetTime) {
    apiLimits.set(ip, { count: 1, resetTime: now + API_WINDOW })
    return true
  }
  
  entry.count++
  return entry.count <= API_LIMIT
}
```

**Step 2: 在 middleware 中对 /api/ 路径应用限流**

---

### Task 4.8: 清理 console.log

**Objective:** 将关键位置的 console.log 替换为 logger

**Files:**
- Modify: 多个文件（逐步替换）

**Step 1: 统计当前 console 调用**

```bash
grep -r "console\.\(log\|error\|warn\)" --include="*.ts" --include="*.tsx" lib/ app/ | wc -l
```

**Step 2: 优先替换 lib/ 下的核心模块**

```typescript
// 替换
console.log('✅ Prisma Client initialized...')
// 为
logger.info('Prisma Client initialized', { translation: true })
```

**Step 3: 目标是 lib/ 目录 0 个 console.log**

---

## 📋 执行顺序和验收标准

### 执行优先级

1. **Phase 1 全部完成** → 安全漏洞清零
2. **Phase 2 Task 2.1-2.3** → 核心性能优化
3. **Phase 3 Task 3.1-3.2** → 恢复翻译功能
4. **Phase 2 Task 2.4-2.8** → 剩余性能优化
5. **Phase 3 Task 3.3-3.5** → 功能增强
6. **Phase 4** → 架构改进（渐进式）

### 验收标准

| 维度 | 当前 | 目标 |
|------|------|------|
| 安全评分 | 6/10 | 9/10 |
| 性能评分 | 6.5/10 | 8.5/10 |
| 代码质量 | 8/10 | 9/10 |
| 可维护性 | 7/10 | 8.5/10 |

### 具体验收指标

- [ ] `docker-compose.yml` 无硬编码密钥
- [ ] `auth.config.ts` debug 仅开发模式
- [ ] 文件上传有白名单验证
- [ ] 投票限流基于数据库
- [ ] `next.config.mjs` 检查可条件化
- [ ] 作品列表查询无 N+1
- [ ] 数据库索引已创建
- [ ] 翻译中间件正常工作
- [ ] `/api/health` 返回 200
- [ ] 所有 API 有统一错误格式
