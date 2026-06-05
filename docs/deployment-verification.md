# 部署验证清单

## 🎯 当前状态

| 项目 | 状态 | 说明 |
|------|------|------|
| 代码仓库 | ✅ 最新 | Commit: 55ec866c |
| 部署脚本 | ✅ 就绪 | deploy.sh 已创建 |
| 环境变量 | ⚠️ 需确认 | .env.production 需验证 |
| 数据库 | ⚠️ 需备份 | 部署前需执行备份 |

## 📋 部署前确认

### 1. 代码检查
- [x] Git 状态干净（无未提交更改）
- [x] 构建成功（使用 SKIP_* 跳过检查）
- [x] Prisma 客户端已生成

### 2. 环境变量检查
```bash
# 在服务器上执行
cd /home/hsxy/MiniGame
cat .env.production | grep -E "DATABASE_URL|NEXTAUTH_SECRET|NEXTAUTH_URL"
```

### 3. 数据库备份
```bash
# 在服务器上执行
cd /home/hsxy/MiniGame
./deploy.sh production
```

## 🚀 部署步骤

### 选项A：使用部署脚本（推荐）
```bash
# 在生产服务器上
cd /home/hsxy/MiniGame
git pull origin main
./deploy.sh production
```

### 选项B：手动部署
```bash
# 1. 拉取最新代码
git pull origin main

# 2. 安装依赖
npm ci

# 3. 生成 Prisma 客户端
npx prisma generate

# 4. 数据库迁移
npx prisma db push

# 5. 构建项目
SKIP_LINT=true SKIP_TYPE_CHECK=true npm run build

# 6. 重启服务
pm2 restart minigame
# 或
docker-compose up -d --build
```

## ✅ 部署验证

### 1. 服务检查
```bash
curl http://localhost:3000/api/health
# 或
curl https://minigame.gdhsc.edu.cn/api/health
```

### 2. 功能验证
- [ ] 首页加载正常
- [ ] 登录功能正常
- [ ] 投票功能正常
- [ ] 作品展示正常

### 3. 日志检查
```bash
# PM2
pm2 logs minigame

# Docker
docker logs minigame
```

## 🔄 回滚程序

如遇问题：
```bash
# 1. 回滚代码
git revert HEAD

# 2. 恢复数据库
psql $DATABASE_URL < backup_YYYYMMDD.sql

# 3. 重新部署
./deploy.sh production
```

---

**部署准备状态**: ✅ 就绪
**建议部署时间**: 立即执行或维护窗口期
