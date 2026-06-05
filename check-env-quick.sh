#!/bin/bash
# 服务器环境快速检查脚本

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo ""
echo "========================================"
echo "  MiniGame 服务器环境检查"
echo "========================================"
echo ""

# 1. 磁盘空间
echo -e "${BLUE}=== 磁盘空间 ===${NC}"
df -h . | tail -1
echo ""

# 2. 内存
echo -e "${BLUE}=== 内存状态 ===${NC}"
free -h
echo ""

# 3. CPU
echo -e "${BLUE}=== CPU 信息 ===${NC}"
echo "核心数: $(nproc)"
echo "平均负载: $(uptime | awk -F'load average:' '{print $2}')"
echo ""

# 4. Node.js
echo -e "${BLUE}=== Node.js ===${NC}"
if command -v node &> /dev/null; then
    node -v
    npm -v
else
    echo -e "${RED}Node.js 未安装${NC}"
fi
echo ""

# 5. Docker
echo -e "${BLUE}=== Docker ===${NC}"
if command -v docker &> /dev/null; then
    docker --version
else
    echo "Docker 未安装 (可选)"
fi
echo ""

# 6. 项目文件
echo -e "${BLUE}=== 项目文件 ===${NC}"
for file in package.json next.config.mjs prisma/schema.prisma .env.production deploy-safe.sh; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓${NC} $file"
    else
        echo -e "${RED}✗${NC} $file"
    fi
done
echo ""

# 7. 备份目录
echo -e "${BLUE}=== 备份状态 ===${NC}"
if [ -d "backups" ]; then
    backup_count=$(ls -1 backups/*.sql 2>/dev/null | wc -l)
    echo "备份目录: 存在"
    echo "备份文件: $backup_count 个"
    if [ "$backup_count" -gt 0 ]; then
        echo "最新备份: $(ls -t backups/*.sql 2>/dev/null | head -1 | xargs basename)"
    fi
else
    echo "备份目录: 不存在 (部署时自动创建)"
fi
echo ""

echo "========================================"
echo -e "${GREEN}环境检查完成${NC}"
echo "如需详细检查，请手动验证各项配置"
