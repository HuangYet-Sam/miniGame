# Mini Game PLUS 用户视角功能完整性审查报告

**审查日期**: 2026-05-18  
**审查方法**: 从用户角度逐流程核对前后端对应关系、数据流转、权限控制、流程闭环  
**审查范围**: 4大功能域（认证/作品/投票/管理后台），覆盖全部 68 个 API + 18 个页面

---

## 📊 总览评分

| 功能域 | 完整性评分 | 关键问题数 | 阻断问题数 |
|--------|-----------|-----------|-----------|
| 用户认证与个人中心 | 58/100 | 12 | 3 🔴 |
| 作品管理与展示 | 62/100 | 13 | 4 🔴 |
| 投票系统 | 55/100 | 16 | 5 🔴 |
| 管理后台 | 52/100 | 14 | 6 🔴 |

---

## 🔴 阻断级问题汇总（必须修复，否则功能不可用或存在安全漏洞）

### 安全类（权限漏洞）

| 编号 | 问题 | 影响 | 位置 |
|------|------|------|------|
| SEC-01 | `/api/admin/contest` 完全无认证 | 未登录用户可读取/修改比赛配置 | contest/route.ts |
| SEC-02 | `/api/admin/users` GET/POST 无 admin 角色验证 | 任何登录用户可获取用户列表和创建用户 | users/route.ts |
| SEC-03 | `/api/admin/upload` 无 admin 角色验证 | 任何登录用户可上传文件 | admin/upload/route.ts |
| SEC-04 | `/api/admin/users/[id]/works` 无 admin 角色验证 | 任何登录用户可查看他人作品 | users/[id]/works/route.ts |
| SEC-05 | `/api/admin/translation/stats` 无 admin 角色验证 | 翻译统计数据泄露 | translation/stats/route.ts |
| SEC-06 | `PUT/DELETE /api/works/[id]` 权限检查被注释 | 任何人可编辑/删除任何作品 | works/[id]/route.ts:106-129 |
| SEC-07 | 多个 `/api/admin/works/*` API 仅验证登录 | 普通用户可执行审核操作 | pending/review/batch/reviews |
| SEC-08 | 个人中心 API 认证方式与前端不匹配 | 个人中心全部功能不可用 | users/profile|avatar|password |
| SEC-09 | avatar/password API 直接 base64 解码 JWT | 任意用户可伪造身份 | users/avatar|password route.ts |

### 功能类（流程断裂）

| 编号 | 问题 | 影响 | 位置 |
|------|------|------|------|
| FUNC-01 | 无独立作品详情页 | 无法分享作品URL、无SEO | 缺少 app/works/[id]/page.tsx |
| FUNC-02 | `allowMultipleVotes=true` 与唯一约束冲突 | 多次投票功能完全不可用 | schema.prisma + vote/route.ts |
| FUNC-03 | 投票状态 API 硬编码 maxVotesPerDay=10 | 管理员修改限额后前端状态不准 | vote/status/route.ts:40 |
| FUNC-04 | 投票限制维度前后端不一致 | requireLogin 时状态查询错误 | vote/status vs vote/route |
| FUNC-05 | 用户无法查看自己投了哪些作品 | 投票体验缺失 | 缺少 /api/vote/my-votes |

---

## ⚠️ 中等问题汇总（功能不完善但可用）

### 认证与个人中心域

| 编号 | 问题 | 建议 |
|------|------|------|
| AUTH-01 | `/profile` 路由无 middleware 保护 | matcher 中添加 `/profile/:path*` |
| AUTH-02 | 修改密码后不强制重新登录 | 成功后调用 signOut() |
| AUTH-03 | 资料更新后 NextAuth session 不同步 | 使用 update() 刷新 session |
| AUTH-04 | 头像上传目录未自动创建 | writeFile 前 mkdir -p |
| AUTH-05 | 忘记密码链接指向不存在的页面 | 实现页面或隐藏链接 |
| AUTH-06 | 两套独立登录 API 共存 | 确认并移除死代码 |
| AUTH-07 | `/api/users` GET 无权限控制 | 添加 admin 角色检查 |
| AUTH-08 | 前端缺少密码长度/邮箱格式校验 | 添加前端校验 |

### 作品管理域

| 编号 | 问题 | 建议 |
|------|------|------|
| WORK-01 | 浏览/试玩计数无防刷机制 | IP+workId 每天去重 |
| WORK-02 | tech/thirdPartyResources/aiResources 前台不展示 | WorkCard 中添加展示 |
| WORK-03 | PastWorksGallery 加载更多效率低 | 改为增量 offset |
| WORK-04 | 新建/编辑页云盘类型值不一致 | 统一 CLOUD_TYPES |

### 投票系统域

| 编号 | 问题 | 建议 |
|------|------|------|
| VOTE-01 | Work.votes 冗余字段无一致性校验 | 添加管理员工具 |
| VOTE-02 | 投票设置 API 有5分钟浏览器缓存 | 缩短或改为 no-cache |
| VOTE-03 | IP 获取方式可伪造 | 只取可信代理最后一跳 |
| VOTE-04 | 投票统计区域数据是假数据 | 标注为示例或实现真实数据 |
| VOTE-05 | 全局投票状态缓存策略问题 | 刷新页面时重新请求 |

### 管理后台域

| 编号 | 问题 | 建议 |
|------|------|------|
| ADMIN-01 | 翻译管理导航入口被注释 | 取消注释 |
| ADMIN-02 | 用户 status 字段前后端不一致 | 统一返回真实状态 |
| ADMIN-03 | 仪表盘系统状态硬编码 | 对接 /api/health |
| ADMIN-04 | 后台上传缺少病毒扫描 | 复用 scanFile |
| ADMIN-05 | 权限验证方式不统一(3种) | 统一使用 requireAdmin() |
| ADMIN-06 | 投票管理用 alert() 非 toast | 改用 sonner |

---

## ✅ 流程闭环检查汇总

| 用户流程 | 闭环状态 | 说明 |
|---------|---------|------|
| 注册→自动登录→首页 | ⚠️ 部分闭环 | 自动登录失败不引导手动登录 |
| 登录→鉴权→跳转 | ✅ 基本闭环 | 但有两套登录API共存 |
| 个人中心资料/头像/密码 | ❌ 不闭环 | API认证方式不匹配，功能不可用 |
| 登出 | ⚠️ 部分闭环 | 未调用服务端清除API |
| 浏览作品列表 | ✅ 闭环 | 筛选/分页/搜索前后端对应 |
| 查看作品详情 | ❌ 缺失 | 无独立详情页 |
| 提交作品 | ✅ 闭环 | 文件上传+表单+状态完整 |
| 编辑/删除作品 | ❌ 不闭环 | 权限检查被注释 |
| 管理员审核作品 | ⚠️ 部分闭环 | 多个API缺少admin验证 |
| 投票 | ⚠️ 部分闭环 | 状态查询不一致 |
| 查看投票历史 | ❌ 缺失 | 无API无UI |
| 管理员投票设置 | ✅ 闭环 | 但有缓存延迟 |
| 管理员用户管理 | ✅ 基本闭环 | status字段不一致 |
| 管理员比赛配置 | ⚠️ 闭环但无权限验证 | 任何人可修改 |
| 管理员站点设置 | ✅ 闭环 | 前台读取路径待验证 |

---

## 📋 修复优先级建议

### 第一批：阻断级安全漏洞（SEC-01 ~ SEC-09）
> 预估工时: 8h | 影响: 9个安全漏洞

1. 为所有 `/api/admin/*` 路由添加统一的 admin 角色验证
2. 恢复 `/api/works/[id]` 的 PUT/DELETE 权限验证
3. 修复个人中心 API 的认证方式，改用 NextAuth session
4. 修复 JWT 解码漏洞，使用 verifyJwtToken()

### 第二批：功能断裂修复（FUNC-01 ~ FUNC-05）
> 预估工时: 12h | 影响: 5个核心流程

1. 创建独立作品详情页
2. 修复投票状态API硬编码和维度不一致
3. 解决 allowMultipleVotes 与唯一约束冲突
4. 新增投票历史查询API
5. 添加 /profile 路由保护

### 第三批：体验优化（AUTH/WORK/VOTE/ADMIN 中等问题）
> 预估工时: 8h | 影响: 用户体验

1. 取消翻译管理导航注释
2. 统一权限验证方式
3. 修复密码修改后强制登出
4. 添加浏览/试玩防刷
5. 修复前后端数据不一致项

---

> **总结**: 系统的功能框架设计完整（68个API覆盖全部业务场景），但实现层面存在较多"有壳无瓤"的问题——API存在但权限验证缺失、前端表单存在但后端认证方式不匹配、配置选项存在但与数据库约束冲突。这些问题反映了开发过程中前后端协作不够紧密，需要系统性地逐一修复。
