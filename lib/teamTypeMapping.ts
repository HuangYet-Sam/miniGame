// 队伍类型映射工具函数

// 队伍类型枚举
export enum TeamType {
  INTERNAL = 'INTERNAL',
  EXTERNAL = 'EXTERNAL'
}

// 队伍类型中文映射
export const TEAM_TYPE_CHINESE_MAP: Record<string, string> = {
  // 数据库枚举值
  'INTERNAL': '华商校内队伍',
  'EXTERNAL': '华商校外队伍',
  // 前端表单值
  'internalTeam': '华商校内队伍',
  'externalTeam': '华商校外队伍',
  // 已有的中文值（保持不变）
  '华商校内队伍': '华商校内队伍',
  '华商校外队伍': '华商校外队伍',
  // 空值处理
  '': '',
  'null': '',
  'undefined': ''
};

// 队伍类型中文到英文键值映射（用于表单提交）
export const TEAM_TYPE_TO_KEY_MAP: Record<string, string> = {
  '华商校内队伍': 'internalTeam',
  '华商校外队伍': 'externalTeam'
};

// 队伍类型英文键值到中文映射（用于显示）
export const TEAM_TYPE_FROM_KEY_MAP: Record<string, string> = {
  'internalTeam': '华商校内队伍',
  'externalTeam': '华商校外队伍',
  'INTERNAL': '华商校内队伍',
  'EXTERNAL': '华商校外队伍'
};

/**
 * 将任意格式的队伍类型值转换为中文显示
 * @param teamType 队伍类型值（可能是INTERNAL/EXTERNAL、internalTeam/externalTeam或中文）
 * @returns 中文队伍类型名称
 */
export function getTeamTypeChineseName(teamType: string | null | undefined): string {
  if (!teamType) return '';
  
  const normalizedType = String(teamType).trim();
  return TEAM_TYPE_CHINESE_MAP[normalizedType] || normalizedType;
}

/**
 * 将中文队伍类型转换为表单键值
 * @param chineseName 中文队伍类型名称
 * @returns 表单键值（internalTeam/externalTeam）
 */
export function getTeamTypeKey(chineseName: string): string {
  return TEAM_TYPE_TO_KEY_MAP[chineseName] || '';
}

/**
 * 将表单键值转换为中文队伍类型
 * @param key 表单键值（internalTeam/externalTeam/INTERNAL/EXTERNAL）
 * @returns 中文队伍类型名称
 */
export function getTeamTypeFromKey(key: string): string {
  return TEAM_TYPE_FROM_KEY_MAP[key] || '';
}

/**
 * 检查是否为校内队伍
 * @param teamType 队伍类型值
 * @returns 是否为校内队伍
 */
export function isInternalTeam(teamType: string | null | undefined): boolean {
  if (!teamType) return false;
  
  const normalizedType = String(teamType).trim();
  return normalizedType === 'INTERNAL' || 
         normalizedType === 'internalTeam' || 
         normalizedType === '华商校内队伍';
}

/**
 * 检查是否为校外队伍
 * @param teamType 队伍类型值
 * @returns 是否为校外队伍
 */
export function isExternalTeam(teamType: string | null | undefined): boolean {
  if (!teamType) return false;
  
  const normalizedType = String(teamType).trim();
  return normalizedType === 'EXTERNAL' || 
         normalizedType === 'externalTeam' || 
         normalizedType === '华商校外队伍';
}