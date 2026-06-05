# MiniGame Phase 2 Development Plan

**项目**: Mini Game PLUS 游戏开发比赛展示平台
**开发周期**: 2026年6月
**当前状态**: 进行中

---

## 📋 开发目标

二期开发主要针对现有功能进行优化和修复，重点解决用户反馈的问题，提升系统稳定性和用户体验。

---

## 🎯 需求列表

### 需求1: 投票登录验证防刷票 ✅ 已完成

**问题描述**:
投票机制未设置登录门槛，导致选手可以通过更换IP刷票。

**解决方案**:
- 游客可浏览项目，无需登录
- 投票需要邮箱登录验证
- 同一账号每天限制10票（可投给同一作品或多个作品）
- 每天零点重置投票数

**实现状态**: ✅ 已完成并测试通过

**技术实现**:
- 添加`isGuest`字段到`VoteRecord`表，区分游客投票和用户投票
- 更新投票API (`app/api/vote/route.ts`) 添加登录验证
- 前端组件 (`components/works/WorkCard.tsx`) 添加登录引导弹窗
- 数据迁移：176,409条历史投票标记为游客投票

**Git Commit**: `ea2add11`

---

### 需求3: 上传功能优化 ✅ 已完成

**问题描述**:
上传作品的后台页面遇到"权限不足，无法保存"的问题，导致多次上传失败。

**解决方案**:
1. 创建缺失的上传目录：
   - `/public/images/works/uploads`
   - `/public/videos/works/uploads`
   - `/public/games/uploads`

2. 增强错误处理和用户反馈：
   - 优化目录创建逻辑，添加权限检查
   - 改进错误消息，提供更具体的问题描述
   - 添加HTTP状态码区分错误类型（507空间不足、503服务不可用、504超时）
   - 增加错误日志记录

3. 优化用户体验：
   - 添加更详细的错误翻译键
   - 改进前端错误提示
   - 保持用户已上传内容，失败时不会丢失进度

**实现状态**: ✅ 已完成

**技术实现**:
- API优化：`app/api/works/upload/route.ts`
  - 目录创建时添加 `mode: 0o755` 权限
  - 增强错误处理逻辑，区分EACCES/ENOSPC/EMFILE等错误
  - 返回错误代码便于前端处理
- 翻译优化：`lib/i18n/locales/zh.ts`, `lib/i18n/locales/en.ts`
  - 新增4个错误翻译键：uploadDirectoryPermission, uploadDiskSpaceFull, uploadFileHandleLimit, uploadNetworkError

**Git Commit**: `096ca231`

---

### 需求4: 作品展示优化 ✅ 已完成

**问题描述**:
营销页的"作品展示"可显示的高度有限，只能展示出一行项目的高度，翻动很困难，且有种视野受限的感觉，不好翻页。

**需求描述**:
1. 考虑加宽可浏览的高度
2. 取消页面内部的小滑动条，改成折叠的形式
   - 默认只展示六个项目
   - 页面下方显示"点此可查看更多项目"

**评估结果**:

**问题定位**:
- 文件：`app/components/past-works-gallery.tsx`
- 问题区域：第312-351行（作品网格展示区）
- 当前实现：
  - 使用内部滚动：`overflow-y-auto max-h-[calc(100vh-300px)]`
  - 滚动条样式已优化但仍然存在
  - 默认显示6个，支持滚动加载更多

**技术评估**:
- 可行性：✅ 高度可行
- 风险：低风险，小改动
- 工作量：约1-2小时

**影响分析**:
- 仅影响 `past-works-gallery.tsx` 组件
- 不影响其他功能模块
- 不涉及数据库变更

**推荐方案**:
采用**折叠展开模式**：
- 默认显示前6个项目
- 底部显示"查看更多"按钮
- 点击按钮加载并显示更多项目
- 移除内部滚动条，使用自然页面滚动

**实施状态**: ✅ 已完成

**技术实现**:
- 移除内部滚动条和高度限制
- 添加 `isExpanded` 状态管理展开/收起
- 默认显示前6个项目，超过6个时显示"查看更多"按钮
- 点击展开显示全部作品，同时显示"收起"按钮
- 移除不再使用的 `handleScroll` 和 `loadMore` 函数

**新增翻译键**:
- `pastWorks.viewMore`: 查看更多作品
- `pastWorks.viewLess`: 收起作品列表
- `pastWorks.moreItems`: 个作品
- `pastWorks.totalWorks`: 总作品数
- `pastWorks.scrollToLoadMore`: 向下滚动加载更多

**Git Commit**: `cab419e1`, `e6093f0a`

---

### 需求2: 翻译功能优化 ✅ 已完成

**问题描述**:
1. 英文翻译有一些翻译不全的地方
2. 电脑端翻译键显示正常，但手机端会显示两次，重复显示

**解决方案**:
1. 修复了翻译文件缺失的问题：
   - 在 `lib/i18n/locales/en.ts` 中添加了11个缺失的翻译键
   - 在 `lib/i18n/locales/zh.ts` 中添加了5个缺失的翻译键
2. 验证了手机端翻译按钮问题（当前代码结构正确，移动端只有一个翻译按钮）

**实现状态**: ✅ 已完成并测试通过

**技术实现**:
- 添加到英文翻译的键：cloudTypeDescription, cloudTypePlaceholder, confirmSubmitCancel, confirmSubmitReview, coverImageRequirements, loadMore, removeTeamMember, submitReviewFailed, uploadCoverImage, uploadGameFile, uploadPromoVideo, videoRequirements
- 添加到中文翻译的键：teamMemberRequired, uploadFailed, gameSizeLimit, imageSizeLimit, videoSizeLimit

**Git Commit**: `318beb20`

---

## 📁 相关文件

### 已修改文件
- `prisma/schema.prisma` - 添加isGuest字段
- `app/api/vote/route.ts` - 投票API登录验证
- `components/works/WorkCard.tsx` - 登录引导
- `prisma/migrations/add_is_guest_to_vote_record.sql` - 数据库迁移

### 待修改文件
- `app/components/navigation.tsx` - 修复手机端重复按钮
- `lib/prisma.ts` - 可能需要重新启用翻译中间件
- `lib/i18n/locales/` - 可能需要补充翻译内容

---

## 🔧 当前配置

### 投票设置（已生效）
```json
{
  "requireLogin": true,
  "allowMultipleVotes": false,
  "maxVotesPerUser": 10,
  "startDate": "2026-06-05T10:46",
  "endDate": "2026-06-12T10:46"
}
```

### 数据库统计
- 总投票记录：176,409条
- 游客投票：176,409条（100%）
- 用户投票：0条（0%）- 新功能启用后

---

## 📝 待办事项

- [x] 完成需求2：翻译功能优化
  - [x] 修复手机端重复按钮（已验证：当前代码结构正确）
  - [x] 分析翻译不全的根本原因
  - [x] 实施翻译修复方案（已添加16个缺失的翻译键）
- [x] 完成需求3：上传功能优化
  - [x] 创建缺失的上传目录
  - [x] 增强错误处理和用户反馈
  - [x] 优化上传功能和页面交互
- [x] 完成需求4：作品展示优化
  - [x] 评估需求4
  - [x] 实施折叠展开模式
  - [x] 测试验证
- [ ] 收集其他潜在需求
- [ ] 完成二期开发验收测试
- [ ] 提交 Git Commit

---

## 📞 联系方式

如有问题或需要补充需求，请通过飞书联系。

---

**最后更新**: 2026-06-05
**文档版本**: 1.0
