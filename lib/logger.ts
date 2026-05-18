/**
 * 统一日志系统
 * 开发环境：格式化控制台输出
 * 生产环境：JSON 结构化日志（为后续集成 Pino 做准备）
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error'

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
}

const currentLevel = (process.env.LOG_LEVEL || 'info') as LogLevel

function shouldLog(level: LogLevel): boolean {
  return LOG_LEVELS[level] >= LOG_LEVELS[currentLevel]
}

function formatMessage(level: LogLevel, module: string, message: string, data?: unknown) {
  const timestamp = new Date().toISOString()
  
  if (process.env.NODE_ENV === 'production') {
    // 生产环境：JSON 格式
    return JSON.stringify({
      timestamp,
      level,
      module,
      message,
      ...(data !== undefined && { data })
    })
  }
  
  // 开发环境：可读格式
  const prefix = `[${timestamp}] [${level.toUpperCase()}] [${module}]`
  if (data !== undefined) {
    return `${prefix} ${message} ${typeof data === 'object' ? JSON.stringify(data) : data}`
  }
  return `${prefix} ${message}`
}

export const logger = {
  debug(module: string, message: string, data?: unknown) {
    if (shouldLog('debug')) console.debug(formatMessage('debug', module, message, data))
  },
  info(module: string, message: string, data?: unknown) {
    if (shouldLog('info')) console.info(formatMessage('info', module, message, data))
  },
  warn(module: string, message: string, data?: unknown) {
    if (shouldLog('warn')) console.warn(formatMessage('warn', module, message, data))
  },
  error(module: string, message: string, data?: unknown) {
    if (shouldLog('error')) console.error(formatMessage('error', module, message, data))
  },
}
