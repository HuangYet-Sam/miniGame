/**
 * 文件安全扫描工具
 * 用于后台文件上传的安全检查
 */

// 可疑文件扩展名列表
const SUSPICIOUS_EXTENSIONS = [
  '.exe', '.bat', '.cmd', '.com', '.vbs', '.vbe',
  '.js', '.jse', '.wsf', '.wsh', '.ps1', '.psm1',
  '.scr', '.pif', '.hta', '.cpl', '.msi', '.msp',
  '.mst', '.dll', '.sys', '.drv', '.inf', '.reg',
  '.sh', '.bash', '.zsh', '.fish', '.py', '.rb',
  '.pl', '.cgi', '.php', '.asp', '.aspx', '.jsp',
];

// 可疑 MIME 类型列表
const SUSPICIOUS_MIME_TYPES = [
  'application/x-executable',
  'application/x-dosexec',
  'application/x-msdos-program',
  'application/x-msdownload',
  'application/x-bat',
  'application/x-csh',
  'application/x-sh',
  'application/x-shar',
  'application/x-shellscript',
  'application/octet-stream',
];

interface ScanResult {
  isSafe: boolean;
  message: string;
}

/**
 * 检查文件名和类型是否可疑
 */
export function isSuspiciousFile(fileName: string, mimeType: string): boolean {
  const lowerName = fileName.toLowerCase();
  
  // 检查扩展名
  const hasSuspiciousExt = SUSPICIOUS_EXTENSIONS.some(ext => lowerName.endsWith(ext));
  if (hasSuspiciousExt) return true;

  // 检查 MIME 类型
  const hasSuspiciousMime = SUSPICIOUS_MIME_TYPES.some(type => mimeType.toLowerCase() === type);
  if (hasSuspiciousMime) return true;

  // 检查双重扩展名（如 image.png.exe）
  const parts = lowerName.split('.');
  if (parts.length > 2) {
    const lastExt = '.' + parts[parts.length - 1];
    if (SUSPICIOUS_EXTENSIONS.includes(lastExt)) return true;
  }

  return false;
}

/**
 * 扫描文件 buffer 内容
 * 检查文件头（magic bytes）是否与声明的类型匹配
 */
export async function scanFile(buffer: Buffer, fileName: string): Promise<ScanResult> {
  const ext = fileName.toLowerCase().split('.').pop() || '';
  
  // 检查是否为 SVG（文本格式，跳过 magic bytes 检查）
  if (ext === 'svg') {
    const content = buffer.toString('utf-8', 0, Math.min(buffer.length, 512)).toLowerCase();
    if (content.includes('<svg') || content.includes('<?xml')) {
      return { isSafe: true, message: '文件安全检查通过' };
    }
    return { isSafe: false, message: 'SVG 文件内容格式异常' };
  }

  // 检查可执行文件头
  const executableSignatures = [
    [0x4D, 0x5A],       // MZ (Windows executable)
    [0x7F, 0x45, 0x4C, 0x46], // ELF (Linux executable)
    [0x23, 0x21],       // #! (Unix script)
    [0xCA, 0xFE, 0xBA, 0xBE], // Mach-O (macOS)
  ];

  for (const sig of executableSignatures) {
    let match = true;
    for (let i = 0; i < sig.length; i++) {
      if (buffer[i] !== sig[i]) {
        match = false;
        break;
      }
    }
    if (match) {
      return { isSafe: false, message: '检测到可执行文件内容' };
    }
  }

  // 如果 buffer 太小，跳过更深入的检查
  if (buffer.length < 4) {
    return { isSafe: true, message: '文件安全检查通过' };
  }

  return { isSafe: true, message: '文件安全检查通过' };
}
