import { useState, useCallback, useEffect } from 'react';
import { User } from '@/types/user';

export interface UseUserManagementReturn {
  // 状态
  users: User[];
  loading: boolean;
  error: string | null;
  totalUsers: number;
  currentPage: number;
  totalPages: number;
  searchTerm: string;
  statusFilter: string;
  roleFilter: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  systemConfig: any;
  confirmDialog: {
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  };
  isOnline: boolean;
  isSlowConnection: boolean;

  // 操作
  setUsers: (users: User[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setCurrentPage: (page: number | ((prev: number) => number)) => void;
  setSearchTerm: (term: string) => void;
  setStatusFilter: (status: string) => void;
  setRoleFilter: (role: string) => void;
  setSortBy: (sortBy: string) => void;
  setSortOrder: (order: 'asc' | 'desc') => void;
  setSystemConfig: (config: any) => void;
  fetchUsers: () => Promise<void>;
  fetchSystemConfig: () => Promise<void>;
  saveSystemConfig: (config: any) => Promise<void>;
  handleRoleChange: (userId: string, newRole: string) => Promise<void>;
  handleStatusChange: (userId: string, newStatus: string) => Promise<void>;
  addUser: (userData: any) => Promise<void>;
  resetPassword: (userId: string) => Promise<void>;
  deleteUser: (userId: string) => Promise<void>;
  refreshUsers: () => Promise<void>;
}

export function useUserManagement(): UseUserManagementReturn {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalUsers, setTotalUsers] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [systemConfig, setSystemConfig] = useState<any>({});
  const [isOnline, setIsOnline] = useState(true);
  const [isSlowConnection, setIsSlowConnection] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {}
  });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
        search: searchTerm,
        status: statusFilter === 'all' ? '' : statusFilter,
        role: roleFilter === 'all' ? '' : roleFilter,
        sortBy,
        sortOrder
      });

      const response = await fetch(`/api/admin/users?${params}`);
      
      if (!response.ok) {
        throw new Error('获取用户列表失败');
      }

      const data = await response.json();
      setUsers(data.users || []);
      setTotalUsers(data.total || 0);
      setTotalPages(Math.ceil((data.total || 0) / 10));
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取用户列表失败');
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchTerm, statusFilter, roleFilter, sortBy, sortOrder]);

  const refreshUsers = useCallback(async () => {
    await fetchUsers();
  }, [fetchUsers]);

  const fetchSystemConfig = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/system/config');
      if (response.ok) {
        const config = await response.json();
        setSystemConfig(config);
      }
    } catch (err) {
      console.error('获取系统配置失败:', err);
    }
  }, []);

  const saveSystemConfig = useCallback(async (config: any) => {
    try {
      const response = await fetch('/api/admin/system/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      });
      if (response.ok) {
        setSystemConfig(config);
      }
    } catch (err) {
      console.error('保存系统配置失败:', err);
    }
  }, []);

  const handleRoleChange = useCallback(async (userId: string, newRole: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
      });
      if (response.ok) {
        await fetchUsers();
      }
    } catch (err) {
      console.error('修改用户角色失败:', err);
    }
  }, [fetchUsers]);

  const handleStatusChange = useCallback(async (userId: string, newStatus: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (response.ok) {
        await fetchUsers();
      }
    } catch (err) {
      console.error('修改用户状态失败:', err);
    }
  }, [fetchUsers]);

  const addUser = useCallback(async (userData: any) => {
    try {
      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      if (response.ok) {
        await fetchUsers();
      }
    } catch (err) {
      console.error('添加用户失败:', err);
    }
  }, [fetchUsers]);

  const resetPassword = useCallback(async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}/reset-password`, {
        method: 'POST'
      });
      if (response.ok) {
        // 密码重置成功
      }
    } catch (err) {
      console.error('重置密码失败:', err);
    }
  }, []);

  const deleteUser = useCallback(async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        await fetchUsers();
      }
    } catch (err) {
      console.error('删除用户失败:', err);
    }
  }, [fetchUsers]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // 网络状态监听
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return {
    users,
    loading,
    error,
    totalUsers,
    currentPage,
    totalPages,
    searchTerm,
    statusFilter,
    roleFilter,
    sortBy,
    sortOrder,
    systemConfig,
    confirmDialog,
    isOnline,
    isSlowConnection,
    setUsers,
    setLoading,
    setError,
    setCurrentPage,
    setSearchTerm,
    setStatusFilter,
    setRoleFilter,
    setSortBy,
    setSortOrder,
    setSystemConfig,
    fetchUsers,
    fetchSystemConfig,
    saveSystemConfig,
    handleRoleChange,
    handleStatusChange,
    addUser,
    resetPassword,
    deleteUser,
    refreshUsers
  };
}