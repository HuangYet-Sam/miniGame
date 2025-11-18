'use client'

import { useState } from 'react'

interface User {
  email?: string
  role?: string
}

interface Session {
  user?: User
}

export default function TestAuth() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('admin@example.com')
  const [password, setPassword] = useState('admin123')

  const checkSession = async () => {
    try {
      const response = await fetch('/api/auth/session')
      const data = await response.json()
      setSession(data)
      console.log('Session:', data)
    } catch (error) {
      console.error('Session error:', error)
    }
  }

  const handleLogin = async () => {
    setLoading(true)
    try {
      // 使用自定义登录 API
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password
        })
      })
      
      const data = await response.json()
      console.log('Login response:', data)
      
      if (data.success) {
        // 登录成功后检查 session
        await checkSession()
      } else {
        console.error('Login failed:', data.error)
      }
    } catch (error) {
      console.error('Login error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/signout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          callbackUrl: '/test-auth'
        })
      })
      
      setSession(null)
      await checkSession()
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold mb-4">NextAuth 测试页面</h1>
      
      <div className="mb-4">
        <button
          onClick={checkSession}
          className="bg-gray-500 text-white px-4 py-2 rounded mr-2"
        >
          检查 Session
        </button>
        <h2 className="text-lg font-semibold mt-2">当前会话:</h2>
        <pre className="bg-gray-100 p-4 rounded mt-2">
          {JSON.stringify(session, null, 2)}
        </pre>
      </div>

      {!session ? (
        <div className="space-y-4">
          <div>
            <label className="block mb-2">邮箱:</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border p-2 rounded w-full"
            />
          </div>
          <div>
            <label className="block mb-2">密码:</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border p-2 rounded w-full"
            />
          </div>
          <button
            onClick={handleLogin}
            disabled={loading}
            className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {loading ? '登录中...' : '登录'}
          </button>
        </div>
      ) : (
        <div>
          <p>已登录用户: {session.user?.email}</p>
          <p>用户角色: {session.user?.role}</p>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-4 py-2 rounded mt-4"
          >
            登出
          </button>
        </div>
      )}
    </div>
  )
}