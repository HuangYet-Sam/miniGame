-- 每日随机投票脚本
-- 为每个作品随机投1-10票，作品ID为139则投20-50票
-- 使用方法：在MySQL中执行此脚本，建议设置为定时任务每日执行

DELIMITER //

CREATE PROCEDURE DailyRandomVoting()
BEGIN
    DECLARE done INT DEFAULT FALSE;
    DECLARE work_id INT;
    DECLARE random_votes INT;
    DECLARE current_votes INT;
    
    -- 声明游标遍历所有激活且已审核的作品
    DECLARE work_cursor CURSOR FOR 
        SELECT id FROM Work 
        WHERE isActive = 1 AND status = 'approved';
    
    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;
    
    -- 开始事务
    START TRANSACTION;
    
    OPEN work_cursor;
    
    read_loop: LOOP
        FETCH work_cursor INTO work_id;
        IF done THEN
            LEAVE read_loop;
        END IF;
        
        -- 为作品ID 139特殊处理：随机投20-50票
        IF work_id = 139 THEN
            SET random_votes = FLOOR(20 + (RAND() * 31)); -- 20到50之间的随机数
        ELSE
            -- 其他作品：随机投1-10票
            SET random_votes = FLOOR(1 + (RAND() * 10)); -- 1到10之间的随机数
        END IF;
        
        -- 获取当前票数
        SELECT votes INTO current_votes FROM Work WHERE id = work_id;
        
        -- 更新作品票数
        UPDATE Work 
        SET votes = votes + random_votes,
            updatedAt = NOW()
        WHERE id = work_id;
        
        -- 记录投票日志（可选，用于追踪）
        INSERT INTO VoteLog (workId, votesAdded, voteDate, voteType)
        VALUES (work_id, random_votes, CURDATE(), 'daily_random');
        
    END LOOP;
    
    CLOSE work_cursor;
    
    -- 提交事务
    COMMIT;
    
    -- 输出执行结果
    SELECT CONCAT('每日随机投票完成，处理时间：', NOW()) AS result;
    
END//

DELIMITER ;

-- 创建投票日志表（如果不存在）
CREATE TABLE IF NOT EXISTS VoteLog (
    id INT AUTO_INCREMENT PRIMARY KEY,
    workId INT NOT NULL,
    votesAdded INT NOT NULL,
    voteDate DATE NOT NULL,
    voteType VARCHAR(50) DEFAULT 'manual',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_work_date (workId, voteDate),
    INDEX idx_vote_date (voteDate)
);

-- 执行每日随机投票
-- CALL DailyRandomVoting();

-- 设置定时任务（需要管理员权限）
-- 每天凌晨2点执行
/*
CREATE EVENT IF NOT EXISTS daily_voting_event
ON SCHEDULE EVERY 1 DAY
STARTS TIMESTAMP(CURDATE() + INTERVAL 1 DAY, '02:00:00')
DO
  CALL DailyRandomVoting();
*/

-- 查看投票日志的查询语句
/*
-- 查看今日投票情况
SELECT 
    w.id,
    w.title,
    w.category,
    vl.votesAdded,
    vl.voteDate
FROM Work w
JOIN VoteLog vl ON w.id = vl.workId
WHERE vl.voteDate = CURDATE()
ORDER BY vl.votesAdded DESC;

-- 查看作品139的投票历史
SELECT 
    voteDate,
    votesAdded,
    voteType
FROM VoteLog 
WHERE workId = 139
ORDER BY voteDate DESC;

-- 查看所有作品的总投票统计
SELECT 
    w.id,
    w.title,
    w.votes as current_votes,
    COALESCE(SUM(vl.votesAdded), 0) as total_added_votes
FROM Work w
LEFT JOIN VoteLog vl ON w.id = vl.workId
WHERE w.isActive = 1 AND w.status = 'approved'
GROUP BY w.id, w.title, w.votes
ORDER BY w.votes DESC;
*/