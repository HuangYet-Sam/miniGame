/**
 * 获取当前页面的所有cookie详细信息
 */
function getCurrentCookies(): Array<{name: string, value: string, domain?: string, path?: string}> {
  const cookies = document.cookie.split(';').map(c => c.trim()).filter(c => c);
  return cookies.map(cookie => {
    const [name, value] = cookie.split('=');
    return { name: name?.trim(), value: value?.trim() };
  });
}

/**
 * 精确匹配并清除指定cookie
 */
function clearCookieExact(name: string, domain?: string, path: string = '/', secure: boolean = true) {
  const attempts = [
    // 尝试各种可能的属性组合
    `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}${domain ? `; domain=${domain}` : ''}${secure ? '; secure' : ''}; samesite=lax`,
    `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}${domain ? `; domain=${domain}` : ''}${secure ? '; secure' : ''}; samesite=strict`,
    `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}${domain ? `; domain=${domain}` : ''}${secure ? '; secure' : ''}; samesite=none`,
    `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}${domain ? `; domain=${domain}` : ''}${secure ? '; secure' : ''}`,
    `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}${domain ? `; domain=${domain}` : ''}; samesite=lax`,
    `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}${domain ? `; domain=${domain}` : ''}; samesite=strict`,
    `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}${domain ? `; domain=${domain}` : ''}; samesite=none`,
    `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}${domain ? `; domain=${domain}` : ''}`
  ];
  
  attempts.forEach(attempt => {
    try {
      document.cookie = attempt;
    } catch (e) {
      console.warn(`清除cookie失败: ${attempt}`, e);
    }
  });
}

/**
 * 健壮的认证cookie清除函数
 * 1. 动态检测现有cookie
 * 2. 精确匹配清除
 * 3. 多重验证
 * 4. 错误处理和重试
 */
export function clearAuthCookies() {
  console.log('开始健壮的认证cookie清除流程...');
  
  // 1. 动态检测现有的认证相关cookie
  const currentCookies = getCurrentCookies();
  const authCookies = currentCookies.filter(cookie => 
    cookie.name && (
      cookie.name.includes('next-auth') ||
      cookie.name.includes('__Host-next-auth') ||
      cookie.name.includes('__Secure-next-auth')
    )
  );
  
  console.log('检测到的认证cookie:', authCookies.map(c => c.name));
  
  // 2. 获取环境信息
  const isProduction = typeof window !== 'undefined' && 
    (window.location.hostname.includes('gdhsc.edu.cn') || 
     window.location.hostname.includes('minigame.gdhsc.edu.cn'));
  
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  
  // 3. 构建可能的域名列表
  const possibleDomains: string[] = [
    '', // 当前域名（不指定domain）
    hostname, // 完整域名
    `.${hostname}`, // 带点的域名
  ];
  
  if (isProduction) {
    possibleDomains.push(
      '.gdhsc.edu.cn',
      'gdhsc.edu.cn', 
      '.minigame.gdhsc.edu.cn',
      'minigame.gdhsc.edu.cn'
    );
  }
  
  const uniqueDomains = [...new Set(possibleDomains)];
  
  // 4. 定义所有可能的认证cookie名称（包括检测到的和预期的）
  const allPossibleCookieNames = new Set([
    ...authCookies.map(c => c.name),
    // 添加可能存在但未检测到的cookie
    'next-auth.csrf-token',
    'next-auth.callback-url', 
    'next-auth.session-token',
    '__Host-next-auth.csrf-token',
    '__Host-next-auth.callback-url',
    '__Host-next-auth.session-token',
    '__Secure-next-auth.csrf-token',
    '__Secure-next-auth.callback-url',
    '__Secure-next-auth.session-token'
  ]);
  
  console.log('将清除的cookie名称:', Array.from(allPossibleCookieNames));
  
  // 5. 执行清除操作
  let clearAttempts = 0;
  const maxRetries = 3;
  
  for (let retry = 0; retry < maxRetries; retry++) {
    console.log(`第 ${retry + 1} 次清除尝试...`);
    
    Array.from(allPossibleCookieNames).forEach(cookieName => {
      if (cookieName.startsWith('__Host-')) {
        // __Host- cookies 特殊处理：不能设置domain，必须secure，path必须是/
        clearCookieExact(cookieName, undefined, '/', true);
        clearAttempts++;
      } else {
        // 其他cookie在所有可能的域名上清除
        uniqueDomains.forEach(domain => {
          clearCookieExact(cookieName, domain || undefined, '/', true);
          clearCookieExact(cookieName, domain || undefined, '/', false);
          clearAttempts++;
        });
      }
    });
    
    // 6. 验证清除结果
    const remainingCookies = getCurrentCookies().filter(cookie => 
      cookie.name && (
        cookie.name.includes('next-auth') ||
        cookie.name.includes('__Host-next-auth') ||
        cookie.name.includes('__Secure-next-auth')
      )
    );
    
    if (remainingCookies.length === 0) {
      console.log(`✅ 所有认证cookie已成功清除 (尝试 ${retry + 1} 次，执行 ${clearAttempts} 次清除操作)`);
      return;
    } else {
      console.warn(`⚠️ 第 ${retry + 1} 次清除后仍有残留cookie:`, remainingCookies.map(c => c.name));
      if (retry < maxRetries - 1) {
        // 等待一小段时间再重试
        setTimeout(() => {}, 100);
      }
    }
  }
  
  // 7. 最终检查
  const finalCheck = getCurrentCookies().filter(cookie => 
    cookie.name && (
      cookie.name.includes('next-auth') ||
      cookie.name.includes('__Host-next-auth') ||
      cookie.name.includes('__Secure-next-auth')
    )
  );
  
  if (finalCheck.length > 0) {
     console.error('❌ 部分认证cookie清除失败，残留:', finalCheck.map(c => c.name));
     console.log('尝试服务端清除作为备选方案...');
     
     // 8. 服务端清除备选方案
     try {
       fetch('/api/auth/clear-cookies', {
         method: 'POST',
         credentials: 'include'
       }).then(response => {
         if (response.ok) {
           console.log('✅ 服务端cookie清除请求已发送');
           // 再次验证
           setTimeout(() => {
             const afterServerClear = getCurrentCookies().filter(cookie => 
               cookie.name && (
                 cookie.name.includes('next-auth') ||
                 cookie.name.includes('__Host-next-auth') ||
                 cookie.name.includes('__Secure-next-auth')
               )
             );
             if (afterServerClear.length === 0) {
               console.log('✅ 服务端清除成功');
             } else {
               console.warn('⚠️ 服务端清除后仍有残留:', afterServerClear.map(c => c.name));
             }
           }, 500);
         }
       }).catch(e => {
         console.warn('服务端清除请求失败:', e);
       });
     } catch (e) {
       console.warn('无法发送服务端清除请求:', e);
     }
   } else {
     console.log('✅ 所有认证cookie清除验证完成');
   }
   
   // 9. 清理本地存储
   try {
     const storageKeys = [
       'next-auth.session-token',
       '__Secure-next-auth.session-token',
       '__Host-next-auth.session-token',
       'next-auth.csrf-token',
       'next-auth.callback-url',
       'authjs.session-token'
     ];
     
     storageKeys.forEach(key => {
       localStorage.removeItem(key);
       sessionStorage.removeItem(key);
     });
     
     console.log('✅ 本地存储清理完成');
   } catch (e) {
     console.warn('本地存储清理失败:', e);
   }
 }
 
 /**
  * 创建服务端cookie清除的API路由辅助函数
  * 使用方法：在 app/api/auth/clear-cookies/route.ts 中调用
  */
 export function createServerCookieClearResponse() {
   const cookieNames = [
     'next-auth.csrf-token',
     'next-auth.callback-url',
     'next-auth.session-token',
     '__Host-next-auth.csrf-token',
     '__Host-next-auth.callback-url',
     '__Host-next-auth.session-token',
     '__Secure-next-auth.csrf-token',
     '__Secure-next-auth.callback-url',
     '__Secure-next-auth.session-token'
   ];
   
   const headers = new Headers();
   
   cookieNames.forEach(name => {
     if (name.startsWith('__Host-')) {
       // __Host- cookies 不能设置domain
       headers.append('Set-Cookie', `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax`);
     } else {
       // 其他cookies设置多个domain变体
       const domains = ['', '.gdhsc.edu.cn', '.minigame.gdhsc.edu.cn'];
       domains.forEach(domain => {
         const domainPart = domain ? `; Domain=${domain}` : '';
         headers.append('Set-Cookie', `${name}=; Path=/${domainPart}; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; Secure; SameSite=Lax`);
       });
     }
   });
   
   return new Response(JSON.stringify({ success: true, message: 'Cookies cleared' }), {
     status: 200,
     headers: {
       'Content-Type': 'application/json',
       ...Object.fromEntries(headers.entries())
     }
   });
 }