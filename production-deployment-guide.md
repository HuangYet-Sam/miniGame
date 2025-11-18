# MiniGame 生产环境部署指南

本指南详细说明如何在生产服务器上部署 MiniGame 应用。

## 部署环境信息

- **生产域名**: minigame.gdhsc.edu.cn
- **部署目录**: /home/hsxy/MiniGame
- **数据库**: MySQL (Docker 容器)
- **应用**: Next.js (Docker 容器)
- **Node.js 版本**: 18+
- **Docker 版本**: 20.10+
- **Docker Compose 版本**: 2.24+

## 重要更新说明

### 🔧 Prisma Edge Runtime 修复 (2025-01-27)

项目已修复 Prisma 在 Edge Runtime 中的兼容性问题：

- **问题**: `PrismaClient is unable to run in this browser environment` 错误
- **解决方案**: 创建了 `auth-edge.ts` 文件专门处理 Edge Runtime 认证
- **影响文件**:
  - `auth-edge.ts` (新增) - Edge Runtime 兼容的认证配置
  - `middleware.ts` (修改) - 使用 Edge Runtime 兼容的认证
  - `auth.ts` (增强) - 添加运行时检查
  - `lib/prisma.ts` (加固) - 防止在 Edge Runtime 中运行

**部署时确保包含这些文件！**

## 部署前检查清单

在开始部署之前，请确认以下文件和配置：

### 📋 必需文件清单

```bash
# 核心配置文件
✓ docker-compose.yml
✓ Dockerfile
✓ package.json
✓ next.config.mjs
✓ tailwind.config.ts
✓ tsconfig.json

# 认证相关文件 (重要！)
✓ auth.ts
✓ auth-edge.ts          # 新增 - Edge Runtime 兼容
✓ auth.config.ts
✓ middleware.ts         # 已修复 Edge Runtime 问题

# API路由相关
✓ app/api/files/[...path]/route.ts   # 新增 - 通用文件访问API

# 数据库相关
✓ lib/prisma.ts         # 已加固 Edge Runtime 检查
✓ prisma/schema.prisma
✓ mysql-init/           # 数据库初始化脚本目录

# 环境配置
✓ .env.local           # 生产环境变量
✓ .dockerignore
```

### 🔍 部署前验证

在本地执行以下命令确保项目正常：

```bash
# 1. 安装依赖
npm install

# 2. 构建检查
npm run build

# 3. 启动测试 (确保没有 Prisma Edge Runtime 错误)
npm run dev

# 4. 检查关键文件是否存在
ls -la auth-edge.ts middleware.ts auth.ts lib/prisma.ts
```

## 部署步骤

### 1. 准备服务器环境

确保服务器已安装以下软件：

```bash
# 安装 Docker
sudo apt-get update
sudo apt-get install -y docker.io

# 安装 Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.24.6/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 安装 Nginx
sudo apt-get install -y nginx
```

### 2. 创建项目目录

```bash
# 创建项目目录
sudo mkdir -p /home/hsxy/MiniGame
sudo chown -R $USER:$USER /home/hsxy/MiniGame
cd /home/hsxy/MiniGame
```

### 3. 复制项目文件

将项目文件复制到服务器：

```bash
# 方法1: 使用 Git 克隆（推荐）
git clone <your-repo-url> .

# 方法2: 使用 SCP 或 SFTP 上传
# 在本地项目根目录执行:
scp -r . user@server:/home/hsxy/MiniGame/

# 方法3: 使用 rsync（推荐，支持增量同步）
rsync -avz --exclude 'node_modules' --exclude '.next' --exclude '.git' \
  . user@server:/home/hsxy/MiniGame/
```

#### 🚨 重要：验证关键文件已上传

上传完成后，在服务器上验证关键文件：

```bash
cd /home/hsxy/MiniGame

# 检查认证相关文件（修复 Edge Runtime 问题的关键文件）
ls -la auth-edge.ts     # 必须存在！
ls -la middleware.ts    # 必须存在！
ls -la auth.ts         # 必须存在！
ls -la lib/prisma.ts   # 必须存在！

# 检查配置文件
ls -la docker-compose.yml
ls -la Dockerfile
ls -la package.json

# 检查 Prisma 相关
ls -la prisma/schema.prisma
```

如果任何关键文件缺失，请重新上传！

### 4. 配置 Nginx - HTTPS 模式

我们现在使用 HTTPS 模式部署应用，确保安全连接。

创建 Nginx 配置文件：

```bash
sudo nano /etc/nginx/sites-available/minigame
```

添加以下内容（HTTPS 配置）：

```nginx
server {
    listen 80;
    server_name minigame.gdhsc.edu.cn;
    
    # 重定向 HTTP 到 HTTPS
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name minigame.gdhsc.edu.cn;
    
    # 增加请求体大小限制 - 支持大文件上传（游戏文件最大500MB）
    client_max_body_size 600M;
    
    # 增加代理超时时间，支持大文件上传
    proxy_connect_timeout 300s;
    proxy_send_timeout 300s;
    proxy_read_timeout 300s;
    
    # 增加客户端请求超时时间
    client_body_timeout 300s;
    client_header_timeout 300s;
    
    # SSL 配置
    ssl_certificate /etc/nginx/ssl/gdhsc.edu.cn.pem;
    ssl_certificate_key /etc/nginx/ssl/gdhsc.edu.cn.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-SHA384;
    
    # 静态文件直接代理到Next.js处理
    location /_next/static {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        expires 365d;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }
    
    # 处理所有文件访问（图片、视频、游戏等）
    location ~ ^/(images|videos|games|favicon)/ {
        # 重写URL到通用文件API
        rewrite ^/(.*)$ /api/files/$1 break;
        
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # 支持范围请求（视频播放）
        proxy_set_header Range $http_range;
        proxy_set_header If-Range $http_if_range;
        proxy_no_cache $http_range $http_if_range;
        
        # 缓存设置
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
    
    # 兼容旧的uploads路径
    location /uploads {
        return 301 $scheme://$server_name/images$request_uri;
    }
    
    # 代理到 Next.js 应用
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
    
    # 日志配置
    access_log /var/log/nginx/minigame-access.log;
    error_log /var/log/nginx/minigame-error.log;
}

```

启用配置并重启 Nginx：

```bash
sudo ln -s /etc/nginx/sites-available/minigame /etc/nginx/sites-enabled/
sudo nginx -t  # 测试配置是否有语法错误
sudo systemctl restart nginx
```

### 5. 准备数据库迁移

在项目根目录创建 `mysql-init` 文件夹，用于存放数据库初始化脚本：

```bash
mkdir -p /home/hsxy/MiniGame/mysql-init
```

将你的数据库备份文件放入此文件夹：

```bash
# 如果你已经有 SQL 备份文件
cp /path/to/your/backup.sql /home/hsxy/MiniGame/mysql-init/
```

### 6. 修改 docker-compose.yml 文件

确保 `docker-compose.yml` 文件中的环境变量正确设置为 HTTPS URL：

```yaml
environment:
  DATABASE_URL: "mysql://minigame:HSxy@123@db:3306/minigame_db"
  NEXTAUTH_URL: "https://minigame.gdhsc.edu.cn"
  NEXTAUTH_SECRET: "your-super-secret-key-for-nextauth"  # 请更改为强随机值
  NEXT_PUBLIC_APP_URL: "https://minigame.gdhsc.edu.cn"
```

### 7. 配置生产环境变量

创建生产环境配置文件：

```bash
cd /home/hsxy/MiniGame

# 创建生产环境变量文件
cp .env.local .env.production

# 编辑生产环境变量
nano .env.production
```

确保以下环境变量正确设置：

```bash
# 数据库配置
DATABASE_URL="mysql://minigame:HSxy@123@db:3306/minigame_db"

# NextAuth 配置 (重要！)
NEXTAUTH_URL="https://minigame.gdhsc.edu.cn"
NEXTAUTH_SECRET="your-super-secret-key-for-nextauth-production"

# 应用配置
NEXT_PUBLIC_APP_URL="https://minigame.gdhsc.edu.cn"
NODE_ENV="production"

# 其他配置...
```

### 8. 启动应用

在项目根目录执行：

```bash
cd /home/hsxy/MiniGame

# 1. 停止可能运行的旧容器
docker-compose down

# 2. 清理旧镜像（可选）
docker system prune -f

# 3. 构建并启动应用
docker-compose up -d --build

# 4. 查看启动日志
docker-compose logs -f app
```

### 9. 验证部署

#### 🔍 检查容器状态

```bash
# 查看容器运行状态
docker-compose ps

# 查看应用日志（重要：检查是否有 Prisma Edge Runtime 错误）
docker-compose logs app | grep -i "prisma\|edge\|error"

# 查看数据库日志
docker-compose logs db
```

#### 🌐 访问测试

1. **访问主页**: https://minigame.gdhsc.edu.cn
2. **测试登录**: https://minigame.gdhsc.edu.cn/login
3. **测试管理后台**: https://minigame.gdhsc.edu.cn/admin

#### ✅ 成功标志

如果看到以下内容，说明部署成功：
- 主页正常加载
- 没有 "PrismaClient is unable to run in this browser environment" 错误
- 登录功能正常
- 数据库连接正常

## HTTPS 配置（已完成）

应用已成功升级至 HTTPS，以下是已完成的步骤：

### 1. 获取 SSL 证书

使用 Let's Encrypt 获取免费的 SSL 证书：

```bash
# 安装 certbot
sudo apt-get install -y certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d minigame.gdhsc.edu.cn
```

### 2. 更新 docker-compose.yml 中的环境变量

已将 `docker-compose.yml` 文件中的 URL 从 HTTP 改为 HTTPS：

```yaml
environment:
  NEXTAUTH_URL: "https://minigame.gdhsc.edu.cn"
  NEXT_PUBLIC_APP_URL: "https://minigame.gdhsc.edu.cn"
```

### 3. 重启应用以应用新配置

```bash
docker-compose down
docker-compose up -d
```

### 4. 证书自动续期

Let's Encrypt 证书有效期为 90 天，certbot 已设置自动续期任务，无需手动操作。可以通过以下命令测试续期流程：

```bash
sudo certbot renew --dry-run
```

## 🚨 故障排除

### 常见问题及解决方案

#### 1. Prisma Edge Runtime 错误

**错误信息**: "PrismaClient is unable to run in this browser environment"

**解决方案**:
```bash
# 检查关键文件是否存在
ls -la auth-edge.ts middleware.ts auth.ts lib/prisma.ts

# 如果文件缺失，重新上传项目文件
# 然后重新构建
docker-compose down
docker-compose up -d --build
```

#### 2. 容器启动失败

```bash
# 查看详细错误日志
docker-compose logs app
docker-compose logs db

# 检查端口占用
netstat -tlnp | grep :3000
netstat -tlnp | grep :3306

# 重新启动
docker-compose restart
```

#### 3. 数据库连接失败

```bash
# 检查数据库容器状态
docker-compose ps db

# 进入数据库容器检查
docker-compose exec db mysql -u minigame -p

# 检查环境变量
docker-compose exec app env | grep DATABASE_URL
```

#### 4. NextAuth 认证问题

```bash
# 检查 NextAuth 环境变量
docker-compose exec app env | grep NEXTAUTH

# 确保 NEXTAUTH_URL 使用 HTTPS
# 确保 NEXTAUTH_SECRET 已设置
```

#### 5. 构建失败

```bash
# 清理 Docker 缓存
docker system prune -a

# 重新构建
docker-compose build --no-cache
docker-compose up -d
```

#### 6. 文件访问404错误

**错误现象**: 用户无法访问上传的文件（图片、视频、游戏等），返回404错误

**解决方案**:
```bash
# 1. 检查nginx配置是否包含通用文件location配置
sudo nginx -t
# 确认包含: location ~ ^/(images|videos|games|favicon)/

# 2. 确保通用文件API路由存在
ls -la app/api/files/[...path]/route.ts

# 3. 重启nginx服务
sudo systemctl restart nginx

# 4. 重新构建并启动应用
docker-compose down
docker-compose up -d --build

# 5. 检查文件是否存在于对应的public目录
ls -la public/videos/works/uploads/    # 视频文件
ls -la public/images/works/uploads/    # 图片文件
ls -la public/images/site/             # 站点图片
ls -la public/games/uploads/           # 游戏文件

# 6. 验证文件权限
ls -la public/
```

### 🔧 调试命令

```bash
# 进入应用容器
docker-compose exec app bash

# 查看应用进程
docker-compose exec app ps aux

# 查看 Node.js 版本
docker-compose exec app node --version

# 查看 npm 包
docker-compose exec app npm list
```

## 维护命令

- **查看日志**：
  ```bash
  docker-compose logs -f app  # 查看应用日志
  docker-compose logs -f db   # 查看数据库日志
  ```

- **重启服务**：
  ```bash
  docker-compose restart app  # 重启应用
  docker-compose restart db   # 重启数据库
  ```

- **更新应用**：
  ```bash
  git pull  # 如果使用 Git 管理代码
  docker-compose up -d --build app  # 重新构建并启动应用
  ```

- **备份数据库**：
  ```bash
  docker exec minigames-db-1 sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" minigame_db' > backup.sql
  ```

## ✅ 部署成功验证清单

部署完成后，请逐一验证以下功能：

### 🔍 基础功能测试

- [ ] 主页 (https://minigame.gdhsc.edu.cn) 正常加载
- [ ] 用户注册功能正常
- [ ] 用户登录功能正常
- [ ] 管理员登录功能正常
- [ ] 数据库连接正常
- [ ] 文件上传功能正常
- [ ] 静态资源加载正常

### 🚀 性能测试

- [ ] 页面加载时间 < 3秒
- [ ] 图片资源正常缓存
- [ ] HTTPS 重定向正常
- [ ] 移动端适配正常

### 🔒 安全测试

- [ ] HTTP 自动重定向到 HTTPS
- [ ] SSL 证书有效
- [ ] 未授权访问被正确拦截
- [ ] 敏感信息不在客户端暴露

### 📊 监控检查

```bash
# 检查应用运行状态
docker-compose ps

# 检查内存使用
docker stats

# 检查磁盘空间
df -h

# 检查应用日志（确保无错误）
docker-compose logs app | tail -50
```

## 🚀 性能优化建议

### 1. 数据库优化

```sql
-- 添加必要的索引
CREATE INDEX idx_user_email ON User(email);
CREATE INDEX idx_contest_status ON Contest(status);
```

### 2. 缓存配置

在 `next.config.mjs` 中启用缓存：

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client'],
  },
    images: {
    domains: ['minigame.gdhsc.edu.cn'],
  },
  // 启用静态资源缓存
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};
```

### 3. 监控设置

```bash
# 设置日志轮转
sudo nano /etc/logrotate.d/docker

# 内容：
/var/lib/docker/containers/*/*.log {
  rotate 7
  daily
  compress
  size=1M
  missingok
  delaycompress
  copytruncate
}
```

## 安全注意事项

1. **数据库安全**：
   - 修改 `docker-compose.yml` 中的数据库密码为强密码
   - 考虑移除 3306 端口的公开映射，或使用防火墙限制访问

2. **应用安全**：
   - 确保生成强随机的 `NEXTAUTH_SECRET` 值
   - 定期更新依赖包以修复安全漏洞

3. **服务器安全**：
   - 启用防火墙，只开放必要的端口（80, 443）
   - 设置自动安全更新
   - 使用 SSH 密钥认证而非密码登录
   - 定期更新 Docker 镜像和容器
   - 实施日志监控和告警机制