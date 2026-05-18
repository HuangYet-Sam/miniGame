-- 性能优化索引
-- P-02: 添加缺失的数据库索引以提升查询性能

-- Work 模型索引：按状态+激活状态筛选（作品列表查询）
CREATE INDEX idx_work_status_active ON Work(status, isActive);

-- Work 模型索引：按分类+年份筛选（分类筛选查询）
CREATE INDEX idx_work_category_year ON Work(category, year);

-- Work 模型索引：按创建时间排序（排序查询）
CREATE INDEX idx_work_created ON Work(createdAt DESC);

-- User 模型索引：按角色+状态筛选（用户管理查询）
CREATE INDEX idx_user_role_status ON User(role, status);

-- TranslationCache 模型索引：翻译缓存查找（复合查询优化）
CREATE INDEX idx_translation_cache_lookup ON TranslationCache(sourceLocale, targetLocale, expiresAt);
