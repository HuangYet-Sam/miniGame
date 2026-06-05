import { useRef, useEffect } from 'react'

/**
 * 自动清理 blob URL 的 hook
 * 用于视频/图片预览场景，防止内存泄漏
 *
 * @param blobUrl - 需要追踪的 blob URL
 *
 * @example
 * const previewVideo = useBlobUrlCleanup(videoBlobUrl)
 */
export function useBlobUrlCleanup(blobUrl: string | null): void {
  const blobUrlRef = useRef<string | null>(null)

  useEffect(() => {
    blobUrlRef.current = blobUrl

    return () => {
      // 清理旧的 blob URL
      if (blobUrlRef.current && blobUrlRef.current.startsWith('blob:')) {
        URL.revokeObjectURL(blobUrlRef.current)
      }
    }
  }, [blobUrl])
}

/**
 * 创建并追踪 blob URL 的 hook
 * 返回一个设置函数，自动管理 URL 的创建和清理
 *
 * @example
 * const { blobUrl, setBlobFromObject } = useBlobUrl()
 *
 * // 从 File/Blob 创建
 * setBlobFromObject(file)
 *
 * // 手动设置
 * blobUrl.current = 'blob:...'
 */
export function useBlobUrl() {
  const blobUrlRef = useRef<string | null>(null)

  // 自动清理
  useBlobUrlCleanup(blobUrlRef.current)

  const setBlobFromObject = (object: File | Blob | MediaSource | null) => {
    // 先清理旧的 URL
    if (blobUrlRef.current && blobUrlRef.current.startsWith('blob:')) {
      URL.revokeObjectURL(blobUrlRef.current)
    }

    // 创建新的 URL
    if (object) {
      blobUrlRef.current = URL.createObjectURL(object)
    } else {
      blobUrlRef.current = null
    }

    return blobUrlRef.current
  }

  return {
    blobUrl: blobUrlRef,
    setBlobFromObject,
  }
}
