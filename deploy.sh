#!/bin/bash
# MiniGame 部署脚本
# 用于测试/生产环境部署

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 日志函数
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查环境变量
check_env() {
    log_info "检查环境变量..."

    if [ ! -f ".env.production" ]; then
        log_error ".env.production 文件不存在"
        exit 1
    fi

    # 检查必需的环境变量
    source .env.production
    required_vars=("DATABASE_URL" "NEXTAUTH_SECRET" "NEXTAUTH_URL")
    missing_vars=()

    for var in "${required_vars[@]}"; do
        if [ -z "${!var}" ]; then
            missing_vars+=("$var")
        fi
    done

    if [ ${#missing_vars[@]} -gt 0 ]; then
        log_error "缺少必需的环境变量: ${missing_vars[*]}"
        exit 1
    fi

    log_info "环境变量检查通过"
}

# 备份数据库
backup_database() {
    log_info "备份数据库..."
    local backup_dir="backups"
    local backup_file="$backup_dir/minigame_backup_$(date +%Y%m%d_%H%M%S).sql"

    mkdir -p "$backup_dir"

    # 从 DATABASE_URL 提取数据库连接信息
    db_url="${DATABASE_URL%%\?*}"  # 移除查询参数

    if command -v pg_dump &> /dev/null; then
        pg_dump "$db_url" > "$backup_file"
        log_info "数据库备份完成: $backup_file"
    else
        log_warn "pg_dump 未找到，跳过数据库备份"
    fi
}

# 安装依赖
install_dependencies() {
    log_info "安装依赖..."
    npm ci --prefer-offline
    log_info "依赖安装完成"
}

# 生成 Prisma 客户端
generate_prisma() {
    log_info "生成 Prisma 客户端..."
    npx prisma generate
    log_info "Prisma 客户端生成完成"
}

# 运行数据库迁移
run_migrations() {
    log_info "运行数据库迁移..."
    npx prisma db push --skip-generate
    log_info "数据库迁移完成"
}

# 构建项目
build_project() {
    log_info "构建项目..."
    SKIP_LINT=true SKIP_TYPE_CHECK=true npm run build
    log_info "项目构建完成"
}

# 健康检查
health_check() {
    log_info "执行健康检查..."

    # 检查构建输出
    if [ ! -d ".next" ]; then
        log_error ".next 目录不存在，构建失败"
        exit 1
    fi

    log_info "健康检查通过"
}

# 主函数
main() {
    local environment="${1:-production}"

    log_info "开始部署 MiniGame ($environment 环境)"
    log_info "=========================================="

    check_env
    backup_database
    install_dependencies
    generate_prisma
    run_migrations
    build_project
    health_check

    log_info "=========================================="
    log_info "部署完成！"
    log_info ""
    log_info "启动服务: npm start"
    log_info "或使用 Docker: docker-compose up -d"
}

# 执行主函数
main "$@"
