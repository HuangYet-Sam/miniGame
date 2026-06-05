#!/bin/bash
# MiniGame 安全部署脚本
# 优先保证数据安全

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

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

log_step() {
    echo -e "${BLUE}[STEP]${NC} $1"
}

# 强制备份数据库
force_backup_database() {
    log_step "强制数据库备份..."

    local backup_dir="backups"
    local backup_file="$backup_dir/minigame_backup_$(date +%Y%m%d_%H%M%S).sql"

    mkdir -p "$backup_dir"

    # 从 DATABASE_URL 提取数据库信息
    if [[ $DATABASE_URL == mysql://* ]]; then
        log_info "检测到 MySQL 数据库"
        # 使用 mysqldump 备份
        mysqldump --single-transaction --quick --lock-tables=false \
            "$DATABASE_URL" > "$backup_file" 2>/dev/null || {
            log_error "数据库备份失败！"
            log_error "请手动执行备份后继续"
            exit 1
        }
    elif [[ $DATABASE_URL == postgresql://* ]] || [[ $DATABASE_URL == postgres://* ]]; then
        log_info "检测到 PostgreSQL 数据库"
        # 使用 pg_dump 备份
        pg_dump "$DATABASE_URL" > "$backup_file" 2>/dev/null || {
            log_error "数据库备份失败！"
            log_error "请手动执行备份后继续"
            exit 1
        }
    else
        log_error "无法识别的数据库类型"
        exit 1
    fi

    log_info "✅ 数据库备份成功: $backup_file"

    # 显示备份文件大小
    local size=$(du -h "$backup_file" | cut -f1)
    log_info "备份文件大小: $size"

    # 记录备份信息
    echo "$(date): Backup created - $backup_file ($size)" >> "$backup_dir/backup.log"
}

# 验证备份文件
verify_backup() {
    local backup_file="$1"

    if [ ! -f "$backup_file" ]; then
        log_error "备份文件不存在: $backup_file"
        return 1
    fi

    # 检查文件大小
    local size=$(stat -f%z "$backup_file" 2>/dev/null || stat -c%s "$backup_file" 2>/dev/null)
    if [ "$size" -lt 1000 ]; then
        log_error "备份文件过小，可能备份失败"
        return 1
    fi

    log_info "✅ 备份文件验证通过"
    return 0
}

# 安全数据库迁移
safe_migration() {
    log_step "安全数据库迁移..."

    # 检查是否有待执行的迁移
    log_warn "生产环境请手动审核以下迁移："
    npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script

    read -p "是否继续执行迁移？(yes/no): " confirm
    if [ "$confirm" != "yes" ]; then
        log_info "迁移已取消"
        return 1
    fi

    # 执行迁移
    npx prisma db push --skip-generate
    log_info "✅ 数据库迁移完成"
}

# 部署前安全检查
pre_deploy_check() {
    log_step "部署前安全检查..."

    # 检查环境变量文件权限
    if [ -f ".env.production" ]; then
        local perms=$(stat -c %a .env.production 2>/dev/null || stat -f %A .env.production 2>/dev/null)
        log_info "环境变量文件权限: $perms"

        if [ "$perms" != "600" ] && [ "$perms" != "400" ]; then
            log_warn "建议设置 .env.production 权限为 600"
            chmod 600 .env.production
        fi
    fi

    # 检查备份目录
    if [ ! -d "backups" ]; then
        mkdir -p backups
        chmod 700 backups
        log_info "创建备份目录并设置权限为 700"
    fi

    log_info "✅ 安全检查完成"
}

# 主函数
main() {
    local environment="${1:-production}"

    echo ""
    echo "========================================"
    echo "  MiniGame 安全部署"
    echo "  环境: $environment"
    echo "  时间: $(date '+%Y-%m-%d %H:%M:%S')"
    echo "========================================"
    echo ""

    # 部署前检查
    pre_deploy_check

    # 强制备份
    force_backup_database

    # 获取最新备份文件
    local latest_backup=$(ls -t backups/*.sql 2>/dev/null | head -1)

    # 验证备份
    if verify_backup "$latest_backup"; then
        log_info "📦 最新备份: $latest_backup"
    else
        log_error "备份验证失败，中止部署"
        exit 1
    fi

    echo ""
    log_info "========================================"
    log_info "数据安全已确认，继续部署流程"
    log_info "如需回滚，使用以下命令："
    log_info "  恢复数据库: mysql < $latest_backup"
    log_info "========================================"
    echo ""

    # 继续原有部署流程
    # install_dependencies
    # generate_prisma
    # safe_migration
    # build_project
    # health_check
}

# 执行主函数
main "$@"
