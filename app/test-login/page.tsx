'use client'

import { useState } from 'react'
import { signIn, signOut, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function TestLogin() {
  const { data: session, status } = useSession()
  const [email, setEmail] = useState('admin@example.com')
  const [password, setPassword] = useState('admin123')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async () => {
    setLoading(true)
    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })
      
      console.log('Login result:', result)
      
      if (result?.ok) {
        console.log('Login successful, redirecting to admin...')
        router.push('/admin')
      } else {
        console.error('Login failed:', result?.error)
      }
    } catch (error) {
      console.error('Login error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      // 使用NextAuth的signOut方法
      await signOut({ 
        redirect: false,
        callbackUrl: "/" 
      });
      
      // 手动清除可能残留的认证相关 cookies
      const cookiesToClear = [
        'next-auth.session-token',
        '__Secure-next-auth.session-token',
        'next-auth.callback-url',
        '__Secure-next-auth.callback-url',
        'next-auth.csrf-token',
        '__Host-next-auth.csrf-token'
      ];
      
      cookiesToClear.forEach(cookieName => {
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname}; secure; samesite=lax`;
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; secure; samesite=lax`;
        document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      });
      
      // 强制刷新页面以确保状态完全清除
      window.location.href = "/";
    } catch (error) {
      console.error("登出失败:", error);
      // 即使signOut失败，也要强制跳转和刷新
      window.location.href = "/";
    }
  }

  if (status === 'loading') {
    return <div className="p-8">Loading...</div>
  }

  return (
    <div className="p-8 max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-4">登录测试页面</h1>
      
      <div className="mb-4 p-4 bg-gray-100 rounded">
        <h2 className="font-semibold mb-2">当前会话状态:</h2>
        <pre className="text-sm">{JSON.stringify(session, null, 2)}</pre>
      </div>

      {!session ? (
        <div className="space-y-4">
          <div>
            <label className="block mb-2">邮箱:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2 border rounded"
            />
          </div>
          <div>
            <label className="block mb-2">密码:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 border rounded"
            />
          </div>
          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? '登录中...' : '登录'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <p>欢迎, {session.user?.email}!</p>
          <p>角色: {session.user?.role || 'user'}</p>
          <div className="space-y-2">
            <button
              onClick={() => router.push('/admin')}
              className="w-full bg-green-500 text-white p-2 rounded hover:bg-green-600"
            >
              访问管理后台
            </button>
            <button
              onClick={handleLogout}
              className="w-full bg-red-500 text-white p-2 rounded hover:bg-red-600"
            >
              退出登录
            </button>
          </div>
        </div>
      )}
    </div>
  )
}