# Mini Game PLUS — 前台全链路审查报告

> **审查日期**：2026-05-19  
> **审查范围**：前台全部页面（首页/作品详情/投票区/登录注册/个人中心） + API 路由层 + 移动端适配  
> **审查方法**：静态代码分析（4路并行审查），环境暂未启动（MySQL/Docker 需要 sudo）

---

## 📊 汇总统计

| 维度 | P0 阻塞 | P1 重要 | P2 优化 | 合计 |
|------|---------|---------|---------|------|
| **首页组件** | 6 | 24 | 14 | 44 |
| **作品详情 + 认证 + 个人中心** | 6 | 22 | 17 | 45 |
| **移动端适配** | 0→1(降级) | 7 | 8 | 15 |
| **API 路由层** | 5 | 8 | 8 | 21 |
| **合计** | **17** | **61** | **47** | **125** |

---

## 🔴 P0 阻塞问题（必须立即修复）

### 一、前台页面层

| # | 文件 | 问题 | 影响 |
|---|------|------|------|
| 1 | `hero-carousel.tsx` | 轮播切换缺少 `key={currentSlide}`，CSS 动画不会重新触发 | 用户永远只看到第一张的入场动画 |
| 2 | `main-homepage.tsx:99` | `useEffect` 依赖数组缺失 `fetchWithLocale`/`deviceInfo`，闭包陈旧值 | locale/设备变化后滚动偏移计算错误 |
| 3 | `compact-info-section.tsx:187` | 移动端时间线布局完全缺失，`hidden sm:block` 无替代 | 手机上看不到时间轴连接线 |
| 4 | `voting-section.tsx:290` | `fetchWorks` 依赖 `works.length` + 每次额外全量查询，循环触发风险 | 分类/搜索操作每次 2 个 API 请求，可能无限循环 |
| 5 | `past-works-gallery.tsx` | `fetchAvailableYears` 未用 `fetchWithLocale`，年份数据无国际化 | 英文环境下年份显示可能异常 |

### 二、作品/用户层

| # | 文件 | 问题 | 影响 |
|---|------|------|------|
| 6 | `edit/page.tsx:167` | 角色回填带前导空格 `" programmer"`，Select 无法匹配已有值 | 编辑已有作品时角色字段显示为空 |
| 7 | `edit/page.tsx:677,745` | 封面图上传 `disabled={isVideoUploading}`，视频上传 `disabled={isUploading}`，交叉引用 | 上传状态按钮禁用逻辑完全反了 |
| 8 | `new/page.tsx:283` | 视频文件用 `FileReader.readAsDataURL` 预览，500MB 视频会崩溃 | 移动端直接 OOM 崩溃 |
| 9 | `votes/page.tsx:55-83` | N+1 请求：每个投票作品单独发 API 请求 | 投 50 票 = 50 个并发请求 |
| 10 | `new/page.tsx:416-439` | 团队成员验证错误全部硬编码中文 | 英文环境下显示中文错误 |
| 11 | `WorkCard.tsx:146-147` | 投票错误信息硬编码中文 `'今日投票次数已用完'` | 英文环境不可用 |
| 12 | `WorkCard.tsx:164` | 投票乐观更新无回滚机制 | 服务端失败时 UI 票数与实际不一致 |

### 三、API 安全层

| # | 文件 | 问题 | 影响 |
|---|------|------|------|
| 13 | `auth/login/route.ts` | 自定义 JWT 登录绕过 next-auth 的暴力破解保护（5次锁定） | 攻击者可无限暴力破解密码 |
| 14 | `lib/jwt.ts:4` | JWT Secret 硬编码 fallback `'d5c7e5f3...'` | 未设环境变量时密钥可预测 |
| 15 | `auth/login/route.ts` | 两套认证体系并存（next-auth vs 自定义 JWT），路由间混用 | 用户可能在一个路由认证有效、另一个无效 |
| 16 | `users/avatar/route.ts` | 头像上传无 magic bytes 校验，允许 SVG（存储型 XSS） | 攻击者可上传恶意 SVG 执行 JS |
| 17 | `works/upload/route.ts` | EXE/DMG/APK 上传逻辑矛盾（白名单 vs 扫描列表冲突） | 安全策略不一致 |

---

## 🟡 P1 重要问题（按模块分组）

### 首页组件 (24个)

1. **Hero 轮播**：无触摸滑动手势、导航箭头触摸目标 32px < 44px、SSR hydration 风险
2. **导航栏**：`md:h-18` 非标准 Tailwind 值、`navItems.splice()` 不规范、移动端 z-index 冲突
3. **Footer**：硬编码颜色脱离设计 token、缺少 `"use client"` 指令
4. **投票区**：分类数量串行请求、投票后排行榜不更新、非标准 Tailwind 类
5. **悬浮按钮**：`scrollIntoView` 不考虑导航栏偏移、action 链接未随条件渲染隐藏
6. **加载组件**：`loading-spinner.tsx` 缺少 `"use client"`
7. **关于/组织者**：重复 API 调用、无响应式 padding、`py-24` 移动端过大
8. **架构**：三个组件重复请求 `/api/contest/config`、150+ 个动画元素移动端性能差

### 作品详情 + 认证 + 个人中心 (22个)

1. **作品详情**：原生 `<img>` 未用 Next.js Image、返回按钮硬编码中文、`_count` 为 0 时 fallback 错误
2. **登录/注册**：`showAdminAlert` 初始状态闪烁、跳转用 `push` 非 `replace`
3. **个人资料**：未登录跳转用 `push` 可能循环、密码无强度验证
4. **我的作品**：`useEffect [user]` 可能重复请求、删除无 loading 状态
5. **新建作品**：身份匹配用 `name` 字符串有误判、表单 1187 行未拆分
6. **编辑作品**：视频预览设置远程 URL 无法播放、`CLOUD_TYPES` 值不一致
7. **我的投票**：全部文案硬编码中文、无登录状态检查
8. **WorkCard**：bilibili URL 替换不完整、作者角色显示英文原文

### 移动端适配 (7个)

1. 缺少全局 `touch-action: manipulation`（双击 300ms 延迟）
2. 两套 `useIsMobile` 实现共存不一致
3. `min-h-screen-safe` 类未定义
4. Hero 轮播无触摸滑动手势
5. LoginForm/RegisterForm 未用 MobileInput（iOS 缩放）
6. `ResponsiveGrid` 动态拼接 Tailwind 类名不生效
7. 两套 globals.css 共存

### API 路由 (8个)

1. 分页 `limit` 无上限（可 DoS）
2. 投票 `workId` 无类型校验
3. `bcrypt` vs `bcryptjs` 混用，盐轮次不一致
4. `getVotingSettings()` 代码重复
5. IP 获取方式不可靠，fallback 值不一致
6. 注册/登录无速率限制
7. 头像文件名路径遍历风险
8. 错误响应泄漏内部信息

---

## 🔵 P2 优化建议（47个）

> 详见各子报告，主要包括：未使用的 import、死代码、低效数据加载、缺少骨架屏、性能优化、代码风格统一等。

---

## 🏗️ 架构级系统性问题

### 1. 认证体系分裂（最严重）
```
当前状态：
├── next-auth (auth.ts) → 用于 works/[id] PUT/DELETE、admin 路由
├── 自定义 JWT (jwt.ts) → 用于 works POST、upload、profile
└── LoginForm → 同时触发两套登录（next-auth signIn + 自定义 JWT）

风险：用户在一套认证下有效，另一套过期，导致功能半可用
建议：统一到 next-auth，废弃自定义 JWT
```

### 2. 国际化不完整
```
遗漏文件（约 30+ 处硬编码中文）：
- votes/page.tsx（全部文案）
- new/page.tsx（验证错误信息）
- works/[id]/page.tsx（返回按钮）
- WorkCard.tsx（投票错误/上限提示）
- LoginForm.tsx / RegisterForm.tsx（部分错误信息）
- profile/page.tsx（快捷操作文案）
```

### 3. 表单管理不统一
```
项目已有 react-hook-form + zod 依赖
但新建/编辑作品（合计 ~2300 行）用原始 state 管理
验证逻辑分散在各个 handler 中
```

### 4. 文件上传策略问题
```
- 视频用 FileReader.readAsDataURL → 内存爆炸
- 应改用 URL.createObjectURL() 做预览
- 不删除旧文件 → 存储泄漏
- 无断点续传 → 移动端大文件上传不可靠
```

---

## ✅ 推荐修复路线图

### Phase 1：P0 阻塞修复（预计 2-3 天）

| 批次 | 内容 | 涉及文件 |
|------|------|---------|
| 1a | 编辑页 bug 修复（角色空格 + disabled 交叉引用） | `edit/page.tsx` |
| 1b | 视频预览改用 `URL.createObjectURL()` | `new/page.tsx`, `edit/page.tsx` |
| 1c | 轮播 key 修复 + useEffect 依赖 | `hero-carousel.tsx`, `main-homepage.tsx` |
| 1d | 投票 N+1 → 批量查询 | `votes/page.tsx` + 新建批量 API |
| 1e | API 安全：统一认证、移除硬编码 Secret、加速率限制 | `auth/login`, `jwt.ts`, 中间件 |
| 1f | 头像上传安全加固 | `users/avatar/route.ts` |

### Phase 2：P1 移动端 + 国际化（预计 3-4 天）

| 批次 | 内容 | 涉及文件 |
|------|------|---------|
| 2a | 全局 `touch-action: manipulation` + 输入框 `font-size:16px` | `globals.css` |
| 2b | 统一 hooks（合并两套 useIsMobile） | `hooks/use-mobile.tsx` |
| 2c | 定义 `min-h-screen-safe`、用 `dvh` 替换 `vh` | CSS + Tailwind 配置 |
| 2d | Hero 轮播触摸手势 | `hero-carousel.tsx` |
| 2e | 国际化遗漏全面修复（30+ 处） | 6 个文件 |
| 2f | 删除重复的 `styles/globals.css` | 清理 |

### Phase 3：P1 功能完善（预计 2-3 天）

| 批次 | 内容 | 涉及文件 |
|------|------|---------|
| 3a | 投票乐观更新回滚机制 | `WorkCard.tsx` |
| 3b | API Zod Schema 验证 | 所有 POST/PUT 路由 |
| 3c | 作品上传删除旧文件 | `works/upload/route.ts` |
| 3d | 提取 `getVotingSettings()` 到公共 lib | `lib/voting-config.ts` |
| 3e | 作品详情用 Next.js Image | `works/[id]/page.tsx` |

### Phase 4：P2 优化打磨（预计 2 天）

- 代码拆分：`new/page.tsx` 1187行 → 子组件
- 性能优化：投票区全量查询 → 缓存、粒子动画 `prefers-reduced-motion`
- 骨架屏加载状态
- 清理死代码和未使用的 import

---

## ⚡ 环境启动说明

当前 MySQL 和 Docker 均需要 sudo 权限。启动命令：

```bash
# 方式一：Docker Compose
cd ~/桌面/miniGame
sudo docker compose up -d db
npx prisma migrate dev
npm run dev

# 方式二：本地 MySQL
sudo service mysql start
cd ~/桌面/miniGame
npx prisma migrate dev
npm run dev
```

启动后需要：
1. 运行 `prisma/seed.js` 初始化测试数据
2. 运行 `prisma/seed-contest-config.js` 初始化比赛配置
3. 手动创建管理员用户
4. 使用浏览器实测所有页面的完整用户流程
