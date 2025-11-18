// 用户相关类型定义
export interface User {
  id: string
  username: string
  name: string
  email: string
  role: UserRole
  status: UserStatus
  createdAt: string
  lastLogin?: string
  avatar?: string
  phone?: string
  department?: string
  worksCount: number
}

// 用户角色枚举
export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  MODERATOR = 'moderator',
  GUEST = 'guest'
}

// 用户状态枚举
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING = 'pending'
}

// 系统配置类型
export interface SystemConfig {
  maxUsers: number
  defaultRole: UserRole
  passwordPolicy: PasswordPolicy
  sessionTimeout: number
  enableRegistration: boolean
  enableEmailVerification: boolean
  allowRegistration: boolean
}

// 密码策略类型
export interface PasswordPolicy {
  minLength: number
  requireUppercase: boolean
  requireLowercase: boolean
  requireNumbers: boolean
  requireSpecialChars: boolean
  maxAge: number // 密码最大有效期（天）
}

// 确认对话框类型
export interface ConfirmDialog {
  isOpen: boolean
  type: ConfirmDialogType
  title: string
  description: string
  confirmText: string
  cancelText: string
  variant: 'default' | 'destructive'
  icon?: React.ReactNode
  onConfirm: () => void
  onCancel: () => void
}

// 确认对话框操作类型
export enum ConfirmDialogType {
  DELETE = 'delete',
  RESET_PASSWORD = 'resetPassword',
  CHANGE_STATUS = 'changeStatus',
  CHANGE_ROLE = 'changeRole'
}

// API 响应类型
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
  code?: string
}

// 分页响应类型
export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

// 用户列表响应类型
export interface UserListResponse {
  users: User[]
  total: number
  page: number
  limit: number
}

// 表单验证错误类型
export interface FormErrors {
  [key: string]: string | undefined
}

// 网络状态类型
export interface NetworkStatus {
  isOnline: boolean
  isSlowConnection: boolean
  connectionType?: string
  effectiveType?: string
  downlink?: number
  rtt?: number
}

// 操作日志类型
export interface OperationLog {
  id: string
  userId: string
  action: string
  target: string
  details: Record<string, any>
  timestamp: string
  ip: string
  userAgent: string
}

// 统计数据类型
export interface UserStats {
  totalUsers: number
  activeUsers: number
  newUsersToday: number
  newUsersThisWeek: number
  newUsersThisMonth: number
  usersByRole: Record<UserRole, number>
  usersByStatus: Record<UserStatus, number>
}