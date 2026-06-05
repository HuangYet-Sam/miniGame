#!/bin/bash
# MiniGame 自动化部署脚本
# 用法: ./scripts/deploy.sh [镜像标签]

set -e  # 遇到错误立即退出

# 配置变量
PROJECT_DIR="/home/hsxy/miniGame"
IMAGE_TAG="${1:-latest}"
REGISTRY="ghcr.io"
REPO_NAME="hsxy/miniGame"  # 替换为你的 GitHub 用户名/仓库名
IMAGE_NAME="${REGISTRY}/${REPO_NAME}:${IMAGE_TAG}"

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 部署前检查
pre_deploy_check() {
    log_info "执行部署前检查..."

    # 检查 Docker 是否运行
    if ! docker info > /dev/null 2>&1; then
        log_error "Docker 未运行，请先启动 Docker"
        exit 1
    fi

    # 检查 docker-compose 是否可用
    if ! command -v docker-compose &> /dev/null; then
        log_error "docker-compose 未安装"
        exit 1
    fi

    # 检查 .env 文件
    if [ ! -f "${PROJECT_DIR}/.env" ]; then
        log_error ".env 文件不存在"
        exit 1
    fi

    log_info "检查通过 ✓"
}

# 备份数据库
backup_database() {
    log_info "备份数据库..."
    BACKUP_DIR="${PROJECT_DIR}/backups"
    mkdir -p "${BACKUP_DIR}"

    BACKUP_FILE="${BACKUP_DIR}/minigame_db_$(date +%Y%m%d_%H%M%S).sql.gz"

    docker exec minigame-db-1 sh -c \
        "mysqldump -u\${MYSQL_USER} -p\${MYSQL_PASSWORD} \${MYSQL_DATABASE} | gzip" \
        > "${BACKUP_FILE}" 2>/dev/null || {
        log_warn "数据库备份失败，继续部署..."
        return 1
    }

    log_info "数据库备份完成: ${BACKUP_FILE}"

    # 保留最近 7 天的备份
    find "${BACKUP_DIR}" -name "minigame_db_*.sql.gz" -mtime +7 -delete
}

# 拉取最新代码
update_code() {
    log_info "拉取最新代码..."
    cd "${PROJECT_DIR}"
    git fetch origin main
    LOCAL=$(git rev-parse HEAD)
    REMOTE=$(git rev-parse origin/main)

    if [ "$LOCAL" != "$REMOTE" ]; then
        log_info "发现新提交，正在更新..."
        git reset --hard origin/main
    else
        log_info "代码已是最新"
    fi
}

# 拉取新镜像
pull_image() {
    log_info "拉取新镜像: ${IMAGE_NAME}"

    # 检查是否需要登录
    if [[ "${IMAGE_NAME}" == ghcr.io/* ]]; then
        log_info "登录到 GitHub Container Registry..."
        echo "${GITHUB_TOKEN}" | docker login ghcr.io -u "${GITHUB_USERNAME}" --password-stdin
    fi

    docker pull "${IMAGE_NAME}"
}

# 停止旧容器
stop_old_container() {
    log_info "停止旧容器..."
    cd "${PROJECT_DIR}"
    docker-compose down
}

# 启动新容器
start_new_container() {
    log_info "启动新容器..."

    # 临时修改 docker-compose.yml 使用新镜像
    cd "${PROJECT_DIR}"
    sed -i.bak "s|build:.*|image: ${IMAGE_NAME}|" docker-compose.yml

    docker-compose up -d

    # 恢复原始 docker-compose.yml
    mv docker-compose.yml.bak docker-compose.yml
}

# 健康检查
health_check() {
    log_info "等待服务启动..."
    sleep 30

    MAX_RETRIES=10
    RETRY_COUNT=0

    while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
        if curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
            log_info "健康检查通过 ✓"
            return 0
        fi

        RETRY_COUNT=$((RETRY_COUNT + 1))
        log_warn "健康检查失败，重试 ($RETRY_COUNT/$MAX_RETRIES)..."
        sleep 10
    done

    log_error "健康检查失败，部署可能存在问题"
    return 1
}

# 清理
cleanup() {
    log_info "清理未使用的镜像..."
    docker image prune -f
    docker volume prune -f
}

# 回滚
rollback() {
    log_error "部署失败，执行回滚..."
    cd "${PROJECT_DIR}"
    docker-compose down
    docker-compose up -d
    log_info "回滚完成"
}

# 主流程
main() {
    log_info "=== MiniGame 部署开始 ==="
    log_info "镜像: ${IMAGE_NAME}"

    pre_deploy_check

    # 备份数据库（可选）
    if [ "${SKIP_BACKUP:-false}" != "true" ]; then
        backup_database
    fi

    update_code
    pull_image
    stop_old_container
    start_new_container

    if health_check; then
        cleanup
        log_info "=== 部署成功 ==="
    else
        rollback
        log_error "=== 部署失败 ==="
        exit 1
    fi
}

# 执行部署
main "$@"
