'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Upload, Check, Info, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { ImageIcon } from 'lucide-react';

interface JudgeAvatarSelectorProps {
  currentAvatar: string;
  onAvatarChange: (avatar: string) => void;
}

export default function JudgeAvatarSelector({
  currentAvatar,
  onAvatarChange,
}: JudgeAvatarSelectorProps) {
  const [showSelector, setShowSelector] = useState(false);
  const [uploadMode, setUploadMode] = useState<'default' | 'upload'>('default');
  const { toast } = useToast();

  // 默认头像选项
  const defaultAvatars = [
    { id: 'mystery-1', url: '/images/mystery-judge-1.svg', name: '神秘评委 A' },
    { id: 'mystery-2', url: '/images/mystery-judge-2.svg', name: '神秘评委 B' },
    { id: 'mystery-3', url: '/images/mystery-judge-3.svg', name: '神秘评委 C' },
    { id: 'mystery-4', url: '/images/mystery-judge-4.svg', name: '神秘评委 D' },
    { id: 'mystery-5', url: '/images/mystery-judge-5.svg', name: '神秘评委 E' },
    { id: 'mystery-6', url: '/images/mystery-judge-6.svg', name: '神秘评委 F' },
  ];

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 检查文件类型
    if (!file.type.startsWith('image/')) {
      toast({
        title: "文件类型错误",
        description: "请选择图片文件",
        variant: "destructive",
      });
      return;
    }

    // 检查文件大小 (2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "文件过大",
        description: "图片大小不能超过 2MB",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileType', 'contest');
    fetch('/api/admin/upload', { method: 'POST', body: formData })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          onAvatarChange(data.fileUrl);
          setShowSelector(false);
          toast({
            title: "上传成功",
            description: "头像已更新",
          });
        } else {
          toast({ title: "上传失败", description: data.error || "请重试", variant: "destructive" });
        }
      })
      .catch(() => {
        toast({ title: "上传失败", description: "网络错误，请重试", variant: "destructive" });
      });
  };

  return (
    <div className="space-y-3">
      {/* 当前头像预览 */}
      <div className="flex items-center space-x-3">
        <div className="relative">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-border bg-muted">
            {currentAvatar ? (
              <img
                src={currentAvatar}
                alt="当前头像"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/images/default-avatar.svg';
                }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <User className="h-8 w-8 text-muted-foreground" />
              </div>
            )}
          </div>
        </div>
        <div className="flex-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSelector(true)}
            className="w-full"
          >
            <ImageIcon className="h-4 w-4 mr-2" />
            选择头像
          </Button>
        </div>
      </div>

      {/* 头像选择对话框 */}
      <Dialog open={showSelector} onOpenChange={setShowSelector}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>选择评委头像</DialogTitle>
            <DialogDescription>
              选择默认头像或上传自定义头像（建议尺寸：200x200px，格式：JPG/PNG，大小不超过2MB）
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* 模式切换 */}
            <div className="flex space-x-2">
              <Button
                variant={uploadMode === 'default' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setUploadMode('default')}
              >
                <ImageIcon className="h-4 w-4 mr-2" />
                默认头像
              </Button>
              <Button
                variant={uploadMode === 'upload' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setUploadMode('upload')}
              >
                <Upload className="h-4 w-4 mr-2" />
                自定义上传
              </Button>
            </div>

            {uploadMode === 'default' ? (
              /* 默认头像选择 */
              <div className="grid grid-cols-3 md:grid-cols-6 gap-3 max-h-80 overflow-y-auto">
                {defaultAvatars.map((avatar) => (
                  <TooltipProvider key={avatar.id}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div
                          className={cn(
                            "relative cursor-pointer rounded-lg border-2 transition-all duration-200 hover:scale-105",
                            currentAvatar === avatar.url
                              ? "border-blue-500 shadow-lg ring-2 ring-blue-200"
                              : "border-border hover:border-border"
                          )}
                          onClick={() => {
                            onAvatarChange(avatar.url);
                            setShowSelector(false);
                          }}
                        >
                          <div className="aspect-square p-2">
                            <img
                              src={avatar.url}
                              alt={avatar.name}
                              className="w-full h-full object-cover rounded-md"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/images/default-avatar.svg';
                              }}
                            />
                          </div>
                          {currentAvatar === avatar.url && (
                            <div className="absolute top-1 right-1">
                              <div className="bg-blue-500 text-white rounded-full p-1">
                                <Check className="h-3 w-3" />
                              </div>
                            </div>
                          )}
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{avatar.name}</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                ))}
              </div>
            ) : (
              /* 自定义上传 */
              <div className="space-y-4">
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="avatar-upload"
                  />
                  <label htmlFor="avatar-upload" className="cursor-pointer">
                    <Upload className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-lg font-medium text-foreground mb-2">点击上传头像</p>
                    <p className="text-sm text-muted-foreground">
                      支持 JPG、PNG 格式，建议尺寸 200x200px，大小不超过 2MB
                    </p>
                  </label>
                </div>

                {/* 上传要求说明 */}
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="flex items-start space-x-2">
                    <Info className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-blue-800">
                      <p className="font-medium mb-2">头像上传要求：</p>
                      <ul className="space-y-1 text-xs">
                        <li>• 建议尺寸：200x200 像素（正方形）</li>
                        <li>• 支持格式：JPG、PNG</li>
                        <li>• 文件大小：不超过 2MB</li>
                        <li>• 建议使用清晰的人物头像照片</li>
                        <li>• 避免使用过于复杂的背景</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-2 pt-4 border-t">
            <Button variant="outline" onClick={() => setShowSelector(false)}>
              取消
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
