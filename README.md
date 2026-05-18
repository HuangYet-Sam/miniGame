# Mini Game PLUS 游戏开发比赛展示平台

![Mini Game PLUS Logo](public/icon.svg)

## 项目概述

Mini Game PLUS 是一个专为游戏开发比赛/活动设计的展示平台，提供了完整的活动宣传、作品展示、投票评比等功能。该平台采用现代化的 UI 设计和交互体验，帮助组织者更好地推广活动，参赛者更便捷地参与和展示作品，观众更直观地了解和参与投票。

## 主要功能特点

1. **响应式设计**：适配各种设备尺寸，提供最佳用户体验
2. **活动宣传**：
   - 动态轮播的英雄区展示
   - 活动信息概览
   - 倒计时功能
   - 促销横幅通知
3. **参赛者展示**：
   - 参赛作品展示
   - 参赛团队/个人信息
   - 历届优秀作品展示
4. **评审与投票**：
   - 线上投票系统
   - 实时排行榜
   - 评委介绍
5. **组织方信息**：
   - 组织者简介
   - 合作伙伴展示
6. **界面交互**：
   - 平滑滚动
   - 悬浮动作按钮
   - 回到顶部按钮
   - 动态导航
7. **管理后台**：
   - 作品审核系统
   - 用户管理
   - 数据统计分析
   - 投票监控
   - 内容管理
8. **自动翻译系统**：
   - 基于腾讯云翻译API的中英双语支持
   - 智能缓存机制减少API调用
   - 后台内容更新时自动翻译
   - 翻译管理和统计功能

## 技术栈

- **前端框架**：Next.js 15.2.6 (React 19.2.1)
- **样式解决方案**：TailwindCSS
- **UI 组件库**：Radix UI
- **工具库**：
  - date-fns：日期处理
  - lucide-react：图标
  - embla-carousel-react：轮播图
  - recharts：数据可视化
  - react-hook-form：表单处理
  - zod：数据验证
  - next-themes：主题切换
- **后端**：Next.js API Routes
- **数据库**：MySQL + Prisma ORM
- **认证**：NextAuth.js + JWT
- **实时通信**：Server-Sent Events (SSE)
- **国际化**：腾讯云翻译API + 智能缓存
- **开发工具**：TypeScript、ESLint

## 安装与运行

### 前提条件
- Node.js 18+ 
- pnpm (推荐)或npm/yarn
- MySQL 数据库
- Docker 和 Docker Compose (用于生产部署)

### 开发环境安装

1. 克隆项目到本地
   ```bash
   git clone https://github.com/yourusername/miniGame.git
   cd miniGame
   ```

2. 安装依赖
   ```bash
   pnpm install
   ```

3. 配置环境变量
   复制 `.env.example` 为 `.env.local` 并填写相应配置：
   ```
   DATABASE_URL="mysql://user:password@localhost:3306/minigame"
   NEXTAUTH_SECRET="your-secret-key"
   NEXTAUTH_URL="http://localhost:3000"
   # 腾讯云翻译API配置（可选，用于自动翻译功能）
   TENCENT_SECRET_ID="your-tencent-secret-id"
   TENCENT_SECRET_KEY="your-tencent-secret-key"
   ```

4. 初始化数据库
   ```bash
   pnpm prisma db push
   pnpm seed
   ```

5. 创建管理员账户
   ```bash
   node scripts/create-admin.js
   ```

6. 运行开发服务器
   ```bash
   pnpm dev
   ```

7. 构建生产版本
   ```bash
   pnpm build
   ```

8. 运行生产版本
   ```bash
   pnpm start
   ```



### 使用Docker Compose进行部署

```bash
# 克隆仓库到服务器
git clone https://github.com/yourusername/miniGame.git /path/to/miniGame

# 进入项目目录
cd /path/to/miniGame

# 配置环境变量
cp .env.example .env
# 编辑.env文件填写相应配置

# 启动应用
docker-compose up -d
```

详细部署步骤请参考 [production-deployment-guide.md](production-deployment-guide.md)

## 项目结构

```
miniGame/
├── app/                   # 主应用目录
│   ├── api/               # API路由
│   ├── components/        # 页面组件
│   └── [locale]/          # 国际化路由
├── components/            # 通用UI组件
│   ├── auth/              # 认证相关组件
│   ├── ui/                # 基础UI组件
│   └── works/             # 作品相关组件
├── hooks/                 # 自定义React钩子
├── lib/                   # 工具函数和库
│   └── i18n/              # 国际化相关
├── prisma/                # Prisma模型和迁移
├── public/                # 静态资源
│   ├── images/            # 图片资源
│   ├── videos/            # 视频资源
│   └── games/             # 游戏文件
├── scripts/               # 脚本文件
├── styles/                # 样式相关文件
└── docker-compose.yml     # Docker部署配置
```

## 自动翻译功能

本项目集成了基于腾讯云翻译API的自动翻译系统，支持中英双语国际化。

### 功能特性

- **自动触发翻译**：后台内容更新时自动翻译
- **智能缓存机制**：内存+数据库双重缓存，减少API调用
- **支持多种内容类型**：作品、用户、评论、系统配置等
- **API限流控制**：避免超出腾讯云API配额
- **管理后台**：翻译统计、缓存管理、配置监控

### 配置说明

1. 在 `.env.local` 中配置腾讯云API密钥：
   ```env
   TENCENT_SECRET_ID=your_secret_id
   TENCENT_SECRET_KEY=your_secret_key
   ```

2. 运行数据库迁移添加翻译缓存表：
   ```bash
   # 手动执行SQL（如果自动迁移失败）
   mysql -u username -p database_name < prisma/migrations/add_translation_cache.sql
   ```



### 使用方法

#### 自动翻译（推荐）
系统已集成Prisma中间件，创建或更新内容时自动翻译：

```typescript
// 创建作品时自动触发翻译
const work = await prisma.work.create({
  data: {
    title: '我的游戏作品',
    description: '这是一个很棒的游戏'
  }
});
// 系统会自动翻译 title 和 description 字段
```

#### 手动翻译API
```typescript
// 翻译单个文本
const response = await fetch('/api/translation', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    type: 'text',
    data: '你好世界',
    sourceLocale: 'zh',
    targetLocale: 'en'
  })
});
```

#### 管理后台
访问 `/admin/translation` 查看：
- 缓存统计信息
- 支持的模型配置
- 翻译使用情况
- 缓存管理功能

### 详细文档

完整的使用指南请参考：[自动翻译功能使用指南](docs/auto-translation-guide.md)





## 贡献指南

欢迎提交PR或Issue来改进项目。提交前请确保：

1. 代码符合项目风格和TypeScript类型检查
2. 更新相关文档

## 许可证

[MIT](LICENSE)

## 联系方式

如有任何问题或建议，请联系项目维护者：

- 邮箱：admin@example.com
- 网站：https://minigame.example.com

## 致谢

感谢所有为本项目做出贡献的开发者和设计师。特别感谢以下开源项目：

- Next.js
- TailwindCSS
- Radix UI
- Prisma
- NextAuth.js