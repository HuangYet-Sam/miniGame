# Webhook 自动部署配置指南

## 方案概述

由于服务器在内网（`172.16.17.14`），需要额外配置才能接收 GitHub Webhook。

## 方案选择

### 方案 A：ngrok 隧道（推荐用于测试）

**原理**：使用 ngrok 将内网端口暴露到公网。

**步骤**：

1. **安装 ngrok**
   ```bash
   # 下载 ngrok
   wget https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-amd64.zip
   unzip ngrok-v3-stable-linux-amd64.zip
   sudo mv ngrok /usr/local/bin/

   # 或使用 snap
   sudo snap install ngrok
   ```

2. **启动 ngrok 隧道**
   ```bash
   ngrok http 3001
   ```

3. **获取公网 URL**
   ngrok 会显示类似：
   ```
   Forwarding  https://abc123.ngrok.io -> http://localhost:3001
   ```

4. **配置 GitHub Webhook**
   - 仓库设置 → Webhooks → Add webhook
   - Payload URL: `https://abc123.ngrok.io/webhook`
   - Content type: `application/json`
   - 事件: `Push` events

---

### 方案 B：本地 Git 轮询（推荐用于生产）

**原理**：服务器定期检查 GitHub 是否有新提交。

**步骤**：

```bash
# 添加到 crontab（每5分钟检查一次）
(crontab -l 2>/dev/null; echo "*/5 * * * * /home/hsxy/miniGame/scripts/poll-deploy.sh >> /var/log/minigame-deploy.log 2>&1") | crontab -
```

---

## Webhook 服务器使用

### 手动启动（测试）

```bash
cd /home/hsxy/miniGame
node scripts/webhook-server.js
```

### 作为系统服务运行

```bash
# 复制服务文件
sudo cp /home/hsxy/miniGame/scripts/minigame-webhook.service /etc/systemd/system/

# 重载配置
sudo systemctl daemon-reload

# 启用并启动
sudo systemctl enable minigame-webhook
sudo systemctl start minigame-webhook

# 查看状态
sudo systemctl status minigame-webhook

# 查看日志
sudo journalctl -u minigame-webhook -f
```

---

## 测试 Webhook

### 本地测试

```bash
# 测试 webhook 服务器
curl -X POST http://localhost:3001/webhook \
  -H "Content-Type: application/json" \
  -H "X-GitHub-Event: push" \
  -d '{"ref":"refs/heads/main","after":"test123"}'
```

### 查看 Webhook 日志

```bash
# Webhook 服务器日志
tail -f /home/hsxy/miniGame/logs/webhook.log

# 系统服务日志
sudo journalctl -u minigame-webhook -f
```

---

## 推荐配置

**生产环境**：使用轮询方案（方案 B）
- 无需额外工具
- 稳定可靠
- 最多延迟 5 分钟

**开发环境**：使用 ngrok（方案 A）
- 实时触发
- 便于调试

---

## 故障排查

### Webhook 服务器无法启动

```bash
# 检查端口占用
sudo netstat -tlnp | grep 3001

# 检查日志
cat /home/hsxy/miniGame/logs/webhook.log
```

### ngrok 连接失败

```bash
# 检查 ngrok 状态
ngrok diagnose

# 使用认证 token
ngrok config add-authtoken YOUR_TOKEN
```
