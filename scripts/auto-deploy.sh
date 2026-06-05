#!/bin/bash
# 自动部署脚本 - 每次拉取代码后自动执行

cd /home/hsxy/miniGame

# 检查是否为 main 分支
CURRENT_BRANCH=$(git rev-parse --abbrev-ref HEAD)
if [ "$CURRENT_BRANCH" != "main" ]; then
    exit 0
fi

# 检查是否有新的提交
git fetch origin main
LOCAL=$(git rev-parse HEAD)
REMOTE=$(git rev-parse origin/main)

if [ "$LOCAL" != "$REMOTE" ]; then
    echo "=== 检测到新提交，开始自动部署 ==="

    # 拉取最新代码
    git pull origin main

    # 执行部署
    ./scripts/deploy.sh latest

    echo "=== 自动部署完成 ==="
else
    echo "代码已是最新"
fi
