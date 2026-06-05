import { z } from "zod";

// 电子邮件验证Schema
export const emailSchema = z
  .string()
  .min(1, { message: "邮箱是必填项" })
  .email({ message: "请输入有效的邮箱地址" });

// 手机号验证Schema
export const phoneSchema = z
  .string()
  .min(1, { message: "手机号是必填项" })
  .regex(/^1[3-9]\d{9}$/, { message: "请输入有效的手机号码" });

// 密码验证Schema - 简化为符合我们API要求的版本
export const passwordSchema = z
  .string()
  .min(6, { message: "密码至少需要6个字符" });

// 登录表单Schema
export const loginSchema = z.object({
  identifier: z.string().min(1, { message: "邮箱是必填项" }),
  password: z.string().min(1, { message: "密码是必填项" }),
  rememberMe: z.boolean().default(false),
});

// 注册表单Schema
export const registerSchema = z.object({
  name: z.string().min(2, { message: "姓名至少需要2个字符" }),
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string().min(1, { message: "确认密码是必填项" }),
  agreeTerms: z.boolean().refine(val => val === true, {
    message: "必须同意服务条款"
  })
}).refine(data => data.password === data.confirmPassword, {
  message: "两次输入的密码不一致",
  path: ["confirmPassword"]
});

// 实际验证用户
export async function authenticateUser(identifier: string, password: string): Promise<{ success: boolean; message: string; user?: Record<string, unknown> }> {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: identifier,
        password
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.error || '登录失败'
      };
    }

    return {
      success: true,
      message: '登录成功',
      user: data.user
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : '登录过程中发生错误'
    };
  }
}

// 实际注册用户
export async function registerUser(userData: z.infer<typeof registerSchema>): Promise<{ success: boolean; message: string; user?: Record<string, unknown> }> {
  try {
    const response = await fetch('/api/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: userData.name,
        email: userData.email,
        password: userData.password
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: data.error || '注册失败'
      };
    }

    // 注册成功后自动登录
    const loginResult = await authenticateUser(userData.email, userData.password);
    
    if (loginResult.success) {
      return {
        success: true,
        message: '注册并登录成功',
        user: loginResult.user
      };
    }

    return {
      success: true,
      message: '注册成功，但自动登录失败',
      user: data.user
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : '注册过程中发生错误'
    };
  }
} 