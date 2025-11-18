// 应用常量定义

// 分页相关常量
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 100,
  MIN_PAGE_SIZE: 5,
} as const

// 密码相关常量
export const PASSWORD = {
  MIN_LENGTH: 8,
  MAX_LENGTH: 128,
  DEFAULT_RESET_PASSWORD: '123456',
  VALIDATION_DEBOUNCE_MS: 300,
} as const

// 搜索相关常量
export const SEARCH = {
  DEBOUNCE_MS: 500,
  MIN_SEARCH_LENGTH: 2,
  MAX_SEARCH_LENGTH: 100,
} as const

// 网络请求相关常量
export const NETWORK = {
  DEFAULT_TIMEOUT_MS: 10000,
  SLOW_NETWORK_TIMEOUT_MS: 30000,
  FAST_NETWORK_TIMEOUT_MS: 5000,
  MAX_RETRY_ATTEMPTS: 3,
  RETRY_BASE_DELAY_MS: 1000,
  RETRY_MAX_DELAY_MS: 10000,
} as const

// UI 相关常量
export const UI = {
  TOAST_DURATION_MS: 3000,
  TOAST_SUCCESS_DURATION_MS: 2000,
  TOAST_ERROR_DURATION_MS: 5000,
  ANIMATION_DURATION_MS: 200,
  SKELETON_ROWS: 5,
} as const

// 表单验证相关常量
export const VALIDATION = {
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 50,
  EMAIL_MAX_LENGTH: 255,
  PHONE_PATTERN: /^1[3-9]\d{9}$/,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const

// 文件上传相关常量
export const UPLOAD = {
  MAX_FILE_SIZE_MB: 5,
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  AVATAR_MAX_SIZE_MB: 2,
} as const

// 缓存相关常量
export const CACHE = {
  USER_LIST_TTL_MS: 5 * 60 * 1000, // 5分钟
  SYSTEM_CONFIG_TTL_MS: 10 * 60 * 1000, // 10分钟
  STATS_TTL_MS: 2 * 60 * 1000, // 2分钟
} as const

// 权限相关常量
export const PERMISSIONS = {
  USER_MANAGEMENT: 'user:manage',
  USER_CREATE: 'user:create',
  USER_UPDATE: 'user:update',
  USER_DELETE: 'user:delete',
  SYSTEM_CONFIG: 'system:config',
  ANALYTICS_VIEW: 'analytics:view',
} as const

// 路由相关常量
export const ROUTES = {
  ADMIN_USERS: '/admin/users',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_ANALYTICS: '/admin/analytics',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
} as const

// API 端点常量
export const API_ENDPOINTS = {
  USERS: '/api/admin/users',
  USER_BY_ID: (id: string) => `/api/admin/users/${id}`,
  SYSTEM_CONFIG: '/api/admin/settings/system',
  UPLOAD_AVATAR: '/api/upload/avatar',
  ANALYTICS: '/api/admin/analytics',
  ANALYTICS_EVENTS: '/api/analytics/events',
  LOGS: '/api/admin/logs',
} as const

// 错误代码常量
export const ERROR_CODES = {
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  VALIDATION_ERROR: 422,
  INTERNAL_SERVER_ERROR: 500,
  NETWORK_ERROR: 'NETWORK_ERROR',
  TIMEOUT: 'TIMEOUT',
} as const

// 本地存储键名常量
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_PREFERENCES: 'user_preferences',
  THEME: 'theme',
  LANGUAGE: 'language',
  LAST_VISITED_PAGE: 'last_visited_page',
} as const

// 主题相关常量
export const THEME = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system',
} as const

// 语言相关常量
export const LANGUAGES = {
  ZH_CN: 'zh-CN',
  EN_US: 'en-US',
} as const

// 日期格式常量
export const DATE_FORMATS = {
  DISPLAY: 'YYYY-MM-DD HH:mm:ss',
  DATE_ONLY: 'YYYY-MM-DD',
  TIME_ONLY: 'HH:mm:ss',
  ISO: 'YYYY-MM-DDTHH:mm:ss.SSSZ',
} as const