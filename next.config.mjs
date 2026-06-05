/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: process.env.SKIP_LINT === 'true',
  },
  typescript: {
    ignoreBuildErrors: process.env.SKIP_TYPE_CHECK === 'true',
  },
  // Conditionally enable standalone output for Docker builds (BUILD_STANDALONE=true).
  // Disabled for local development on Windows to avoid symlink privilege issues.
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : undefined,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'minigame.gdhsc.edu.cn',
      },
    ],
    formats: ['image/webp', 'image/avif'],
  },
  poweredByHeader: false,
  reactStrictMode: false, // 关闭严格模式以减少渲染次数
  
  // 禁用文件系统缓存，解决Windows文件锁定问题
  distDir: '.next',
  
  // 禁用webpack持久化缓存，避免文件锁定
  webpack: (config, { dev }) => {
    if (dev) {
      // 开发模式下禁用持久化缓存
      config.cache = false;
    }
    return config;
  },
  
  // API路由配置
  experimental: {
    // isrMemoryCacheSize 已在 Next.js 15 中移除
    // 如需控制缓存，请使用其他配置选项
  },
  
  // 服务器运行时配置
  serverRuntimeConfig: {
    // API路由最大请求体大小（600MB）
    maxRequestBodySize: '600mb',
  },
  

}

export default nextConfig
