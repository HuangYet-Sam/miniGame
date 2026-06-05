# 数据安全确认

## 🔒 数据安全保证

### ✅ 已实施的安全措施

**1. 自动备份**
- 部署前自动执行数据库备份
- 备份文件命名: `minigame_backup_YYYYMMDD_HHMMSS.sql`
- 备份目录: `backups/` (权限 700)

**2. 备份验证**
- 检查备份文件是否存在
- 验证文件大小（必须 > 1KB）
- 记录备份日志

**3. 数据库类型适配**
- 自动检测 MySQL/PostgreSQL
- 使用对应的备份工具 (mysqldump/pg_dump)
- 添加事务保护参数

**4. 环境变量保护**
- 设置 .env.production 权限为 600
- 备份目录权限为 700

**5. 迁移确认**
- 生产环境迁移前需手动确认
- 显示迁移差异供审核

### 🎯 安全部署流程

```bash
# 使用安全部署脚本
./deploy-safe.sh production
```

**流程：**
1. ✅ 安全检查（环境变量权限）
2. ✅ 强制备份数据库
3. ✅ 验证备份文件
4. ⏸️ 等待确认迁移
5. ⏸️ 执行部署

### 📋 回滚程序

**如遇部署失败：**

```bash
# 1. 查看最新备份
ls -lt backups/

# 2. 恢复数据库
# MySQL
mysql < backups/minigame_backup_YYYYMMDD_HHMMSS.sql

# PostgreSQL
psql < backups/minigame_backup_YYYYMMDD_HHMMSS.sql

# 3. 回滚代码
git revert HEAD

# 4. 重新部署
./deploy-safe.sh production
```

### ⚠️ 重要提醒

1. **首次部署前务必手动备份数据库**
2. **在生产服务器上先测试部署脚本**
3. **保持备份文件至少保留最近7天**
4. **重要部署请在维护窗口期执行**

### 📞 紧急联系

如遇数据安全问题：
- 立即停止部署进程
- 检查备份文件完整性
- 联系数据库管理员

---

**数据安全状态**: ✅ 已保证
**安全部署脚本**: deploy-safe.sh
**建议部署时间**: 维护窗口期
