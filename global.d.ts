// 全局类型声明文件
declare module 'bcrypt' {
  export function compare(data: string, encrypted: string): Promise<boolean>;
  export function hash(data: string, saltOrRounds: string | number): Promise<string>;
  export function genSalt(rounds?: number): Promise<string>;
}

declare module 'uuid' {
  export function v4(): string;
}

import { User as PrismaUser } from '@prisma/client';

// 扩展User接口以包含角色字段
interface User {
  id: string;
  name?: string | null;
  email: string;
  avatar?: string | null;
  role?: string;
}

// 扩展NextAuth的类型
declare module 'next-auth' {
  interface Session {
    user: User;
  }
  
  interface User {
    id: string;
    name?: string | null;
    email: string;
    avatar?: string | null;
    role?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role?: string;
  }
} 