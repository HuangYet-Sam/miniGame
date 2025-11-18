import { API_ENDPOINTS } from '@/constants/app';

// 用户操作类型
export enum UserActionType {
  // 用户管理操作
  USER_VIEW = 'user_view',
  USER_CREATE = 'user_create',
  USER_UPDATE = 'user_update',
  USER_DELETE = 'user_delete',
  USER_STATUS_CHANGE = 'user_status_change',
  USER_ROLE_CHANGE = 'user_role_change',
  USER_PASSWORD_RESET = 'user_password_reset',
  
  // 用户操作初始化
  ROLE_CHANGE_INIT = 'role_change_init',
  STATUS_CHANGE_INIT = 'status_change_init',
  PASSWORD_RESET_INIT = 'password_reset_init',
  USER_DETAIL_VIEW = 'user_detail_view',
  USER_DELETE_INIT = 'user_delete_init',
  
  // 系统操作
  SYSTEM_CONFIG_UPDATE = 'system_config_update',
  SYSTEM_LOGIN = 'system_login',
  SYSTEM_LOGOUT = 'system_logout',
  
  // 页面访问
  PAGE_VIEW = 'page_view',
  PAGE_LEAVE = 'page_leave',
  
  // 搜索和筛选
  USER_SEARCH = 'user_search',
  USER_FILTER = 'user_filter',
  USER_SORT = 'user_sort',
  
  // 界面操作
  REFRESH = 'refresh',
  MODAL_OPEN = 'modal_open',
  
  // 错误和异常
  ERROR_OCCURRED = 'error_occurred',
  NETWORK_ERROR = 'network_error'
}

// 埋点事件数据结构
export interface AnalyticsEvent {
  // 基础信息
  eventType: UserActionType;
  timestamp: number;
  sessionId: string;
  userId?: string;
  
  // 事件详情
  eventData: {
    // 操作目标
    targetId?: string;
    targetType?: string;
    
    // 操作前后状态
    beforeState?: any;
    afterState?: any;
    
    // 操作结果
    success: boolean;
    errorMessage?: string;
    
    // 性能指标
    duration?: number;
    
    // 页面信息
    pageUrl?: string;
    referrer?: string;
    
    // 设备信息
    userAgent?: string;
    screenResolution?: string;
    
    // 自定义属性
    customProperties?: Record<string, any>;
  };
}

// 分析服务类
class AnalyticsService {
  private sessionId: string;
  private userId?: string;
  private eventQueue: AnalyticsEvent[] = [];
  private isOnline: boolean = typeof window !== 'undefined' ? navigator.onLine : true;
  private batchSize: number = 10;
  private flushInterval: number = 30000; // 30秒
  private retryAttempts: number = 3;
  
  constructor() {
    this.sessionId = this.generateSessionId();
    this.setupEventListeners();
    this.startPeriodicFlush();
  }
  
  // 生成会话ID
  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
  
  // 设置事件监听器
  private setupEventListeners() {
    if (typeof window === 'undefined') return;
    
    // 监听网络状态变化
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.flushEvents();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
    
    // 页面卸载时发送剩余事件
    window.addEventListener('beforeunload', () => {
      this.flushEvents(true);
    });
    
    // 监听页面可见性变化
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.track(UserActionType.PAGE_LEAVE, {
          pageUrl: typeof window !== 'undefined' ? window.location.href : '',
          duration: Date.now() - this.getPageLoadTime()
        });
      }
    });
  }
  
  // 获取页面加载时间
  private getPageLoadTime(): number {
    return performance.timing?.navigationStart || Date.now();
  }
  
  // 设置用户ID
  public setUserId(userId: string): void {
    this.userId = userId;
  }
  
  // 主要的埋点方法
  public track(
    eventType: UserActionType,
    eventData: Partial<AnalyticsEvent['eventData']> = {},
    options: { immediate?: boolean } = {}
  ): void {
    const event: AnalyticsEvent = {
      eventType,
      timestamp: Date.now(),
      sessionId: this.sessionId,
      userId: this.userId,
      eventData: {
        success: true,
        pageUrl: typeof window !== 'undefined' ? window.location.href : '',
        referrer: typeof document !== 'undefined' ? document.referrer : '',
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
        screenResolution: typeof screen !== 'undefined' ? `${screen.width}x${screen.height}` : '',
        ...eventData
      }
    };
    
    // 添加到队列
    this.eventQueue.push(event);
    
    // 立即发送或批量发送
    if (options.immediate || this.eventQueue.length >= this.batchSize) {
      this.flushEvents();
    }
    
    // 在开发环境下打印日志
    if (process.env.NODE_ENV === 'development') {
      console.log('📊 Analytics Event:', event);
    }
  }
  
  // 用户管理相关的便捷方法
  public trackUserView(userId: string): void {
    this.track(UserActionType.USER_VIEW, {
      targetId: userId,
      targetType: 'user'
    });
  }
  
  public trackUserCreate(userData: any, success: boolean, errorMessage?: string): void {
    this.track(UserActionType.USER_CREATE, {
      targetType: 'user',
      afterState: userData,
      success,
      errorMessage
    });
  }
  
  public trackUserUpdate(
    userId: string,
    beforeState: any,
    afterState: any,
    success: boolean,
    errorMessage?: string
  ): void {
    this.track(UserActionType.USER_UPDATE, {
      targetId: userId,
      targetType: 'user',
      beforeState,
      afterState,
      success,
      errorMessage
    });
  }
  
  public trackUserDelete(userId: string, success: boolean, errorMessage?: string): void {
    this.track(UserActionType.USER_DELETE, {
      targetId: userId,
      targetType: 'user',
      success,
      errorMessage
    });
  }
  
  public trackUserStatusChange(
    userId: string,
    fromStatus: string,
    toStatus: string,
    success: boolean,
    errorMessage?: string
  ): void {
    this.track(UserActionType.USER_STATUS_CHANGE, {
      targetId: userId,
      targetType: 'user',
      beforeState: { status: fromStatus },
      afterState: { status: toStatus },
      success,
      errorMessage
    });
  }
  
  public trackUserRoleChange(
    userId: string,
    fromRole: string,
    toRole: string,
    success: boolean,
    errorMessage?: string
  ): void {
    this.track(UserActionType.USER_ROLE_CHANGE, {
      targetId: userId,
      targetType: 'user',
      beforeState: { role: fromRole },
      afterState: { role: toRole },
      success,
      errorMessage
    });
  }
  
  public trackPasswordReset(userId: string, success: boolean, errorMessage?: string): void {
    this.track(UserActionType.USER_PASSWORD_RESET, {
      targetId: userId,
      targetType: 'user',
      success,
      errorMessage
    });
  }
  
  public trackSearch(query: string, resultCount: number): void {
    this.track(UserActionType.USER_SEARCH, {
      customProperties: {
        searchQuery: query,
        resultCount
      }
    });
  }
  
  public trackFilter(filterType: string, filterValue: string, resultCount: number): void {
    this.track(UserActionType.USER_FILTER, {
      customProperties: {
        filterType,
        filterValue,
        resultCount
      }
    });
  }
  
  public trackSort(sortField: string, sortOrder: string): void {
    this.track(UserActionType.USER_SORT, {
      customProperties: {
        sortField,
        sortOrder
      }
    });
  }
  
  public trackError(error: Error, context?: string): void {
    // 添加详细的错误调试信息，包括调用栈
    const callStack = new Error().stack;
    console.log('🔍 Analytics trackError called:', {
      errorMessage: error.message,
      errorName: error.name,
      errorStack: error.stack,
      context,
      isRetryFailure: (error as any).isRetryFailure,
      errorProps: Object.getOwnPropertyNames(error),
      calledFrom: callStack
    });
    
    // 检查是否为重试错误或临时网络错误，避免记录重试过程中的临时错误
    const isRetryError = (error as any).isRetryFailure || 
                        (error as any).name === 'RetryError' ||
                        context?.includes('retry') ||
                        error.name === 'AbortError' ||
                        error.message?.includes('AbortError') ||
                        error.message?.includes('fetch') ||
                        (context === 'fetchUsers' && error.message?.includes('网络'));
    
    // 只记录真正的错误，不记录重试过程中的临时错误
    if (!isRetryError) {
      console.log('📊 Recording error event:', {
        errorMessage: error.message,
        context,
        isRetryError: false
      });
      this.track(UserActionType.ERROR_OCCURRED, {
        success: false,
        errorMessage: error.message,
        customProperties: {
          errorStack: error.stack,
          context,
          isRetryError: false
        }
      }, { immediate: true });
    } else {
      // 记录调试信息但不作为错误事件
      console.debug('Skipping error tracking for retry/temporary error:', {
        errorMessage: error.message,
        context,
        errorType: error.name
      });
    }
  }
  
  public trackNetworkError(url: string, status: number, errorMessage: string): void {
    this.track(UserActionType.NETWORK_ERROR, {
      success: false,
      errorMessage,
      customProperties: {
        url,
        status
      }
    }, { immediate: true });
  }
  
  public trackPageView(pageName: string): void {
    this.track(UserActionType.PAGE_VIEW, {
      customProperties: {
        pageName
      }
    });
  }
  
  public trackSystemConfigUpdate(
    configChanges: any,
    success: boolean,
    errorMessage?: string
  ): void {
    this.track(UserActionType.SYSTEM_CONFIG_UPDATE, {
      targetType: 'system_config',
      afterState: configChanges,
      success,
      errorMessage
    });
  }

  public trackUserManagement(actionType: UserActionType, data?: any): void {
    this.track(actionType, {
      targetType: 'user_management',
      customProperties: data
    });
  }
  
  // 性能监控
  public trackPerformance(actionName: string, startTime: number, endTime: number): void {
    const duration = endTime - startTime;
    this.track(UserActionType.PAGE_VIEW, {
      duration,
      customProperties: {
        actionName,
        performanceMetric: true
      }
    });
  }
  
  // 批量发送事件
  private async flushEvents(immediate: boolean = false): Promise<void> {
    if (this.eventQueue.length === 0) return;
    
    const eventsToSend = [...this.eventQueue];
    this.eventQueue = [];
    
    try {
      if (this.isOnline || immediate) {
        await this.sendEvents(eventsToSend);
      } else {
        // 离线时保存到本地存储
        this.saveToLocalStorage(eventsToSend);
      }
    } catch (error) {
      console.error('Failed to send analytics events:', error);
      // 发送失败时重新加入队列
      this.eventQueue.unshift(...eventsToSend);
    }
  }
  
  // 发送事件到服务器
  private async sendEvents(events: AnalyticsEvent[]): Promise<void> {
    const payload = {
      events,
      metadata: {
        timestamp: Date.now(),
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
        url: typeof window !== 'undefined' ? window.location.href : ''
      }
    };
    
    for (let attempt = 1; attempt <= this.retryAttempts; attempt++) {
      try {
        const response = await fetch(API_ENDPOINTS.ANALYTICS_EVENTS, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
        
        if (response.ok) {
          return; // 成功发送
        }
        
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      } catch (error) {
        console.warn(`Analytics send attempt ${attempt} failed:`, error);
        
        if (attempt === this.retryAttempts) {
          throw error;
        }
        
        // 指数退避
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }
  }
  
  // 保存到本地存储
  private saveToLocalStorage(events: AnalyticsEvent[]): void {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    
    try {
      const existingEvents = JSON.parse(
        localStorage.getItem('analytics_events') || '[]'
      );
      const allEvents = [...existingEvents, ...events];
      
      // 限制本地存储的事件数量
      const maxEvents = 1000;
      if (allEvents.length > maxEvents) {
        allEvents.splice(0, allEvents.length - maxEvents);
      }
      
      localStorage.setItem('analytics_events', JSON.stringify(allEvents));
    } catch (error) {
      console.error('Failed to save analytics events to localStorage:', error);
    }
  }
  
  // 从本地存储恢复事件
  private loadFromLocalStorage(): void {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
    
    try {
      const events = JSON.parse(
        localStorage.getItem('analytics_events') || '[]'
      );
      
      if (events.length > 0) {
        this.eventQueue.push(...events);
        localStorage.removeItem('analytics_events');
        this.flushEvents();
      }
    } catch (error) {
      console.error('Failed to load analytics events from localStorage:', error);
    }
  }
  
  // 定期发送事件
  private startPeriodicFlush(): void {
    setInterval(() => {
      this.flushEvents();
    }, this.flushInterval);
    
    // 页面加载时恢复本地存储的事件
    this.loadFromLocalStorage();
  }
  
  // 获取会话统计信息
  public getSessionStats(): {
    sessionId: string;
    userId?: string;
    eventCount: number;
    sessionDuration: number;
  } {
    return {
      sessionId: this.sessionId,
      userId: this.userId,
      eventCount: this.eventQueue.length,
      sessionDuration: Date.now() - parseInt(this.sessionId.split('_')[1])
    };
  }
}

// 创建全局实例
export const analytics = new AnalyticsService();

// 导出类型和枚举
export type { AnalyticsEvent };
export { AnalyticsService };