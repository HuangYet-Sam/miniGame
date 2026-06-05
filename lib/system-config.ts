import { prisma } from "@/lib/prisma";

// 系统配置类型定义
export interface SystemConfig {
  // 认证配置
  userSessionExpiry: number;
  adminSessionExpiry: number;
  
  // 文件上传配置
  maxImageSize: number;
  maxVideoSize: number;
  maxGameSize: number;
  
  // 允许的文件类型
  allowedImageTypes: string[];
  allowedVideoTypes: string[];
  allowedGameExtensions: string[];
  
  // 系统安全配置
  enableRegistration: boolean;
  enableVoting: boolean;
  enableWorkSubmission: boolean;
  
  // 缓存配置
  manifestCacheTime: number;
  apiCacheTime: number;
}

// 默认系统配置
export const DEFAULT_SYSTEM_CONFIG: SystemConfig = {
  // 认证配置
  userSessionExpiry: 7 * 24 * 60 * 60, // 7天（秒）
  adminSessionExpiry: 24 * 60 * 60, // 24小时（秒）
  
  // 文件上传配置
  maxImageSize: 10 * 1024 * 1024, // 10MB
  maxVideoSize: 500 * 1024 * 1024, // 500MB
  maxGameSize: 500 * 1024 * 1024, // 500MB
  
  // 允许的文件类型
  allowedImageTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif", "image/svg+xml"],
  allowedVideoTypes: ["video/mp4", "video/webm", "video/ogg"],
  allowedGameExtensions: ["zip", "rar", "7z", "tar", "gz", "exe", "dmg", "apk"],
  
  // 系统安全配置
  enableRegistration: true,
  enableVoting: true,
  enableWorkSubmission: true,
  
  // 缓存配置
  manifestCacheTime: 3600, // 1小时
  apiCacheTime: 300, // 5分钟
};

// 缓存系统配置
let cachedConfig: SystemConfig | null = null;
let lastFetchTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存，减少数据库查询但保持相对实时

/**
 * 获取系统配置
 * @param useCache 是否使用缓存，默认true
 * @returns 系统配置对象
 */
export async function getSystemConfig(useCache = true): Promise<SystemConfig> {
  const now = Date.now();
  
  // 如果有缓存且未过期，直接返回缓存
  if (useCache && cachedConfig && (now - lastFetchTime) < CACHE_DURATION) {
    return cachedConfig;
  }
  
  try {
    // 从数据库获取配置
    const settings = await prisma.systemSettings.findMany({
      where: {
        category: 'system'
      }
    });

    // 构建配置对象
    const config: SystemConfig = { ...DEFAULT_SYSTEM_CONFIG };
    
    settings.forEach(setting => {
      const value = setting.settingValue;
      if (value !== null) {
        try {
          // 尝试解析JSON值
          const parsedValue = JSON.parse(value);
          (config as unknown as Record<string, unknown>)[setting.settingKey] = parsedValue;
        } catch {
          // 如果解析失败，使用字符串值
          (config as unknown as Record<string, unknown>)[setting.settingKey] = value;
        }
      }
    });

    // 更新缓存
    cachedConfig = config;
    lastFetchTime = now;
    
    return config;
  } catch (error) {
    console.error('获取系统配置失败，使用默认配置:', error);
    return DEFAULT_SYSTEM_CONFIG;
  }
}

/**
 * 获取特定的系统配置项
 * @param key 配置键名
 * @param defaultValue 默认值
 * @returns 配置值
 */
export async function getSystemConfigValue<T>(
  key: keyof SystemConfig,
  defaultValue?: T
): Promise<T> {
  const config = await getSystemConfig();
  const value = config[key];
  return value !== undefined ? (value as T) : (defaultValue as T);
}

/**
 * 清除系统配置缓存
 */
/**
 * 清除系统配置缓存
 * 在配置更新后调用此函数确保获取最新配置
 */
export function clearSystemConfigCache(): void {
  cachedConfig = null;
  lastFetchTime = 0;
}

/**
 * 强制刷新系统配置
 * 忽略缓存，直接从数据库获取最新配置
 */
export async function refreshSystemConfig(): Promise<SystemConfig> {
  return await getSystemConfig(false);
}

/**
 * 获取JWT会话过期时间（字符串格式）
 * @param isAdmin 是否为管理员
 * @returns JWT过期时间字符串
 */
export async function getJWTExpiryString(isAdmin = false): Promise<string> {
  const config = await getSystemConfig();
  const expiry = isAdmin ? config.adminSessionExpiry : config.userSessionExpiry;
  
  // 转换为字符串格式
  if (expiry >= 24 * 60 * 60) {
    const days = Math.floor(expiry / (24 * 60 * 60));
    return `${days}d`;
  } else if (expiry >= 60 * 60) {
    const hours = Math.floor(expiry / (60 * 60));
    return `${hours}h`;
  } else {
    const minutes = Math.floor(expiry / 60);
    return `${minutes}m`;
  }
}

/**
 * 检查功能是否启用
 * @param feature 功能名称
 * @returns 是否启用
 */
export async function isFeatureEnabled(
  feature: 'registration' | 'voting' | 'workSubmission'
): Promise<boolean> {
  const config = await getSystemConfig();
  
  switch (feature) {
    case 'registration':
      return config.enableRegistration;
    case 'voting':
      return config.enableVoting;
    case 'workSubmission':
      return config.enableWorkSubmission;
    default:
      return false;
  }
}

/**
 * 获取文件上传配置
 * @param fileType 文件类型
 * @returns 文件上传配置
 */
export async function getFileUploadConfig(fileType: 'image' | 'video' | 'game') {
  const config = await getSystemConfig();
  
  switch (fileType) {
    case 'image':
      return {
        maxSize: config.maxImageSize,
        allowedTypes: config.allowedImageTypes,
        maxSizeMB: Math.round(config.maxImageSize / (1024 * 1024))
      };
    case 'video':
      return {
        maxSize: config.maxVideoSize,
        allowedTypes: config.allowedVideoTypes,
        maxSizeMB: Math.round(config.maxVideoSize / (1024 * 1024))
      };
    case 'game':
      return {
        maxSize: config.maxGameSize,
        allowedTypes: config.allowedGameExtensions,
        maxSizeMB: Math.round(config.maxGameSize / (1024 * 1024))
      };
    default:
      throw new Error(`不支持的文件类型: ${fileType}`);
  }
}