"use client"

import { useState, useEffect } from "react"

/**
 * 客户端专用钩子，确保组件只在客户端渲染，避免SSR水合错误
 */
export function useClientOnly() {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  return isClient
} 