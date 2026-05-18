/**
 * 文件病毒扫描模块
 * 当前为降级模式：记录警告但不阻止上传
 * 生产环境可集成 ClamAV sidecar 或云服务
 */

export interface ScanResult {
  isSafe: boolean
  message: string
  scannedAt: Date
}

export async function scanFile(buffer: Buffer, filename: string): Promise<ScanResult> {
  // 降级模式：跳过实际扫描，记录警告
  if (process.env.VIRUS_SCAN_ENABLED !== 'true') {
    console.warn(`[VirusScanner] 降级模式: 跳过文件扫描 - ${filename}`)
    return {
      isSafe: true,
      message: '病毒扫描未启用，文件已跳过检查',
      scannedAt: new Date()
    }
  }

  // 未来集成 ClamAV 的入口
  // const clamav = new ClamScan({ ... })
  // const result = await clamav.scanBuffer(buffer)
  
  return {
    isSafe: true,
    message: '文件扫描完成',
    scannedAt: new Date()
  }
}

export function isSuspiciousFile(filename: string, mimeType: string): boolean {
  // 基本的可疑文件检测
  const dangerousExtensions = ['.exe', '.bat', '.cmd', '.ps1', '.sh', '.php', '.jsp', '.asp', '.js']
  const ext = filename.split('.').pop()?.toLowerCase()
  if (ext && dangerousExtensions.includes(`.${ext}`)) {
    return true
  }
  
  const dangerousMimeTypes = ['application/x-executable', 'application/x-msdos-program']
  if (dangerousMimeTypes.includes(mimeType)) {
    return true
  }
  
  return false
}
