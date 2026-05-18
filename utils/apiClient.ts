import { toast } from 'sonner'

// API错误类型
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string,
    public details?: any
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// 请求配置接口
interface RequestConfig {
  timeout?: number
  retries?: number
  retryDelay?: number
  showErrorToast?: boolean
  showSuccessToast?: boolean
  successMessage?: string
}

// 默认配置
const DEFAULT_CONFIG: RequestConfig = {
  timeout: 10000, // 10秒超时
  retries: 2, // 重试2次
  retryDelay: 1000, // 重试延迟1秒
  showErrorToast: true,
  showSuccessToast: false,
}

// 延迟函数
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// 超时控制器
const createTimeoutController = (timeout: number) => {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => {
    controller.abort()
  }, timeout)
  
  return {
    controller,
    cleanup: () => clearTimeout(timeoutId)
  }
}

// 错误消息映射
const getErrorMessage = (status: number, defaultMessage: string): string => {
  const errorMessages: Record<number, string> = {
    400: '请求参数错误',
    401: '未授权访问，请重新登录',
    403: '权限不足',
    404: '请求的资源不存在',
    409: '数据冲突，请刷新后重试',
    422: '数据验证失败',
    429: '请求过于频繁，请稍后重试',
    500: '服务器内部错误',
    502: '网关错误',
    503: '服务暂时不可用',
    504: '请求超时',
  }
  
  return errorMessages[status] || defaultMessage
}

// 通用API请求函数
export const apiRequest = async <T = any>(
  url: string,
  options: RequestInit = {},
  config: RequestConfig = {}
): Promise<T> => {
  const finalConfig = { ...DEFAULT_CONFIG, ...config }
  const { timeout, retries, retryDelay, showErrorToast, showSuccessToast, successMessage } = finalConfig
  
  let lastError: Error = new ApiError('Unknown error', 0, 'UNKNOWN_ERROR')
  
  for (let attempt = 0; attempt <= retries!; attempt++) {
    const { controller, cleanup } = createTimeoutController(timeout!)
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      })
      
      cleanup()
      
      if (!response.ok) {
        let errorData: any = {}
        try {
          errorData = await response.json()
        } catch {
          // 忽略JSON解析错误
        }
        
        const errorMessage = errorData.message || getErrorMessage(response.status, '请求失败')
        const error = new ApiError(
          errorMessage,
          response.status,
          errorData.code,
          errorData
        )
        
        // 对于某些错误状态码，不进行重试
        if ([400, 401, 403, 404, 422].includes(response.status)) {
          throw error
        }
        
        lastError = error
        
        // 如果不是最后一次尝试，等待后重试
        if (attempt < retries!) {
          await delay(retryDelay! * (attempt + 1)) // 指数退避
          continue
        }
        
        throw error
      }
      
      let data: T
      const contentType = response.headers.get('content-type')
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json()
      } else {
        data = (await response.text()) as unknown as T
      }
      
      // 显示成功提示
      if (showSuccessToast && successMessage) {
        toast.success(successMessage)
      }
      
      return data
      
    } catch (error) {
      cleanup()
      
      if (error instanceof ApiError) {
        lastError = error
      } else if (error instanceof Error) {
        if (error.name === 'AbortError') {
          lastError = new ApiError('请求超时，请检查网络连接', 504, 'TIMEOUT')
        } else {
          lastError = new ApiError(
            error.message || '网络错误，请检查网络连接',
            0,
            'NETWORK_ERROR'
          )
        }
      } else {
        lastError = new ApiError('未知错误', 0, 'UNKNOWN_ERROR')
      }
      
      // 如果不是最后一次尝试，等待后重试
      if (attempt < retries!) {
        await delay(retryDelay! * (attempt + 1))
        continue
      }
      
      break
    }
  }
  
  // 显示错误提示
  if (showErrorToast) {
    toast.error(lastError.message)
  }
  
  throw lastError
}

// 便捷方法
export const api = {
  get: <T = any>(url: string, config?: RequestConfig) => 
    apiRequest<T>(url, { method: 'GET' }, config),
    
  post: <T = any>(url: string, data?: any, config?: RequestConfig) => 
    apiRequest<T>(url, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    }, config),
    
  put: <T = any>(url: string, data?: any, config?: RequestConfig) => 
    apiRequest<T>(url, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    }, config),
    
  patch: <T = any>(url: string, data?: any, config?: RequestConfig) => 
    apiRequest<T>(url, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    }, config),
    
  delete: <T = any>(url: string, config?: RequestConfig) => 
    apiRequest<T>(url, { method: 'DELETE' }, config),
}

// 错误边界处理
export const withErrorBoundary = <T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  fallback?: (error: Error, ...args: T) => R | Promise<R>
) => {
  return async (...args: T): Promise<R | undefined> => {
    try {
      return await fn(...args)
    } catch (error) {
      console.error('Error in function:', error)
      
      if (fallback) {
        return await fallback(error as Error, ...args)
      }
      
      // 默认错误处理
      if (error instanceof ApiError) {
        // API错误已经显示了toast，这里不需要额外处理
      } else {
        toast.error('操作失败，请稍后重试')
      }
      
      return undefined
    }
  }
}