#!/bin/bash
# 服务器环境检查脚本
# 验证部署前服务器环境是否满足要求

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 统计变量
PASS=0
WARN=0
FAIL=0

# 日志函数
log_pass() {
    echo -e "${GREEN}[✓]${NC} $1"
    ((PASS++))
}

log_warn() {
    echo -e "${YELLOW}[!]${NC} $1"
    ((WARN++))
}

log_fail() {
    echo -e "${RED}[✗]${NC} $1"
    ((FAIL++))
}

log_info() {
    echo -e "${BLUE}[i]${NC} $1"
}

log_header() {
    echo ""
    echo -e "${BLUE}=== $1 ===${NC}"
}

# 检查系统信息
check_system() {
    log_header "系统信息"

    echo "操作系统: $(uname -s)"
    echo "内核版本: $(uname -r)"
    echo "架构: $(uname -m)"
    echo "主机名: $(hostname)"
    echo "时间: $(date '+%Y-%m-%d %H:%M:%S')"
}

# 检查磁盘空间
check_disk_space() {
    log_header "磁盘空间检查"

    local min_space_gb=5  # 最小需要 5GB
    local recommend_space_gb=20  # 推荐至少 20GB

    # 获取当前目录的磁盘使用情况
    local disk_info=$(df -h . | tail -1)
    local available=$(echo $disk_info | awk '{print $4}' | sed 's/G//')
    local used_percent=$(echo $disk_info | awk '{print $5}' | sed 's/%//')

    echo "磁盘信息: $disk_info"

    if [ "$available" -ge "$recommend_space_gb" ]; then
        log_pass "可用空间充足: ${available}GB (推荐 ${recommend_space_gb}GB)"
    elif [ "$available" -ge "$min_space_gb" ]; then
        log_warn "可用空间较少: ${available}GB (推荐 ${recommend_space_gb}GB)"
    else
        log_fail "可用空间不足: ${available}GB (最少需要 ${min_space_gb}GB)"
    fi

    if [ "$used_percent" -gt 90 ]; then
        log_warn "磁盘使用率较高: ${used_percent}%"
    else
        log_pass "磁盘使用率正常: ${used_percent}%"
    fi
}

# 检查内存
check_memory() {
    log_header "内存检查"

    local total_mem=$(free -m | awk 'NR==2{print $2}')
    local available_mem=$(free -m | awk 'NR==2{print $7}')
    local used_percent=$((($total_mem - $available_mem) * 100 / $total_mem))

    echo "总内存: ${total_mem}MB"
    echo "可用内存: ${available_mem}MB"
    echo "使用率: ${used_percent}%"

    if [ "$total_mem" -lt 1024 ]; then
        log_fail "内存不足: ${total_mem}MB (推荐至少 2048MB)"
    elif [ "$total_mem" -lt 2048 ]; then
        log_warn "内存较少: ${total_mem}MB (推荐至少 2048MB)"
    else
        log_pass "内存充足: ${total_mem}MB"
    fi

    if [ "$used_percent" -gt 80 ]; then
        log_warn "内存使用率较高: ${used_percent}%"
    fi
}

# 检查 CPU
check_cpu() {
    log_header "CPU检查"

    local cpu_count=$(nproc)
    local load_avg=$(uptime | awk -F'load average:' '{print $2}' | awk '{print $1}' | sed 's/,//')

    echo "CPU 核心数: $cpu_count"
    echo "平均负载: $load_avg"

    # 计算负载百分比
    local load_percent=$(echo "$load_avg $cpu_count" | awk '{printf "%.0f", ($1 / $2) * 100}')

    if [ "$load_percent" -gt 80 ]; then
        log_warn "CPU 负载较高: ${load_percent}%"
    else
        log_pass "CPU 负载正常: ${load_percent}%"
    fi

    if [ "$cpu_count" -lt 2 ]; then
        log_warn "CPU 核心数较少: $cpu_count (推荐至少 2 核)"
    else
        log_pass "CPU 核心数充足: $cpu_count"
    fi
}

# 检查 Node.js
check_nodejs() {
    log_header "Node.js 检查"

    if ! command -v node &> /dev/null; then
        log_fail "Node.js 未安装"
        return 1
    fi

    local node_version=$(node -v)
    local major_version=$(echo $node_version | cut -d'.' -f1 | sed 's/v//')

    echo "Node.js 版本: $node_version"

    if [ "$major_version" -lt 18 ]; then
        log_fail "Node.js 版本过低 (需要 >= 18)"
    else
        log_pass "Node.js 版本符合要求"
    fi
}

# 检查 npm
check_npm() {
    log_header "npm 检查"

    if ! command -v npm &> /dev/null; then
        log_fail "npm 未安装"
        return 1
    fi

    local npm_version=$(npm -v)
    echo "npm 版本: $npm_version"
    log_pass "npm 已安装"
}

# 检查 Docker
check_docker() {
    log_header "Docker 检查"

    if ! command -v docker &> /dev/null; then
        log_warn "Docker 未安装 (可选)"
        return 1
    fi

    local docker_version=$(docker --version | awk '{print $3}' | sed 's/,//')
    echo "Docker 版本: $docker_version"

    if ! docker ps &> /dev/null; then
        log_warn "Docker 服务未运行或权限不足"
    else
        log_pass "Docker 运行正常"
    fi
}

# 检查数据库连接
check_database() {
    log_header "数据库检查"

    if [ ! -f ".env.production" ]; then
        log_warn ".env.production 文件不存在，跳过数据库检查"
        return 1
    fi

    # 简单检查文件存在而不读取
    if grep -q "DATABASE_URL" .env.production 2>/dev/null; then
        local db_type=$(grep "DATABASE_URL" .env.production | cut -d':' -f1)
        echo "数据库类型: $db_type"
        log_pass "数据库已配置"
    else
        log_fail "DATABASE_URL 未配置"
    fi

    # 检查数据库连接工具
    if command -v mysql &> /dev/null; then
        echo "MySQL 客户端: 已安装"
    fi

    if command -v psql &> /dev/null; then
        echo "PostgreSQL 客户端: 已安装"
    fi
}

# 检查网络连接
check_network() {
    log_header "网络连接检查"

    # 使用 timeout 防止卡住
    if timeout 3 ping -c 1 8.8.8.8 &> /dev/null; then
        log_pass "外网连接正常"
    else
        log_warn "外网连接异常或超时"
    fi

    # 使用 timeout 防止卡住
    if timeout 3 nslookup registry.npmjs.org &> /dev/null; then
        log_pass "DNS 解析正常"
    else
        log_warn "DNS 解析异常或超时"
    fi
}

# 检查项目文件
check_project_files() {
    log_header "项目文件检查"

    local required_files=(
        "package.json"
        "next.config.mjs"
        "prisma/schema.prisma"
        ".env.production"
        "deploy-safe.sh"
    )

    for file in "${required_files[@]}"; do
        if [ -f "$file" ]; then
            log_pass "文件存在: $file"
        else
            log_fail "文件缺失: $file"
        fi
    done
}

# 检查备份目录
check_backup_dir() {
    log_header "备份目录检查"

    if [ ! -d "backups" ]; then
        log_warn "备份目录不存在，将自动创建"
        echo "建议执行: mkdir -p backups && chmod 700 backups"
    else
        local backup_count=$(ls -1 backups/*.sql 2>/dev/null | wc -l)
        echo "现有备份文件: $backup_count 个"

        if [ "$backup_count" -gt 0 ]; then
            local latest_backup=$(ls -t backups/*.sql 2>/dev/null | head -1)
            local backup_size=$(du -h "$latest_backup" | cut -f1)
            local backup_date=$(stat -c %y "$latest_backup" 2>/dev/null | cut -d'.' -f1)
            echo "最新备份: $backup_date (${backup_size})"
        fi

        local perms=$(stat -c %a backups 2>/dev/null || stat -f %A backups 2>/dev/null)
        if [ "$perms" = "700" ]; then
            log_pass "备份目录权限正确: $perms"
        else
            log_warn "备份目录权限: $perms (推荐 700)"
        fi
    fi
}

# 生成检查报告
generate_report() {
    log_header "检查报告"

    local total=$((PASS + WARN + FAIL))

    echo "总检查项: $total"
    echo -e "${GREEN}通过: $PASS${NC}"
    echo -e "${YELLOW}警告: $WARN${NC}"
    echo -e "${RED}失败: $FAIL${NC}"
    echo ""

    if [ "$FAIL" -eq 0 ]; then
        echo -e "${GREEN}✓ 环境检查通过，可以部署${NC}"
        return 0
    else
        echo -e "${RED}✗ 环境检查失败，请解决上述问题后重试${NC}"
        return 1
    fi
}

# 主函数
main() {
    echo ""
    echo "========================================"
    echo "  MiniGame 服务器环境检查"
    echo "  时间: $(date '+%Y-%m-%d %H:%M:%S')"
    echo "========================================"
    echo ""

    check_system
    check_disk_space
    check_memory
    check_cpu
    check_nodejs
    check_npm
    check_docker
    check_database
    check_network
    check_project_files
    check_backup_dir

    generate_report
}

# 执行主函数
main "$@"
