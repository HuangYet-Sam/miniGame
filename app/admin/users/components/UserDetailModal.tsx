import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { User, Calendar, Mail, Shield, Activity, FileText, Clock } from 'lucide-react';
import { User as UserType } from '../hooks/useUserManagement';

interface UserWork {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  status: 'published' | 'draft' | 'archived';
  views: number;
  likes: number;
}

interface UserDetailModalProps {
  open: boolean;
  onClose: () => void;
  user: UserType | null;
}

interface LoginRecord {
  ip: string;
  userAgent: string;
  timestamp: string;
}

interface UserDetail {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  avatar: string;
  loginHistory: LoginRecord[];
  worksCount: number;
  votesCount: number;
}

const UserDetailModal: React.FC<UserDetailModalProps> = React.memo(({ open, onClose, user }) => {
  const [userWorks, setUserWorks] = useState<UserWork[]>([]);
  const [loading, setLoading] = useState(false);
  const [userDetail, setUserDetail] = useState<UserDetail | null>(null);

  useEffect(() => {
    if (user && open) {
      fetchUserWorks(user.id);
      fetchUserDetail(user.id);
    }
  }, [user, open]);

  const fetchUserWorks = async (userId: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/users/${userId}/works`);
      if (response.ok) {
        const data = await response.json();
        setUserWorks(data.works || []);
      }
    } catch (error) {
      console.error('获取用户作品失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserDetail = async (userId: string) => {
    try {
      const response = await fetch(`/api/admin/users/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setUserDetail(data);
      }
    } catch (error) {
      console.error('获取用户详情失败:', error);
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge variant="destructive" className="flex items-center gap-1"><Shield className="w-3 h-3" />管理员</Badge>;
      case 'user':
        return <Badge variant="secondary" className="flex items-center gap-1"><User className="w-3 h-3" />普通用户</Badge>;
      default:
        return <Badge variant="outline">{role}</Badge>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge variant="default" className="flex items-center gap-1 bg-green-500"><Activity className="w-3 h-3" />活跃</Badge>;
      case 'inactive':
        return <Badge variant="secondary" className="flex items-center gap-1"><Clock className="w-3 h-3" />非活跃</Badge>;
      case 'banned':
        return <Badge variant="destructive" className="flex items-center gap-1">已封禁</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getWorkStatusBadge = (status: string) => {
    switch (status) {
      case 'published':
        return <Badge variant="default" className="bg-green-500">已发布</Badge>;
      case 'draft':
        return <Badge variant="secondary">草稿</Badge>;
      case 'archived':
        return <Badge variant="outline">已归档</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>用户详情</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* 用户基本信息 */}
          <div className="flex items-start space-x-4">
            <Avatar className="w-20 h-20">
              <AvatarImage src={user.avatar} alt={user.username} />
              <AvatarFallback className="text-lg">
                {user.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <div className="flex items-center space-x-2">
                <h3 className="text-xl font-semibold">{user.username}</h3>
                {getRoleBadge(user.role)}
                {getStatusBadge(user.status)}
              </div>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <Mail className="w-4 h-4" />
                  <span>{user.email}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>注册于 {formatDate(user.createdAt)}</span>
                </div>
              </div>
              {user.lastLogin && (
                <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  <span>最后登录: {formatDate(user.lastLogin)}</span>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* 详细信息标签页 */}
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">概览</TabsTrigger>
              <TabsTrigger value="works">作品 ({user.worksCount})</TabsTrigger>
              <TabsTrigger value="activity">活动记录</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">用户ID</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{user.id}</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">作品数量</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{user.worksCount}</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">账户状态</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(user.status)}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="works" className="space-y-4">
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                  <p className="mt-2 text-sm text-muted-foreground">加载中...</p>
                </div>
              ) : userWorks.length > 0 ? (
                <div className="space-y-3">
                  {userWorks.map((work) => (
                    <Card key={work.id}>
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <CardTitle className="text-base">{work.title}</CardTitle>
                            <CardDescription className="mt-1">{work.description}</CardDescription>
                          </div>
                          {getWorkStatusBadge(work.status)}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <div className="flex items-center space-x-4">
                            <span>创建时间: {formatDate(work.createdAt)}</span>
                          </div>
                          <div className="flex items-center space-x-4">
                            <span>浏览: {work.views}</span>
                            <span>点赞: {work.likes}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                  <p className="text-muted-foreground">该用户还没有创建任何作品</p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="activity" className="space-y-4">
              {/* 登录历史 */}
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-2">最近登录记录</h4>
                {userDetail?.loginHistory?.length > 0 ? (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {userDetail.loginHistory.map((record: LoginRecord, idx: number) => (
                      <div key={idx} className="flex justify-between text-xs text-muted-foreground bg-muted p-2 rounded">
                        <span className="font-mono">{record.ip}</span>
                        <span>{new Date(record.timestamp).toLocaleString('zh-CN')}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">暂无登录记录</p>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
        
        <div className="flex justify-end pt-4">
          <Button onClick={onClose}>关闭</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
});

UserDetailModal.displayName = 'UserDetailModal';

export default UserDetailModal;