"use client";

import { useState, useEffect } from "react";
import { clearAuthCookies } from "@/lib/clear-auth-cookies";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function CookieTestPage() {
  const [cookies, setCookies] = useState<string[]>([]);
  const [allCookies, setAllCookies] = useState<string>("");
  const [hostname, setHostname] = useState<string>('');
  const [protocol, setProtocol] = useState<string>('');
  const [fullUrl, setFullUrl] = useState<string>('');
  const [realTimeCookies, setRealTimeCookies] = useState<string[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);

  const refreshCookies = () => {
    const cookieString = document.cookie;
    setAllCookies(cookieString);
    
    const cookieArray = cookieString
      .split(';')
      .map(c => c.trim())
      .filter(c => c.length > 0);
    setCookies(cookieArray);
  };

  const testClearCookies = async () => {
    console.log('=== 开始健壮的Cookie清除测试 ===');
    
    // 记录清除前的cookie状态
    const beforeClear = document.cookie.split(';')
      .map(c => c.trim())
      .filter(c => c && (c.includes('next-auth') || c.includes('__Host-') || c.includes('__Secure-')));
    
    console.log('清除前的认证cookie:', beforeClear);
    
    // 执行健壮的清除
    clearAuthCookies();
    
    // 多次验证清除结果
    const checkIntervals = [500, 1000, 2000, 3000];
    
    checkIntervals.forEach((delay, index) => {
      setTimeout(() => {
        const remaining = document.cookie.split(';')
          .map(c => c.trim())
          .filter(c => c && (c.includes('next-auth') || c.includes('__Host-') || c.includes('__Secure-')));
        
        console.log(`第${index + 1}次验证 (${delay}ms后):`, remaining.length === 0 ? '✅ 清除成功' : `⚠️ 仍有${remaining.length}个cookie`);
        
        if (index === checkIntervals.length - 1) {
          // 最后一次检查时刷新页面状态
          refreshCookies();
          console.log('=== Cookie清除测试完成 ===');
        }
      }, delay);
    });
  };

  const createTestCookies = () => {
    // 创建一些测试cookie
    const testCookies = [
      'next-auth.session-token=test-value',
      '__Secure-next-auth.session-token=test-secure-value',
      '__Host-next-auth.csrf-token=test-host-value'
    ];
    
    testCookies.forEach(cookie => {
      document.cookie = `${cookie}; path=/; secure; samesite=lax`;
    });
    
    refreshCookies();
  };

  useEffect(() => {
    // 设置域名信息
    if (typeof window !== 'undefined') {
      setHostname(window.location.hostname);
      setProtocol(window.location.protocol);
      setFullUrl(window.location.href);
    }
    refreshCookies();
  }, []);
  
  // 实时监控cookie变化
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isMonitoring) {
      interval = setInterval(() => {
        const currentCookies = document.cookie.split(';')
          .map(c => c.trim())
          .filter(c => c && (c.includes('next-auth') || c.includes('__Host-') || c.includes('__Secure-')))
          .sort();
        
        setRealTimeCookies(currentCookies);
      }, 200); // 每200ms检查一次
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isMonitoring]);
  
  const toggleMonitoring = () => {
    setIsMonitoring(!isMonitoring);
    if (!isMonitoring) {
      // 开始监控时立即更新一次
      const currentCookies = document.cookie.split(';')
        .map(c => c.trim())
        .filter(c => c && (c.includes('next-auth') || c.includes('__Host-') || c.includes('__Secure-')))
        .sort();
      setRealTimeCookies(currentCookies);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Cookie 清除测试工具</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button onClick={testClearCookies} variant="destructive">
              🧹 健壮清除测试
            </Button>
            
            <Button onClick={refreshCookies}>
              🔄 刷新Cookie列表
            </Button>
            
            <Button onClick={createTestCookies} variant="outline">
              创建测试Cookie
            </Button>
            
            <Button
              onClick={toggleMonitoring}
              variant={isMonitoring ? "default" : "secondary"}
            >
              {isMonitoring ? '⏹️ 停止监控' : '▶️ 实时监控'}
            </Button>
          </div>
          
          {isMonitoring && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                🔍 实时Cookie监控 (每200ms更新)
              </h3>
              <div className="bg-white rounded border p-3 max-h-40 overflow-y-auto">
                {realTimeCookies.length > 0 ? (
                  <ul className="space-y-1">
                    {realTimeCookies.map((cookie, index) => (
                      <li key={index} className="text-sm font-mono text-gray-700 break-all">
                        <span className="inline-block w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                        {cookie}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500 text-sm italic">✅ 未检测到认证相关cookie</p>
                )}
              </div>
              <p className="text-xs text-yellow-600 mt-2">
                监控范围：包含 'next-auth'、'__Host-' 或 '__Secure-' 的cookie
              </p>
            </div>
          )}
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">当前域名信息</h3>
              <div className="bg-gray-50 p-3 rounded">
                <p><strong>协议:</strong> {protocol}</p>
                <p><strong>域名:</strong> {hostname}</p>
                <p><strong>完整URL:</strong> {fullUrl}</p>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold mb-2">🛡️ 健壮清除策略</h3>
              <div className="bg-blue-50 p-3 rounded text-sm space-y-1">
                <p>✅ <strong>动态检测:</strong> 自动发现现有认证cookie</p>
                <p>✅ <strong>精确匹配:</strong> 针对不同cookie属性组合清除</p>
                <p>✅ <strong>多重验证:</strong> 3次重试 + 实时验证</p>
                <p>✅ <strong>服务端备选:</strong> 客户端失败时自动调用API</p>
                <p>✅ <strong>存储清理:</strong> 同时清除localStorage/sessionStorage</p>
                <p>✅ <strong>__Host-处理:</strong> 特殊处理安全cookie</p>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-2">原始Cookie字符串</h3>
            <pre className="bg-gray-100 p-3 rounded text-sm overflow-x-auto">
              {allCookies || '(无cookie)'}
            </pre>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-2">Cookie列表 ({cookies.length}个)</h3>
            <div className="space-y-2">
              {cookies.length === 0 ? (
                <p className="text-gray-500">没有找到cookie</p>
              ) : (
                cookies.map((cookie, index) => {
                  const isAuthCookie = cookie.includes('next-auth') || cookie.includes('authjs');
                  return (
                    <div 
                      key={index} 
                      className={`p-2 rounded text-sm font-mono ${
                        isAuthCookie ? 'bg-red-100 border border-red-300' : 'bg-gray-100'
                      }`}
                    >
                      {cookie}
                    </div>
                  );
                })
              )}
            </div>
          </div>
          
          <div className="text-sm text-gray-600">
            <p>• 红色背景的cookie是认证相关的cookie</p>
            <p>• 点击"清除认证Cookie"后，红色的cookie应该被删除</p>
            <p>• 请打开浏览器开发者工具查看详细日志</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}