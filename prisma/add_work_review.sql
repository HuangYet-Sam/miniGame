-- 添加审核反馈字段到Work表
ALTER TABLE `Work` ADD COLUMN `reviewFeedback` TEXT NULL;

-- 创建审核历史记录表
CREATE TABLE `WorkReview` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `workId` INTEGER NOT NULL,
  `reviewerId` INTEGER NOT NULL,
  `status` VARCHAR(191) NOT NULL,
  `feedback` TEXT NULL,
  `reviewDate` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  
  PRIMARY KEY (`id`),
  INDEX `WorkReview_workId_fkey` (`workId`),
  INDEX `WorkReview_reviewerId_fkey` (`reviewerId`),
  CONSTRAINT `WorkReview_workId_fkey` FOREIGN KEY (`workId`) REFERENCES `Work` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `WorkReview_reviewerId_fkey` FOREIGN KEY (`reviewerId`) REFERENCES `User` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
); 