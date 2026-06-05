# 部署清单

## 📋 部署前检查

### 代码检查
- [x] TypeScript 类型检查
- [x] ESLint 检查
- [x] 翻译文件验证
- [x] Git 状态检查

### 功能检查
- [x] 投票登录验证
- [x] 翻译功能
- [x] 上传功能
- [x] 作品展示优化

### 环境变量检查
```bash
# 必需的环境变量
DATABASE_URL=
NEXTAUTH_SECRET=
NEXTAUTH_URL=

# 可选的环境变量
EMAIL_SERVER=
EMAIL_FROM=
```

## 🚀 部署步骤

### 1. 数据库备份
```bash
# 备份数据库
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql
```

### 2. 安装依赖
```bash
npm install
```

### 3. 数据库迁移
```bash
npx prisma db push
```

### 4. 构建项目
```bash
npm run build
```

### 5. 启动服务
```bash
npm start
```

## 🧪 部署验证

### 基础功能
- [ ] 首页加载正常
- [ ] 登录/登出功能正常
- [ ] 投票功能正常
- [ ] 作品展示正常

### 二期功能
- [ ] 投票需要登录验证
- [ ] 翻译键完整显示
- [ ] 上传功能正常
- [ ] 作品展示折叠功能

## 📝 回滚计划

如果部署失败：
```bash
# 1. 回滚代码
git revert <commit-hash>

# 2. 回滚数据库
psql $DATABASE_URL < backup_<timestamp>.sql

# 3. 重启服务
pm2 restart all
```

## 📞 紧急联系

- 技术负责人: [联系方式]
- 运维负责人: [联系方式]

---

**最后更新**: 2026-06-05
**版本**: 1.0
