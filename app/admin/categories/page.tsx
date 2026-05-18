'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  Save,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Tags,
  RefreshCw,
  Eye,
  AlertCircle,
  Loader2,
  Package,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

// 分类数据类型
interface Category {
  key: string;
  label: string;
  labelEn: string;
  order: number;
  icon?: string;
  description?: string;
}

export default function CategoriesManagementPage() {
  // 分类列表状态
  const [categories, setCategories] = useState<Category[]>([]);
  const [originalCategories, setOriginalCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // 拖拽状态
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // 编辑弹窗状态
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isNewCategory, setIsNewCategory] = useState(false);

  // 删除确认弹窗
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingIndex, setDeletingIndex] = useState<number | null>(null);

  // 重置确认弹窗
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  // 预览模式
  const [previewMode, setPreviewMode] = useState(false);

  // 获取分类数据
  const fetchCategories = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await fetch('/api/admin/categories');
      if (!res.ok) {
        throw new Error('获取分类配置失败');
      }
      const data = await res.json();
      if (data.success) {
        const sorted = data.data.sort((a: Category, b: Category) => a.order - b.order);
        setCategories(sorted);
        setOriginalCategories(JSON.parse(JSON.stringify(sorted)));
        setHasChanges(false);
      } else {
        throw new Error(data.error || '获取分类配置失败');
      }
    } catch (error) {
      console.error('获取分类配置失败:', error);
      toast.error('获取分类配置失败');
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  // 刷新
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchCategories(false);
      toast.success('数据已刷新');
    } catch (error) {
      toast.error('刷新失败');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // 检测变化
  useEffect(() => {
    const changed = JSON.stringify(categories) !== JSON.stringify(originalCategories);
    setHasChanges(changed);
  }, [categories, originalCategories]);

  // ========== 排序功能 ==========
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newCategories = [...categories];
    const draggedItem = newCategories[draggedIndex];
    newCategories.splice(draggedIndex, 1);
    newCategories.splice(index, 0, draggedItem);

    // 重新排序
    newCategories.forEach((cat, i) => {
      cat.order = i;
    });

    setCategories(newCategories);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  // 上下移动排序
  const handleMoveUp = (index: number) => {
    if (index <= 0) return;
    const newCategories = [...categories];
    const temp = newCategories[index];
    newCategories[index] = newCategories[index - 1];
    newCategories[index - 1] = temp;
    newCategories.forEach((cat, i) => {
      cat.order = i;
    });
    setCategories(newCategories);
  };

  const handleMoveDown = (index: number) => {
    if (index >= categories.length - 1) return;
    const newCategories = [...categories];
    const temp = newCategories[index];
    newCategories[index] = newCategories[index + 1];
    newCategories[index + 1] = temp;
    newCategories.forEach((cat, i) => {
      cat.order = i;
    });
    setCategories(newCategories);
  };

  // ========== 添加/编辑分类 ==========
  const handleOpenAdd = () => {
    setEditingCategory({
      key: `category_${Date.now()}`,
      label: '',
      labelEn: '',
      order: categories.length,
      icon: '',
      description: '',
    });
    setEditingIndex(null);
    setIsNewCategory(true);
    setEditDialogOpen(true);
  };

  const handleOpenEdit = (index: number) => {
    setEditingCategory({ ...categories[index] });
    setEditingIndex(index);
    setIsNewCategory(false);
    setEditDialogOpen(true);
  };

  const handleSaveEdit = () => {
    if (!editingCategory) return;

    // 验证
    if (!editingCategory.key.trim()) {
      toast.error('分类标识符不能为空');
      return;
    }
    if (!editingCategory.label.trim()) {
      toast.error('中文名称不能为空');
      return;
    }
    if (!editingCategory.labelEn.trim()) {
      toast.error('英文名称不能为空');
      return;
    }

    // 检查key是否重复
    const duplicateKey = categories.some(
      (cat, idx) => cat.key === editingCategory.key && idx !== editingIndex
    );
    if (duplicateKey) {
      toast.error('分类标识符已存在，请使用不同的标识符');
      return;
    }

    if (isNewCategory) {
      setCategories([...categories, editingCategory]);
    } else if (editingIndex !== null) {
      const newCategories = [...categories];
      newCategories[editingIndex] = editingCategory;
      setCategories(newCategories);
    }

    setEditDialogOpen(false);
    setEditingCategory(null);
    setEditingIndex(null);
    toast.success(isNewCategory ? '分类已添加' : '分类已更新');
  };

  // ========== 删除分类 ==========
  const handleOpenDelete = (index: number) => {
    if (categories.length <= 1) {
      toast.error('至少需要保留一个分类');
      return;
    }
    setDeletingIndex(index);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (deletingIndex === null) return;
    const newCategories = categories.filter((_, i) => i !== deletingIndex);
    // 重新排序
    newCategories.forEach((cat, i) => {
      cat.order = i;
    });
    setCategories(newCategories);
    setDeleteDialogOpen(false);
    setDeletingIndex(null);
    toast.success('分类已删除');
  };

  // ========== 保存所有分类 ==========
  const handleSaveAll = async () => {
    // 验证
    const hasEmptyKey = categories.some((cat) => !cat.key.trim());
    const hasEmptyLabel = categories.some(
      (cat) => !cat.label.trim() || !cat.labelEn.trim()
    );
    const hasDuplicateKey =
      new Set(categories.map((cat) => cat.key)).size !== categories.length;

    if (hasEmptyKey || hasEmptyLabel) {
      toast.error('分类的标识符和名称不能为空');
      return;
    }

    if (hasDuplicateKey) {
      toast.error('分类标识符不能重复');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ categories }),
      });

      const data = await res.json();
      if (data.success) {
        toast.success('分类配置已保存');
        await fetchCategories(false);
      } else {
        throw new Error(data.error || '保存失败');
      }
    } catch (error) {
      console.error('保存分类配置失败:', error);
      toast.error('保存分类配置失败');
    } finally {
      setSaving(false);
    }
  };

  // ========== 重置为默认 ==========
  const handleConfirmReset = async () => {
    setResetDialogOpen(false);
    setSaving(true);
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const data = await res.json();
      if (data.success) {
        toast.success('已重置为默认分类配置');
        await fetchCategories(false);
      } else {
        throw new Error(data.error || '重置失败');
      }
    } catch (error) {
      console.error('重置分类配置失败:', error);
      toast.error('重置分类配置失败');
    } finally {
      setSaving(false);
    }
  };

  // ========== 加载状态 ==========
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 px-8 py-6 shadow-lg">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-card/20 rounded-xl backdrop-blur-sm">
              <Tags className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">分类管理</h1>
              <p className="text-blue-100 mt-1">Categories Management</p>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-3" />
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      {/* 顶部横幅 */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 px-8 py-6 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-card/20 rounded-xl backdrop-blur-sm">
              <Tags className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">分类管理</h1>
              <p className="text-blue-100 mt-1">
                Categories Management - 管理作品分类配置
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Badge variant="secondary" className="bg-card/20 text-white border-white/30">
              <Package className="h-3 w-3 mr-1" />
              共 {categories.length} 个分类
            </Badge>
            {hasChanges && (
              <Badge className="bg-yellow-400/90 text-yellow-900 border-yellow-300 animate-pulse">
                <AlertCircle className="h-3 w-3 mr-1" />
                有未保存的更改
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={refreshing}
              className="bg-white/10 border-white/30 text-white hover:bg-card/20"
            >
              <RefreshCw
                className={cn('h-4 w-4 mr-2', refreshing && 'animate-spin')}
              />
              刷新
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* 操作栏 */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Button onClick={handleOpenAdd} className="gap-2">
              <Plus className="h-4 w-4" />
              添加分类
            </Button>
            <Button
              onClick={() => setResetDialogOpen(true)}
              variant="outline"
              className="gap-2 text-orange-600 border-orange-200 hover:bg-orange-50"
            >
              <RotateCcw className="h-4 w-4" />
              重置默认
            </Button>
            <Button
              onClick={() => setPreviewMode(!previewMode)}
              variant="outline"
              className="gap-2"
            >
              <Eye className="h-4 w-4" />
              {previewMode ? '退出预览' : '预览效果'}
            </Button>
          </div>
          <Button
            onClick={handleSaveAll}
            disabled={!hasChanges || saving}
            className="gap-2 min-w-[120px]"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? '保存中...' : '保存更改'}
          </Button>
        </div>

        {/* 预览模式 */}
        {previewMode ? (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-lg">前台预览效果</CardTitle>
              <CardDescription>
                以下展示的是分类在前台页面的显示效果（不含 &quot;all&quot; 全部分类）
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                {categories
                  .filter((cat) => cat.key !== 'all')
                  .map((category) => (
                    <div
                      key={category.key}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 hover:from-blue-100 hover:to-indigo-100 transition-colors cursor-pointer"
                    >
                      {category.icon && (
                        <span className="text-lg">{category.icon}</span>
                      )}
                      <span className="text-sm font-medium text-blue-700">
                        {category.label}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {category.labelEn}
                      </span>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        ) : null}

        {/* 提示信息 */}
        <div className="text-sm text-muted-foreground mb-4 flex items-center gap-2">
          <GripVertical className="h-4 w-4" />
          拖拽分类卡片或使用上下箭头可以调整显示顺序
        </div>

        {/* 分类卡片列表 */}
        {categories.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Tags className="h-12 w-12 text-gray-300 mb-4" />
              <p className="text-muted-foreground text-lg mb-2">暂无分类</p>
              <p className="text-muted-foreground text-sm mb-4">
                点击上方&quot;添加分类&quot;按钮创建第一个分类
              </p>
              <Button onClick={handleOpenAdd} variant="outline" className="gap-2">
                <Plus className="h-4 w-4" />
                添加分类
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category, index) => (
              <Card
                key={category.key}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={cn(
                  'group relative transition-all duration-200 cursor-move hover:shadow-lg hover:scale-[1.02]',
                  draggedIndex === index && 'opacity-50 scale-95',
                  category.key === 'all' && 'border-blue-300 bg-blue-50/50'
                )}
              >
                <CardContent className="p-5">
                  {/* 顶部：拖拽把手 + 序号 */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <GripVertical className="h-4 w-4 text-muted-foreground" />
                      <Badge
                        variant="outline"
                        className="text-xs font-mono text-muted-foreground"
                      >
                        #{index + 1}
                      </Badge>
                      {category.key === 'all' && (
                        <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs">
                          系统保留
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleMoveUp(index)}
                        disabled={index === 0}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => handleMoveDown(index)}
                        disabled={index === categories.length - 1}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  {/* 图标 + 名称 */}
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-100 to-indigo-100 text-xl">
                      {category.icon || '📁'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-foreground truncate">
                        {category.label || '(未命名)'}
                      </div>
                      <div className="text-sm text-muted-foreground truncate">
                        {category.labelEn || '(No name)'}
                      </div>
                    </div>
                  </div>

                  {/* 描述 */}
                  {category.description && (
                    <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                      {category.description}
                    </p>
                  )}

                  {/* Key标识 */}
                  <div className="flex items-center gap-2 mb-3">
                    <code className="text-xs bg-gray-100 px-2 py-0.5 rounded font-mono text-muted-foreground">
                      {category.key}
                    </code>
                  </div>

                  {/* 操作按钮 */}
                  <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-1 text-xs h-8"
                      onClick={() => handleOpenEdit(index)}
                    >
                      <Pencil className="h-3 w-3" />
                      编辑
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1 text-xs h-8 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                      onClick={() => handleOpenDelete(index)}
                      disabled={categories.length <= 1}
                    >
                      <Trash2 className="h-3 w-3" />
                      删除
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* ========== 编辑/添加分类弹窗 ========== */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {isNewCategory ? (
                <>
                  <Plus className="h-5 w-5 text-green-600" />
                  添加新分类
                </>
              ) : (
                <>
                  <Pencil className="h-5 w-5 text-blue-600" />
                  编辑分类
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {isNewCategory
                ? '填写分类信息，保存后将添加到分类列表中'
                : '修改分类信息，保存后需要点击页面上方的"保存更改"按钮'}
            </DialogDescription>
          </DialogHeader>

          {editingCategory && (
            <div className="space-y-4">
              {/* 图标 */}
              <div className="space-y-2">
                <Label htmlFor="cat-icon">图标 / Emoji（可选）</Label>
                <div className="flex items-center gap-3">
                  <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-100 text-xl">
                    {editingCategory.icon || '📁'}
                  </div>
                  <Input
                    id="cat-icon"
                    value={editingCategory.icon || ''}
                    onChange={(e) =>
                      setEditingCategory({
                        ...editingCategory,
                        icon: e.target.value,
                      })
                    }
                    placeholder="输入 emoji，如 🎮 🎯 🧩"
                    className="flex-1"
                  />
                </div>
              </div>

              {/* 标识符 */}
              <div className="space-y-2">
                <Label htmlFor="cat-key">
                  标识符 <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="cat-key"
                  value={editingCategory.key}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      key: e.target.value
                        .replace(/[^a-zA-Z0-9_]/g, '')
                        .toLowerCase(),
                    })
                  }
                  placeholder="category_key（仅英文、数字、下划线）"
                  disabled={editingCategory.key === 'all'}
                />
                <p className="text-xs text-muted-foreground">
                  用于系统内部标识，不可与已有标识符重复
                </p>
              </div>

              {/* 中文名称 */}
              <div className="space-y-2">
                <Label htmlFor="cat-label">
                  中文名称 <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="cat-label"
                  value={editingCategory.label}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      label: e.target.value,
                    })
                  }
                  placeholder="如：射击游戏"
                />
              </div>

              {/* 英文名称 */}
              <div className="space-y-2">
                <Label htmlFor="cat-label-en">
                  英文名称 <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="cat-label-en"
                  value={editingCategory.labelEn}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      labelEn: e.target.value,
                    })
                  }
                  placeholder="如：Shooting"
                />
              </div>

              {/* 描述 */}
              <div className="space-y-2">
                <Label htmlFor="cat-desc">描述（可选）</Label>
                <Input
                  id="cat-desc"
                  value={editingCategory.description || ''}
                  onChange={(e) =>
                    setEditingCategory({
                      ...editingCategory,
                      description: e.target.value,
                    })
                  }
                  placeholder="分类的简短描述"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
            >
              取消
            </Button>
            <Button onClick={handleSaveEdit}>
              {isNewCategory ? '添加' : '保存'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ========== 删除确认弹窗 ========== */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除分类</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingIndex !== null && categories[deletingIndex] && (
                <>
                  确定要删除分类{' '}
                  <strong className="text-foreground">
                    &quot;{categories[deletingIndex].label}&quot;
                  </strong>{' '}
                  吗？此操作在保存后将生效，现有使用该分类的作品可能受到影响。
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* ========== 重置确认弹窗 ========== */}
      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认重置为默认分类</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription>
            此操作将覆盖当前所有自定义分类配置，恢复为系统默认分类。重置后，现有的自定义分类将丢失，此操作不可撤销。
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmReset}
              className="bg-orange-600 hover:bg-orange-700"
            >
              确认重置
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
