'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  Eye, 
  ShieldCheck,
  User,
  UserCog,
  Users,
  RefreshCw,
  Activity,
  Crown,
  UserPlus,
  ArrowUpDown,
  Zap,
  Calendar,
  Trophy,
  Key,
  Save,
  Trash2,
  Shield,
  FileText
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { TableSkeleton } from '@/components/admin/TableSkeleton';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUserManagement } from './hooks/useUserManagement';
import AddUserModal from './components/AddUserModal';
import ResetPasswordModal from './components/ResetPasswordModal';
import UserDetailModal from './components/UserDetailModal';
import StatCard from '@/components/admin/StatCard';
import ConfirmDialog from './components/ConfirmDialog';
import ErrorBoundary from '@/components/ErrorBoundary';
import { useDebounce } from '@/hooks/useDebounce';
import { analytics, UserActionType } from '@/services/analytics';
import { useEffect } from 'react';
import { PASSWORD } from '@/constants/app';

// 接口定义已移至 hooks/useUserManagement.ts

// 组件已移至独立文件

export default function UsersPage() {
  const {
    users,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    currentPage,
    setCurrentPage,
    totalPages,
    systemConfig,
    setSystemConfig,
    confirmDialog,
    isOnline,
    isSlowConnection,
    fetchUsers,
    fetchSystemConfig,
    saveSystemConfig,
    handleRoleChange,
    handleStatusChange,
    addUser,
    resetPassword,
    deleteUser,
    showConfirmDialog,
    hideConfirmDialog,
    confirmAction
  } = useUserManagement();
  
  // 初始化数据
  useEffect(() => {
    // 埋点：页面初始化
    analytics.trackPageView('用户管理页面');
    
    fetchUsers();
    fetchSystemConfig();
  }, [fetchUsers, fetchSystemConfig]);
  
  // 防抖搜索
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  
  // 弹窗状态
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [showUserDetailModal, setShowUserDetailModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  
  // 系统配置保存状态
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  
  // 回调函数
  const handleSaveSystemConfig = useCallback(async () => {
    setIsSavingConfig(true);
    try {
      await saveSystemConfig(systemConfig);
    } catch (error) {
      console.error('保存系统配置失败:', error);
    } finally {
      setIsSavingConfig(false);
    }
  }, [saveSystemConfig, systemConfig]);
  
  const handleAddUser = useCallback(async (userData: any) => {
    await addUser(userData);
  }, [addUser]);
  
  const handleResetPassword = useCallback(async (userId: string, newPassword: string) => {
    await resetPassword(userId, newPassword);
  }, [resetPassword]);
  
  // 处理状态变更（通过确认对话框）
  const handleStatusChangeWithConfirm = useCallback((userId: string, newStatus: string) => {
    showConfirmDialog('changeStatus', userId, newStatus);
  }, [showConfirmDialog]);
  
  // 处理角色变更（通过确认对话框）
  const handleRoleChangeWithConfirm = useCallback((userId: string, newRole: string) => {
    showConfirmDialog('changeRole', userId, newRole);
  }, [showConfirmDialog]);
  
  const handleOpenResetPassword = useCallback((user: any) => {
    setSelectedUser(user);
    setShowResetPasswordModal(true);
  }, []);
  
  const handleOpenUserDetail = useCallback((user: any) => {
    setSelectedUser(user);
    setShowUserDetailModal(true);
  }, []);
  
  // 统计数据计算
  const totalUsers = users.length;
  const statsOverview = useMemo(() => {
    const activeUsers = users.filter(user => user.status === 'active').length;
    const adminUsers = users.filter(user => user.role === 'admin').length;
    const totalWorks = users.reduce((sum, user) => sum + user.worksCount, 0);
    
    return [
      {
        title: '总用户数',
        value: totalUsers,
        icon: <Users className="h-6 w-6" />,
        trend: {
          value: 12,
          isPositive: true
        }
      },
      {
        title: '活跃用户',
        value: activeUsers,
        icon: <Activity className="h-6 w-6" />,
        trend: {
          value: 8,
          isPositive: true
        }
      },
      {
        title: '管理员',
        value: adminUsers,
        icon: <Shield className="h-6 w-6" />,
        trend: {
          value: 0,
          isPositive: true
        }
      },
      {
        title: '总作品数',
        value: totalWorks,
        icon: <FileText className="h-6 w-6" />,
        trend: {
          value: 15,
          isPositive: true
        }
      }
    ];
  }, [users]);
  
  const getRoleBadge = useCallback((role: string) => {
    switch (role) {
      case 'admin':
        return (
          <Badge className="bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-800 border-purple-200 shadow-sm">
            <Crown className="w-3 h-3 mr-1" />
            管理员
          </Badge>
        );
      case 'user':
        return (
          <Badge className="bg-gradient-to-r from-blue-100 to-cyan-100 text-blue-800 border-blue-200 shadow-sm">
            <User className="w-3 h-3 mr-1" />
            普通用户
          </Badge>
        );
      default:
        return <Badge variant="outline">未知</Badge>;
    }
  }, []);
  
  const getStatusBadge = useCallback((status: string) => {
    switch (status) {
      case 'active':
        return (
          <Badge className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200 shadow-sm">
            <Zap className="w-3 h-3 mr-1" />
            活跃
          </Badge>
        );
      case 'inactive':
        return (
          <Badge className="bg-gradient-to-r from-gray-100 to-slate-100 text-foreground border-border shadow-sm">
            <UserCog className="w-3 h-3 mr-1" />
            已禁用
          </Badge>
        );
      default:
        return <Badge variant="outline">未知</Badge>;
    }
  }, []);

  // 计算统计数据
  const userStats = {
    total: users.length,
    admin: users.filter(u => u.role === 'admin').length,
    active: users.filter(u => u.status === 'active').length,
    inactive: users.filter(u => u.status === 'inactive').length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* 网络状态横幅 */}
      {!isOnline && (
        <div className="bg-red-50 border-b border-red-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center">
                <div className="w-2 h-2 bg-red-500 rounded-full mr-3"></div>
                <span className="text-red-800 font-medium">网络连接已断开</span>
                <span className="text-red-600 ml-2">部分功能可能无法使用</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.location.reload()}
                className="border-red-300 text-red-700 hover:bg-red-100"
              >
                <RefreshCw className="h-4 w-4 mr-1" />
                重新连接
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* 现代化顶部横幅 */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 shadow-lg">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between space-y-4 sm:space-y-0">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="p-2 sm:p-3 bg-white/20 rounded-xl backdrop-blur-sm">
              <Users className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white">用户管理中心</h1>
              <p className="text-blue-100 mt-1 text-sm sm:text-base hidden sm:block">User Management Center - 用户权限与账户管理</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4 w-full sm:w-auto">
            <Badge variant="secondary" className="bg-white/20 text-white border-white/30 hidden sm:flex">
              <Activity className="h-3 w-3 mr-1" />
              实时监控
            </Badge>
            <Button
                     variant="outline"
                     onClick={() => {
                       // 埋点：刷新操作
                       analytics.trackUserManagement(UserActionType.REFRESH, {
                         timestamp: Date.now(),
                         currentFilters: { roleFilter, statusFilter, searchTerm }
                       });
                       fetchUsers();
                     }}
                     disabled={loading}
                     className="bg-white/10 border-white/30 text-white hover:bg-white/20 flex-1 sm:flex-none h-10 sm:h-9 touch-manipulation"
                   >
                     <RefreshCw className={cn("h-5 w-5 sm:h-4 sm:w-4 mr-2", loading && "animate-spin")} />
                     <span className="hidden sm:inline">刷新</span>
                     <span className="sm:hidden">刷新</span>
                   </Button>
                   <Button 
                     className="bg-white text-blue-600 hover:bg-blue-50 shadow-lg flex-1 sm:flex-none h-10 sm:h-9 touch-manipulation"
                     onClick={() => {
                       // 埋点：打开添加用户弹窗
                       analytics.trackUserManagement(UserActionType.MODAL_OPEN, {
                         modalType: 'addUser',
                         timestamp: Date.now()
                       });
                       setShowAddUserModal(true);
                     }}
                     disabled={!isOnline}
                   >
                     <UserPlus className="h-5 w-5 sm:h-4 sm:w-4 mr-2" />
                     <span className="hidden sm:inline">添加用户</span>
                     <span className="sm:hidden">添加</span>
                   </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* 系统级注册功能开关 */}
        <Card className="bg-card shadow-lg border-0 overflow-hidden mb-6">
          <CardHeader className="bg-gradient-to-r from-red-50 to-rose-50 pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 bg-red-500 rounded-lg mr-3 shadow-lg">
                  <UserPlus className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                    📝 系统级注册功能
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    控制整个系统的用户注册功能，关闭后注册API将被禁用
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <Switch
                  checked={systemConfig?.allowRegistration ?? true}
                  onCheckedChange={(checked) => 
                    setSystemConfig({ ...systemConfig, allowRegistration: checked })
                  }
                  className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-red-500 data-[state=checked]:to-rose-500"
                />
                <Button 
                  onClick={handleSaveSystemConfig}
                  variant="outline"
                  size="sm"
                  disabled={isSavingConfig}
                  className="border-red-200 text-red-600 hover:bg-red-50"
                >
                  <Save className="mr-2 h-3 w-3" />
                  {isSavingConfig ? '保存中...' : '保存配置'}
                </Button>
              </div>
            </div>
            {systemConfig && !systemConfig.allowRegistration && (
              <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  ⚠️ 系统级注册功能已关闭，新用户无法通过注册页面创建账户
                </p>
              </div>
            )}
          </CardHeader>
        </Card>

        {/* 统计概览卡片 */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
          {statsOverview.map((stat, index) => (
            <StatCard key={index} {...stat} />
          ))}
        </div>

        {/* 主要内容区域 */}
        <Card className="bg-card shadow-lg border-0 overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50 pb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-lg mr-3 shadow-lg">
                  <Users className="h-5 w-5 text-white" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-foreground tracking-wide">
                    👥 用户列表管理
                  </CardTitle>
                  <CardDescription className="text-sm text-muted-foreground">
                    管理系统用户，查看用户信息和调整权限
                  </CardDescription>
                </div>
              </div>
              <Badge 
                variant="outline" 
                className="text-purple-600 border-purple-200 bg-purple-50 font-bold px-3 py-1"
              >
                共 {totalUsers} 名用户
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            {/* 搜索和筛选区域 */}
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-4 sm:p-6 mb-4 sm:mb-6 border border-gray-100">
              <div className="flex flex-col gap-3 sm:gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="🔍 搜索用户名或邮箱..."
                    className="pl-10 bg-card border-border shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      // 埋点：搜索输入
                      if (e.target.value) {
                        analytics.trackSearch(e.target.value, 0);
                      }
                    }}
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                  <Select value={roleFilter} onValueChange={(value) => {
                    setRoleFilter(value);
                    // 埋点：角色筛选
                    analytics.trackFilter('role', value, users.length);
                  }}>
                    <SelectTrigger className="w-full sm:w-[180px] bg-card border-border shadow-sm">
                      <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="角色筛选" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">✨ 全部角色</SelectItem>
                      <SelectItem value="user">👤 普通用户</SelectItem>
                      <SelectItem value="admin">👑 管理员</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Select value={statusFilter} onValueChange={(value) => {
                    setStatusFilter(value);
                    // 埋点：状态筛选
                    analytics.trackFilter('status', value, users.length);
                  }}>
                    <SelectTrigger className="w-full sm:w-[180px] bg-card border-border shadow-sm">
                      <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder="状态筛选" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">✨ 全部状态</SelectItem>
                      <SelectItem value="active">🟢 活跃</SelectItem>
                      <SelectItem value="inactive">🔴 已禁用</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Button 
                    variant="outline" 
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="bg-card border-border shadow-sm hover:bg-muted w-full sm:w-auto"
                  >
                    <ArrowUpDown className="mr-2 h-4 w-4" />
                    <span className="hidden sm:inline">{sortOrder === 'asc' ? '⬆️ 升序' : '⬇️ 降序'}</span>
                    <span className="sm:hidden">{sortOrder === 'asc' ? '升序' : '降序'}</span>
                  </Button>
                </div>
              </div>
            </div>
            
            {/* 表格区域 */}
            <div className="rounded-xl border border-border overflow-hidden shadow-sm overflow-x-auto">
              <Table className="min-w-full">
                <TableHeader className="bg-gradient-to-r from-gray-50 to-blue-50">
                  <TableRow className="border-border">
                    <TableHead className="font-semibold text-foreground hidden sm:table-cell">🆔 ID</TableHead>
                    <TableHead className="font-semibold text-foreground">👤 用户名</TableHead>
                    <TableHead className="font-semibold text-foreground hidden md:table-cell">📧 邮箱</TableHead>
                    <TableHead className="font-semibold text-foreground">🔖 角色</TableHead>
                    <TableHead className="font-semibold text-foreground">📊 状态</TableHead>
                    <TableHead className="font-semibold text-foreground hidden lg:table-cell">📅 注册时间</TableHead>
                    <TableHead className="font-semibold text-foreground hidden sm:table-cell">🎮 作品数</TableHead>
                    <TableHead className="text-right font-semibold text-foreground">⚙️ 操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="bg-card">
                  {loading ? (
                    <TableSkeleton 
                      rowCount={5} 
                      columnCount={8} 
                      cellWidths={['w-8', 'w-32', 'w-40', 'w-16', 'w-16', 'w-24', 'w-16', 'w-20']} 
                    />
                  ) : users.length > 0 ? (
                    users.map((user, index) => (
                      <TableRow 
                        key={user.id}
                        className={cn(
                          "border-gray-100 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200 cursor-pointer touch-manipulation",
                          index % 2 === 0 ? "bg-card" : "bg-muted/50",
                          user.role === 'admin' && "bg-gradient-to-r from-purple-50/30 to-indigo-50/30"
                        )}
                        onClick={() => {
                          // 埋点：查看用户详情
                        analytics.trackUserManagement(UserActionType.USER_VIEW, {
                          userId: user.id,
                          username: user.username,
                          timestamp: Date.now()
                        });
                          setSelectedUser(user);
                          setShowUserDetailModal(true);
                        }}
                      >
                        <TableCell className="font-medium text-foreground hidden sm:table-cell">#{user.id}</TableCell>
                        <TableCell className="font-semibold text-foreground">
                          <div className="flex items-center space-x-2">
                            {user.role === 'admin' && <Crown className="h-4 w-4 text-purple-600" />}
                            <span className="truncate max-w-[100px] sm:max-w-none">{user.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-foreground hidden md:table-cell">
                          <span className="truncate max-w-[150px]">{user.email}</span>
                        </TableCell>
                        <TableCell>{getRoleBadge(user.role)}</TableCell>
                        <TableCell>{getStatusBadge(user.status)}</TableCell>
                        <TableCell className="text-muted-foreground hidden lg:table-cell">
                          {new Date(user.createdAt).toLocaleDateString('zh-CN')}
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <Badge className="bg-gradient-to-r from-orange-100 to-red-100 text-orange-800 border-orange-200 shadow-sm">
                            📝 {user.worksCount}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="hover:bg-muted transition-colors h-10 w-10 sm:h-8 sm:w-8 touch-manipulation"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <MoreHorizontal className="h-5 w-5 sm:h-4 sm:w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56 bg-card shadow-lg border border-border rounded-lg">
                              <DropdownMenuItem 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // 埋点：角色变更操作
                                  analytics.trackUserManagement(UserActionType.ROLE_CHANGE_INIT, {
                                    userId: user.id,
                                    username: user.username,
                                    currentRole: user.role,
                                    targetRole: user.role === 'admin' ? 'user' : 'admin',
                                    timestamp: Date.now()
                                  });
                                  handleRoleChangeWithConfirm(user.id, user.role === 'admin' ? 'user' : 'admin');
                                }}
                                disabled={!isOnline}
                                className="px-4 py-3 touch-manipulation disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {user.role === 'admin' ? (
                                  <>
                                    <User className="mr-3 h-5 w-5 sm:mr-2 sm:h-4 sm:w-4 text-blue-500" /> 降为普通用户
                                  </>
                                ) : (
                                  <>
                                    <ShieldCheck className="mr-3 h-5 w-5 sm:mr-2 sm:h-4 sm:w-4 text-purple-500" /> 提升为管理员
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // 埋点：状态变更操作
                                  analytics.trackUserManagement(UserActionType.STATUS_CHANGE_INIT, {
                                    userId: user.id,
                                    username: user.username,
                                    currentStatus: user.status,
                                    targetStatus: user.status === 'active' ? 'inactive' : 'active',
                                    timestamp: Date.now()
                                  });
                                  handleStatusChangeWithConfirm(user.id, user.status === 'active' ? 'inactive' : 'active');
                                }}
                                disabled={!isOnline}
                                className="px-4 py-3 touch-manipulation disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {user.status === 'active' ? (
                                  <>
                                    <UserCog className="mr-3 h-5 w-5 sm:mr-2 sm:h-4 sm:w-4 text-orange-500" /> 禁用账户
                                  </>
                                ) : (
                                  <>
                                    <Zap className="mr-3 h-5 w-5 sm:mr-2 sm:h-4 sm:w-4 text-green-500" /> 激活账户
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                 onClick={(e) => {
                                   e.stopPropagation();
                                   // 埋点：重置密码操作
                                   analytics.trackUserManagement(UserActionType.PASSWORD_RESET_INIT, {
                                     userId: user.id,
                                     username: user.username,
                                     timestamp: Date.now()
                                   });
                                   showConfirmDialog('resetPassword', user.id, PASSWORD.DEFAULT_RESET_PASSWORD);
                                 }}
                                 disabled={!isOnline}
                                 className="px-4 py-3 touch-manipulation disabled:opacity-50 disabled:cursor-not-allowed"
                               >
                                 <Key className="mr-3 h-5 w-5 sm:mr-2 sm:h-4 sm:w-4 text-orange-500" /> 重置密码
                               </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  // 埋点：查看用户详情操作
                                  analytics.trackUserManagement(UserActionType.USER_DETAIL_VIEW, {
                                    userId: user.id,
                                    username: user.username,
                                    timestamp: Date.now()
                                  });
                                  handleOpenUserDetail(user);
                                }}
                                className="px-4 py-3 touch-manipulation"
                              >
                                <Eye className="mr-3 h-5 w-5 sm:mr-2 sm:h-4 sm:w-4 text-cyan-500" /> 查看详情
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                 onClick={(e) => {
                                   e.stopPropagation();
                                   // 埋点：删除用户操作
                                   analytics.trackUserManagement(UserActionType.USER_DELETE_INIT, {
                                     userId: user.id,
                                     username: user.username,
                                     timestamp: Date.now()
                                   });
                                   showConfirmDialog('delete', user.id);
                                 }}
                                 className="text-red-600 hover:text-red-700 hover:bg-red-50 px-4 py-3 touch-manipulation disabled:opacity-50 disabled:cursor-not-allowed"
                                 disabled={!isOnline}
                               >
                                 <Trash2 className="mr-3 h-5 w-5 sm:mr-2 sm:h-4 sm:w-4" /> 删除用户
                               </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12">
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                            <Users className="h-8 w-8 text-muted-foreground" />
                          </div>
                          <p className="text-muted-foreground text-lg font-medium">没有找到符合条件的用户</p>
                          <p className="text-muted-foreground text-sm mt-1">尝试调整搜索条件或筛选器</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
            
            {/* 分页区域 */}
            {totalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between mt-4 sm:mt-6 p-3 sm:p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-100 space-y-3 sm:space-y-0">
                <p className="text-xs sm:text-sm text-muted-foreground font-medium text-center sm:text-left">
                  👥 共 <span className="text-blue-600 font-bold">{totalUsers}</span> 名用户，
                  第 <span className="text-purple-600 font-bold">{currentPage}</span> 页 / 
                  共 <span className="text-indigo-600 font-bold">{totalPages}</span> 页
                </p>
                <div className="flex gap-2 sm:gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      // 埋点：分页操作
                      analytics.trackPageView('用户管理页面-上一页');
                      setCurrentPage((p: number) => Math.max(1, p - 1));
                    }}
                    disabled={currentPage <= 1}
                    className="bg-card border-border shadow-sm hover:bg-muted disabled:opacity-50 h-10 px-4 sm:h-9 sm:px-3 touch-manipulation"
                  >
                    <span className="hidden sm:inline">⬅️ 上一页</span>
                    <span className="sm:hidden">⬅️</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      // 埋点：分页操作
                      analytics.trackPageView('用户管理页面-下一页');
                      setCurrentPage((p: number) => Math.min(totalPages, p + 1));
                    }}
                    disabled={currentPage >= totalPages}
                    className="bg-card border-border shadow-sm hover:bg-muted disabled:opacity-50 h-10 px-4 sm:h-9 sm:px-3 touch-manipulation"
                  >
                    <span className="hidden sm:inline">下一页 ➡️</span>
                    <span className="sm:hidden">➡️</span>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* 底部状态栏 */}
        <div className="mt-6 sm:mt-8 bg-card rounded-xl shadow-sm border p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs sm:text-sm space-y-2 sm:space-y-0">
            <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 lg:space-x-6 text-muted-foreground">
              <div className="flex items-center">
                <div className={cn(
                  "w-2 h-2 rounded-full mr-2",
                  isOnline ? "bg-green-500 animate-pulse" : "bg-red-500"
                )}></div>
                <span className="hidden sm:inline">用户管理系统：{isOnline ? '正常运行' : '网络断开'}</span>
                <span className="sm:hidden">{isOnline ? '正常' : '断开'}</span>
              </div>
              <div className="flex items-center">
                <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                <span className="hidden lg:inline">最后更新：{new Date().toLocaleString('zh-CN')}</span>
                <span className="lg:hidden">已更新</span>
              </div>
              <div className="flex items-center">
                <Activity className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                <span className="hidden sm:inline">{isSlowConnection ? '网络较慢' : '实时数据同步'}</span>
                <span className="sm:hidden">{isSlowConnection ? '较慢' : '同步'}</span>
              </div>
              {!isOnline && (
                <div className="flex items-center text-red-600">
                  <div className="w-2 h-2 bg-red-500 rounded-full mr-2"></div>
                  <span className="hidden sm:inline">离线模式</span>
                  <span className="sm:hidden">离线</span>
                </div>
              )}
            </div>
            <div className="flex items-center text-muted-foreground">
              <Users className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
              <span className="hidden sm:inline">智能用户管理平台</span>
              <span className="sm:hidden">管理平台</span>
            </div>
          </div>
        </div>
      </div>

      {/* 添加用户弹窗 */}
      <div className={cn(
        "fixed inset-0 z-50 transition-all duration-300",
        showAddUserModal ? "opacity-100 visible" : "opacity-0 invisible"
      )}>
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowAddUserModal(false)} />
        <div className="fixed inset-x-4 top-4 bottom-4 sm:inset-x-8 sm:top-8 sm:bottom-8 md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-md md:h-auto">
          <AddUserModal 
            open={showAddUserModal}
            onClose={() => setShowAddUserModal(false)}
            onAddUser={handleAddUser}
          />
        </div>
      </div>

      {/* 用户详情弹窗 */}
      <div className={cn(
        "fixed inset-0 z-50 transition-all duration-300",
        showUserDetailModal ? "opacity-100 visible" : "opacity-0 invisible"
      )}>
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowUserDetailModal(false)} />
        <div className="fixed inset-x-4 top-4 bottom-4 sm:inset-x-8 sm:top-8 sm:bottom-8 lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:w-full lg:max-w-2xl lg:h-auto">
          <UserDetailModal 
            open={showUserDetailModal}
            onClose={() => setShowUserDetailModal(false)}
            user={selectedUser}
          />
        </div>
      </div>

      {/* 密码重置弹窗 */}
      <div className={cn(
        "fixed inset-0 z-50 transition-all duration-300",
        showResetPasswordModal ? "opacity-100 visible" : "opacity-0 invisible"
      )}>
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowResetPasswordModal(false)} />
        <div className="fixed inset-x-4 top-4 bottom-4 sm:inset-x-8 sm:top-8 sm:bottom-8 md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-lg md:h-auto">
          <ResetPasswordModal 
            open={showResetPasswordModal}
            onClose={() => setShowResetPasswordModal(false)}
            user={selectedUser}
            onResetPassword={handleResetPassword}
          />
        </div>
      </div>

      {/* 确认对话框 */}
      <div className={cn(
        "fixed inset-0 z-50 transition-all duration-300",
        confirmDialog.isOpen ? "opacity-100 visible" : "opacity-0 invisible"
      )}>
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={hideConfirmDialog} />
        <div className="fixed inset-x-4 top-1/2 -translate-y-1/2 sm:inset-x-8 md:left-1/2 md:-translate-x-1/2 md:w-full md:max-w-sm">
          <ConfirmDialog 
            open={confirmDialog.isOpen}
            onOpenChange={hideConfirmDialog}
            title={confirmDialog.title}
            description={confirmDialog.message}
            onConfirm={confirmAction}
            variant={confirmDialog.type === 'delete' ? 'destructive' : 'default'}
            icon={confirmDialog.type === 'delete' ? 'delete' : 'warning'}
          />
        </div>
      </div>
    </div>
  );
}