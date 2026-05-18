import { z } from 'zod'

export const createWorkSchema = z.object({
  title: z.string().min(1, '标题不能为空').max(100, '标题最多100字符'),
  description: z.string().min(10, '描述至少10字符').max(5000, '描述最多5000字符'),
  category: z.string().min(1, '分类不能为空'),
  year: z.string().regex(/^\d{4}$/, '年份格式不正确'),
  tech: z.string().optional(),
  demoUrl: z.string().url('演示地址格式不正确').optional().or(z.literal('')),
  videoUrl: z.string().url('视频地址格式不正确').optional().or(z.literal('')),
})

export const voteSchema = z.object({
  workId: z.number().int().positive('作品ID不正确'),
})

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
})
