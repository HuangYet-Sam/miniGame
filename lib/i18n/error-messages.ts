/**
 * 友好的错误消息映射
 * 将HTTP状态码和技术错误转换为用户友好的中文提示
 */

export const errorMessages = {
  // HTTP 状态码错误
  400: '请求参数有误，请检查后重试',
  401: '请先登录后再进行此操作',
  403: '您没有权限执行此操作',
  404: '请求的资源不存在',
  429: '操作过于频繁，请稍后再试',
  500: '服务器出错了，请稍后重试',
  502: '网络连接失败，请检查网络',
  503: '服务暂时不可用，请稍后重试',
  
  // 投票相关错误
  vote: {
    unauthorized: '请先登录后再投票',
    rateLimited: '投票过于频繁，请等待1分钟后再试',
    dailyLimitReached: '今日投票次数已达上限，请明天再来投票',
    alreadyVoted: '您今日已为该作品投票，不能重复投票',
    votingClosed: '投票已结束',
    votingNotStarted: '投票尚未开始',
    workNotFound: '作品不存在',
    votingDisabled: '投票功能暂时关闭',
    failed: '投票失败，请稍后重试'
  },
  
  // 网络错误
  network: {
    timeout: '网络请求超时，请检查网络连接',
    offline: '网络连接已断开，请检查网络',
    failed: '网络请求失败，请稍后重试'
  },
  
  // 通用错误
  common: {
    unknown: '操作失败，请稍后重试',
    serverError: '服务器出错了，请稍后重试'
  }
};

/**
 * 根据错误对象生成友好的错误消息
 */
export function getFriendlyErrorMessage(error: any): string {
  // 如果是字符串错误
  if (typeof error === 'string') {
    return error;
  }
  
  // 如果是Error对象
  if (error instanceof Error) {
    const message = error.message;
    
    // 检查是否包含状态码
    const statusMatch = message.match(/(\d{3})/);
    if (statusMatch) {
      const status = parseInt(statusMatch[1]);
      
      // 特殊处理投票相关错误
      if (message.includes('vote') || message.includes('投票')) {
        switch (status) {
          case 401:
            return errorMessages.vote.unauthorized;
          case 429:
            return errorMessages.vote.rateLimited;
          case 403:
            return errorMessages.vote.votingDisabled;
          case 404:
            return errorMessages.vote.workNotFound;
          default:
            return errorMessages.vote.failed;
        }
      }
      
      // 通用状态码错误
      return errorMessages[status as keyof typeof errorMessages] as string || errorMessages.common.unknown;
    }
    
    // 检查常见错误关键词
    if (message.includes('频繁') || message.includes('rate limit')) {
      return errorMessages.vote.rateLimited;
    }
    if (message.includes('上限') || message.includes('limit')) {
      return errorMessages.vote.dailyLimitReached;
    }
    if (message.includes('重复') || message.includes('already voted')) {
      return errorMessages.vote.alreadyVoted;
    }
    if (message.includes('登录') || message.includes('unauthorized')) {
      return errorMessages.vote.unauthorized;
    }
    if (message.includes('timeout')) {
      return errorMessages.network.timeout;
    }
    if (message.includes('network') || message.includes('网络')) {
      return errorMessages.network.failed;
    }
    
    // 如果已经是中文友好消息，直接返回
    if (/[\u4e00-\u9fa5]/.test(message) && !message.includes('API') && !message.includes('failed')) {
      return message;
    }
  }
  
  // 默认返回通用错误
  return errorMessages.common.unknown;
}

/**
 * 解析API响应错误
 */
export async function parseApiError(response: Response): Promise<string> {
  const status = response.status;
  
  try {
    const data = await response.json();
    
    // 如果后端返回了友好的错误消息
    if (data.error && typeof data.error === 'string') {
      // 如果已经是中文消息，直接返回
      if (/[\u4e00-\u9fa5]/.test(data.error)) {
        return data.error;
      }
    }
    
    if (data.message && typeof data.message === 'string') {
      if (/[\u4e00-\u9fa5]/.test(data.message)) {
        return data.message;
      }
    }
  } catch (e) {
    // JSON解析失败，使用默认状态码消息
  }
  
  // 返回状态码对应的友好消息
  return errorMessages[status as keyof typeof errorMessages] as string || errorMessages.common.serverError;
}
