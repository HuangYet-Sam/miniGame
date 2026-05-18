import { useState, useEffect, useCallback } from 'react'
import { useDebounce } from '@/hooks/useDebounce'
import { useNetworkStatus } from '@/hooks/useNetworkStatus'
import { toast } from 'sonner'
import { api, withErrorBoundary, ApiError } from '@/utils/apiClient'
import { analytics, UserActionType } from '@/services/analytics'
import { 
  User, 
  UserRole, 
  UserStatus, 
  SystemConfig, 
  ConfirmDialog, 
  ConfirmDialogType,
  UserListResponse 
} from '@/types/user'
import { 
  PAGINATION, 
  PASSWORD, 
  SEARCH, 
  NETWORK, 
  UI, 
  API_ENDPOINTS 
} from '@/constants/app';

// 类型定义已移至 @/types/user

export interface UseUserManagementReturn {
  // 状态
  users: User[];
  totalUsers: number;
  loading: boolean;
  error: string | null;
  searchTerm: string;
  roleFilter: string;
  statusFilter: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  currentPage: number;
  totalPages: number;
  systemConfig: SystemConfig;
  isOnline: boolean;
  isSlowConnection: boolean;
  
  // 确认对话框状态
  confirmDialog: {
    isOpen: boolean;
    type: 'delete' | 'resetPassword' | 'changeStatus' | 'changeRole' | null;
    title: string;
    message: string;
    userId: string | null;
    data: any;
  };
  
  // 操作函数
  setSearchTerm: (term: string) => void;
  setRoleFilter: (role: string) => void;
  setStatusFilter: (status: string) => void;
  setSortBy: (field: string) => void;
  setSortOrder: (order: 'asc' | 'desc') => void;
  setCurrentPage: (page: number | ((prev: number) => number)) => void;
  setSystemConfig: (config: SystemConfig) => void;
  fetchUsers: () => Promise<void>;
  fetchSystemConfig: () => Promise<void>;
  saveSystemConfig: (config: SystemConfig) => Promise<void>;
  handleRoleChange: (userId: string, newRole: 'admin' | 'user') => Promise<void>;
  handleStatusChange: (userId: string, newStatus: 'active' | 'inactive' | 'banned') => Promise<void>;
  addUser: (userData: Omit<User, 'id' | 'registeredAt' | 'worksCount'>) => Promise<void>;
  resetPassword: (userId: string, newPassword: string) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  
  // 确认对话框操作
  showConfirmDialog: (type: 'delete' | 'resetPassword' | 'changeStatus' | 'changeRole', userId: string, data?: any) => void;
  hideConfirmDialog: () => void;
  confirmAction: () => Promise<void>;
}

const USERS_PER_PAGE = 10;

export const useUserManagement = (): UseUserManagementReturn => {
  // 状态管理
  const [users, setUsers] = useState<User[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('registeredAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  // 防抖搜索
  const debouncedSearchTerm = useDebounce(searchTerm, SEARCH.DEBOUNCE_MS);
  
  // 网络状态监控
  const { isOnline, isSlowConnection, retryWithBackoff } = useNetworkStatus();
  const [currentPage, setCurrentPage] = useState(1);
  const [systemConfig, setSystemConfig] = useState<SystemConfig>({
    maxUsers: USERS_PER_PAGE,
    defaultRole: 'user' as UserRole,
    passwordPolicy: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: false,
      maxAge: 90
    },
    sessionTimeout: 30,
    enableRegistration: true,
    enableEmailVerification: false,
    allowRegistration: true
  });
  
  // 确认对话框状态
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    type: null as 'delete' | 'resetPassword' | 'changeStatus' | 'changeRole' | null,
    title: '',
    message: '',
    userId: null as string | null,
    data: null as any
  });

  // 计算总页数 - 使用服务器返回的总数而不是客户端过滤
  const totalPages = Math.ceil(totalUsers / USERS_PER_PAGE);

  // 获取用户列表
  const fetchUsers = useCallback(withErrorBoundary(async () => {
    // 埋点：页面访问
    analytics.trackPageView('/admin/users');
    
    if (!isOnline) {
      setError('网络连接已断开，请检查网络设置')
      toast.error('网络连接已断开，请检查网络设置')
      return
    }
    
    setLoading(true)
    setError('')
    
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: PAGINATION.DEFAULT_PAGE_SIZE.toString(),
        ...(debouncedSearchTerm && { search: debouncedSearchTerm }),
      })
      if (sortBy) params.append('sortBy', sortBy);
      if (sortOrder) params.append('sortOrder', sortOrder);
      
      // 使用网络重试机制
      const data = await retryWithBackoff(async () => {
        return await api.get(`${API_ENDPOINTS.USERS}?${params}`, {
          timeout: isSlowConnection ? NETWORK.SLOW_NETWORK_TIMEOUT_MS : NETWORK.DEFAULT_TIMEOUT_MS,
          showErrorToast: false, // 手动处理错误提示
        })
      }, 3, 1000, 'fetchUsers')
      
      setUsers(data.users || [])
      setTotalUsers(data.total || 0)
      
      // 埋点：搜索和筛选
      if (debouncedSearchTerm) {
        analytics.trackSearch(debouncedSearchTerm, data.users?.length || 0);
      }
      
      if (roleFilter !== 'all') {
        analytics.trackFilter('role', roleFilter, data.users?.length || 0);
      }
      if (statusFilter !== 'all') {
        analytics.trackFilter('status', statusFilter, data.users?.length || 0);
      }
      
      // 慢网络提示
       if (isSlowConnection) {
         toast.info('网络较慢，数据加载可能需要更多时间', {
           duration: UI.TOAST_DURATION_MS,
         })
       }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
        
        // 埋点：API错误
        analytics.trackError(err, 'fetchUsers');
        
        if (err.status === 401) {
          // 处理未授权错误，可能需要重新登录
          toast.error('登录已过期，请重新登录')
        } else if (err.code === 'TIMEOUT') {
          toast.error('请求超时，请检查网络连接后重试')
        } else if (err.code === 'NETWORK_ERROR') {
          toast.error('网络错误，请检查网络连接')
        } else {
          toast.error(err.message)
        }
      } else {
        // 检查是否是重试过程中的临时错误或重试失败
        if (err instanceof Error && (
          err.message.includes('AbortError') || 
          err.message.includes('fetch') ||
          err.name === 'RetryError' ||
          (err as any).isRetryFailure
        )) {
          // 这可能是重试过程中的临时错误，不显示错误消息
          console.warn('Temporary error during retry:', err.message)
          return
        }
        
        const errorMessage = '获取用户列表失败'
        setError(errorMessage)
        toast.error(errorMessage)
        
        // 埋点：真正的未知错误
        analytics.trackError(err instanceof Error ? err : new Error(String(err)), 'fetchUsers');
      }
    } finally {
      setLoading(false)
    }
  }, async (error) => {
    // 错误回调处理 - 只在真正失败时设置错误
    setLoading(false)
    // 检查是否是网络重试过程中的临时错误
    if (error instanceof Error && error.message.includes('AbortError')) {
      // 请求被中止，不显示错误
      return
    }
    
    // 只有在真正的错误情况下才设置错误状态
    if (!users.length) {
      setError('获取用户列表失败，请检查网络连接')
    }
    console.error('fetchUsers error:', error)
  }), [currentPage, debouncedSearchTerm, isOnline, isSlowConnection, retryWithBackoff, users.length, sortBy, sortOrder]);

  // 获取系统配置
  const fetchSystemConfig = useCallback(withErrorBoundary(async () => {
    try {
      const data = await api.get(API_ENDPOINTS.SYSTEM_CONFIG, {
        timeout: NETWORK.DEFAULT_TIMEOUT_MS,
        showErrorToast: false,
      });
      
      setSystemConfig(data.config);
    } catch (err) {
      if (err instanceof ApiError) {
        console.error('获取系统配置失败:', err.message);
      } else {
        console.error('获取系统配置失败:', err);
      }
    }
  }, async (error) => {
    console.error('fetchSystemConfig error:', error);
  }), []);

  // 保存系统配置
  const saveSystemConfig = useCallback(withErrorBoundary(async (config: SystemConfig) => {
    try {
      await api.put(API_ENDPOINTS.SYSTEM_CONFIG, { config }, {
        timeout: NETWORK.DEFAULT_TIMEOUT_MS,
        showErrorToast: false,
      });

      // 埋点：系统配置更改
      analytics.trackUserManagement(UserActionType.SYSTEM_CONFIG_UPDATE, {
        previousConfig: systemConfig,
        newConfig: config,
        changedFields: Object.keys(config).filter(key => 
          JSON.stringify(systemConfig[key as keyof SystemConfig]) !== JSON.stringify(config[key as keyof SystemConfig])
        )
      });
      
      setSystemConfig(config);
      toast.success('系统配置保存成功');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        toast.error(err.message);
      } else {
        const errorMessage = '保存系统配置失败';
        setError(errorMessage);
        toast.error(errorMessage);
      }
      throw err;
    }
  }, async (error) => {
    const errorMessage = '保存系统配置失败，请检查网络连接';
    setError(errorMessage);
    toast.error(errorMessage);
    console.error('saveSystemConfig error:', error);
  }), []);

  // 更改用户角色
  const handleRoleChange = useCallback(withErrorBoundary(async (userId: string, newRole: 'admin' | 'user') => {
    try {
      await api.put(`${API_ENDPOINTS.USERS}/${userId}/role`, { role: newRole }, {
        timeout: NETWORK.DEFAULT_TIMEOUT_MS,
        showErrorToast: false,
      });

      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, role: newRole as UserRole } : user
      ));
      
      // 埋点：用户角色更改
      analytics.trackUserManagement(UserActionType.USER_ROLE_CHANGE, {
        userId,
        newRole,
        previousRole: users.find(u => u.id === userId)?.role
      });
      
      toast.success('用户角色更新成功');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        toast.error(err.message);
      } else {
        const errorMessage = '更新用户角色失败';
        setError(errorMessage);
        toast.error(errorMessage);
      }
      throw err;
    }
  }, async (error) => {
    const errorMessage = '更新用户角色失败，请检查网络连接';
    setError(errorMessage);
    toast.error(errorMessage);
    console.error('handleRoleChange error:', error);
  }), []);

  // 更改用户状态
  const handleStatusChange = useCallback(withErrorBoundary(async (userId: string, newStatus: 'active' | 'inactive' | 'banned') => {
    try {
      await api.put(`${API_ENDPOINTS.USERS}/${userId}/status`, { status: newStatus }, {
        timeout: NETWORK.DEFAULT_TIMEOUT_MS,
        showErrorToast: false,
      });

      setUsers(prev => prev.map(user => 
        user.id === userId ? { ...user, status: newStatus as UserStatus } : user
      ));
      
      // 埋点：用户状态更改
      analytics.trackUserManagement(UserActionType.USER_STATUS_CHANGE, {
        userId,
        newStatus,
        previousStatus: users.find(u => u.id === userId)?.status
      });
      
      toast.success('用户状态更新成功');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        toast.error(err.message);
      } else {
        const errorMessage = '更新用户状态失败';
        setError(errorMessage);
        toast.error(errorMessage);
      }
      throw err;
    }
  }, async (error) => {
    const errorMessage = '更新用户状态失败，请检查网络连接';
    setError(errorMessage);
    toast.error(errorMessage);
    console.error('handleStatusChange error:', error);
  }), []);

  // 添加用户
  const addUser = useCallback(withErrorBoundary(async (userData: Omit<User, 'id' | 'registeredAt' | 'worksCount'>) => {
    try {
      const newUser = await api.post(API_ENDPOINTS.USERS, userData, {
        timeout: NETWORK.DEFAULT_TIMEOUT_MS,
        showErrorToast: false,
      });

      setUsers(prev => [newUser, ...prev]);
      
      // 埋点：用户创建
      analytics.trackUserManagement(UserActionType.USER_CREATE, {
        userId: newUser.id,
        username: userData.username,
        email: userData.email,
        role: userData.role,
        status: userData.status
      });
      
      toast.success('用户添加成功');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        toast.error(err.message);
      } else {
        const errorMessage = '添加用户失败';
        setError(errorMessage);
        toast.error(errorMessage);
      }
      throw err;
    }
  }, async (error) => {
    const errorMessage = '添加用户失败，请检查网络连接';
    setError(errorMessage);
    toast.error(errorMessage);
    console.error('addUser error:', error);
  }), []);

  // 重置密码
  const resetPassword = useCallback(withErrorBoundary(async (userId: string, newPassword: string) => {
    try {
      await api.put(`${API_ENDPOINTS.USERS}/${userId}/password`, { password: newPassword }, {
        timeout: NETWORK.DEFAULT_TIMEOUT_MS,
        showErrorToast: false,
      });
      
      // 埋点：密码重置
      analytics.trackUserManagement(UserActionType.USER_PASSWORD_RESET, {
        userId,
        username: users.find(u => u.id === userId)?.username
      });
      
      toast.success('密码重置成功');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        toast.error(err.message);
      } else {
        const errorMessage = '重置密码失败';
        setError(errorMessage);
        toast.error(errorMessage);
      }
      throw err;
    }
  }, async (error) => {
    const errorMessage = '重置密码失败，请检查网络连接';
    setError(errorMessage);
    toast.error(errorMessage);
    console.error('resetPassword error:', error);
  }), []);
  
  // 删除用户
  const deleteUser = useCallback(withErrorBoundary(async (userId: string) => {
    try {
      await api.delete(`${API_ENDPOINTS.USERS}/${userId}`, {
        timeout: NETWORK.DEFAULT_TIMEOUT_MS,
        showErrorToast: false,
      });

      const deletedUser = users.find(u => u.id === userId);
      setUsers(prev => prev.filter(user => user.id !== userId));
      
      // 埋点：用户删除
      analytics.trackUserManagement(UserActionType.USER_DELETE, {
        userId,
        username: deletedUser?.username,
        email: deletedUser?.email,
        role: deletedUser?.role
      });
      
      toast.success('用户删除成功');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
        toast.error(err.message);
      } else {
        const errorMessage = '删除用户失败';
        setError(errorMessage);
        toast.error(errorMessage);
      }
      throw err;
    }
  }, async (error) => {
    const errorMessage = '删除用户失败，请检查网络连接';
    setError(errorMessage);
    toast.error(errorMessage);
    console.error('deleteUser error:', error);
  }), []);
  
  // 显示确认对话框
  const showConfirmDialog = useCallback((type: 'delete' | 'resetPassword' | 'changeStatus' | 'changeRole', userId: string, data?: any) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;
    
    let title = '';
    let message = '';
    
    switch (type) {
      case 'delete':
        title = '确认删除用户';
        message = `确定要删除用户 "${user.username}" 吗？此操作不可撤销。`;
        break;
      case 'resetPassword':
        title = '确认重置密码';
        message = `确定要将用户 "${user.username}" 的密码重置为 "${data || PASSWORD.DEFAULT_RESET_PASSWORD}" 吗？`;
        break;
      case 'changeStatus':
        title = '确认更改状态';
        const statusText = data === 'banned' ? '禁用' : data === 'inactive' ? '停用' : '激活';
        message = `确定要${statusText}用户 "${user.username}" 吗？`;
        break;
      case 'changeRole':
        title = '确认更改角色';
        const roleText = data === 'admin' ? '管理员' : '普通用户';
        message = `确定要将用户 "${user.username}" 的角色更改为${roleText}吗？`;
        break;
    }
    
    setConfirmDialog({
      isOpen: true,
      type,
      title,
      message,
      userId,
      data
    });
  }, [users]);
  
  // 隐藏确认对话框
  const hideConfirmDialog = useCallback(() => {
    setConfirmDialog({
      isOpen: false,
      type: null,
      title: '',
      message: '',
      userId: null,
      data: null
    });
  }, []);
  
  // 确认执行操作
  const confirmAction = useCallback(async () => {
    if (!confirmDialog.userId || !confirmDialog.type) return;
    
    try {
      switch (confirmDialog.type) {
        case 'delete':
          await deleteUser(confirmDialog.userId);
          break;
        case 'resetPassword':
          await resetPassword(confirmDialog.userId, confirmDialog.data);
          break;
        case 'changeStatus':
          await handleStatusChange(confirmDialog.userId, confirmDialog.data);
          break;
        case 'changeRole':
          await handleRoleChange(confirmDialog.userId, confirmDialog.data);
          break;
      }
      hideConfirmDialog();
    } catch (err) {
      // 错误已在各个函数中处理
    }
  }, [confirmDialog, deleteUser, resetPassword, handleStatusChange, handleRoleChange, hideConfirmDialog]);

  // 初始化数据
  useEffect(() => {
    fetchUsers();
    fetchSystemConfig();
  }, [fetchUsers, fetchSystemConfig]);
  
  // 当搜索词变化时重置到第一页
  useEffect(() => {
    if (debouncedSearchTerm !== searchTerm) {
      setCurrentPage(1);
    }
  }, [debouncedSearchTerm, searchTerm]);

  return {
    // 状态
    users,
    totalUsers,
    loading,
    error,
    searchTerm,
    roleFilter,
    statusFilter,
    sortBy,
    sortOrder,
    currentPage,
    totalPages,
    systemConfig,
    confirmDialog,
    isOnline,
    isSlowConnection,
    
    // 操作函数
    setSearchTerm,
    setRoleFilter,
    setStatusFilter,
    setSortBy,
    setSortOrder,
    setCurrentPage,
    setSystemConfig,
    fetchUsers,
    fetchSystemConfig,
    saveSystemConfig,
    handleRoleChange,
    handleStatusChange,
    addUser,
    resetPassword,
    deleteUser,
    
    // 确认对话框操作
    showConfirmDialog,
    hideConfirmDialog,
    confirmAction,
  };
};