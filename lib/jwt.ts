import jwt from 'jsonwebtoken';
import { getJWTExpiryString } from './system-config';

const JWT_SECRET = process.env.NEXTAUTH_SECRET || 'd5c7e5f3c9b8a2e4d6c7b8a9e5f3c2d1b4e7a9c6d3f2b5e8a7c4d1f6e3b9a2';

interface TokenPayload {
  id: string;
  email: string;
  name: string;
  [key: string]: any;
}

export async function signJwtToken(payload: TokenPayload): Promise<string> {
  return new Promise(async (resolve, reject) => {
    try {
      // 动态获取JWT过期时间
      const expiresIn = await getJWTExpiryString();
      
      jwt.sign(
        payload,
        JWT_SECRET,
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
    jwt.verify(token, JWT_SECRET, (err: Error | null, decoded?: any) => {
      if (err) {
        return reject(err);
      }
      resolve(decoded as TokenPayload);
    });
  });
} 