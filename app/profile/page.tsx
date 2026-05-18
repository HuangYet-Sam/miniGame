"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/useNextAuth"
import { useLanguage } from "@/lib/i18n/language-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { toast } from "sonner"
import { Loader2, User, Lock, Mail, Save, Upload, Gamepad2, Trophy, Shield, Zap, ThumbsUp } from "lucide-react"

export default function ProfilePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const { t } = useLanguage()
  const [isSaving, setIsSaving] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    avatar: ""
  })
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  })

  useEffect(() => {
    // 确保用户已登录
    if (!loading && !user) {
      router.push("/login")
      return
    }
    
    if (user) {
      console.log("用户信息:", user);
      
      // 使用NextAuth会话中的用户信息
      setProfileData({
        name: user.name || "",
        email: user.email || "",
        avatar: user.image || ""
      });
    }
  }, [user, loading, router])

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSaving(true);
    
    try {
      const response = await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: profileData.name,
          avatar: profileData.avatar
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || '更新失败');
      }
      
      toast.success(t('account.profile.messages.updateSuccess'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('account.profile.errors.updateFailed'));
      console.error("更新个人资料失败:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 验证新密码和确认密码是否一致
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error(t('account.profile.errors.passwordMismatch'));
      return;
    }
    
    setIsChangingPassword(true);
    
    try {
      const response = await fetch('/api/users/password', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || '更新密码失败');
      }
      
      toast.success(t('account.profile.messages.passwordUpdateSuccess'));
      
      // 清空密码表单
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('account.profile.errors.passwordUpdateFailed'));
      console.error("更新密码失败:", error);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    // 验证文件类型
    if (!file.type.startsWith('image/')) {
      toast.error(t('account.profile.errors.invalidFileType'))
      return
    }
    
    // 验证文件大小（2MB）
    if (file.size > 2 * 1024 * 1024) {
      toast.error(t('account.profile.errors.fileTooLarge'))
      return
    }
    
    setIsUploadingAvatar(true)
    
    try {
      // 创建FormData对象
      const formData = new FormData()
      formData.append('avatar', file)
      
      // 调用头像上传API
      const response = await fetch('/api/users/avatar', {
        method: 'POST',
        body: formData
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || '上传失败')
      }
      
      // 更新头像预览和用户信息
      setProfileData({
        ...profileData,
        avatar: data.user.avatar
      })
      

      
      toast.success(t('account.profile.messages.avatarUploadSuccess'))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('account.profile.errors.avatarUploadFailed'))
      console.error('上传头像失败:', error)
    } finally {
      setIsUploadingAvatar(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-white" />
      </div>
    )
  }

  return (
    <div className="text-white">
      <div className="flex items-center gap-3 mb-6">
        <Gamepad2 className="w-7 h-7 text-blue-300" />
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-300 to-purple-300 bg-clip-text text-transparent">{t('account.profile.title')}</h1>
      </div>
      
      <Tabs defaultValue="profile" className="w-full">
        <TabsList className="mb-6 bg-white/10 border border-white/20">
          <TabsTrigger value="profile" className="data-[state=active]:bg-blue-600/80 data-[state=active]:text-white text-white/70 flex items-center gap-2">
            <User className="w-4 h-4" />
            {t('account.profile.tabs.basic')}
          </TabsTrigger>
          <TabsTrigger value="security" className="data-[state=active]:bg-blue-600/80 data-[state=active]:text-white text-white/70 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            {t('account.profile.tabs.security')}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="profile">
          <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="flex items-center gap-2 text-blue-100">
                <Trophy className="w-5 h-5 text-yellow-300" />
                {t('account.profile.sections.playerInfo')}
              </CardTitle>
              <CardDescription className="text-blue-200/70">
                {t('account.profile.sections.playerInfoDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleProfileUpdate} className="space-y-6">
                <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                  <div className="relative group">
                    <Avatar className="w-24 h-24 border-2 border-blue-400/50 group-hover:border-blue-300 transition-all duration-300">
                      <AvatarImage src={profileData.avatar || undefined} />
                      <AvatarFallback className="bg-blue-700 text-white text-xl">{profileData.name?.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-1 -right-1">
                      <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleAvatarChange}
                      />
                      <Button 
                        type="button" 
                        size="icon"
                        variant="outline" 
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploadingAvatar}
                        className="h-8 w-8 rounded-full bg-blue-600 border-blue-400 hover:bg-blue-500"
                      >
                        {isUploadingAvatar ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-blue-100">{t('account.profile.avatar.title')}</h3>
                    <p className="text-sm text-blue-200/70 mt-1">
                      {t('account.profile.avatar.description')}
                    </p>
                    <p className="text-xs text-blue-300/50 mt-2">
                      {t('account.profile.avatar.requirements')}
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-blue-100">{t('account.profile.form.playerName')}</Label>
                    <Input 
                      id="name" 
                      value={profileData.name} 
                      onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                      className="bg-white/5 border-white/10 focus:border-blue-400 text-white"
                      placeholder={t('account.profile.form.playerNamePlaceholder')}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-blue-100">{t('account.profile.form.email')}</Label>
                    <Input 
                      id="email" 
                      type="email" 
                      value={profileData.email} 
                      readOnly
                      className="bg-white/5 border-white/10 text-white/70"
                    />
                    <p className="text-xs text-blue-300/50 mt-1">{t('account.profile.form.emailReadonly')}</p>
                  </div>
                </div>
                
                <div className="pt-4">
                  <Button 
                    type="submit" 
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white border-none"
                    disabled={isSaving}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {t('account.profile.actions.saving')}
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {t('account.profile.actions.saveChanges')}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="security">
          <Card className="bg-white/10 border-white/20 backdrop-blur-sm">
            <CardHeader className="border-b border-white/10">
              <CardTitle className="flex items-center gap-2 text-blue-100">
                <Shield className="w-5 h-5 text-green-300" />
                {t('account.profile.sections.accountSecurity')}
              </CardTitle>
              <CardDescription className="text-blue-200/70">
                {t('account.profile.sections.accountSecurityDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handlePasswordUpdate} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword" className="text-blue-100">{t('account.profile.form.currentPassword')}</Label>
                    <Input 
                      id="currentPassword" 
                      type="password" 
                      className="bg-white/5 border-white/10 focus:border-blue-400 text-white"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword" className="text-blue-100">{t('account.profile.form.newPassword')}</Label>
                    <Input 
                      id="newPassword" 
                      type="password" 
                      className="bg-white/5 border-white/10 focus:border-blue-400 text-white"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                    />
                    <p className="text-xs text-blue-300/50 mt-1">
                      {t('account.profile.form.passwordRequirements')}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-blue-100">{t('account.profile.form.confirmPassword')}</Label>
                    <Input 
                      id="confirmPassword" 
                      type="password" 
                      className="bg-white/5 border-white/10 focus:border-blue-400 text-white"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="pt-4">
                  <Button 
                    type="submit" 
                    className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-500 hover:to-teal-500 text-white border-none"
                    disabled={isChangingPassword}
                  >
                    {isChangingPassword ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        {t('account.profile.actions.updating')}
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4 mr-2" />
                        {t('account.profile.actions.updatePassword')}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
            <CardFooter className="flex flex-col items-start border-t border-white/10 pt-4">
              <h3 className="text-sm font-medium mb-2 text-blue-100 flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-300" />
                {t('account.profile.security.tips')}
              </h3>
              <ul className="text-sm text-blue-200/70 space-y-1 list-disc pl-5">
                <li>{t('account.profile.security.tip1')}</li>
                <li>{t('account.profile.security.tip2')}</li>
                <li>{t('account.profile.security.tip3')}</li>
              </ul>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 快捷操作 */}
      <div className="mt-6 flex flex-wrap gap-3">
        <a
          href="/account/votes"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600/20 border border-purple-500/30 text-purple-300 hover:bg-purple-600/30 hover:text-purple-200 transition-colors"
        >
          <ThumbsUp className="w-4 h-4" />
          我的投票记录
        </a>
      </div>
    </div>
  )
}