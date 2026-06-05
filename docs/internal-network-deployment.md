# 内网服务器自动化部署方案

## 问题说明

服务器 IP `172.16.17.14` 为内网地址，GitHub Actions（外网）无法直接通过 SSH 连接。

## 可用方案

### 方案 1：定时轮询部署（推荐）

**原理**：服务器每 5 分钟检查一次 GitHub 是否有新提交，有则自动部署。

**设置方法**：
```bash
# 添加到 crontab
crontab -e

# 添加以下行（每5分钟检查一次）
*/5 * * * * /home/hsxy/miniGame/scripts/poll-deploy.sh >> /var/log/minigame-deploy.log 2>&1
```

**特点**：
- ✅ 无需外网访问
- ✅ 自动检测新提交
- ✅ 本地构建，无需拉取镜像
- ⚠️ 最多延迟 5 分钟

---

### 方案 2：Webhook + 本地服务器

**原理**：GitHub 推送时触发 Webhook，服务器运行接收服务执行部署。

**需要**：在服务器上运行一个 Webhook 接收服务（如 webhook-server 或自建）

**特点**：
- ✅ 实时响应
- ✅ 无需轮询
- ⚠️ 需要额外运行服务

---

### 方案 3：手动触发部署

**使用方法**：
```bash
cd /home/hsxy/miniGame
git pull origin main
./scripts/deploy.sh latest
```

**特点**：
- ✅ 完全控制
- ⚠️ 需要手动操作

---

## 推荐配置

### 快速启用（方案 1）

```bash
# 1. 测试部署脚本
cd /home/hsxy/miniGame
./scripts/poll-deploy.sh

# 2. 添加到 crontab
crontab -e
# 添加：*/5 * * * * /home/hsxy/miniGame/scripts/poll-deploy.sh >> /var/log/minigame-deploy.log 2>&1

# 3. 查看 crontab
crontab -l
```

### 查看部署日志

```bash
tail -f /var/log/minigame-deploy.log
```

---

## GitHub Actions 配置

由于内网限制，GitHub Actions 工作流已简化为通知模式：

```yaml
name: Deploy to Production
on:
  push:
    branches: [main]
jobs:
  notify:
    runs-on: ubuntu-latest
    steps:
      - run: echo "部署已触发，服务器将自动检测并部署"
```

这确保 GitHub 推送后会触发记录，但实际部署由服务器本地完成。
