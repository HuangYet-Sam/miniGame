-- 插入分类翻译数据到TranslationCache表

-- 中文翻译
INSERT INTO TranslationCache (sourceText, targetText, sourceLocale, targetLocale, contentHash, hitCount, lastUsed, createdAt, updatedAt) VALUES
('voting.categories.all', '全部', 'key', 'zh', MD5('voting.categories.all_zh'), 1, NOW(), NOW(), NOW()),
('voting.categories.shooting', '射击', 'key', 'zh', MD5('voting.categories.shooting_zh'), 1, NOW(), NOW(), NOW()),
('voting.categories.action', '动作', 'key', 'zh', MD5('voting.categories.action_zh'), 1, NOW(), NOW(), NOW()),
('voting.categories.casual', '休闲', 'key', 'zh', MD5('voting.categories.casual_zh'), 1, NOW(), NOW(), NOW()),
('voting.categories.survival', '生存', 'key', 'zh', MD5('voting.categories.survival_zh'), 1, NOW(), NOW(), NOW()),
('voting.categories.puzzle', '解谜推理', 'key', 'zh', MD5('voting.categories.puzzle_zh'), 1, NOW(), NOW(), NOW()),
('voting.categories.story', '剧情', 'key', 'zh', MD5('voting.categories.story_zh'), 1, NOW(), NOW(), NOW()),
('voting.categories.simulation', '模拟经营', 'key', 'zh', MD5('voting.categories.simulation_zh'), 1, NOW(), NOW(), NOW()),
('voting.categories.strategy', '策略', 'key', 'zh', MD5('voting.categories.strategy_zh'), 1, NOW(), NOW(), NOW()),
('voting.categories.other', '其他', 'key', 'zh', MD5('voting.categories.other_zh'), 1, NOW(), NOW(), NOW()),

('pastWorks.categories.all', '全部', 'key', 'zh', MD5('pastWorks.categories.all_zh'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.shooting', '射击', 'key', 'zh', MD5('pastWorks.categories.shooting_zh'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.action', '动作', 'key', 'zh', MD5('pastWorks.categories.action_zh'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.casual', '休闲', 'key', 'zh', MD5('pastWorks.categories.casual_zh'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.survival', '生存', 'key', 'zh', MD5('pastWorks.categories.survival_zh'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.puzzle', '解谜推理', 'key', 'zh', MD5('pastWorks.categories.puzzle_zh'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.story', '剧情', 'key', 'zh', MD5('pastWorks.categories.story_zh'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.simulation', '模拟经营', 'key', 'zh', MD5('pastWorks.categories.simulation_zh'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.strategy', '策略', 'key', 'zh', MD5('pastWorks.categories.strategy_zh'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.other', '其他', 'key', 'zh', MD5('pastWorks.categories.other_zh'), 1, NOW(), NOW(), NOW());

-- 英文翻译
INSERT INTO TranslationCache (sourceText, targetText, sourceLocale, targetLocale, contentHash, hitCount, lastUsed, createdAt, updatedAt) VALUES
('voting.categories.all', 'All', 'key', 'en', MD5('voting.categories.all_en'), 1, NOW(), NOW(), NOW()),
('voting.categories.shooting', 'Shooting', 'key', 'en', MD5('voting.categories.shooting_en'), 1, NOW(), NOW(), NOW()),
('voting.categories.action', 'Action', 'key', 'en', MD5('voting.categories.action_en'), 1, NOW(), NOW(), NOW()),
('voting.categories.casual', 'Casual', 'key', 'en', MD5('voting.categories.casual_en'), 1, NOW(), NOW(), NOW()),
('voting.categories.survival', 'Survival', 'key', 'en', MD5('voting.categories.survival_en'), 1, NOW(), NOW(), NOW()),
('voting.categories.puzzle', 'Puzzle', 'key', 'en', MD5('voting.categories.puzzle_en'), 1, NOW(), NOW(), NOW()),
('voting.categories.story', 'Story', 'key', 'en', MD5('voting.categories.story_en'), 1, NOW(), NOW(), NOW()),
('voting.categories.simulation', 'Simulation', 'key', 'en', MD5('voting.categories.simulation_en'), 1, NOW(), NOW(), NOW()),
('voting.categories.strategy', 'Strategy', 'key', 'en', MD5('voting.categories.strategy_en'), 1, NOW(), NOW(), NOW()),
('voting.categories.other', 'Other', 'key', 'en', MD5('voting.categories.other_en'), 1, NOW(), NOW(), NOW()),

('pastWorks.categories.all', 'All', 'key', 'en', MD5('pastWorks.categories.all_en'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.shooting', 'Shooting', 'key', 'en', MD5('pastWorks.categories.shooting_en'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.action', 'Action', 'key', 'en', MD5('pastWorks.categories.action_en'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.casual', 'Casual', 'key', 'en', MD5('pastWorks.categories.casual_en'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.survival', 'Survival', 'key', 'en', MD5('pastWorks.categories.survival_en'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.puzzle', 'Puzzle', 'key', 'en', MD5('pastWorks.categories.puzzle_en'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.story', 'Story', 'key', 'en', MD5('pastWorks.categories.story_en'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.simulation', 'Simulation', 'key', 'en', MD5('pastWorks.categories.simulation_en'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.strategy', 'Strategy', 'key', 'en', MD5('pastWorks.categories.strategy_en'), 1, NOW(), NOW(), NOW()),
('pastWorks.categories.other', 'Other', 'key', 'en', MD5('pastWorks.categories.other_en'), 1, NOW(), NOW(), NOW());

-- 插入分类配置到ContestConfig表
INSERT INTO ContestConfig (configKey, configValue, description, createdAt, updatedAt) VALUES
('categories', '{"categories":[{"key":"all","label":"全部","labelEn":"All","order":0},{"key":"shooting","label":"射击","labelEn":"Shooting","order":1},{"key":"action","label":"动作","labelEn":"Action","order":2},{"key":"casual","label":"休闲","labelEn":"Casual","order":3},{"key":"survival","label":"生存","labelEn":"Survival","order":4},{"key":"puzzle","label":"解谜推理","labelEn":"Puzzle","order":5},{"key":"story","label":"剧情","labelEn":"Story","order":6},{"key":"simulation","label":"模拟经营","labelEn":"Simulation","order":7},{"key":"strategy","label":"策略","labelEn":"Strategy","order":8},{"key":"other","label":"其他","labelEn":"Other","order":9}]}', '作品分类配置', NOW(), NOW())
ON DUPLICATE KEY UPDATE 
configValue = VALUES(configValue),
description = VALUES(description),
updatedAt = NOW();