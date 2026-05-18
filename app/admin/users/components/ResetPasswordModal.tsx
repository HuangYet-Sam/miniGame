import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Eye, EyeOff, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { 
  validatePassword, 
  getPasswordStrengthColor, 
  getPasswordStrengthText,
  generatePasswordSuggestions 
} from '@/utils/passwordValidation';

interface ResetPasswordModalProps {
  open: boolean;
  onClose: () => void;
  user: { id: string; username: string } | null;
  onResetPassword: (userId: string, newPassword: string) => Promise<void>;
}

const ResetPasswordModal: React.FC<ResetPasswordModalProps> = React.memo(({ 
  open, 
  onClose, 
  user, 
  onResetPassword 
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 密码验证结果
  const passwordValidation = validatePassword(newPassword, {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    forbidCommonPasswords: true,
    forbidPersonalInfo: true
  }, user?.username ? [user.username] : []);
  
  const passwordSuggestions = generatePasswordSuggestions();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!newPassword) {
      newErrors.newPassword = '请输入新密码';
    } else if (!passwordValidation.isValid) {
      newErrors.newPassword = passwordValidation.errors.join('，');
    }
    
    if (!confirmPassword) {
      newErrors.confirmPassword = '请确认新密码';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = '两次输入的密码不一致';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.id || !validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onResetPassword(user.id, newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setErrors({});
      onClose();
    } catch (error) {
      console.error('重置密码失败:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setNewPassword('');
    setConfirmPassword('');
    setErrors({});
    setShowPassword(false);
    setShowConfirmPassword(false);
    onClose();
  };

  const getPasswordStrength = (password: string) => {
    const result = validatePassword(password);
    if (result.strength === 'strong') return { level: 'strong', text: '强', color: 'text-green-600' };
    if (result.strength === 'medium') return { level: 'medium', text: '中', color: 'text-yellow-600' };
    return { level: 'weak', text: '弱', color: 'text-red-600' };
  };

  const passwordStrength = newPassword ? getPasswordStrength(newPassword) : null;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>重置用户密码</DialogTitle>
        </DialogHeader>
        
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            正在为用户 <strong>{user?.username}</strong> 重置密码
          </AlertDescription>
        </Alert>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="newPassword">新密码</Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="请输入新密码"
                className={errors.newPassword ? 'border-red-500 pr-10' : 'pr-10'}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
            {passwordStrength && (
              <div className="flex items-center space-x-2 text-sm">
                <span>密码强度:</span>
                <span className={passwordStrength.color}>{passwordStrength.text}</span>
              </div>
            )}
            {/* 密码强度指示器 */}
            {newPassword && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">密码强度:</span>
                  <span className={`text-sm font-medium ${getPasswordStrengthColor(passwordValidation.strength)}`}>
                    {getPasswordStrengthText(passwordValidation.strength)}
                  </span>
                </div>
                <Progress value={passwordValidation.score} className="h-2" />
                <div className="text-xs text-muted-foreground">
                  分数: {passwordValidation.score}/100
                </div>
              </div>
            )}
            
            {errors.newPassword && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{errors.newPassword}</AlertDescription>
              </Alert>
            )}
            
            {/* 密码验证错误列表 */}
            {newPassword && passwordValidation.errors.length > 0 && (
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-1">
                    <p className="font-medium">密码需要满足以下要求:</p>
                    <ul className="list-disc list-inside space-y-1">
                      {passwordValidation.errors.map((error, index) => (
                        <li key={index} className="text-sm">{error}</li>
                      ))}
                    </ul>
                  </div>
                </AlertDescription>
              </Alert>
            )}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">确认新密码</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="请再次输入新密码"
                className={errors.confirmPassword ? 'border-red-500 pr-10' : 'pr-10'}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
            {errors.confirmPassword && (
              <p className="text-sm text-red-500">{errors.confirmPassword}</p>
            )}
          </div>
          
          <div className="bg-muted p-3 rounded-md">
            <p className="text-sm text-muted-foreground mb-2">密码要求：</p>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• 至少8个字符</li>
              <li>• 包含大写字母、小写字母、数字和特殊字符</li>
              <li>• 避免使用常见密码或个人信息</li>
            </ul>
          </div>
          
          {/* 密码建议 */}
          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                <p className="font-medium">密码安全建议:</p>
                <ul className="list-disc list-inside space-y-1">
                  {passwordSuggestions.slice(0, 3).map((suggestion, index) => (
                    <li key={index} className="text-sm">{suggestion}</li>
                  ))}
                </ul>
              </div>
            </AlertDescription>
          </Alert>
          
          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              取消
            </Button>
            <Button 
              type="submit" 
              disabled={isSubmitting || !passwordValidation.isValid || passwordValidation.strength === 'weak'}
            >
              {isSubmitting ? '重置中...' : '重置密码'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
});

ResetPasswordModal.displayName = 'ResetPasswordModal';

export default ResetPasswordModal;