#!/usr/bin/env node
/**
 * GitHub Webhook 接收服务器
 * 监听 GitHub 推送事件，触发本地部署
 */

const http = require('http');
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// 配置
const PORT = 3001;
const SECRET = process.env.WEBHOOK_SECRET || 'minigame-webhook-secret';
const PROJECT_DIR = '/home/hsxy/miniGame';
const LOG_FILE = path.join(PROJECT_DIR, 'logs/webhook.log');

// 日志函数
function log(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  console.log(logMessage.trim());
  fs.appendFileSync(LOG_FILE, logMessage);
}

// 创建日志目录
const logsDir = path.dirname(LOG_FILE);
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

// 部署函数
function triggerDeployment(commit, branch) {
  log(`=== 触发部署 ===`);
  log(`分支: ${branch}`);
  log(`提交: ${commit}`);

  try {
    // 只在 main 分支触发
    if (branch !== 'main') {
      log(`跳过：非 main 分支`);
      return;
    }

    // 执行部署脚本
    const deployScript = path.join(PROJECT_DIR, 'scripts', 'poll-deploy.sh');
    execSync(`chmod +x "${deployScript}" && "${deployScript}"`, {
      cwd: PROJECT_DIR,
      stdio: 'inherit'
    });

    log(`部署完成`);
  } catch (error) {
    log(`部署失败: ${error.message}`);
  }
}

// HTTP 服务器
const server = http.createServer((req, res) => {
  // 只处理 POST 请求
  if (req.method !== 'POST') {
    res.writeHead(405);
    res.end('Method Not Allowed');
    return;
  }

  // 只处理 /webhook 路径
  if (req.url !== '/webhook') {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  let body = '';

  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', () => {
    try {
      const payload = JSON.parse(body);

      // 验证 GitHub Webhook
      const githubEvent = req.headers['x-github-event'];
      if (!githubEvent) {
        log('警告：非 GitHub Webhook 请求');
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      log(`收到 GitHub 事件: ${githubEvent}`);

      // 处理 push 事件
      if (githubEvent === 'push') {
        const ref = payload.ref;
        const branch = ref.replace('refs/heads/', '');
        const commit = payload.after;

        triggerDeployment(commit, branch);
      }

      res.writeHead(200);
      res.end('OK');
    } catch (error) {
      log(`解析错误: ${error.message}`);
      res.writeHead(400);
      res.end('Bad Request');
    }
  });
});

server.listen(PORT, () => {
  log(`Webhook 服务器启动，监听端口 ${PORT}`);
  log(`等待 GitHub Webhook...`);
});

// 优雅关闭
process.on('SIGTERM', () => {
  log('收到 SIGTERM 信号，正在关闭...');
  server.close(() => {
    log('服务器已关闭');
    process.exit(0);
  });
});
