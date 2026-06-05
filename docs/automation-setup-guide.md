# MiniGame 自动化部署配置指南

## 📋 目录

1. [方案概述](#方案概述)
2. [GitHub Secrets 配置](#github-secrets-配置)
3. [SSH 密钥配置](#ssh-密钥配置)
4. [服务器端配置](#服务器端配置)
5. [首次部署](#首次部署)
6. [日常使用](#日常使用)
7. [故障排查](#故障排查)

---

## 方案概述

本方案采用 **GitHub Actions + SSH 部署** 模式：

```
开发推代码 → GitHub Actions 构建 → 推送到 Registry → SSH 部署到服务器
```

### 优势

| 特性 | 说明 |
|------|------|
| **自动化** | 推送到 main 分支自动触发部署 |
| **可视化** | GitHub Actions 提供部署日志可视化 |
| **安全** | 使用 SSH 密钥 + Secrets 保护敏感信息 |
| **回滚** | 保留旧镜像，可快速回滚 |

---

## GitHub Secrets 配置

### 仓库 Secrets 设置

在 GitHub 仓库中设置以下 Secrets：

| Secret 名称 | 说明 | 示例值 |
|-------------|------|--------|
| `SERVER_HOST` | 服务器 IP 或域名 | `172.16.17.14` |
| `SERVER_USER` | SSH 登录用户名 | `hsxy` |
| `SERVER_PORT` | SSH 端口 | `22` |
| `SSH_PRIVATE_KEY` | SSH 私钥内容 | `-----BEGIN OPENSSH PRIVATE KEY-----...` |
| `DATABASE_URL` | 数据库连接字符串 | `mysql://...` |
| `NEXTAUTH_SECRET` | NextAuth 密钥 | 随机字符串 |

### 配置步骤

1. **打开 GitHub 仓库设置**
   ```
   仓库 → Settings → Secrets and variables → Actions
   ```

2. **添加 Repository secrets**
   点击 "New repository secret" 添加上述密钥

---

## SSH 密钥配置

### 在服务器端生成密钥对

```bash
# 在服务器上执行
ssh-keygen -t ed25519 -C "github-actions-deploy" -f ~/.ssh/github_actions
```

### 配置授权

```bash
# 将公钥添加到 authorized_keys
cat ~/.ssh/github_actions.pub >> ~/.ssh/authorized_keys

# 设置正确权限
chmod 700 ~/.ssh
chmod 600 ~/.ssh/github_actions
chmod 600 ~/.ssh/authorized_keys
```

### 获取私钥

```bash
# 复制私钥内容（包括 BEGIN 和 END 行）
cat ~/.ssh/github_actions
```

将输出的内容粘贴到 GitHub Secrets 的 `SSH_PRIVATE_KEY`

---

## 服务器端配置

### 配置 sudo 免密（可选）

如果需要 sudo 权限运行 docker：

```bash
# 编辑 sudoers
sudo visudo

# 添加以下行
github-actions ALL=(ALL) NOPASSWD: /usr/bin/docker, /usr/bin/docker-compose
```

### 配置 Git 访问

```bash
# 配置 GitHub 访问（如果使用私有仓库）
git config --global credential.helper store
```

---

## 首次部署

### 方式一：通过 GitHub Actions

1. **推送代码到 main 分支**
   ```bash
   git add .
   git commit -m "feat: 添加自动化部署配置"
   git push origin main
   ```

2. **查看部署进度**
   ```
   仓库 → Actions → 查看 workflow 运行状态
   ```

3. **验证部署**
   ```bash
   curl http://172.16.17.14:3000/api/health
   ```

### 方式二：手动部署

```bash
# 在服务器上执行
cd /home/hsxy/miniGame
./scripts/deploy.sh latest
```

---

## 日常使用

### 自动部署（推荐）

推送代码到 `main` 分支即可自动触发部署：

```bash
git push origin main
```

### 手动触发

在 GitHub 仓库中：
```
Actions → Deploy to Production → Run workflow
```

### 使用指定镜像

```bash
# 部署特定版本
./scripts/deploy.sh abc123def
```

### 跳过数据库备份

```bash
SKIP_BACKUP=true ./scripts/deploy.sh latest
```

---

## 故障排查

### 问题：SSH 连接失败

**检查清单：**
1. 确认服务器防火墙允许 SSH 端口
2. 验证 SSH 密钥是否正确添加
3. 检查服务器 SSH 服务状态：`systemctl status sshd`

### 问题：Docker 登录失败

**解决方案：**
```bash
# 在服务器上重新登录
echo $GITHUB_TOKEN | docker login ghcr.io -u username --password-stdin
```

### 问题：健康检查失败

**检查步骤：**
```bash
# 查看容器日志
docker logs minigame-app-1

# 检查容器状态
docker ps -a

# 手动执行健康检查
curl http://localhost:3000/api/health
```

### 问题：部署后功能异常

**回滚步骤：**
```bash
# 方法1: 使用 docker-compose
cd /home/hsxy/miniGame
docker-compose down
docker-compose up -d

# 方法2: 使用旧镜像
docker images | grep minigame
docker run -d --name minigame-app-1-backup <旧镜像ID>
```

---

## 监控与日志

### 查看部署历史

```bash
# GitHub Actions 日志
仓库 → Actions → 选择运行记录

# 服务器部署日志
tail -f /var/log/minigame-deploy.log
```

### 性能监控

```bash
# 容器资源使用
docker stats minigame-app-1

# 数据库连接数
docker exec minigame-db-1 mysql -e "SHOW PROCESSLIST;"
```

---

## 安全建议

1. **定期轮换密钥**
   - 每 90 天更新 SSH 密钥
   - 定期更新 GitHub Secrets

2. **限制 IP 访问**
   - 服务器防火墙只允许 GitHub IP 范围

3. **备份策略**
   - 每次部署前自动备份数据库
   - 保留 7 天内的备份

4. **监控告警**
   - 配置部署失败告警
   - 健康检查失败通知

---

## 下一步优化

- [ ] 添加蓝绿部署支持
- [ ] 配置 Slack/钉钉部署通知
- [ ] 集成性能测试到 CI 流程
- [ ] 添加自动化测试步骤
