import { z } from 'zod'

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  NEXTAUTH_SECRET: z.string().min(32, 'NEXTAUTH_SECRET must be at least 32 characters'),
  NEXTAUTH_URL: z.string().url('NEXTAUTH_URL must be a valid URL'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  // Optional
  TENCENT_SECRET_ID: z.string().optional(),
  TENCENT_SECRET_KEY: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  SKIP_LINT: z.enum(['true', 'false']).default('false'),
  SKIP_TYPE_CHECK: z.enum(['true', 'false']).default('false'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  VIRUS_SCAN_ENABLED: z.enum(['true', 'false']).default('false'),
  TRANSLATION_CACHE_WARMUP_SIZE: z.string().default('500'),
})

export type Env = z.infer<typeof envSchema>

// 只在服务器端验证
export function validateEnv(): Partial<Env> {
  if (typeof window !== 'undefined') return {}
  
  try {
    return envSchema.parse(process.env)
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ 环境变量验证失败:')
      error.errors.forEach(err => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`)
      })
      // 开发环境不阻塞启动，生产环境抛出错误
      if (process.env.NODE_ENV === 'production') {
        throw new Error('环境变量验证失败，请检查配置')
      }
    }
    return process.env as Record<string, string | undefined>
  }
}
