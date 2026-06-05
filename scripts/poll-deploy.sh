#!/bin/bash
# 轮询部署脚本 - 每5分钟检查一次新提交

cd /home/hsxy/miniGame

# 获取本地和远程提交
git fetch origin main
LOCAL=$(git rev-parse HEAD)
REMOTE=$(git rev-parse origin/main)

if [ "$LOCAL" != "$REMOTE" ]; then
    echo "=== $(date) 检测到新提交 ==="
    echo "本地: $LOCAL"
    echo "远程: $REMOTE"

    # 拉取最新代码
    git reset --hard origin/main

    # 执行部署（使用本地构建，无需拉取镜像）
    echo "=== 开始部署 ==="
    docker-compose build app
    docker-compose up -d

    # 等待健康检查
    sleep 30

    # 验证部署
    if curl -f http://localhost:3000/api/health; then
        echo "=== 部署成功 ==="
    else
        echo "=== 部署失败 ==="
        exit 1
    fi
else
    # 静默模式：无更新时不输出
    exit 0
fi
