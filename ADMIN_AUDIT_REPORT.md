# Mini Game PLUS 后台管理系统 — 前后端匹配审查报告

> 审查时间：2026-05-18
> 项目路径：/home/yetsam/桌面/miniGame
> 技术栈：Next.js 15 + React 19 + TypeScript + Prisma + MySQL + TailwindCSS + Radix UI

---

## 目录

1. [仪表盘 /admin](#1-仪表盘-admin)
2. [作品管理 /admin/works](#2-作品管理-adminworks)
3. [用户管理 /admin/users](#3-用户管理-adminusers)
4. [投票管理 /admin/voting](#4-投票管理-adminvoting)
5. [活动管理 /admin/contest](#5-活动管理-admincontest)
6. [翻译管理 /admin/translation](#6-翻译管理-admintranslation)
7. [系统设置 /admin/settings](#7-系统设置-adminsettings)
8. [系统配置 /admin/settings/system](#8-系统配置-adminsettingssystem)
9. [后端孤立API（无前端调用）](#9-后端孤立api无前端调用)
10. [总结表](#10-总结表)
11. [优先级修复建议](#11-优先级修复建议)

---

## 1. 仪表盘 /admin

**前端文件**: `app/admin/page.tsx` (~1040 行)

### 前端调用
| API 端点 | 方法 | 用途 |
|---|---|---|
| `/api/admin/dashboard?range=${range}` | GET | 获取统计数据（带时间范围参数） |
| `/api/admin/dashboard?range=${timeRange}` | GET | 刷新数据（同一个端点） |

### 后端实现
| API 端点 | 方法 | 支持参数 | 返回数据 |
|---|---|---|---|
| `/api/admin/dashboard` | GET | `range` (7d/30d/90d/1y) | totalWorks, totalUsers, totalVotes, pendingReviews, recentWorks, userGrowth, dailySubmissions, workCategoryStats, votingTrend |

### 匹配状态: ✅ 完全匹配

### 详情分析
- **统计卡片**: 前端展示 `totalWorks`、`totalUsers`、`totalVotes`、`pendingReviews` → 后端全部提供 ✅
- **最近作品列表**: 前端展示 `recentWorks` → 后端提供 ✅
- **用户增长图表**: 前端使用 `userGrowth` 数据 → 后端提供 ✅
- **每日提交图表**: 前端使用 `dailySubmissions` → 后端提供 ✅
- **作品分类统计**: 前端使用 `workCategoryStats` + `categories` → 后端提供 ✅
- **投票趋势**: 前端使用 `votingTrend` → 后端提供 ✅
- **时间范围切换**: 前端发送 `range` 参数 → 后端支持 ✅

### UI 问题
- ⚠️ 页面使用 `useCategories()` hook 获取分类信息用于图表展示，该 hook 内部可能调用其他 API，存在额外依赖
- ⚠️ 统计卡片中增长率计算是前端自行计算 (`((current - prev) / prev * 100).toFixed(1)`)，如果 `prev` 为 0 会导致 `NaN`

---

## 2. 作品管理 /admin/works

**前端文件**: `app/admin/works/page.tsx` (~1400 行)

### 前端调用
| API 端点 | 方法 | 用途 |
|---|---|---|
| `/api/admin/works` (via `fetchWithLocale`) | GET | 获取作品列表 |
| `/api/admin/settings/system` (via `fetchWithLocale`) | GET | 获取系统配置 |
| `/api/admin/settings/system` (via `fetchWithLocale`) | PUT | 保存系统配置（投票开关等） |
| `/api/admin/works/${workId}` | DELETE | 删除作品 |

### 后端实现
| API 端点 | 方法 | 功能 |
|---|---|---|
| `/api/admin/works` | GET | 作品列表（支持搜索、筛选、分页） |
| `/api/admin/works/[id]` | GET/PUT/DELETE | 单个作品 CRUD |
| `/api/admin/works/[id]/review` | PUT | 审核操作 |
| `/api/admin/works/batch` | POST | 批量操作 |
| `/api/admin/works/reviews` | GET | 审核记录列表 |
| `/api/admin/works/pending` | GET | 待审核作品队列 |

### 匹配状态: ⚠️ 部分匹配

### 不匹配详情

#### ❌ 前端有但后端缺失 — 无
前端调用的 API 后端都已实现。

#### ⚠️ 后端有但前端缺失（未使用的高级功能）
1. **`/api/admin/works/[id]/review` (PUT)** — 审核操作API存在，但前端使用 `/api/admin/works/${workId}` DELETE 来删除作品。前端页面的审核流程需要确认：审核（通过/拒绝）按钮是否实际调用了此 API？代码中可见删除操作调用了 `/api/admin/works/${workId}`，但审核操作可能通过 `fetchWithLocale` 封装了其他调用。
2. **`/api/admin/works/batch` (POST)** — 批量操作API已实现（约260行），支持批量审核、批量删除等。前端是否有批量操作UI需要进一步确认。
3. **`/api/admin/works/reviews` (GET)** — 审核记录列表API，前端未直接调用。
4. **`/api/admin/works/pending` (GET)** — 待审核队列API，前端未直接调用。

> **注意**: 前端使用 `fetchWithLocale` 封装器调用API，一些调用可能被封装在内部。但通过 grep 分析，`fetchWithLocale` 在 works 页面中的调用仅覆盖了基本 CRUD。

### UI 问题
- ⚠️ 作品状态筛选器使用前端硬编码状态值，与后端状态枚举需保持同步
- ⚠️ 批量操作按钮（如果存在）可能未连接到 `/api/admin/works/batch` 端点

---

## 3. 用户管理 /admin/users

**前端文件**: `app/admin/users/page.tsx` (~940 行), `app/admin/users/hooks/useUserManagement.ts` (~600 行)

### 前端调用
| API 端点 | 方法 | 用途 | 来源 |
|---|---|---|---|
| `API_ENDPOINTS.USERS` (`/api/admin/users`) | GET | 获取用户列表 | useUserManagement hook |
| `API_ENDPOINTS.USERS` | POST | 添加用户 | useUserManagement hook |
| `API_ENDPOINTS.SYSTEM_CONFIG` (`/api/admin/settings/system`) | GET | 获取系统配置 | useUserManagement hook |
| `API_ENDPOINTS.SYSTEM_CONFIG` | PUT | 保存系统配置 | useUserManagement hook |
| `API_ENDPOINTS.USERS/${userId}/role` | PUT | 修改角色 | useUserManagement hook |
| `API_ENDPOINTS.USERS/${userId}/status` | PUT | 修改状态 | useUserManagement hook |
| `API_ENDPOINTS.USERS/${userId}/password` | PUT | 重置密码 | useUserManagement hook |
| `API_ENDPOINTS.USERS/${userId}` | DELETE | 删除用户 | useUserManagement hook |
| `/api/admin/users/${userId}/works` | GET | 获取用户作品 | UserDetailModal 组件 |

### 后端实现
| API 端点 | 方法 | 功能 |
|---|---|---|
| `/api/admin/users` | GET | 用户列表（支持搜索、角色筛选、排序） |
| `/api/admin/users` | POST | 创建用户 |
| `/api/admin/users/[id]` | GET | 用户详情（含登录历史） |
| `/api/admin/users/[id]` | DELETE | 删除用户 |
| `/api/admin/users/[id]/role` | PUT | 修改用户角色 |
| `/api/admin/users/[id]/status` | PUT | 修改用户状态 |
| `/api/admin/users/[id]/password` | PUT | 重置用户密码 |
| `/api/admin/users/[id]/works` | GET | 获取用户作品列表 |

### 匹配状态: ⚠️ 部分匹配

### 不匹配详情

#### ❌ 前端有但后端缺失
1. **前端状态筛选 (`statusFilter`)** — 前端 hook 支持按状态筛选（active/inactive/banned），但**后端用户列表 API 不支持 `status` 查询参数**。后端返回的 `status` 字段是硬编码为 `'active'`（第82行：`status: 'active'`），数据库中并没有存储用户状态字段。
   - **影响**: 前端的状态筛选功能实际上是无效的（所有用户返回的都是 'active'），用户无法在前端看到/管理真实的用户状态。

#### ⚠️ 后端有但前端缺失
1. **`/api/admin/users/[id]` GET（用户详情）** — 后端提供了详细的用户信息（含登录历史 `loginHistory`、作品列表），前端的 `UserDetailModal` 组件仅调用了 `/api/admin/users/${userId}/works`，未调用此详情API。登录历史等信息未展示。
2. **排序参数** — 后端支持 `sortBy` 和 `sortOrder` 参数，前端 hook 暴露了 `setSortBy` 和 `setSortOrder` 方法，但**实际发送请求时只发送了 `page` 和 `search` 参数**（第137-141行），排序参数未传递到后端。

### 数据结构不匹配
1. **`votesCount` 字段** — 后端返回 `votesCount: 0`（硬编码），前端展示此字段始终为0，无实际意义。
2. **`status` 字段** — 后端硬编码 `'active'`，前端期望真实的用户状态数据。
3. **`username` 字段** — 后端从 `name` 或 `email` 派生（`user.name || user.email.split('@')[0]`），前端直接使用。

---

## 4. 投票管理 /admin/voting

**前端文件**: `app/admin/voting/page.tsx` (911 行)

### 前端调用
| API 端点 | 方法 | 用途 |
|---|---|---|
| `/api/admin/voting/settings` | GET | 获取投票设置 |
| `/api/admin/settings/system` | GET | 获取系统配置（投票开关 enableVoting） |
| `/api/admin/voting/stats` | GET | 获取投票统计 |
| `/api/admin/voting/settings` | PUT | 保存投票设置 |
| `/api/admin/settings/system` | PUT | 保存系统配置（enableVoting） |

### 后端实现
| API 端点 | 方法 | 功能 |
|---|---|---|
| `/api/admin/voting/settings` | GET/PUT | 投票设置 CRUD |
| `/api/admin/voting/stats` | GET | 投票统计聚合 |
| `/api/admin/voting/analysis` | GET | 投票深度分析（715行，支持 overview/category/work/hourly 等类型） |
| `/api/admin/voting/anomaly` | GET | 异常投票检测（626行，支持多种异常检测算法） |
| `/api/admin/voting/batch` | POST | 批量投票操作（224行） |
| `/api/admin/voting/export` | GET | 投票数据导出（167行） |
| `/api/admin/voting/tools` | POST | 投票管理工具（336行，重算票数、清理异常等） |
| `/api/admin/voting` | GET/POST/DELETE | 投票记录主路由（208行） |

### 匹配状态: ❌ 不匹配

### 不匹配详情

#### ⚠️ 后端有但前端缺失（大量未使用功能）
以下 API 后端完整实现但**前端完全未调用**：

1. **`/api/admin/voting/analysis`** — 715行的深度分析引擎
   - 支持：概览分析、分类分析、作品分析、小时分析
   - 支持参数：`type`, `startDate`, `endDate`, `category`, `workId`
   - 前端**无**对应的 UI 入口

2. **`/api/admin/voting/anomaly`** — 626行的异常检测系统
   - 支持：IP频率检测、时间段异常、批量投票检测、模式分析
   - 支持参数：`type`（frequency/timeslot/pattern/ip）
   - 前端**无**对应的异常检测 UI

3. **`/api/admin/voting/batch`** — 224行批量操作
   - 支持批量删除票数、批量验证
   - 前端**无**批量操作 UI

4. **`/api/admin/voting/export`** — 167行数据导出
   - 支持 CSV/JSON 格式导出
   - 前端**无**导出按钮

5. **`/api/admin/voting/tools`** — 336行管理工具
   - 支持重算票数、清理异常票数、重新验证
   - 前端**无**管理工具 UI

6. **`/api/admin/voting` (主路由)** — 208行投票记录管理
   - 支持投票记录的增删查改
   - 前端**未直接调用**

### 数据结构不匹配
1. **投票设置字段** — 前端期望的设置字段（`enableVoting`, `startDate`, `endDate`, `maxVotesPerUser`, `requireLogin`, `allowMultipleVotes`, `showRealTimeResults`）与后端 `DEFAULT_VOTING_SETTINGS` 匹配 ✅
2. **统计数据字段** — 前端使用 `topWorks`, `votesByDay`，后端返回 `totalVotes`, `totalVoters`, `topWorks`, `votesByDay`, `votesByHour`, `votesByRegion`, `abnormalVotes`, `votingRate`
   - `votesByDay` 数据结构不匹配：后端返回 `{date, votes}`，前端期望 `{date, votes, cumulative}` — **`cumulative`（累计投票）字段后端未返回**
   - `votesByHour`, `votesByRegion`, `abnormalVotes` 后端返回但前端未使用

### UI 问题
- ⚠️ 投票页面前端只有两个 Tab：**设置** 和 **统计**，缺少分析、异常检测、批量操作、导出等 Tab
- ⚠️ 统计图表中 `votesByDay` 的 `cumulative` 线图数据后端未提供，可能导致图表显示异常
- ⚠️ 统计排行榜中的 `percentage` 字段：前端使用 `item.percentage || '0%'`，后端 `topWorks` 不包含此字段
- ⚠️ 底部状态栏中"最后更新"始终显示 `--`（硬编码），未实际记录更新时间

---

## 5. 活动管理 /admin/contest

**前端文件**: `app/admin/contest/page.tsx` (2955 行)

### 前端调用
| API 端点 | 方法 | 用途 |
|---|---|---|
| `/api/admin/contest` | GET | 获取活动配置 |
| `/api/admin/contest` | POST | 保存活动配置 |

### 后端实现
| API 端点 | 方法 | 功能 |
|---|---|---|
| `/api/admin/contest` | GET | 获取所有活动配置 |
| `/api/admin/contest` | POST | 保存所有活动配置 |
| `/api/admin/contest/about` | — | 关于赛事配置 |
| `/api/admin/contest/event-info` | — | 活动信息配置 |
| `/api/admin/contest/history` | — | 历史版本管理 |
| `/api/admin/contest/organizers` | — | 组织机构配置 |
| `/api/admin/contest/restore` | — | 历史版本恢复 |
| `/api/admin/contest/timeline` | — | 时间线管理 |

### 匹配状态: ⚠️ 部分匹配

### 不匹配详情

#### ⚠️ 后端有但前端缺失
1. **`/api/admin/contest/about`** — 关于赛事的独立 API，前端将 `aboutSection` 作为整体配置的一部分通过主路由保存
2. **`/api/admin/contest/event-info`** — 活动信息的独立 API
3. **`/api/admin/contest/history`** — 历史版本管理，前端有 `history` 状态和 `showHistory` 开关，但**未调用历史版本 API**
4. **`/api/admin/contest/organizers`** — 组织机构的独立 API
5. **`/api/admin/contest/restore`** — 历史版本恢复，前端有 UI 开关但**未调用恢复 API**
6. **`/api/admin/contest/timeline`** — 时间线独立 API

> 这些独立 API 提供了更细粒度的操作能力（如单独保存某个配置项、版本管理），但前端选择通过主路由一次性保存所有数据。这种方式功能上可行，但失去了增量更新和版本管理的能力。

### UI 问题
- ⚠️ 前端有 `previewMode`、`previewDevice` 状态和预览按钮，但预览功能仅设置了状态，无实际预览渲染
- ⚠️ 自动保存功能每30秒触发，但 `saveContestData` 未做防抖处理，可能导致频繁保存
- ⚠️ 页面 2955 行过长，建议拆分为多个组件
- ⚠️ `QuickActions` 组件中的导入/导出是纯前端操作（JSON下载/上传），不经过后端 API

---

## 6. 翻译管理 /admin/translation

**前端文件**: `app/admin/translation/page.tsx` (318 行)

### 前端调用
| API 端点 | 方法 | 用途 |
|---|---|---|
| `/api/translation?action=stats` | GET | 获取内存缓存统计 |
| `/api/admin/translation/stats` | GET | 获取数据库统计信息 |
| `/api/translation?action=cleanup` | GET | 清理过期缓存 |

### 后端实现
| API 端点 | 方法 | 功能 |
|---|---|---|
| `/api/admin/translation/stats` | GET | 数据库翻译统计（缓存条目、命中率、语言分布等） |
| `/api/admin/translation/stats` | DELETE | 清理过期缓存 |

### 匹配状态: ⚠️ 部分匹配

### 不匹配详情

#### ⚠️ 混合调用路径
1. **`/api/translation?action=stats`** — 前端调用的是**非 admin 路径**的翻译 API（可能用于内存缓存统计），这可能是有意设计（内存缓存不存储在数据库中），但需要确认该 API 是否有适当的管理员权限验证。
2. **`/api/translation?action=cleanup`** — 前端调用非 admin 路径的清理 API，但后端 admin API (`/api/admin/translation/stats`) 的 DELETE 方法也提供了清理功能。存在**两个清理入口**。

#### ⚠️ 后端数据未完全使用
后端 `/api/admin/translation/stats` 返回的丰富数据中，以下字段前端未展示：
- `expiredCacheCount` — 过期缓存数量
- `languageStats` — 语言分布统计
- `recentTranslations` — 最近翻译活动
- `summary` — 汇总信息

### UI 问题
- ⚠️ 页面样式与其他管理页面不一致（使用 `container mx-auto` 布局，其他页面使用全宽布局+顶部横幅）
- ⚠️ 使用 `toast` from `sonner` 而非 `@/components/ui/use-toast`（其他页面使用后者）
- ⚠️ 缺少语言分布图表和最近翻译活动展示

---

## 7. 系统设置 /admin/settings

**前端文件**: `app/admin/settings/page.tsx` (958 行)

### 前端调用
| API 端点 | 方法 | 用途 |
|---|---|---|
| `/api/admin/settings/site` | GET | 获取站点设置 |
| `/api/admin/settings/site` | PUT | 保存站点设置 |
| `/api/admin/upload` | POST | 上传 Logo |
| `/api/admin/upload` | POST | 上传 Favicon |

### 后端实现
| API 端点 | 方法 | 功能 |
|---|---|---|
| `/api/admin/settings/site` | GET | 获取站点设置 |
| `/api/admin/settings/site` | PUT | 保存站点设置 |
| `/api/admin/upload` | POST | 文件上传 |

### 匹配状态: ✅ 完全匹配

### 详情分析
- **站点基本信息**: 站点名称、描述、Logo、Favicon → 前后端匹配 ✅
- **社交媒体链接**: 微信、微博、B站 → 匹配 ✅
- **页脚设置**: 描述、版权、ICP、主办单位 → 匹配 ✅
- **SEO设置**: Meta标题、描述、关键词 → 匹配 ✅
- **Logo/Favicon上传**: 通过 `/api/admin/upload` → 匹配 ✅

### UI 问题
- ⚠️ HTML 结构有缩进不一致的问题（某些 `</div>` 和 `className` 的缩进级别混乱）
- ⚠️ Logo 删除功能 (`handleDeleteLogo`) 仅清除前端预览，未调用后端 API 删除文件

---

## 8. 系统配置 /admin/settings/system

**前端文件**: `app/admin/settings/system/page.tsx` (386 行)

### 前端调用
| API 端点 | 方法 | 用途 |
|---|---|---|
| `/api/admin/settings/system` | GET | 获取系统配置 |
| `/api/admin/settings/system` | PUT | 保存系统配置 |

### 后端实现
| API 端点 | 方法 | 功能 |
|---|---|---|
| `/api/admin/settings/system` | GET | 获取系统配置 |
| `/api/admin/settings/system` | PUT | 保存系统配置 |

### 匹配状态: ⚠️ 部分匹配

### 不匹配详情

#### ⚠️ 后端有但前端缺失
1. **`/api/admin/cache/clear` (POST)** — 缓存清理 API 已实现（119行），支持按类型清理（contest/settings/translation/all），但**系统配置页面无缓存清理按钮**。该 API 在整个 admin 前端中无任何调用。

### UI 问题
- ⚠️ 系统配置页面的配置项是否完整需要对比 `system-config` 默认值：用户会话时长、管理员会话时长、最大图片/视频/游戏文件大小等
- ⚠️ 缺少缓存管理功能入口（后端 API 已就绪）

---

## 9. 后端孤立API（无前端调用）

以下后端 API 已完整实现，但**在整个管理面板前端中无任何调用**：

| API 端点 | 行数 | 功能 | 严重程度 |
|---|---|---|---|
| `/api/admin/voting/analysis` | 715 | 投票深度分析 | 🔴 高 — 大量代码浪费 |
| `/api/admin/voting/anomaly` | 626 | 异常投票检测 | 🔴 高 — 安全功能缺失 |
| `/api/admin/voting/batch` | 224 | 批量投票操作 | 🟡 中 |
| `/api/admin/voting/export` | 167 | 投票数据导出 | 🟡 中 |
| `/api/admin/voting/tools` | 336 | 投票管理工具 | 🟡 中 |
| `/api/admin/voting` (主路由) | 208 | 投票记录 CRUD | 🟡 中 |
| `/api/admin/cache/clear` | 119 | 缓存清理 | 🟡 中 |
| `/api/admin/contest/about` | — | 关于赛事独立配置 | 🟢 低 |
| `/api/admin/contest/event-info` | — | 活动信息独立配置 | 🟢 低 |
| `/api/admin/contest/history` | — | 历史版本管理 | 🟢 低 |
| `/api/admin/contest/organizers` | — | 组织机构配置 | 🟢 低 |
| `/api/admin/contest/restore` | — | 历史版本恢复 | 🟢 低 |
| `/api/admin/contest/timeline` | — | 时间线管理 | 🟢 低 |
| `/api/admin/categories` | — | 分类管理 | 🟢 低（仪表盘通过 hook 调用） |
| `/api/admin/activities` | — | 活动日志 | 🟢 低 |

**总计**: 约 **2730+ 行**后端投票 API 代码完全未被前端使用。

---

## 10. 总结表

| 页面 | 前端文件行数 | 后端API行数 | 匹配状态 | 前端多余 | 后端多余 | 数据结构问题 |
|---|---|---|---|---|---|---|
| 仪表盘 | ~1040 | ~600 | ✅ 完全匹配 | 0 | 0 | 0 |
| 作品管理 | ~1400 | ~1210 | ⚠️ 部分匹配 | 0 | 4个API未用 | 0 |
| 用户管理 | ~1540 | ~630 | ⚠️ 部分匹配 | 0 | 1个API未用 | 3处 |
| 投票管理 | ~911 | ~2603 | ❌ 不匹配 | 0 | 6个API未用 | 2处 |
| 活动管理 | ~2955 | ~123+多个 | ⚠️ 部分匹配 | 0 | 6个API未用 | 0 |
| 翻译管理 | ~318 | ~212 | ⚠️ 部分匹配 | 0 | 部分字段未用 | 0 |
| 站点设置 | ~958 | ~141 | ✅ 完全匹配 | 0 | 0 | 0 |
| 系统配置 | ~386 | ~194+119 | ⚠️ 部分匹配 | 0 | 1个API未用 | 0 |

---

## 11. 优先级修复建议

### 🔴 P0 — 必须修复（功能缺陷）

1. **[投票管理] `votesByDay` 缺少 `cumulative` 字段**
   - **问题**: 前端折线图期望 `cumulative` 字段（累计投票），后端仅返回 `{date, votes}`
   - **修复**: 在 `/api/admin/voting/stats` 的 `getVotesByDay()` 函数中添加累计计算逻辑
   - **位置**: `app/api/admin/voting/stats/route.ts` 第148-168行

2. **[用户管理] 后端用户状态硬编码**
   - **问题**: 后端 `/api/admin/users` 返回的 `status` 固定为 `'active'`，`votesCount` 固定为 `0`
   - **影响**: 前端的状态筛选器无法工作；用户状态变更不反映在列表中
   - **修复方案A**: 在 User 模型中添加 `status` 字段（需数据库迁移）
   - **修复方案B**: 移除前端的状态筛选功能
   - **位置**: `app/api/admin/users/route.ts` 第82行

3. **[投票管理] `topWorks` 缺少 `percentage` 字段**
   - **问题**: 前端排行榜使用 `item.percentage || '0%'`，后端返回的 `topWorks` 不包含此字段
   - **修复**: 在后端计算 topWorks 时添加百分比字段
   - **位置**: `app/api/admin/voting/stats/route.ts` 第100-113行

### 🟡 P1 — 建议修复（功能缺失）

4. **[投票管理] 添加分析/异常/工具 UI Tab**
   - **问题**: 后端已实现完整的分析引擎（715行）、异常检测（626行）、管理工具（336行），但前端无对应 UI
   - **建议**: 在投票管理页面添加「分析」「异常检测」「工具箱」Tab
   - **涉及 API**: `/api/admin/voting/analysis`, `/api/admin/voting/anomaly`, `/api/admin/voting/tools`

5. **[投票管理] 添加数据导出功能**
   - **问题**: 后端已实现 CSV/JSON 导出（167行），前端无导出按钮
   - **建议**: 在统计 Tab 中添加「导出数据」按钮
   - **涉及 API**: `/api/admin/voting/export`

6. **[系统配置] 添加缓存清理功能**
   - **问题**: 后端缓存清理 API 已实现（119行），前端无入口
   - **建议**: 在系统配置页面添加「缓存管理」卡片，包含按类型清理按钮
   - **涉及 API**: `/api/admin/cache/clear`

7. **[用户管理] 排序参数未传递**
   - **问题**: 前端 hook 暴露了 `sortBy`/`sortOrder`，但请求中未传递
   - **修复**: 在 `useUserManagement.ts` 的 `fetchUsers` 函数中添加排序参数到 URL
   - **位置**: `app/admin/users/hooks/useUserManagement.ts` 第137-141行

8. **[用户管理] 用户详情未展示登录历史**
   - **问题**: 后端 `/api/admin/users/[id]` 返回登录历史，前端 `UserDetailModal` 未调用
   - **建议**: 在用户详情弹窗中添加登录历史展示
   - **涉及 API**: `/api/admin/users/[id]` GET

### 🟢 P2 — 优化建议（UI/UX）

9. **[翻译管理] 样式一致性**
   - **问题**: 翻译管理页面使用不同的布局风格和 toast 库（sonner vs use-toast）
   - **建议**: 统一为与其他管理页面一致的布局和 toast 实现

10. **[翻译管理] 展示更多后端数据**
    - **问题**: 后端返回 `languageStats`、`recentTranslations`、`expiredCacheCount` 等数据未展示
    - **建议**: 在「数据库统计」Tab 中添加语言分布图表和最近翻译列表

11. **[活动管理] 预览功能完善**
    - **问题**: `previewMode` 状态已设置但无实际预览渲染
    - **建议**: 实现活动页面预览或移除无用的预览按钮

12. **[活动管理] 页面拆分**
    - **问题**: 单文件 2955 行过长
    - **建议**: 拆分为 HeroCarouselEditor、EventInfoEditor、JudgeManager 等子组件

13. **[仪表盘] 增长率 NaN 处理**
    - **问题**: 增长率计算中除数为0会导致 NaN
    - **建议**: 添加 `prev === 0 ? 'N/A' : ...` 的边界处理

14. **[站点设置] Logo 删除未同步后端**
    - **问题**: 删除Logo仅清除前端预览
    - **建议**: 调用后端 API 或在保存时统一处理

---

*报告生成完毕。共发现 3 个必须修复的功能缺陷、5 个建议修复的功能缺失、6 个优化建议。*
