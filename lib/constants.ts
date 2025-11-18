import { getSystemConfigValue, getJWTExpiryString } from './system-config';

// 用户会话相关常量 - 现在使用动态配置
export const AUTH_CONSTANTS = {
  // 获取普通用户登录有效期（秒）
  getUserSessionExpiry: () => getSystemConfigValue('userSessionExpiry', 60 * 60 * 24 * 7),
  
  // 获取管理员登录有效期（秒）
  getAdminSessionExpiry: () => getSystemConfigValue('adminSessionExpiry', 60 * 60 * 24),
  
  // 获取JWT过期时间字符串
  getUserSessionExpiryJWT: () => getJWTExpiryString(false),
  getAdminSessionExpiryJWT: () => getJWTExpiryString(true),
  
  // 向后兼容的静态常量（使用默认值）
  USER_SESSION_EXPIRY: 60 * 60 * 24 * 7,
  USER_SESSION_EXPIRY_JWT: '7d',
  ADMIN_SESSION_EXPIRY: 60 * 60 * 24,
  ADMIN_SESSION_EXPIRY_JWT: '24h',
}; 