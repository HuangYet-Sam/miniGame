export interface PasswordValidationResult {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'medium' | 'strong';
  score: number;
}

export interface PasswordRequirements {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  forbidCommonPasswords: boolean;
  forbidPersonalInfo: boolean;
}

const DEFAULT_REQUIREMENTS: PasswordRequirements = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
  forbidCommonPasswords: true,
  forbidPersonalInfo: true
};

// 常见弱密码列表
const COMMON_PASSWORDS = [
  'password', '123456', '123456789', 'qwerty', 'abc123',
  'password123', 'admin', 'letmein', 'welcome', 'monkey',
  'dragon', 'master', 'shadow', 'qwertyuiop', '123123',
  'football', 'baseball', 'superman', 'michael', 'jordan'
];

// 特殊字符正则
const SPECIAL_CHARS_REGEX = /[!@#$%^&*(),.?":{}|<>\[\]\\/_+=~`-]/;

/**
 * 验证密码强度和合规性
 */
export function validatePassword(
  password: string,
  requirements: Partial<PasswordRequirements> = {},
  personalInfo: string[] = []
): PasswordValidationResult {
  const config = { ...DEFAULT_REQUIREMENTS, ...requirements };
  const errors: string[] = [];
  let score = 0;

  // 基础长度检查
  if (password.length < config.minLength) {
    errors.push(`密码长度至少需要${config.minLength}位`);
  } else {
    score += Math.min(password.length * 2, 20); // 最多20分
  }

  // 大写字母检查
  if (config.requireUppercase && !/[A-Z]/.test(password)) {
    errors.push('密码必须包含至少一个大写字母');
  } else if (/[A-Z]/.test(password)) {
    score += 10;
  }

  // 小写字母检查
  if (config.requireLowercase && !/[a-z]/.test(password)) {
    errors.push('密码必须包含至少一个小写字母');
  } else if (/[a-z]/.test(password)) {
    score += 10;
  }

  // 数字检查
  if (config.requireNumbers && !/\d/.test(password)) {
    errors.push('密码必须包含至少一个数字');
  } else if (/\d/.test(password)) {
    score += 10;
  }

  // 特殊字符检查
  if (config.requireSpecialChars && !SPECIAL_CHARS_REGEX.test(password)) {
    errors.push('密码必须包含至少一个特殊字符 (!@#$%^&*等)');
  } else if (SPECIAL_CHARS_REGEX.test(password)) {
    score += 15;
  }

  // 常见密码检查
  if (config.forbidCommonPasswords) {
    const lowerPassword = password.toLowerCase();
    if (COMMON_PASSWORDS.some(common => lowerPassword.includes(common))) {
      errors.push('密码不能包含常见的弱密码');
      score -= 20;
    }
  }

  // 个人信息检查
  if (config.forbidPersonalInfo && personalInfo.length > 0) {
    const lowerPassword = password.toLowerCase();
    const foundPersonalInfo = personalInfo.filter(info => 
      info && typeof info === 'string' && info.length >= 3 && lowerPassword.includes(info.toLowerCase())
    );
    if (foundPersonalInfo.length > 0) {
      errors.push('密码不能包含个人信息（如用户名、邮箱等）');
      score -= 15;
    }
  }

  // 重复字符检查
  const repeatedChars = /(..).*\1/.test(password);
  if (repeatedChars) {
    score -= 10;
  }

  // 连续字符检查
  const hasSequential = hasSequentialChars(password);
  if (hasSequential) {
    score -= 10;
  }

  // 字符多样性加分
  const uniqueChars = new Set(password).size;
  score += Math.min(uniqueChars * 2, 20);

  // 确保分数在合理范围内
  score = Math.max(0, Math.min(100, score));

  // 计算强度等级
  let strength: 'weak' | 'medium' | 'strong';
  if (score < 40 || errors.length > 0) {
    strength = 'weak';
  } else if (score < 70) {
    strength = 'medium';
  } else {
    strength = 'strong';
  }

  return {
    isValid: errors.length === 0,
    errors,
    strength,
    score
  };
}

/**
 * 检查是否包含连续字符
 */
function hasSequentialChars(password: string): boolean {
  const sequences = [
    'abcdefghijklmnopqrstuvwxyz',
    'qwertyuiopasdfghjklzxcvbnm',
    '0123456789'
  ];

  for (const sequence of sequences) {
    for (let i = 0; i <= sequence.length - 3; i++) {
      const subseq = sequence.substring(i, i + 3);
      if (password.toLowerCase().includes(subseq)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * 生成安全密码建议
 */
export function generatePasswordSuggestions(): string[] {
  return [
    '使用至少8个字符，包含大小写字母、数字和特殊字符',
    '避免使用常见密码如"password"、"123456"等',
    '不要使用个人信息如姓名、生日、邮箱等',
    '避免使用连续的字符如"abc"、"123"等',
    '定期更换密码，不要重复使用旧密码',
    '考虑使用密码管理器生成和存储复杂密码'
  ];
}

/**
 * 获取密码强度颜色
 */
export function getPasswordStrengthColor(strength: 'weak' | 'medium' | 'strong'): string {
  switch (strength) {
    case 'weak':
      return 'text-red-500';
    case 'medium':
      return 'text-yellow-500';
    case 'strong':
      return 'text-green-500';
    default:
      return 'text-gray-500';
  }
}

/**
 * 获取密码强度文本
 */
export function getPasswordStrengthText(strength: 'weak' | 'medium' | 'strong'): string {
  switch (strength) {
    case 'weak':
      return '弱';
    case 'medium':
      return '中等';
    case 'strong':
      return '强';
    default:
      return '未知';
  }
}