# 前台端到端功能验证报告

> 验证时间：2026-05-19  
> 验证方法：逐文件源码审查，模拟用户旅程  
> 项目路径：/home/yetsam/桌面/miniGame

---

## 一、验证概要

| 检查项 | 状态 | 说明 |
|--------|------|------|
| 首页加载与轮播图 | ✅ 完整 | 数据从 `useContestConfig()` hook 获取，有 loading/空数据状态处理 |
| 首页投票区展示 | ✅ 完整 | 条件渲染（需投票开启 + 有作品），API 路径 `/api/works?isActive=1&status=approved` 正确 |
| 导航链接 | ✅ 完整 | 使用 `scrollToSection` 锚点跳转，管理员入口跳转 `/admin` |
| CTA 按钮链接 | ⚠️ 缺陷 | 轮播图 CTA 硬编码 `currentSlide === 0` 跳转投票、`=== 1` 跳转画廊，无注册/提交作品入口 |
| 注册流程 | ✅ 完整 | 字段完整、有功能开关检测、API 匹配、自动登录后跳转 |
| 登录流程 | ✅ 完整 | 邮箱+密码、NextAuth credentials、管理员登录跳转正确 |
| 忘记密码 | ❌ 阻断 | 登录页有"忘记密码"链接指向 `/forgot-password`，但该页面和 API 均不存在 |
| 个人中心 | ✅ 完整 | 信息展示、编辑、头像上传、密码修改均有完整实现 |
| 作品提交 | ✅ 完整 | 表单字段完整、文件上传逻辑正确、状态管理（草稿/提交）完善 |
| 作品详情 | ⚠️ 缺陷 | 信息展示基本完整，但缺少投票按钮、分享功能，文本硬编码中文 |
| 投票流程 | ✅ 完整 | 投票按钮状态正确、限制逻辑完善、成功/失败反馈友好 |
| 投票记录 | ⚠️ 缺陷 | 页面存在但文本硬编码中文，未使用 i18n |
| 浮动按钮 | ✅ 完整 | 快捷导航功能正常 |
| 回到顶部 | ✅ 完整 | 滚动 500px 后显示，平滑滚动 |
| 倒计时 | ✅ 完整 | 有 SSR 占位、客户端实时更新 |

---

## 二、逐流程详细验证

### 流程1：首页浏览

#### 2.1.1 入口 `app/page.tsx`
- **结构**：`<Suspense>` 包裹 `<MainHomepage />`，loading fallback 使用 `LoadingSpinner`
- **状态**：✅ 正常，使用 Suspense 处理异步加载

#### 2.1.2 主组件 `app/components/main-homepage.tsx`
- **数据获取**：
  - 使用 `useVotingSettings()` 获取投票配置
  - 使用 `useSystemConfig()` 检查功能开关
  - 调用 `/api/works?isActive=1&status=approved&limit=1` 检测是否有投票作品
  - 调用 `/api/works?isActive=0&status=approved&limit=1` 检测是否有往期作品
- **条件渲染**：投票区仅在 `votingTimeValid && votingEnabled && hasVotingWorks` 时显示
- **响应式**：使用 `useDeviceInfo()` 区分移动端/平板/桌面，调整导航偏移值
- **渐进式加载**：使用 `useProgressiveLoading` 实现模块懒加载
- **状态**：✅ 正常

#### 2.1.3 轮播图 `app/components/hero-carousel.tsx`
- **数据源**：使用 `useContestConfig()` hook 获取 `heroSlides`，非直接 API 调用
- **Loading 状态**：有完整的 loading spinner 和空数据提示
- **自动播放**：6 秒间隔，手动操作后停止
- **CTA 按钮逻辑**（⚠️ 问题）：
  ```typescript
  const handleCTAClick = () => {
    if (currentSlide === 0) {
      // 滚动到投票区
      const votingSection = document.getElementById('voting');
    } else if (currentSlide === 1) {
      // 滚动到画廊
      const gallerySection = document.getElementById('gallery');
    }
  };
  ```
  - **问题**：CTA 行为硬编码为索引判断，而非根据 slide 数据动态决定。如果后台配置了不同顺序的 slide，CTA 行为将与展示内容不匹配。
- **SSR 处理**：使用 `useClientOnly()` 避免 hydration 不匹配
- **响应式**：完整的移动端/桌面端断点适配
- **状态**：⚠️ CTA 硬编码逻辑存在隐患

#### 2.1.4 投票区 `app/components/voting-section.tsx`
- **数据源**：`/api/works?isActive=1&status=approved` 获取作品列表
- **排行榜**：获取全量作品（limit=1000）在客户端排序，只显示前 6 名
- **分页加载**：支持"加载更多"，滚动到底部自动触发（200px 阈值）
- **搜索防抖**：500ms 防抖
- **分类过滤**：动态获取有作品的分类
- **投票成功回调**：`handleVoteSuccess` 只更新本地状态（+1），不刷新全量数据
- **Loading 状态**：完整的骨架屏
- **状态**：✅ 正常，但全量获取排名数据（limit=1000）在大数据量时可能存在性能问题

#### 2.1.5 导航栏 `app/components/navigation.tsx`
- **导航项**：首页、赛事、投票（条件显示）、画廊、管理（仅管理员）
- **锚点跳转**：使用 `scrollToSection` 方法，根据设备类型调整导航栏高度偏移
- **移动端菜单**：完整的汉堡菜单，2 列网格布局
- **语言切换**：中英文切换
- **登录状态**：使用 `AuthNav` 组件
- **状态**：✅ 正常

#### 2.1.6 页脚 `app/components/footer.tsx`
- **数据源**：`useSiteSettings()` 获取站点配置
- **内容**：品牌信息、联系方式、组织机构、社交媒体链接
- **社交链接**：动态构建，支持微信/微博/B站，URL 自动拼接
- **状态**：✅ 正常

#### 2.1.7 活动信息 `app/components/compact-info-section.tsx`
- **数据源**：`useContestConfig()` 获取 `eventInfo`、`judges`
- **功能**：倒计时、时间线（可展开/收起）、评委列表（神秘评委/已揭晓）、描述展开
- **响应式**：移动端描述 3 行截断可展开
- **状态**：✅ 正常

#### 2.1.8 关于赛事 `app/components/about-section.tsx`
- **数据源**：`fetchWithLocale('/api/contest/config')` 获取 `aboutSection`
- **内容**：赛事背景、目标、教学意义
- **Loading**：骨架屏
- **状态**：✅ 正常

#### 2.1.9 组织机构 `app/components/organizers-section.tsx`
- **数据源**：`fetchWithLocale('/api/contest/config')` 获取 `organizersSection`
- **内容**：主办单位、承办单位
- **Loading**：骨架屏
- **状态**：✅ 正常

---

### 流程2：注册 → 登录

#### 2.2.1 注册页面 `app/register/page.tsx`
- **功能开关**：使用 `useSystemConfig()` 检测注册功能是否启用
- **状态**：
  - 功能关闭时显示提示卡片和返回按钮
  - 功能开启时显示注册表单
  - 加载中显示 spinner
- **状态**：✅ 正常

#### 2.2.2 注册表单 `components/auth/RegisterForm.tsx`
- **表单字段**：用户名(name)、邮箱(email)、密码(password)、确认密码(confirmPassword) — ✅ 完整
- **前端验证**：
  - ✅ 确认密码匹配检查
  - ⚠️ 缺少密码长度前端验证（后端有 6 位限制，但前端不提示）
  - ⚠️ 缺少邮箱格式前端验证（依赖 HTML5 `type="email"`）
- **API 调用**：
  - 注册：`POST /api/auth/register` body: `{ name, email, password }` — ✅ 与后端匹配
  - 自动登录：`signIn("credentials", { email, password, redirect: false })` — ✅ 正确
- **成功跳转**：注册成功 → 自动登录 → `router.push("/")` + `router.refresh()` — ✅ 正确
- **错误处理**：toast 显示错误信息 — ✅ 友好
- **状态**：⚠️ 前端验证较弱

#### 2.2.3 注册 API `app/api/auth/register/route.ts`
- **验证逻辑**：
  - ✅ 功能开关检查
  - ✅ 必填字段检查
  - ✅ 邮箱格式验证
  - ✅ 密码长度 ≥ 6
  - ✅ 邮箱唯一性检查
  - ✅ bcrypt 加密（12 rounds）
  - ✅ 唯一约束错误处理
- **返回数据**：`{ success, message, user: { id, name, email, role, createdAt } }` — ✅ 不返回密码
- **状态**：✅ 完善

#### 2.2.4 登录页面 `app/login/page.tsx`
- **结构**：使用 `<Suspense>` 包裹（因为使用了 `useSearchParams`）
- **管理员访问拒绝提示**：URL 参数 `?adminAccess=denied` 触发 Alert，5 秒后自动消失
- **状态**：✅ 正常

#### 2.2.5 登录表单 `components/auth/LoginForm.tsx`
- **表单字段**：邮箱 + 密码 — ✅
- **登录方式**：使用 `useAuth()` hook 的 `login()` 方法（内部调用 NextAuth `signIn`）
- **成功跳转**：
  - 普通登录 → `router.push('/')`
  - 管理员被拒后登录 → `router.push('/admin')`
- **"忘记密码"链接**：指向 `/forgot-password` — ❌ 该页面不存在！
- **状态**：⚠️ 忘记密码链接指向不存在的页面

---

### 流程3：个人中心

#### 2.3.1 个人中心页面 `app/profile/page.tsx`
- **登录检查**：未登录重定向到 `/login` — ✅
- **用户信息来源**：`useAuth()` hook，使用 `user.name`, `user.email`, `user.image`
- **标签页**：
  - 基本信息：头像 + 昵称 + 邮箱（只读）
  - 安全设置：当前密码 + 新密码 + 确认密码

- **头像上传**：
  - 文件类型验证（image/*）
  - 文件大小限制（2MB）
  - API：`POST /api/users/avatar`（FormData，字段名 `avatar`）— ✅ API 存在
  - 上传成功后更新本地预览 — ✅

- **资料更新**：
  - API：`PUT /api/users/profile` body: `{ name, avatar }` — ✅ API 存在

- **密码修改**：
  - 前端验证新密码确认匹配 — ✅
  - API：`PUT /api/users/password` body: `{ currentPassword, newPassword }` — ✅ API 存在

- **快捷操作**：
  - "我的投票记录" 链接指向 `/account/votes` — ✅
  - ⚠️ 文本硬编码"我的投票记录"未使用 i18n

- **状态**：✅ 功能完整，有小瑕疵

---

### 流程4：作品提交

#### 2.4.1 作品创建页面 `app/account/works/new/page.tsx`
- **认证检查**：使用 `useAuth()` 确保登录
- **功能开关**：`useSystemConfig()` 检测提交功能
- **表单字段**：
  - ✅ 标题 (title)
  - ✅ 描述 (description)
  - ✅ 年份 (year) — 默认当前年
  - ✅ 分类 (category) — 使用 `useCategories()` 动态获取
  - ✅ 封面图 (image) — 上传到 `/api/works/upload`
  - ✅ 技术栈 (tech)
  - ✅ 试玩链接 (demoUrl)
  - ✅ 视频链接 (videoUrl) — 上传到 `/api/works/upload`
  - ✅ 游戏文件 (downloadUrl) — 上传到 `/api/works/upload`
  - ✅ 云盘链接 (cloudUrl) + 云盘类型 (cloudType)
  - ✅ 第三方资源 (thirdPartyResources)
  - ✅ AI 资源 (aiResources)
  - ✅ 团队成员 (authors) — 支持添加/删除，包含姓名、角色、队伍类型、学院、班级

- **文件上传**：
  - 封面图：`POST /api/works/upload` FormData: `{ file, fileType: "image" }`
  - 视频：`POST /api/works/upload` FormData: `{ file, fileType: "video" }`
  - 游戏文件：`POST /api/works/upload` FormData: `{ file, fileType: "game" }`
  - ✅ 均有文件类型/大小验证

- **提交数据**：`POST /api/works` body: `{ ...formData, authors, status: 'draft'|'pending' }`

- **API 匹配验证**：
  - 前端发送 `status: 'draft' | 'pending'` → 后端接受 `body.status || "pending"` ✅
  - 前端发送 `authors` 数组 → 后端处理 `body.authors || []` ✅
  - 前端发送 `thirdPartyResources`, `aiResources` → 后端用 spread operator 接收 ✅

- **成功跳转**：`router.push('/account/works')` ✅

- **团队成员验证**：
  - ⚠️ 错误提示硬编码中文（如 "团队成员 X 的姓名不能为空"），未使用 i18n
  - ⚠️ 草稿保存也需要验证视频和游戏文件（应允许草稿不填完）

- **状态**：✅ 基本完整

#### 2.4.2 作品 API `app/api/works/route.ts`
- **GET**：支持分页、状态/分类/年份/搜索过滤、排序、投票排名计算、多语言翻译
- **POST**：验证必填字段、自动添加当前用户为作者、创建作品及作者关联
- **状态**：✅ 完善

---

### 流程5：作品详情

#### 2.5.1 作品详情页面 `app/works/[id]/page.tsx`
- **数据获取**：服务端组件，直接使用 `prisma.work.findUnique`
- **权限**：只显示 `status === 'approved'` 的作品，否则 404
- **信息展示**：
  - ✅ 封面图
  - ✅ 标题
  - ✅ 年份、分类
  - ✅ 浏览次数、投票数、试玩次数
  - ✅ 奖项
  - ✅ 团队成员（姓名、角色、学院班级）
  - ✅ 描述
  - ✅ 技术栈、第三方资源、AI 资源
  - ✅ 操作按钮：试玩、视频、下载、云盘

- **缺失功能**：
  - ❌ **没有投票按钮** — 用户无法在详情页投票
  - ❌ **没有分享功能** — 无法分享作品链接
  - ❌ **没有浏览计数逻辑** — 页面加载时未调用 `/api/works/view` 记录浏览
  - ⚠️ **文本硬编码中文** — "返回首页"、"团队成员"、"作品简介"、"技术信息"、"观看视频"、"下载游戏"、"云盘下载" 等

- **PlayButton** (`app/works/[id]/PlayButton.tsx`)：
  - ✅ 记录试玩次数 `/api/works/play`
  - ✅ 无论记录成功与否都跳转
  - ⚠️ 文本硬编码 "正在跳转..."、"在线试玩"

- **状态**：⚠️ 缺少投票、分享、浏览计数功能

---

### 流程6：投票流程

#### 2.6.1 投票区组件 `app/components/voting-section.tsx`
- **数据获取**：
  - 分页加载作品：`/api/works?isActive=1&status=approved&limit=X&offset=Y`
  - 排行榜全量获取：`/api/works?isActive=1&status=approved&limit=1000`
  - 分类计数：逐个分类查询 `/api/works?category=X&isActive=1&status=approved&limit=1`
- **排行榜**：客户端完整排序，显示前 6 名，支持独立刷新
- **实时结果**：根据 `showRealTimeResults` 配置决定是否显示投票数和排行榜
- **状态**：✅ 完善

#### 2.6.2 投票 API `app/api/vote/route.ts`
- **安全检查**：
  - ✅ 功能开关检查
  - ✅ 投票时间范围检查
  - ✅ 登录要求检查（可配置）
  - ✅ IP 限流（1 分钟内最多 5 次）
  - ✅ 每日投票上限检查（可配置，默认 10）
  - ✅ 重复投票检查（可配置 `allowMultipleVotes`）
  - ✅ 作品存在性检查
- **事务处理**：使用 Prisma 事务确保原子性
- **返回数据**：`{ success, remainingVotes, currentVotes, maxVotes, work }`
- **状态**：✅ 完善

#### 2.6.3 WorkCard 组件 `components/works/WorkCard.tsx`
- **投票按钮**：
  - 状态：投票中/已达上限/可投票
  - 使用 `useVoteStatus()` hook 获取投票状态
  - 调用 `/api/vote` POST 投票
  - 本地乐观更新（voteCount +1）
  - 通知父组件 `onVoteSuccess`
- **试玩按钮**：
  - 记录试玩：`/api/works/play` POST
  - 弹窗提供在线试玩/直接下载/云盘下载选项
  - 未登录下载需要登录确认
- **视频观看**：
  - 记录观看：`/api/works/view` POST
  - 支持 Bilibili/Youtube/直链视频
- **投票数显示**：根据 `showRealTimeResults` 配置控制可见性
- **错误处理**：使用 `getFriendlyErrorMessage` 显示友好错误
- **状态**：✅ 完善

#### 2.6.4 投票记录页面 `app/account/votes/page.tsx`
- **数据获取**：`GET /api/vote/my-votes` → 返回 `{ votedWorkIds, todayVotes }`
- **作品详情**：逐个调用 `/api/works/${id}` 获取
- **展示**：投票统计卡片 + 投票作品列表（封面、标题、票数）
- **问题**：
  - ⚠️ 全部文本硬编码中文，未使用 i18n
  - ⚠️ "今日还没有投票" 提示只展示今日数据，无历史投票记录
- **状态**：⚠️ 功能可用但缺少 i18n 和历史记录

---

### 流程7：辅助功能

#### 2.7.1 浮动按钮 `app/components/floating-action-button.tsx`
- **功能**：展开后显示 4 个快捷导航按钮（关于、画廊、投票、赛事）
- **锚点跳转**：`scrollIntoView({ behavior: "smooth" })`
- **响应式**：桌面端和移动端分别定位（`main-homepage.tsx` 中控制）
- **状态**：✅ 正常

#### 2.7.2 回到顶部 `app/components/scroll-to-top.tsx`
- **显示条件**：滚动超过 500px
- **行为**：平滑滚动到顶部
- **样式**：固定在左下角，带过渡动画
- **响应式**：通过 `className` prop 调整位置（移动端 `bottom-20`）
- **状态**：✅ 正常

#### 2.7.3 倒计时 `app/components/countdown-timer.tsx`
- **参数**：`targetDate`（必填）
- **SSR 处理**：未挂载时显示 `--` 占位符，避免 hydration 不匹配
- **更新频率**：每秒更新
- **到期处理**：显示全零
- **状态**：✅ 正常

---

## 三、发现的问题

| 严重级别 | 问题描述 | 所在文件 | 建议修复方案 |
|----------|---------|---------|-------------|
| ❌ 阻断 | 登录页"忘记密码"链接指向 `/forgot-password`，但该页面和对应 API 均不存在 | `components/auth/LoginForm.tsx:84` | 实现忘记密码页面和 API，或暂时移除该链接并改为提示联系管理员 |
| ❌ 阻断 | 作品详情页没有浏览计数逻辑，页面加载时不调用 `/api/works/view` 记录浏览 | `app/works/[id]/page.tsx` | 在页面加载时调用 `POST /api/works/view` 记录浏览（由于是服务端组件，需要客户端组件辅助） |
| ⚠️ 缺陷 | 作品详情页没有投票按钮，用户无法在详情页直接投票 | `app/works/[id]/page.tsx` | 添加投票按钮组件（可复用 WorkCard 中的投票逻辑） |
| ⚠️ 缺陷 | 作品详情页没有分享功能 | `app/works/[id]/page.tsx` | 添加分享按钮（支持复制链接、社交媒体分享） |
| ⚠️ 缺陷 | 作品详情页文本全部硬编码中文（"返回首页"、"团队成员"等） | `app/works/[id]/page.tsx` | 使用 `useLanguage()` 的 `t()` 函数进行国际化 |
| ⚠️ 缺陷 | PlayButton 文本硬编码中文 | `app/works/[id]/PlayButton.tsx:11,40` | 使用 i18n 翻译函数 |
| ⚠️ 缺陷 | 投票记录页全部硬编码中文 | `app/account/votes/page.tsx` | 引入 `useLanguage()` hook，替换所有硬编码文本 |
| ⚠️ 缺陷 | 个人中心"我的投票记录"硬编码中文 | `app/profile/page.tsx:404` | 使用 i18n 翻译 |
| ⚠️ 缺陷 | 作品提交表单中团队成员验证错误消息硬编码中文 | `app/account/works/new/page.tsx:413-436` | 使用 i18n 翻译 |
| ⚠️ 缺陷 | 注册表单缺少前端密码长度验证 | `components/auth/RegisterForm.tsx` | 添加密码最少 6 位的前端验证提示 |
| ⚠️ 缺陷 | 作品提交时草稿模式也要求视频和游戏文件必填 | `app/account/works/new/page.tsx:396-404` | 草稿保存时应跳过视频和游戏文件的必填验证 |
| ⚠️ 缺陷 | 轮播图 CTA 按钮行为硬编码（根据 slide 索引而非数据） | `app/components/hero-carousel.tsx:107-123` | 在 HeroSlide 数据结构中添加 `ctaAction` 字段，由后台配置决定行为 |
| ⚠️ 缺陷 | WorkCard 中投票错误提示硬编码中文 | `components/works/WorkCard.tsx:146,151` | 使用 `t()` 翻译函数 |
| ⚠️ 缺陷 | 投票记录页面只显示今日数据，无历史投票记录 | `app/account/votes/page.tsx` | 后端支持日期范围查询，前端增加日期选择器 |
| ✅ 建议 | 投票排行获取全量作品（limit=1000）可能有性能问题 | `app/components/voting-section.tsx:134` | 考虑后端提供专门的排名 API，或在后端做缓存 |
| ✅ 建议 | 投票记录页逐个获取作品信息（N+1 查询） | `app/account/votes/page.tsx:60-77` | 改为批量查询接口 `/api/works?ids=1,2,3` |
| ✅ 建议 | 分类计数逐个分类查询（N 次请求） | `app/components/voting-section.tsx:302-328` | 后端提供分类统计 API |

---

## 四、移动端适配问题

| 问题 | 所在文件 | 建议修复 |
|------|---------|---------|
| 投票区移动端作品卡片固定高度 `h-96` 可能导致内容溢出或空白过多 | `app/components/voting-section.tsx:722-726` | 改为 `min-h-[24rem]` 或使用 `h-auto` 配合 `min-h` |
| 投票区滚动容器移动端固定高度 `h-[calc(5*384px+4*16px)]` 不灵活 | `app/components/voting-section.tsx:679` | 改为 `max-h-[70vh]` 或使用 CSS `dvh` 单位 |
| 作品详情页未使用响应式布局优化（信息密度大） | `app/works/[id]/page.tsx` | 添加移动端特定的间距和字号调整 |
| 投票记录页封面图 `w-20 h-14` 在小屏幕上可能偏大 | `app/account/votes/page.tsx:148` | 添加响应式断点调整 |
| 作品提交页长表单在移动端可能需要分步引导 | `app/account/works/new/page.tsx` | 考虑使用步骤条（Stepper）组件分步填写 |
| 浮动按钮在移动端底部可能与 `ScrollToTop` 按钮重叠 | `app/components/main-homepage.tsx:211,219` | 已通过 `bottom-20` 和 `right-4` 做了区分，但需确认在所有设备上不重叠 |

---

## 五、API 路径匹配验证

| 前端调用路径 | 后端 API 路由 | 匹配状态 |
|-------------|--------------|---------|
| `POST /api/auth/register` | `app/api/auth/register/route.ts` | ✅ 匹配 |
| `signIn("credentials", ...)` | NextAuth 内置 | ✅ 匹配 |
| `PUT /api/users/profile` | `app/api/users/profile/route.ts` | ✅ 匹配 |
| `PUT /api/users/password` | `app/api/users/password/route.ts` | ✅ 匹配 |
| `POST /api/users/avatar` | `app/api/users/avatar/route.ts` | ✅ 匹配 |
| `GET /api/works?isActive=1&status=approved` | `app/api/works/route.ts` | ✅ 匹配 |
| `POST /api/works` | `app/api/works/route.ts` | ✅ 匹配 |
| `POST /api/works/upload` | `app/api/works/upload/route.ts` | ✅ 匹配 |
| `GET /api/works/${id}` | `app/api/works/[id]/route.ts` | ✅ 匹配 |
| `POST /api/works/play` | `app/api/works/play/route.ts` | ✅ 匹配 |
| `POST /api/works/view` | `app/api/works/view/route.ts` | ✅ 匹配 |
| `POST /api/vote` | `app/api/vote/route.ts` | ✅ 匹配 |
| `GET /api/vote/my-votes` | `app/api/vote/my-votes/route.ts` | ✅ 匹配 |
| `GET /api/vote/status` | `app/api/vote/status/route.ts` | ✅ 匹配 |
| `GET /api/contest/config` | `app/api/contest/config/route.ts`（推断） | ✅ 匹配 |

---

## 六、前后端数据结构一致性验证

| 功能 | 前端发送字段 | 后端接收字段 | 匹配状态 |
|------|------------|------------|---------|
| 注册 | `{ name, email, password }` | `{ name, email, password }` | ✅ 一致 |
| 作品创建 | `{ title, description, year, category, image, tech, demoUrl, videoUrl, downloadUrl, cloudUrl, cloudType, thirdPartyResources, aiResources, authors[], status }` | 后端逐一接收并映射 | ✅ 一致 |
| 投票 | `{ workId }` | `{ workId }` | ✅ 一致 |
| 文件上传 | FormData: `{ file, fileType }` | 后端解析 FormData | ✅ 一致 |
| 个人资料更新 | `{ name, avatar }` | 后端接收 `name`, `avatar` | ✅ 一致 |
| 密码修改 | `{ currentPassword, newPassword }` | 后端接收对应字段 | ✅ 一致 |

---

## 七、总结

### 严重问题（需优先修复）
1. **忘记密码页面不存在** — 用户点击后进入 404 页面
2. **作品详情页无浏览计数** — 浏览量数据不准确

### 功能缺失
3. **作品详情页无投票按钮** — 用户需要返回首页投票区才能投票
4. **作品详情页无分享功能**
5. **投票记录只显示今日数据** — 无历史投票查看功能

### 国际化问题（影响多语言支持）
6. 多个页面存在硬编码中文文本，未使用 i18n 翻译函数：
   - `app/works/[id]/page.tsx`
   - `app/works/[id]/PlayButton.tsx`
   - `app/account/votes/page.tsx`
   - `app/profile/page.tsx`（部分）
   - `app/account/works/new/page.tsx`（错误消息）
   - `components/works/WorkCard.tsx`（部分错误提示）

### 性能建议
7. 投票排名全量获取（limit=1000）
8. 投票记录页 N+1 查询
9. 分类计数逐个查询
