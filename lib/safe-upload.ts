/**
 * 安全文件上传工具函数
 * 
 * 从文件名中提取安全的文件扩展名，防止路径遍历攻击。
 * 仅允许白名单内的文件扩展名，并清除所有非字母数字字符。
 */

/**
 * 允许的文件扩展名白名单
 */
const ALLOWED_EXTENSIONS = [
  'jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'ico',
  'mp4', 'webm', 'ogg',
  'zip', 'rar', '7z',
] as const;

/**
 * 从文件名中安全地提取文件扩展名。
 * 
 * 安全措施：
 * 1. 仅提取最后一个点之后的内容
 * 2. 转为小写
 * 3. 验证扩展名是否在白名单内
 * 4. 清除所有非字母数字字符
 * 
 * @param filename 原始文件名
 * @returns 安全的文件扩展名（不含点号）
 * @throws Error 如果文件扩展名不在白名单内
 */
export function getSafeFileExtension(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase()
  if (!ext || !ALLOWED_EXTENSIONS.includes(ext as typeof ALLOWED_EXTENSIONS[number])) {
    throw new Error(`不支持的文件类型: .${ext || 'unknown'}`)
  }
  return ext.replace(/[^a-z0-9]/g, '')
}
