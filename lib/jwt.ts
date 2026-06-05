import jwt from 'jsonwebtoken';
import { getJWTExpiryString } from './system-config';

const JWT_SECRET = process.env.NEXTAUTH_SECRET;
if (!JWT_SECRET) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('NEXTAUTH_SECRET environment variable is required in production');
  }
  console.warn('⚠️ NEXTAUTH_SECRET not set, using insecure fallback. DO NOT use in production!');
}
// 使用条件 fallback，仅在开发环境
const effectiveSecret: string = JWT_SECRET || 'dev-only-insecure-fallback-' + process.env.NODE_ENV;

interface TokenPayload {
  id: string;
  email: string;
  name: string;
  [key: string]: unknown;
}

export async function signJwtToken(payload: TokenPayload): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      // 动态获取JWT过期时间
      const expiresIn = await getJWTExpiryString();
      
      jwt.sign(
        payload,
        effectiveSecret,
        {
          expiresIn: expiresIn as jwt.SignOptions['expiresIn'],
        },
        (err: Error | null, token?: string) => {
          if (err) {
            return reject(err);
          }
          resolve(token as string);
        }
      );
    } catch (error) {
      reject(error);
    }
  });
}

export async function verifyJwtToken(token: string): Promise<TokenPayload> {
  return new Promise((resolve, reject) => {
    jwt.verify(token, effectiveSecret, (err: Error | null, decoded?: unknown) => {
      if (err) {
        return reject(err);
      }
      resolve(decoded as TokenPayload);
    });
  });
} 