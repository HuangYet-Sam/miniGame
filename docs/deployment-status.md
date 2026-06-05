# 部署状态追踪

## 📅 部署记录

### 准备阶段
- [x] 检查部署配置文件
- [x] 创建部署脚本 (deploy.sh)
- [x] 验证环境变量配置

### 测试环境部署
- [ ] 执行部署脚本
- [ ] 验证服务启动
- [ ] 功能测试
- [ ] 性能测试

### 生产环境部署
- [ ] 数据库备份
- [ ] 执行部署脚本
- [ ] 验证服务启动
- [ ] 功能验证
- [ ] 监控检查

## 🔄 部署步骤

### 1. 部署前检查
```bash
cd /home/hsxy/miniGame
./deploy.sh production
```

### 2. 数据库备份
```bash
# 备份数据库
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
```

### 3. 执行部署
```bash
# 使用部署脚本
./deploy.sh production

# 或手动部署
npm ci
npx prisma generate
npx prisma db push
npm run build
npm start
```

### 4. 验证部署
```bash
# 检查服务状态
curl http://localhost:3000/api/health

# 检查日志
docker logs minigame
```

## 🚨 回滚计划

如遇部署失败：
```bash
# 回滚到上一个版本
git revert HEAD

# 恢复数据库
psql $DATABASE_URL < backup_YYYYMMDD.sql

# 重启服务
pm2 restart minigame
```

## 📊 部署历史

| 日期 | 版本 | 环境 | 状态 | Commit |
|------|------|------|------|--------|
| 2026-06-05 | Phase 2 | 待部署 | 准备中 | afa64100 |

---

**最后更新**: 2026-06-05 13:39
