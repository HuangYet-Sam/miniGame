/*
MySQL Backup
Database: minigame_db
Backup Time: 2025-06-19 13:33:39
*/

SET FOREIGN_KEY_CHECKS=0;
DROP TABLE IF EXISTS `minigame_db`.`Author`;
DROP TABLE IF EXISTS `minigame_db`.`User`;
DROP TABLE IF EXISTS `minigame_db`.`VoteRecord`;
DROP TABLE IF EXISTS `minigame_db`.`Work`;
CREATE TABLE `Author` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `workId` int NOT NULL,
  `email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `avatar` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `userId` int DEFAULT NULL,
  `className` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `college` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `teamType` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `Author_workId_fkey` (`workId`) USING BTREE,
  KEY `Author_userId_fkey` (`userId`) USING BTREE,
  CONSTRAINT `Author_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `Author_workId_fkey` FOREIGN KEY (`workId`) REFERENCES `Work` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=103 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
CREATE TABLE `User` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `password` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `avatar` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `User_email_key` (`email`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
CREATE TABLE `VoteRecord` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ip` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `workId` int NOT NULL,
  `voteDate` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `VoteRecord_ip_workId_voteDate_key` (`ip`,`workId`,`voteDate`) USING BTREE,
  KEY `VoteRecord_workId_fkey` (`workId`) USING BTREE,
  CONSTRAINT `VoteRecord_workId_fkey` FOREIGN KEY (`workId`) REFERENCES `Work` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=98 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
CREATE TABLE `Work` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `year` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `image` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `views` int NOT NULL DEFAULT '0',
  `award` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tech` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `votes` int NOT NULL DEFAULT '0',
  `status` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `isActive` tinyint(1) NOT NULL,
  `submitDate` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
  `demoUrl` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `downloadUrl` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cloudUrl` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cloudType` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `videoUrl` varchar(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `createdAt` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` datetime(3) NOT NULL,
  `plays` int NOT NULL DEFAULT '0',
  `userId` int DEFAULT NULL,
  `aiResources` text COLLATE utf8mb4_unicode_ci,
  `thirdPartyResources` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`) USING BTREE,
  KEY `Work_userId_fkey` (`userId`) USING BTREE,
  CONSTRAINT `Work_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User` (`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=53 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;
BEGIN;
LOCK TABLES `minigame_db`.`Author` WRITE;
DELETE FROM `minigame_db`.`Author`;
INSERT INTO `minigame_db`.`Author` (`id`,`name`,`role`,`workId`,`email`,`avatar`,`userId`,`className`,`college`,`teamType`) VALUES (70, '陈恩城', '美术', 1, 'chenencheng@example.com', '/images/avatars/avatar-1.png', NULL, NULL, NULL, NULL),(71, '张丽婷', '策划', 1, 'zhanglitong@example.com', '/images/avatars/avatar-2.png', NULL, NULL, NULL, NULL),(72, '王嘉姿', '策划', 2, 'wangjiazi@example.com', '/images/avatars/avatar-3.png', NULL, NULL, NULL, NULL),(73, '黄伟强', '程序', 2, 'huangweiqiang@example.com', '/images/avatars/avatar-4.png', NULL, NULL, NULL, NULL),(74, '邱盈', '美术', 2, 'qiuying@example.com', '/images/avatars/avatar-5.png', NULL, NULL, NULL, NULL),(75, '林广豪', '策划', 3, 'linguanghao@example.com', '/images/avatars/avatar-6.png', NULL, NULL, NULL, NULL),(76, '钟文杰', '程序', 3, 'zhongwenjie@example.com', '/images/avatars/avatar-7.png', NULL, NULL, NULL, NULL),(77, '黄浩彬', '美术', 3, 'huanghaobin@example.com', '/images/avatars/avatar-8.png', NULL, NULL, NULL, NULL),(78, '林尹聪', '策划', 4, 'linyintong@example.com', '/images/avatars/avatar-9.png', NULL, NULL, NULL, NULL),(79, '李宏亮', '程序', 4, 'lihongliang@example.com', '/images/avatars/avatar-10.png', NULL, NULL, NULL, NULL),(80, '刘微', '美术', 4, 'liuwei@example.com', '/images/avatars/avatar-11.png', NULL, NULL, NULL, NULL),(81, '林湘', '策划', 5, 'linxiang@example.com', '/images/avatars/avatar-12.png', NULL, NULL, NULL, NULL),(82, '黄汶婷', '程序、美术', 5, 'huangwenting@example.com', '/images/avatars/avatar-13.png', NULL, NULL, NULL, NULL),(83, '杨凡', '策划', 6, 'yangfan@example.com', '/images/avatars/avatar-14.png', NULL, NULL, NULL, NULL),(84, '郑智壕', '美术', 6, 'zhengzhihao@example.com', '/images/avatars/avatar-15.png', NULL, NULL, NULL, NULL),(85, '林显恒', '程序', 6, 'linxianheng@example.com', '/images/avatars/avatar-16.png', NULL, NULL, NULL, NULL),(86, '刘淮', '策划', 7, 'liuhuai@example.com', '/images/avatars/avatar-17.png', NULL, NULL, NULL, NULL),(87, '李心怡', '美术', 7, 'lixinyi@example.com', '/images/avatars/avatar-18.png', NULL, NULL, NULL, NULL),(88, '洪怀茂', '程序、策划', 8, 'honghuimao@example.com', '/images/avatars/avatar-19.png', NULL, NULL, NULL, NULL),(89, '曾灿', '美术、策划', 8, 'zengcan@example.com', '/images/avatars/avatar-20.png', NULL, NULL, NULL, NULL),(90, '冯天明', '个人', 9, 'fengtianming@example.com', '/images/avatars/avatar-21.png', NULL, NULL, NULL, NULL),(91, '林湘', '策划', 10, 'linxiang@example.com', '/images/avatars/avatar-22.png', NULL, NULL, NULL, NULL),(92, '黄汶婷', '程序、美术', 10, 'huangwenting@example.com', '/images/avatars/avatar-23.png', NULL, NULL, NULL, NULL),(101, '黄月森', '策划', 52, NULL, NULL, NULL, '22本小学教育25班', 'AI学院', '华商校内队伍'),(102, 'HuangYetSam', '美术', 52, NULL, NULL, NULL, NULL, NULL, '华商校外队伍')
;
UNLOCK TABLES;
COMMIT;
BEGIN;
LOCK TABLES `minigame_db`.`User` WRITE;
DELETE FROM `minigame_db`.`User`;
INSERT INTO `minigame_db`.`User` (`id`,`email`,`name`,`password`,`avatar`,`createdAt`,`updatedAt`) VALUES (1, 'test@example.com', '测试用户', '$2b$10$L0CIwRPiBawgQkhCbHHdVewub9oezQbL3Iz89sBpHZydxe1p7.fQu', '/images/avatars/avatar-1.png', '2025-06-15 07:36:41.323', '2025-06-15 07:36:41.323'),(2, 'admin@example.com', '管理员', '$2b$10$L0CIwRPiBawgQkhCbHHdVewub9oezQbL3Iz89sBpHZydxe1p7.fQu', '/images/avatars/avatar-2.png', '2025-06-15 07:36:41.371', '2025-06-15 07:36:41.371'),(3, 'huangyetsam@gmail.com', 'HuangYetSam', '$2b$10$L0CIwRPiBawgQkhCbHHdVewub9oezQbL3Iz89sBpHZydxe1p7.fQu', '/images/avatars/default-5.svg', '2025-06-15 08:01:40.700', '2025-06-15 13:28:09.778'),(4, 'huangyuesen@xuanyuan.com.cn', 'HuangYetSam', '$2b$10$CcxLaXfshzjzd0.O1G4DrOEKsVwqYFNpnp3Zk6S/oyz2PMqUMWHf.', NULL, '2025-06-18 12:18:08.151', '2025-06-18 12:18:08.151')
;
UNLOCK TABLES;
COMMIT;
BEGIN;
LOCK TABLES `minigame_db`.`VoteRecord` WRITE;
DELETE FROM `minigame_db`.`VoteRecord`;
INSERT INTO `minigame_db`.`VoteRecord` (`id`,`ip`,`workId`,`voteDate`) VALUES (61, '::1', 2, '2025-06-15 08:00:02.823'),(62, '::1', 3, '2025-06-15 08:00:08.769'),(64, '::1', 3, '2025-06-15 13:01:04.652'),(65, '::1', 4, '2025-06-15 13:01:14.305'),(66, '::1', 4, '2025-06-15 13:01:15.060'),(67, '::1', 4, '2025-06-15 13:01:18.125'),(59, '::1', 5, '2025-06-15 07:59:04.631'),(60, '::1', 5, '2025-06-15 07:59:07.750'),(63, '::1', 5, '2025-06-15 08:00:16.932'),(68, '::1', 5, '2025-06-15 13:01:58.440'),(90, '::1', 12, '2025-06-17 14:23:46.675'),(77, '::1', 13, '2025-06-16 04:58:00.531'),(78, '::1', 13, '2025-06-16 04:58:02.741'),(79, '::1', 15, '2025-06-16 13:19:03.503'),(94, '::1', 15, '2025-06-17 14:28:00.625'),(80, '::1', 17, '2025-06-16 13:19:10.554'),(69, '::1', 18, '2025-06-16 03:46:26.184'),(70, '::1', 18, '2025-06-16 03:46:28.339'),(71, '::1', 18, '2025-06-16 03:46:29.740'),(72, '::1', 18, '2025-06-16 03:46:30.378'),(73, '::1', 18, '2025-06-16 03:46:31.039'),(81, '::1', 18, '2025-06-16 13:19:16.756'),(89, '::1', 18, '2025-06-17 14:15:24.763'),(82, '::1', 20, '2025-06-17 14:11:06.626'),(93, '::1', 20, '2025-06-17 14:27:58.252'),(95, '::1', 20, '2025-06-17 14:28:13.708'),(97, '::1', 52, '2025-06-18 13:28:58.715'),(96, '::ffff:192.168.10.109', 13, '2025-06-17 14:28:21.080'),(87, '::ffff:192.168.10.109', 16, '2025-06-17 14:15:03.608'),(88, '::ffff:192.168.10.109', 16, '2025-06-17 14:15:07.614'),(83, '::ffff:192.168.10.109', 18, '2025-06-17 14:14:18.425'),(84, '::ffff:192.168.10.109', 18, '2025-06-17 14:14:33.392'),(85, '::ffff:192.168.10.109', 18, '2025-06-17 14:14:41.618'),(86, '::ffff:192.168.10.109', 18, '2025-06-17 14:14:49.346'),(91, '::ffff:192.168.10.109', 18, '2025-06-17 14:27:39.571'),(92, '::ffff:192.168.10.109', 18, '2025-06-17 14:27:43.587'),(40, '192.168.1.1', 1, '2025-06-15 07:47:18.406'),(43, '192.168.1.1', 2, '2025-06-15 07:47:18.406'),(45, '192.168.1.1', 3, '2025-06-15 07:47:18.406'),(41, '192.168.1.2', 1, '2025-06-15 07:47:18.406'),(44, '192.168.1.2', 2, '2025-06-15 07:47:18.406'),(46, '192.168.1.2', 4, '2025-06-15 07:47:18.406'),(42, '192.168.1.3', 1, '2025-06-15 07:47:18.406'),(47, '192.168.1.3', 5, '2025-06-15 07:47:18.406'),(48, '192.168.1.4', 6, '2025-06-15 07:47:18.406'),(49, '192.168.1.5', 7, '2025-06-15 07:47:18.406'),(50, '192.168.1.6', 8, '2025-06-15 07:47:18.406'),(51, '192.168.1.7', 9, '2025-06-15 07:47:18.406'),(52, '192.168.1.8', 10, '2025-06-15 07:47:18.406')
;
UNLOCK TABLES;
COMMIT;
BEGIN;
LOCK TABLES `minigame_db`.`Work` WRITE;
DELETE FROM `minigame_db`.`Work`;
INSERT INTO `minigame_db`.`Work` (`id`,`title`,`year`,`category`,`image`,`views`,`award`,`tech`,`description`,`votes`,`status`,`isActive`,`submitDate`,`demoUrl`,`downloadUrl`,`cloudUrl`,`cloudType`,`videoUrl`,`createdAt`,`updatedAt`,`plays`,`userId`,`aiResources`,`thirdPartyResources`) VALUES (1, '无尽回响', '2024', '动作', '/images/works/uploads/wujin-huixiang-cover.png', 121, '二等奖、最佳人气奖', 'Unity, C#', '玩家将扮演一位挑战者，穿越时空的界限，来到神秘的试炼之地。在古老的石碑前，赋予了一个艰巨的任务--探索试炼之地，解开试炼祭坛的谜团，最终战胜强大的敌人，揭开试炼场的无尽轮回真相;在游戏过程中，玩家可以拾取各种装备用以与敌人战斗和通过地形障碍翻越躲避敌人。', 45, 'approved', 0, '2024-06-01', 'https://example.com/demo1', 'https://example.com/download1', 'https://pan.baidu.com/s/15pO3EnyAenzda-f2IB34EA?pwd=a3pr', 'baidu', '/videos/works/uploads/wujin-huixiang.mp4', '2025-06-15 07:47:18.401', '2025-06-16 13:15:24.998', 80, 1, NULL, NULL),(2, '爆炸球', '2024', '休闲', '/images/works/uploads/baozhaqiu-cover.png', 100, '最佳原创奖', 'Unity, C#', '玩家控制角色在由方块组成的迷宫中移动，放置炸弹攻击敌人。游戏中有补血剂和加速剂、三角宝石等特殊道具。要达成游戏的终极目的---击败怪物，玩家可能需要多次尝试和练习。考虑到游戏的难度和目标，以及玩家需要不断尝试不同的策略来达到最终的胜利。', 31, 'approved', 0, '2024-06-02', 'https://example.com/demo2', 'https://example.com/download2', 'https://pan.aliyun.com/s/15pO3EnyAenzda-f2IB34EA?pwd=a3pr', 'aliyun', '/videos/works/uploads/baozhaqiu.mp4', '2025-06-15 07:47:18.399', '2025-06-16 07:50:55.727', 61, 1, NULL, NULL),(3, '混沌迷途', '2024', '射击', '/images/works/uploads/hundun-mitu-cover.png', 111, '一等奖', 'Unity, C#', '玩家扮演一名孤独的游侠，踏入危险的地下城，寻找失落的灵魂碎片。随机地牢探险回合制战斗，玩家在资源有限的挑战中求生，每次死亡即重启冒险，带来无尽变化与独特体验。', 42, 'approved', 0, '2024-06-03', 'https://example.com/demo3', 'https://example.com/download3', 'https://pan.baidu.com/s/15pO3EnyAenzda-f2IB34EA?pwd=a3pr', 'baidu', '/videos/works/uploads/hundun-mitu.mp4', '2025-06-15 07:47:18.402', '2025-06-15 13:34:29.854', 66, 1, NULL, NULL),(4, '浮生', '2024', '生存', '/images/works/uploads/fusheng-cover.png', 130, NULL, 'Unity, C#', '动作类型游戏，玩家通过收集金币和经验值提升角色等级，增强角色属性，通过打怪提高闯关难度。', 59, 'approved', 0, '2024-06-04', 'https://example.com/demo4', 'https://example.com/download4', 'https://pan.aliyun.com/s/15pO3EnyAenzda-f2IB34EA?pwd=a3pr', 'aliyun', '/videos/works/uploads/fusheng.mp4', '2025-06-15 07:47:18.397', '2025-06-15 13:01:18.140', 80, 2, NULL, NULL),(5, '末世寻药录', '2024', '解谜推理', '/images/works/uploads/moshixunyaolu-cover.png', 142, NULL, 'Unity, C#', '小女孩在房间中寻找电池、手电筒、地图和迷宫答案，收集齐后出门寻找药物，拯救患病的家人。', 59, 'approved', 0, '2024-06-05', 'https://example.com/demo5', 'https://example.com/download5', 'https://pan.baidu.com/s/15pO3EnyAenzda-f2IB34EA?pwd=a3pr', 'baidu', '/videos/works/uploads/moshixunyaolu.mp4', '2025-06-15 07:47:18.396', '2025-06-16 12:03:54.422', 85, 2, NULL, NULL),(6, '梦成', '2024', '动作', '/images/works/uploads/mengcheng-cover.png', 151, NULL, 'Unity, C#', '闯关战斗游戏，玩家在特定区域击败数波敌人，最后战胜BOSS。', 60, 'approved', 0, '2024-06-06', 'https://example.com/demo6', 'https://example.com/download6', 'https://pan.aliyun.com/s/15pO3EnyAenzda-f2IB34EA?pwd=a3pr', 'aliyun', '/videos/works/uploads/mengcheng.mp4', '2025-06-15 07:47:18.395', '2025-06-15 12:41:20.504', 90, 2, NULL, NULL),(7, '暗影猎人', '2024', '生存', '/images/works/uploads/anyin-lieren-cover.png', 160, NULL, 'Unity, C#', '玩家在敌群中求生，收集道具和武器强化角色。', 65, 'approved', 0, '2024-06-07', 'https://example.com/demo7', 'https://example.com/download7', 'https://pan.baidu.com/s/15pO3EnyAenzda-f2IB34EA?pwd=a3pr', 'baidu', '/videos/works/uploads/anyin-lieren.mp4', '2025-06-15 07:47:18.394', '2025-06-15 07:47:18.364', 95, 2, NULL, NULL),(8, '脑洞莱', '2024', '休闲', '/images/works/uploads/naodong-lai-cover.png', 173, '三等奖', 'Unity, C#', '玩家操控主角小莱找回名画失去的色彩。玩家可以在游戏中点亮一幅幅梵高的画，\"恢复颜色前后对比，给玩家视觉冲击，)加深玩家对名画的印象，帮助玩家鉴赏名画，培养鉴赏兴趣。', 70, 'approved', 0, '2024-06-08', 'https://example.com/demo8', 'https://example.com/download8', 'https://pan.aliyun.com/s/15pO3EnyAenzda-f2IB34EA?pwd=a3pr', 'aliyun', '/videos/works/uploads/naodong-lai.mp4', '2025-06-15 07:47:18.400', '2025-06-17 01:34:45.036', 102, 2, NULL, NULL),(9, '南越王的剑', '2024', '休闲', '/images/works/uploads/nanyuewang-jian.png', 182, NULL, 'Unity, C#', '双人互动游戏，玩家通过掷骰子使人物前进，可选择路线，先到达终点者获胜。', 75, 'approved', 0, '2024-06-09', 'https://example.com/demo9', 'https://example.com/download9', 'https://pan.baidu.com/s/15pO3EnyAenzda-f2IB34EA?pwd=a3pr\r\nhttps://pan.aliyun.com/s/15pO3EnyAenzda-f2IB34EA?pwd=a3pr\r\n', 'baidu', '/videos/works/uploads/nanyuewang.mp4', '2025-06-15 07:47:18.392', '2025-06-16 13:15:16.248', 107, 2, NULL, NULL),(10, '双笙', '2024', '动作', '/images/works/uploads/shuangsheng-cover.png', 190, NULL, 'Unity, C#', '闯关小游戏，玩家通过打败心魔，寻找真正的自我。', 80, 'approved', 0, '2024-06-10', 'https://example.com/demo10', 'https://example.com/download10', 'https://pan.baidu.com/s/15pO3EnyAenzda-f2IB34EA?pwd=a3pr\r\nhttps://pan.aliyun.com/s/15pO3EnyAenzda-f2IB34EA?pwd=a3pr\r\n', 'baidu', '/videos/works/uploads/shuangsheng.mp4', '2025-06-15 07:47:18.391', '2025-06-15 07:47:18.398', 110, 2, NULL, NULL),(11, '星际穿越', '2025', '动作', '/images/works/uploads/xingji-chuanyue.png', 125, NULL, 'Unity, C#', '玩家驾驶飞船穿越星际，探索未知的星系和外星文明。', 48, 'approved', 1, '2024-06-11', 'https://example.com/demo11', 'https://example.com/download11', 'https://pan.baidu.com/s/1234567890abcdef?pwd=1234', 'baidu', '/videos/works/uploads/xingji-chuanyue.mp4', '2025-06-16 08:00:00.000', '2025-06-16 13:00:00.000', 111, 2, NULL, NULL),(12, '未来都市', '2025', '休闲', '/images/works/uploads/weilai-dushi.png', 135, NULL, 'Unity, C#', '玩家在未来的都市中建设城市，管理资源，发展经济。', 53, 'approved', 1, '2024-06-12', 'https://example.com/demo12', 'https://example.com/download12', 'https://pan.baidu.com/s/1234567890abcdef?pwd=1234', 'baidu', '/videos/works/uploads/weilai-dushi.mp4', '2025-06-16 08:05:00.000', '2025-06-17 14:23:46.694', 112, 2, NULL, NULL),(13, '森林探险', '2025', '射击', '/images/works/uploads/senlin-tanxian.png', 145, NULL, 'Unity, C#', '玩家在神秘的森林中探险，解开谜题，寻找宝藏。', 59, 'approved', 1, '2024-06-13', 'https://example.com/demo13', 'https://example.com/download13', 'https://pan.baidu.com/s/1234567890abcdef?pwd=1234', 'baidu', '/videos/works/uploads/senlin-tanxian.mp4', '2025-06-16 08:10:00.000', '2025-06-17 14:28:21.086', 113, 2, NULL, NULL),(14, '海底世界', '2025', '生存', '/images/works/uploads/hai-di-shijie.png', 155, NULL, 'Unity, C#', '玩家在海底世界中探索，与海洋生物互动，解开谜题。', 60, 'approved', 1, '2024-06-14', 'https://example.com/demo14', 'https://example.com/download14', 'https://pan.baidu.com/s/1234567890abcdef?pwd=1234', 'baidu', '/videos/works/uploads/hai-di-shijie.mp4', '2025-06-16 08:15:00.000', '2025-06-16 13:15:00.000', 114, 2, NULL, NULL),(15, '时空之门', '2025', '解谜推理', '/images/works/uploads/shikong-zhimen.png', 165, NULL, 'Unity, C#', '玩家穿越时空之门，探索不同的历史时期，解开谜团。', 66, 'approved', 1, '2024-06-15', 'https://example.com/demo15', 'https://example.com/download15', 'https://pan.baidu.com/s/1234567890abcdef?pwd=1234', 'baidu', '/videos/works/uploads/shikong-zhimen.mp4', '2025-06-16 08:20:00.000', '2025-06-17 14:28:00.642', 115, 2, NULL, NULL),(16, '末日生存', '2025', '动作', '/images/works/uploads/mori-shengcun.png', 175, NULL, 'Unity, C#', '玩家在末日世界中生存，收集资源，对抗僵尸。', 70, 'approved', 1, '2024-06-16', 'https://example.com/demo16', 'https://example.com/download16', 'https://pan.baidu.com/s/1234567890abcdef?pwd=1234', 'baidu', '/videos/works/uploads/mori-shengcun.mp4', '2025-06-16 08:25:00.000', '2025-06-17 14:15:07.620', 116, 2, NULL, NULL),(17, '机甲战士', '2025', '生存', '/images/works/uploads/ji-jia-zhanshi.png', 185, NULL, 'Unity, C#', '玩家驾驶机甲，与敌人战斗，保卫地球。', 73, 'approved', 1, '2024-06-17', 'https://example.com/demo17', 'https://example.com/download17', 'https://pan.baidu.com/s/1234567890abcdef?pwd=1234', 'baidu', '/videos/works/uploads/ji-jia-zhanshi.mp4', '2025-06-16 08:30:00.000', '2025-06-16 13:19:10.556', 117, 2, NULL, NULL),(18, '神秘遗迹', '2025', '休闲', '/images/works/uploads/shenmi-yiji.png', 195, NULL, 'Unity, C#', '玩家探索神秘遗迹，解开古代文明的谜团。', 89, 'approved', 1, '2024-06-18', 'https://example.com/demo18', 'https://example.com/download18', 'https://pan.baidu.com/s/1234567890abcdef?pwd=1234', 'baidu', '/videos/works/uploads/shenmi-yiji.mp4', '2025-06-16 08:35:00.000', '2025-06-17 14:27:43.593', 118, 2, NULL, NULL),(19, '超级英雄', '2025', '休闲', '/images/works/uploads/chaoji-yingxiong.png', 206, NULL, 'Unity, C#', '玩家扮演超级英雄，拯救世界，与反派战斗。', 80, 'approved', 1, '2024-06-19', 'https://example.com/demo19', 'https://example.com/download19', 'https://pan.baidu.com/s/1234567890abcdef?pwd=1234', 'baidu', '/videos/works/uploads/chaoji-yingxiong.mp4', '2025-06-16 08:40:00.000', '2025-06-15 14:11:07.376', 119, 2, NULL, NULL),(20, '时空旅者', '2025', '动作', '/images/works/uploads/shikong-lvzhe.png', 215, NULL, 'Unity, C#', '玩家作为时空旅者，探索不同的平行宇宙，解开宇宙的奥秘。', 87, 'approved', 1, '2024-06-20', 'https://example.com/demo20', 'https://example.com/download20', 'https://pan.baidu.com/s/1234567890abcdef?pwd=1234', 'baidu', '/videos/works/uploads/shikong-lvzhe.mp4', '2025-06-16 08:45:00.000', '2025-06-17 14:28:13.718', 120, 3, NULL, NULL),(52, '111', '2025', '休闲', '/images/works/uploads/6dcfbb1f-c23f-47a0-ba9f-8e242770e4f5.png', 1, NULL, '', '321', 1, 'draft', 1, '2025/6/18', '', '/games/uploads/f459bf55-c5de-411a-b704-993b61ce38b4.zip', '', '', '/videos/works/uploads/194c9334-2a39-4e25-bd86-4e685184aae6.mp4', '2025-06-18 13:26:34.570', '2025-06-18 14:20:45.719', 1, 4, '4444', '3333')
;
UNLOCK TABLES;
COMMIT;
