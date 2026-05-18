# 前台 UI/UX 优化方案

> 审查日期：2026-05-19  
> 审查范围：Mini Game PLUS 前台所有面向用户页面  
> 审查人：产品经理 + UI/UX 审查员

---

## 一、现状分析

### 整体评分

| 维度 | 评分(10分制) | 说明 |
|------|-------------|------|
| 视觉一致性 | 5/10 | 颜色系统混乱，存在 `deep-blue`、`academy-blue` 两套几乎相同的色系混用 |
| 暗色模式兼容性 | 2/10 | 几乎所有组件硬编码白色/浅色背景，暗色模式完全不可用 |
| 交互体验 | 6/10 | 基本的 loading/toast 已有，但表单验证和动画存在大量冗余 |
| 响应式设计 | 7/10 | 移动端做了较好适配，但部分组件间距不一致 |
| 组件一致性 | 4/10 | 卡片、按钮、表单样式各页面差异大 |
| 可访问性 | 5/10 | 缺少 ARIA 标签、键盘导航支持不足 |
| **综合评分** | **4.8/10** | |

### 各组件问题清单

| 组件 | 问题数 | P0 | P1 | P2 |
|------|--------|----|----|-----|
| 导航栏 (navigation.tsx) | 8 | 2 | 4 | 2 |
| 轮播图 (hero-carousel.tsx) | 6 | 1 | 3 | 2 |
| 活动信息区 (compact-info-section.tsx) | 12 | 3 | 5 | 4 |
| 投票区 (voting-section.tsx) | 7 | 2 | 3 | 2 |
| 往届作品 (past-works-gallery.tsx) | 5 | 1 | 2 | 2 |
| 关于赛事 (about-section.tsx) | 6 | 1 | 3 | 2 |
| 组织机构 (organizers-section.tsx) | 5 | 1 | 2 | 2 |
| 浮动按钮 (floating-action-button.tsx) | 3 | 0 | 2 | 1 |
| 登录页 (login) | 5 | 2 | 2 | 1 |
| 注册页 (register) | 6 | 2 | 2 | 2 |
| 个人中心 (profile) | 4 | 1 | 2 | 1 |
| 作品提交 (new work) | 5 | 1 | 2 | 2 |
| 作品详情 (work detail) | 7 | 2 | 3 | 2 |
| 投票记录 (votes) | 5 | 1 | 2 | 2 |
| 页脚 (footer) | 5 | 1 | 2 | 2 |
| WorkCard | 4 | 1 | 2 | 1 |
| 根布局 (layout) | 3 | 1 | 1 | 1 |

---

## 二、设计规范（与后台保持一致）

### 2.1 色彩体系统一

**核心问题**：项目存在 `deep-blue` 和 `academy-blue` 两套几乎相同（`#3b82f6` ~ `#1e3a8a`）的色系，需统一为单一色系。

#### 统一方案：使用 `academy-blue` 作为主色

```css
/* 主色 */
--primary: academy-blue-600 (#1d4ed8)
--primary-light: academy-blue-500 (#3b82f6)
--primary-dark: academy-blue-800 (#1e3a8a)

/* 渐变 */
from-academy-blue-600 to-academy-blue-800

/* 强调色（CTA） */
--accent: yellow-400 (#facc15)

/* 语义色 */
--success: green-500 (#22c55e)
--warning: yellow-400 (#facc15)
--error: red-500 (#ef4444)
--info: academy-blue-500 (#3b82f6)
```

#### 禁止使用的模式

```diff
- bg-white (硬编码白色，暗色模式不可用)
- text-gray-900 (硬编码黑色)
- bg-gray-800/50 (硬编码灰色)
- from-purple-900 via-blue-900 to-black (不统一背景)
+ bg-background (使用 CSS 变量)
+ text-foreground (使用 CSS 变量)
+ bg-card (使用 CSS 变量)
```

### 2.2 暗色模式适配规范

| 场景 | 亮色 | 暗色 | Tailwind 类 |
|------|------|------|-------------|
| 页面背景 | `bg-pure-white` | `bg-soft-gray-900` | `bg-background` |
| 卡片背景 | `bg-white` | `bg-soft-gray-800` | `bg-card` |
| 主文字 | `text-soft-gray-900` | `text-soft-gray-100` | `text-foreground` |
| 次要文字 | `text-soft-gray-600` | `text-soft-gray-400` | `text-muted-foreground` |
| 分隔线 | `border-soft-gray-200` | `border-soft-gray-700` | `border-border` |
| 按钮（主） | `bg-academy-blue-600` | `bg-academy-blue-500` | 保持不变 |
| 输入框 | `bg-white/20 border-white/10` | `bg-white/5 border-white/20` | `bg-input border-input` |

### 2.3 字体层级规范

```css
/* 标题 */
h1: text-3xl sm:text-4xl font-bold     /* 页面主标题 */
h2: text-2xl sm:text-3xl font-bold     /* 区域标题 */
h3: text-xl sm:text-2xl font-semibold  /* 卡片标题 */
h4: text-lg font-semibold              /* 子标题 */

/* 正文 */
body: text-base leading-relaxed         /* 正文 */
small: text-sm text-muted-foreground    /* 辅助文字 */
caption: text-xs text-muted-foreground  /* 说明文字 */
```

### 2.4 间距规范

```css
/* 区域间距 */
section: py-16 sm:py-20 lg:py-24

/* 卡片间距 */
card-grid: gap-4 sm:gap-6

/* 卡片内间距 */
card-content: p-4 sm:p-6

/* 组件内间距 */
element-stack: space-y-4 sm:space-y-6
```

### 2.5 按钮样式规范

```css
/* 主按钮 */
.btn-primary: bg-academy-blue-600 hover:bg-academy-blue-700 text-white

/* 次要按钮 */
.btn-secondary: bg-white/10 text-white hover:bg-white/20 backdrop-blur-sm

/* CTA 按钮 */
.btn-cta: bg-yellow-400 hover:bg-yellow-500 text-black font-bold

/* 幽灵按钮 */
.btn-ghost: text-academy-blue-600 hover:bg-academy-blue-50
```

---

## 三、逐组件优化方案

### 3.1 导航栏 (navigation.tsx)

#### P0 问题

**P0-1：硬编码白色背景，暗色模式不可用**
- 位置：第 63 行 `bg-pure-white/95`
- 问题：硬编码白色背景，暗色模式下会变成刺眼的白底
- 方案：
```diff
- bg-pure-white/95 backdrop-blur-md
+ bg-background/95 backdrop-blur-md dark:bg-soft-gray-900/95
```

**P0-2：硬编码文字颜色**
- 位置：第 103 行 `text-soft-gray-700`、第 102 行 `text-pure-white`
- 问题：导航项非激活状态使用硬编码灰色
- 方案：
```diff
- "text-soft-gray-700 hover:text-deep-blue-600 hover:bg-soft-gray-50"
+ "text-foreground hover:text-academy-blue-600 hover:bg-accent/10"
```

#### P1 问题

**P1-1：Logo 渐变颜色混用 `deep-blue`**
- 位置：第 69 行、第 77 行
- 问题：Logo 使用 `deep-blue` 而非统一的 `academy-blue`
- 方案：统一替换为 `academy-blue-600` / `academy-blue-800`

**P1-2：移动端菜单硬编码白色背景**
- 位置：第 172 行 `bg-pure-white`
- 方案：
```diff
- bg-pure-white border-b border-soft-gray-200
+ bg-background border-b border-border
```

**P1-3：导航栏高度硬编码不一致**
- 位置：main-homepage.tsx 第 109-113 行 `navHeight = 80/60/70/75`
- 问题：多处硬编码导航栏高度，与实际 CSS 不匹配
- 方案：使用 CSS 变量 `--nav-height` 统一管理

**P1-4：语言切换按钮未使用统一 icon 按钮**
- 位置：第 119-126 行
- 问题：与导航项样式重复，缺少统一的 hover 反馈
- 方案：使用 `variant="ghost"` 的 Button 组件保持一致

#### P2 问题

**P2-1：导航项底部黄色指示条（第 112 行）与活跃态背景重叠**
- 方案：去掉底部指示条，活跃态已有明确的背景色区分

**P2-2：返回按钮箭头标签缺少 hover 动画**
- 位置：第 53 行
- 方案：添加 `transition-all duration-200`

---

### 3.2 轮播图 (hero-carousel.tsx)

#### P0 问题

**P0-1：背景渐变硬编码灰色，暗色模式下无区分**
- 位置：第 129 行 `from-gray-600 via-gray-700 to-gray-900`
- 问题：加载状态和空状态的背景色在暗色模式下缺乏层次
- 方案：使用 `from-academy-blue-800 via-academy-blue-900 to-soft-gray-900`

#### P1 问题

**P1-1：CTA 按钮硬编码颜色**
- 位置：第 335 行 `bg-yellow-400 hover:bg-yellow-500 text-black`
- 问题：可以提取为统一的 `.btn-cta` 样式
- 方案：保持当前实现（轮播区是特殊视觉区域），但确保与设计规范一致

**P1-2：预设浮点数组（第 168-189 行）性能问题**
- 问题：20 个浮动粒子使用 inline style，应该提取为 CSS animation class
- 方案：使用 tailwind 的 `animate-bg-float` 并通过 CSS custom property 控制位置

**P1-3：SSR 占位内容与客户端内容不一致（第 317-327 行）**
- 问题：SSR 渲染的简化内容和客户端完整内容会导致 hydration 跳跃
- 方案：使用骨架屏替代简化内容

#### P2 问题

**P2-1：图片加载未使用 next/image 优化**
- 位置：第 369 行 `<img src={...}>`
- 方案：改用 Next.js `<Image>` 组件以获得自动优化

**P2-2：loading spinner 样式硬编码（第 134 行 `border-yellow-400`）**
- 方案：统一使用 `border-academy-blue-400` 或 `border-primary`

---

### 3.3 活动信息区 (compact-info-section.tsx)

#### P0 问题

**P0-1：动画效果严重过度 — 影响性能和可访问性**
- 位置：第 45-48 行（4 个装饰动画同时运行）、第 51-55 行（3 层脉冲叠加）、第 70-75 行（进度条动画）
- 问题：单标题区域有 10+ 个 `animate-*` 同时运行，性能极差且令人不适
- 方案：
  - 删除第 45-48 行的所有装饰 emoji 动画
  - 简化第 51 行图标容器为单层渐变 + 单个动画
  - 删除第 53-55 行的边框脉冲和背景脉冲
  - 删除第 70-75 行的装饰圆点动画
```diff
- <div className="absolute -top-6 left-1/4 w-3 h-3 bg-yellow-300 rounded-full animate-ping opacity-70 duration-1000"></div>
- <div className="absolute -top-4 right-1/3 w-2 h-2 bg-green-400 rounded-full animate-pulse opacity-60"></div>
- <div className="absolute top-8 right-1/4 text-purple-400 text-lg animate-bounce">⭐</div>
- <div className="absolute -top-2 left-1/3 text-blue-400 text-sm animate-pulse">🎮</div>
+ {/* 移除过度动画，保留简洁装饰 */}
```

**P0-2：时间线区域样式与整体风格不统一**
- 位置：第 183-369 行
- 问题：时间线使用 `slate-900` 暗色背景 + `cyan/purple/pink` 渐变，与整体 `academy-blue` 色系严重不搭
- 方案：统一为 `academy-blue` 色系：
```diff
- bg-slate-900 via-blue-900 to-indigo-900 border border-blue-500/30
+ bg-gradient-to-br from-academy-blue-800 via-academy-blue-900 to-soft-gray-900 border border-academy-blue-400/20

- from-cyan-400 via-purple-400 to-pink-400
+ from-academy-blue-400 via-academy-blue-300 to-soft-gray-300

- from-cyan-500 via-purple-500 to-pink-500
+ from-academy-blue-500 to-academy-blue-700
```

**P0-3：评委卡片桌面端和移动端大量重复代码**
- 位置：第 388-584 行（桌面）vs 第 588-754 行（移动端）
- 问题：两段几乎完全相同的 JSX，修改一处容易遗漏另一处
- 方案：提取为 `<JudgeCard judge={judge} ... />` 组件，通过 props 控制布局差异

#### P1 问题

**P1-1：描述区域使用 `from-indigo-100 via-purple-100 to-pink-100` 背景色**
- 位置：第 84 行
- 问题：与整体蓝色调不统一
- 方案：改为 `from-academy-blue-50 to-pure-white`

**P1-2：评委卡片的"神秘评委"使用 `slate` 色系**
- 位置：第 417 行 `from-slate-100 via-slate-50 to-pure-white`
- 方案：统一为 `from-soft-gray-50 to-pure-white`

**P1-3：成就展开按钮过于花哨**
- 位置：第 515-544 行
- 问题：单个按钮有背景光效 + 边框光效 + 图标光环效果（3 层动画）
- 方案：简化为标准 ghost button 样式

**P1-4：emoji 过度使用**
- 位置：第 63 行 🎮、第 101 行 ✨、第 244 行 🔥⏰✅🎯、第 293 行 📅 等
- 问题：专业赛事网站大量 emoji 降低专业感
- 方案：保留标题处 1-2 个，其余替换为 lucide icon

**P1-5：移动端 `showAllJudges` 逻辑硬编码 4 个**
- 位置：第 610 行 `judges.slice(0, showAllJudges ? judges.length : 4)`
- 方案：提取为常量 `MOBILE_VISIBLE_JUDGES = 4`

#### P2 问题

**P2-1：`console.log` 调试信息残留**
- 位置：main-homepage.tsx 第 45 行、第 51 行
- 方案：移除或改为 `process.env.NODE_ENV === 'development'` 条件日志

**P2-2：评委会区域缺少空状态设计**
- 已有空状态但可以更优雅，加入插图或动画

---

### 3.4 投票区 (voting-section.tsx)

#### P0 问题

**P0-1：硬编码 `bg-academy-blue-600` 在主页中使用**
- 位置：main-homepage.tsx 第 167 行
- 问题：投票区背景色在主页中设置，而非组件内部管理，逻辑不内聚
- 方案：将背景色移入 `VotingSection` 组件内部

**P0-2：移动端作品容器高度硬编码**
- 位置：第 679 行 `h-[calc(5*384px+4*16px)]`
- 问题：硬编码 5 张卡片高度，当作品数量变化时会出现大量空白或截断
- 方案：使用 `min-h-[60vh] max-h-[80vh]` 或自适应高度

#### P1 问题

**P1-1：分类按钮缺少无作品分类的视觉区分**
- 位置：第 541-554 行
- 问题：无作品的分类按钮没有视觉区分，点击后才发现无数据
- 方案：已通过 `categoryWorkCounts` 过滤，但可以添加计数 badge

**P1-2：排行榜刷新按钮样式不统一**
- 位置：第 569-586 行
- 问题：使用原生 `<button>` 而非 shadcn `<Button>` 组件
- 方案：改用 `<Button variant="ghost" size="sm">`

**P1-3：搜索框样式硬编码**
- 位置：第 663-671 行 `bg-white/10 text-white placeholder:text-white/50`
- 方案：提取为暗色背景下的统一搜索框样式类

#### P2 问题

**P2-1：`Math.random()` 在渲染中使用（第 180-183 行 organizers-section.tsx）**
- 问题：每次渲染产生不同的随机值，导致 hydration 不匹配
- 方案：使用预设值数组

**P2-2：加载更多按钮可以增加"无更多数据"的优雅过渡**

---

### 3.5 往届作品 (past-works-gallery.tsx)

#### P0 问题

**P0-1：年份选择器硬编码白色背景**
- 位置：第 289 行 `bg-white text-soft-gray-900`
- 问题：暗色模式下不适配
- 方案：
```diff
- bg-white text-soft-gray-900 border border-soft-gray-200
+ bg-card text-foreground border border-border
```

#### P1 问题

**P1-1：搜索框与年份选择器配色不统一**
- 位置：第 302-310 行 vs 第 286-296 行
- 问题：搜索框用 `bg-white`，年份用 `bg-white`，但 hover/focus 样式不同
- 方案：统一为 `bg-card border-border focus:ring-academy-blue-200`

**P1-2：`console.error` 调试信息**
- 位置：第 104-105 行
- 方案：移除或使用统一的错误日志系统

#### P2 问题

**P2-1：大段注释代码（第 212-253 行）**
- 方案：删除注释代码，使用 Git 管理历史

**P2-2：滚动区域高度 `max-h-[calc(100vh-300px)]` 硬编码**
- 方案：使用 CSS 变量或更灵活的计算

---

### 3.6 关于赛事 (about-section.tsx)

#### P0 问题

**P0-1：卡片内容区硬编码 `bg-white`**
- 位置：第 187 行 `bg-white shadow-xl`
- 问题：暗色模式下不适配
- 方案：
```diff
- bg-white shadow-xl hover:shadow-2xl border border-soft-gray-100/80
+ bg-card shadow-xl hover:shadow-2xl border border-border
```

#### P1 问题

**P1-1：背景装饰动画过多**
- 位置：第 99-141 行，至少 10 个 `animate-*` 元素
- 问题：大量动画影响渲染性能
- 方案：保留 2-3 个关键装饰，删除其余

**P1-2：像素点阵装饰（第 115-132 行）**
- 问题：16+16 个 DOM 节点仅用于装饰，增加渲染负担
- 方案：改用 CSS background-image pattern 实现

**P1-3：进度条动画无实际意义**
- 位置：第 166-170 行
- 问题：进度条从 0 动画到 100% 但不代表任何实际进度
- 方案：删除或替换为有意义的加载指示

#### P2 问题

**P2-1：标题区域多层脉冲效果（第 150-152 行）**
- 问题：3 层 `animate-pulse` 圆叠加在标题图标上，视觉干扰
- 方案：保留单层渐变背景

**P2-2：底部像素装饰过于隐蔽**
- 位置：第 311-319 行
- 方案：删除或放大使其有实际视觉作用

---

### 3.7 组织机构 (organizers-section.tsx)

#### P0 问题

**P0-1：`Math.random()` 在渲染中直接使用**
- 位置：第 175-189 行
- 问题：服务端渲染和客户端渲染值不同，导致 hydration 错误
- 方案：使用预设的位置数组

#### P1 问题

**P1-1：整体组件 524 行，过于庞大**
- 问题：HTML 结构嵌套过深，装饰代码占比过高（约 60%）
- 方案：提取为子组件，删除冗余装饰

**P1-2：`deep-blue` 色系应统一为 `academy-blue`**
- 位置：全文件
- 方案：全局替换 `deep-blue` → `academy-blue`

#### P2 问题

**P2-1：承办单位卡片 hover 动画 `hover:-translate-y-1` 过于敏感**
- 方案：改为 `hover:shadow-lg` 过渡

---

### 3.8 浮动按钮 (floating-action-button.tsx)

#### P1 问题

**P1-1：动作按钮 tooltip 不可见**
- 位置：第 50 行 `opacity-0 group-hover:opacity-100`
- 问题：外层 `<a>` 标签没有 `group` class，tooltip 永远不会显示
- 方案：
```diff
- <a key={index} href={action.href} className={`w-12 h-12 rounded-full...`}>
+ <a key={index} href={action.href} className={`group w-12 h-12 rounded-full...`}>
```

**P1-2：缺少 `aria-label`**
- 位置：第 60-71 行
- 问题：主按钮没有辅助标签
- 方案：添加 `aria-label={isOpen ? t('fab.close') : t('fab.open')}`

#### P2 问题

**P2-1：浮动按钮位置可能遮挡内容**
- 方案：在移动端调整位置避免与底部导航冲突

---

### 3.9 登录页 (login)

#### P0 问题

**P0-1：LoginForm 和 RegisterForm 样式严重不一致**
- 位置：LoginForm.tsx 第 58 行 `bg-white/10 rounded-2xl border-white/20` vs RegisterForm.tsx 第 73 行无背景
- 问题：LoginForm 自带背景容器，RegisterForm 没有（由页面提供），但 LoginForm 在页面中又套了一层
- 方案：统一表单组件不含背景容器，由页面统一提供

**P0-2：页面背景渐变不统一**
- 位置：login/page.tsx 第 35 行 `from-purple-900 via-blue-900 to-black`
- 问题：登录页和注册页使用相同的紫色渐变，但主页使用蓝色系
- 方案：统一为 `from-academy-blue-900 via-soft-gray-900 to-black`

#### P1 问题

**P1-1：登录页 Suspense fallback 硬编码 "Loading..."**
- 位置：login/page.tsx 第 83 行
- 问题：未使用 i18n
- 方案：`{t('page.loading')}` 或使用骨架屏

**P1-2：返回按钮 z-index 不统一**
- 位置：login/page.tsx 第 51 行 `z-50`，register/page.tsx 第 37 行 `z-10`
- 方案：统一为 `z-50`

#### P2 问题

**P2-1：登录表单 Input 组件样式不统一**
- LoginForm: `bg-white/20 border-white/10 text-white placeholder:text-gray-300`
- RegisterForm: 无自定义样式（使用默认 shadcn）
- 方案：统一暗色背景下的 Input 样式

---

### 3.10 注册页 (register)

#### P0 问题

**P0-1：RegisterForm 未适配暗色背景**
- 位置：RegisterForm.tsx 第 75 行 `<h1 className="text-3xl font-bold">`
- 问题：标题颜色未指定，在暗色背景上可能不可见
- 方案：
```diff
- <h1 className="text-3xl font-bold">
+ <h1 className="text-3xl font-bold text-white">
```

**P0-2：Label 和描述文字颜色不适配暗色背景**
- 位置：第 76 行 `text-gray-500 dark:text-gray-400`
- 问题：虽然加了 dark 模式，但页面没有加 `dark` class，实际不生效
- 方案：改为 `text-white/80`，与 LoginForm 保持一致

#### P1 问题

**P1-1：注册按钮缺少自定义样式**
- 位置：第 130 行 `<Button type="submit" className="w-full">`
- 方案：添加 `bg-academy-blue-600 hover:bg-academy-blue-700 text-white`

**P1-2：链接颜色不统一**
- 位置：第 145 行 `text-blue-600 hover:text-blue-800 dark:text-blue-400`
- 方案：统一为 `text-academy-blue-300 hover:text-academy-blue-200`

#### P2 问题

**P2-1：密码强度指示器缺失**
- 方案：添加密码强度检测和实时反馈

**P2-2：缺少邮箱格式实时验证**
- 方案：添加 blur 时的格式验证提示

---

### 3.11 个人中心 (profile)

#### P0 问题

**P0-1：页面缺少完整的布局包装**
- 位置：第 192 行 `<div className="text-white">`
- 问题：直接使用白色文字，没有暗色背景保证可读性
- 方案：页面应由外层布局提供暗色背景，或在此处添加背景

#### P1 问题

**P1-1：快捷操作区硬编码中文**
- 位置：第 405 行 `我的投票记录`
- 方案：改为 `{t('account.profile.links.myVotes')}`

**P1-2：加载状态缺少背景色**
- 位置：第 186 行 `flex items-center justify-center min-h-screen`
- 问题：无背景色，可能与外层布局不协调
- 方案：添加 `bg-gradient-to-br from-purple-900 via-blue-900 to-black`

#### P2 问题

**P2-1：头像上传按钮视觉反馈不足**
- 方案：添加 hover 时头像上显示相机图标遮罩

---

### 3.12 作品提交 (account/works/new)

#### P0 问题

**P0-1：团队验证错误信息硬编码中文**
- 位置：第 413-435 行
- 问题：所有验证消息如 `团队成员 ${i + 1} 的姓名不能为空` 硬编码中文
- 方案：使用 `t('works.errors.teamMemberNameRequired', { index: i + 1 })` 模式

#### P1 问题

**P1-1：文件上传缺少拖拽上传支持**
- 方案：添加 drag & drop zone

**P1-2：预览图片/视频缺少删除功能**
- 方案：在预览区添加删除按钮

#### P2 问题

**P2-1：表单过长（1187 行），缺少步骤导航**
- 方案：添加步骤指示器（Step 1 基本信息 → Step 2 团队 → Step 3 资源）

**P2-2：云盘类型选项硬编码中文**
- 位置：第 61-66 行
- 方案：使用 i18n key

---

### 3.13 作品详情 (works/[id])

#### P0 问题

**P0-1：硬编码中文文案**
- 位置：第 52 行 `← 返回首页`、第 77 行 `👨‍💻 团队成员`、第 97 行 `📝 作品简介`、第 104 行 `🔧 技术信息`、第 134 行 `🎬 观看视频` 等
- 问题：大量硬编码中文，不支持多语言
- 方案：全部使用 `t()` 函数

**P0-2：页面缺少加载状态**
- 问题：作为服务端组件，数据获取期间无加载反馈
- 方案：添加 `loading.tsx` 文件或使用 Suspense boundary

#### P1 问题

**P1-1：页面样式与主页风格不统一**
- 位置：第 48 行 `from-gray-900 via-purple-900/20 to-gray-900`
- 问题：使用 `gray + purple` 而非 `academy-blue` 色系
- 方案：
```diff
- from-gray-900 via-purple-900/20 to-gray-900
+ from-soft-gray-900 via-academy-blue-900/20 to-soft-gray-900
```

**P1-2：操作按钮样式单调**
- 位置：第 132-148 行
- 问题：所有按钮使用相同的 `bg-gray-700 hover:bg-gray-600`，无视觉层次
- 方案：在线试玩用 CTA 色，观看视频用主色，下载用次要色

**P1-3：PlayButton loading 文案硬编码中文**
- 位置：PlayButton.tsx 第 40 行 `'正在跳转...'`
- 方案：使用 `t('workDetail.redirecting')`

#### P2 问题

**P2-1：作者头像使用首字母 fallback，缺少默认头像**
- 方案：使用统一的默认头像 SVG

**P2-2：作品封面图未使用 next/image**
- 位置：第 58 行
- 方案：改用 `<Image>` 组件

---

### 3.14 投票记录 (account/votes)

#### P0 问题

**P0-1：所有文案硬编码中文**
- 位置：第 46 行 `返回个人中心`、第 54 行 `我的投票记录`、第 56 行 `查看您今日为哪些作品投了票`、第 60 行 `今日投票`、第 85 行 `今日还没有投票` 等
- 方案：全部替换为 `t()` 调用

#### P1 问题

**P1-1：投票记录仅显示作品 ID**
- 位置：第 100 行 `作品 #{id}`
- 问题：对用户无意义，应该显示作品标题和封面
- 方案：API 返回投票作品的完整信息，或额外请求作品详情

**P1-2：返回按钮指向 `/profile`**
- 位置：第 45 行
- 问题：个人中心页面本身可能没有完整导航
- 方案：添加面包屑导航

#### P2 问题

**P2-1：页面背景渐变与主页风格不统一**
- 位置：第 42 行 `from-gray-900 via-purple-900/20 to-gray-900`
- 方案：统一为 `academy-blue` 色系

---

### 3.15 页脚 (footer.tsx)

#### P0 问题

**P0-1：颜色系统与前台完全不统一**
- 位置：第 109 行 `from-gray-900 via-gray-950 to-black`、第 121 行 `from-blue-500 to-purple-600`、第 125 行 `from-blue-400 to-purple-400`
- 问题：页脚使用 `gray/blue/purple` 混合色系，与 `academy-blue` 主色系完全不一致
- 方案：
```diff
- from-gray-900 via-gray-950 to-black
+ from-soft-gray-900 via-soft-gray-950 to-black

- from-blue-500 to-purple-600
+ from-academy-blue-500 to-academy-blue-700

- from-blue-400 to-purple-400
+ from-academy-blue-400 to-academy-blue-300
```

#### P1 问题

**P1-1：社交链接图标颜色 `hover:text-green-400`、`hover:text-red-400` 等硬编码**
- 位置：第 25-39 行
- 方案：统一为 `hover:text-academy-blue-300`

**P1-2：底部栏字体 `text-gray-500` 硬编码**
- 位置：第 229 行
- 方案：改为 `text-soft-gray-500`

#### P2 问题

**P2-1：页脚 Logo 应使用站点设置而非硬编码**
- 位置：第 121-122 行
- 已使用 `settings?.siteName`，可以保留

---

### 3.16 WorkCard (components/works/WorkCard.tsx)

#### P0 问题

**P0-1：硬编码白色背景**
- 位置：第 273 行 `bg-white border border-soft-gray-200`
- 问题：暗色模式不可用
- 方案：
```diff
- bg-white border border-soft-gray-200 shadow-lg hover:shadow-xl
+ bg-card border border-border shadow-lg hover:shadow-xl
```

#### P1 问题

**P1-1：投票成功提示硬编码中文**
- 位置：第 146-147 行 `'今日投票次数已用完'`、第 351 行 `'已达上限'`
- 方案：使用 `t()` 函数

**P1-2：console.log 残留**
- 位置：第 211 行 `console.log('Current domain and port:', baseUrl)`
- 方案：移除

#### P2 问题

**P2-1：试玩弹窗和视频弹窗可以合并为标签页**
- 方案：优化弹窗布局

---

### 3.17 根布局 (layout.tsx)

#### P0 问题

**P0-1：`<html lang="zh">` 硬编码中文**
- 位置：第 27 行
- 问题：不随语言切换改变
- 方案：使用 `lang={locale}` 动态设置

#### P1 问题

**P1-1：缺少全局加载状态**
- 问题：页面切换时无 loading 指示
- 方案：添加 NProgress 或顶部进度条

#### P2 问题

**P2-1：字体仅使用 Inter（仅 Latin 子集）**
- 位置：第 10 行 `Inter({ subsets: ["latin"] })`
- 问题：中文字体不受 Inter 影响，依赖系统默认字体
- 方案：添加中文字体支持，如 `Noto Sans SC`

---

## 四、优化任务清单

| 优先级 | 任务 | 组件 | 预估工时 | 影响范围 |
|--------|------|------|----------|----------|
| P0 | 统一 `deep-blue` → `academy-blue` 色系 | 全局 | 4h | 全站视觉 |
| P0 | 消除 compact-info-section 过度动画 | compact-info-section.tsx | 3h | 活动信息区 |
| P0 | 适配暗色模式：移除硬编码 `bg-white`、`text-gray-900` | WorkCard, about-section, past-works-gallery | 4h | 全站 |
| P0 | 修复时间线区域色系不一致 | compact-info-section.tsx | 2h | 活动信息区 |
| P0 | i18n 硬编码中文替换 | works/[id], account/votes, WorkCard | 6h | 国际化 |
| P0 | LoginForm/RegisterForm 样式统一 | LoginForm.tsx, RegisterForm.tsx | 3h | 登录/注册 |
| P0 | 修复 `Math.random()` 导致 hydration 错误 | organizers-section.tsx | 1h | 组织机构 |
| P1 | 导航栏暗色模式适配 | navigation.tsx | 2h | 全站导航 |
| P1 | 提取 JudgeCard 公共组件 | compact-info-section.tsx | 3h | 活动信息区 |
| P1 | 页脚色系统一 | footer.tsx | 2h | 全站页脚 |
| P1 | 投票区移动端高度自适应 | voting-section.tsx | 2h | 投票区 |
| P1 | 投票记录展示作品标题和封面 | account/votes | 3h | 投票记录 |
| P1 | 个人中心快捷操作 i18n | profile/page.tsx | 0.5h | 个人中心 |
| P1 | 作品提交验证信息 i18n | account/works/new | 2h | 作品提交 |
| P1 | 作品详情页按钮视觉层次 | works/[id] | 1h | 作品详情 |
| P1 | 浮动按钮 tooltip 修复 | floating-action-button.tsx | 0.5h | 浮动按钮 |
| P1 | `<html lang>` 动态化 | layout.tsx | 0.5h | 全站 |
| P1 | RegisterForm 暗色背景适配 | RegisterForm.tsx | 1h | 注册页 |
| P1 | 减少装饰动画元素（about-section, organizers-section） | about, organizers | 3h | 关于/组织 |
| P2 | 删除注释代码 | past-works-gallery.tsx | 0.5h | 往届作品 |
| P2 | 移除 console.log | 全局 | 1h | 开发体验 |
| P2 | `<img>` → `<Image>` 组件迁移 | hero-carousel, works/[id] | 2h | 性能优化 |
| P2 | 添加中文字体支持 | layout.tsx | 1h | 排版优化 |
| P2 | 添加全局加载进度条 | layout.tsx | 2h | 用户体验 |
| P2 | 密码强度指示器 | RegisterForm.tsx | 2h | 注册体验 |
| P2 | 作品提交流程步骤化 | account/works/new | 6h | 作品提交 |
| P2 | 投票区排行榜按钮组件化 | voting-section.tsx | 1h | 投票区 |
| P2 | 添加 ARIA 标签 | 全局 | 4h | 可访问性 |

---

## 五、关键优化实施顺序

### 第一阶段（1 周）— P0 修复

1. **统一色系**：`deep-blue` → `academy-blue` 全局替换
2. **消除过度动画**：compact-info-section 减少动画至 2-3 个
3. **修复 hydration 错误**：organizers-section 移除 `Math.random()`
4. **i18n 硬编码修复**：works/[id]、account/votes、WorkCard
5. **登录/注册样式统一**

### 第二阶段（1 周）— P1 修复

1. 暗色模式适配（bg-white → bg-card 等）
2. 组件提取（JudgeCard）
3. 页脚色系统一
4. 投票区移动端优化
5. 装饰动画精简

### 第三阶段（1 周）— P2 优化

1. 性能优化（next/image）
2. 字体优化
3. 可访问性改善
4. 代码清理

---

## 六、设计规范速查表

### 统一色系映射

| 旧值 | 新值 | 使用场景 |
|------|------|----------|
| `deep-blue-*` | `academy-blue-*` | 所有蓝色 |
| `bg-white` | `bg-background` 或 `bg-card` | 页面/卡片背景 |
| `text-gray-900` | `text-foreground` | 主文字 |
| `text-gray-600` | `text-muted-foreground` | 次要文字 |
| `bg-gray-800` | `bg-card` | 暗色卡片 |
| `text-white` (暗色背景) | 保持 | 暗色背景上的文字 |
| `from-purple-*` | `from-academy-blue-*` | 渐变紫色→蓝色 |
| `from-cyan-*` | `from-academy-blue-*` | 渐变青色→蓝色 |
| `from-pink-*` | 删除或改为 `from-yellow-*` | 渐变粉色→强调色 |

### 动画使用原则

1. **每个区域最多 1 个动画元素**（主区域可 2 个）
2. **禁止** 同时使用 `animate-pulse` + `animate-bounce` + `animate-float`
3. **优先使用** CSS `transition` 而非 `animation`
4. **装饰元素**不应超过可视面积的 5%
5. **emoji 装饰**每个区域最多 1 个
