-- 数据库索引优化脚本
-- 阶段一：立即优化 - 添加关键索引提升查询性能

-- 用户表索引优化
CREATE INDEX idx_user_email ON User(email);
CREATE INDEX idx_user_created_at ON User(createdAt);
CREATE INDEX idx_user_role ON User(role);
CREATE INDEX idx_user_status ON User(status);

-- 作品表索引优化
CREATE INDEX idx_work_status ON Work(status);
CREATE INDEX idx_work_created_at ON Work(createdAt);
CREATE INDEX idx_work_is_active ON Work(isActive);
CREATE INDEX idx_work_category ON Work(category);
CREATE INDEX idx_work_user_id ON Work(userId);
CREATE INDEX idx_work_status_active ON Work(status, isActive);

-- 投票记录表索引优化
CREATE INDEX idx_vote_date ON VoteRecord(voteDate);
CREATE INDEX idx_vote_work_id ON VoteRecord(workId);
CREATE INDEX idx_vote_user_id ON VoteRecord(userId);
CREATE INDEX idx_vote_ip ON VoteRecord(ip);
CREATE INDEX idx_vote_work_date ON VoteRecord(workId, voteDate);

-- 浏览记录表索引优化
CREATE INDEX idx_view_date ON ViewRecord(viewDate);
CREATE INDEX idx_view_work_id ON ViewRecord(workId);
CREATE INDEX idx_view_user_id ON ViewRecord(userId);
CREATE INDEX idx_view_ip ON ViewRecord(ip);
CREATE INDEX idx_view_work_date ON ViewRecord(workId, viewDate);

-- 播放记录表索引优化
CREATE INDEX idx_play_date ON PlayRecord(playDate);
CREATE INDEX idx_play_work_id ON PlayRecord(workId);
CREATE INDEX idx_play_user_id ON PlayRecord(userId);
CREATE INDEX idx_play_ip ON PlayRecord(ip);
CREATE INDEX idx_play_work_date ON PlayRecord(workId, playDate);

-- 系统设置表索引优化
CREATE INDEX idx_system_settings_key ON SystemSettings(settingKey);
CREATE INDEX idx_system_settings_category ON SystemSettings(category);
CREATE INDEX idx_system_settings_updated_at ON SystemSettings(updatedAt);

-- 竞赛配置表索引优化
CREATE INDEX idx_contest_config_active ON ContestConfig(isActive);
CREATE INDEX idx_contest_config_updated_at ON ContestConfig(updatedAt);
CREATE INDEX idx_contest_config_version ON ContestConfig(version);

-- 翻译缓存表索引优化（已存在但确保完整）
CREATE INDEX idx_translation_source_target ON TranslationCache(sourceLocale, targetLocale);
CREATE INDEX idx_translation_expires_at ON TranslationCache(expiresAt);
CREATE INDEX idx_translation_last_used ON TranslationCache(lastUsedAt);
CREATE INDEX idx_translation_hit_count ON TranslationCache(hitCount);

-- 作品评审表索引优化
CREATE INDEX idx_work_review_work_id ON WorkReview(workId);
CREATE INDEX idx_work_review_reviewer_id ON WorkReview(reviewerId);
CREATE INDEX idx_work_review_date ON WorkReview(reviewDate);

-- 作者表索引优化
CREATE INDEX idx_author_work_id ON Author(workId);
CREATE INDEX idx_author_user_id ON Author(userId);

-- 复合索引优化（针对常见查询模式）
CREATE INDEX idx_work_status_active_created ON Work(status, isActive, createdAt);
CREATE INDEX idx_user_role_status_created ON User(role, status, createdAt);
CREATE INDEX idx_vote_work_user_date ON VoteRecord(workId, userId, voteDate);

-- 查看索引创建结果
SELECT 
    TABLE_NAME,
    INDEX_NAME,
    COLUMN_NAME,
    SEQ_IN_INDEX
FROM 
    INFORMATION_SCHEMA.STATISTICS 
WHERE 
    TABLE_SCHEMA = DATABASE()
    AND INDEX_NAME LIKE 'idx_%'
ORDER BY 
    TABLE_NAME, INDEX_NAME, SEQ_IN_INDEX;

-- 分析表统计信息（可选，用于查询优化器）
ANALYZE TABLE User, Work, VoteRecord, ViewRecord, PlayRecord, SystemSettings, ContestConfig, TranslationCache, WorkReview, Author;