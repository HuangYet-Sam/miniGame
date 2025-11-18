-- CreateTable
CREATE TABLE `TranslationCache` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `cacheKey` VARCHAR(191) NOT NULL,
    `sourceText` TEXT NOT NULL,
    `translatedText` TEXT NOT NULL,
    `sourceLocale` VARCHAR(191) NOT NULL,
    `targetLocale` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `expiresAt` DATETIME(3) NOT NULL,
    `hitCount` INTEGER NOT NULL DEFAULT 0,
    `lastUsedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `TranslationCache_cacheKey_key`(`cacheKey`),
    INDEX `TranslationCache_sourceLocale_targetLocale_idx`(`sourceLocale`, `targetLocale`),
    INDEX `TranslationCache_expiresAt_idx`(`expiresAt`),
    INDEX `TranslationCache_lastUsedAt_idx`(`lastUsedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;