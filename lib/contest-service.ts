import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

// 活动配置类型
export type ConfigType = 'heroSlides' | 'eventInfo' | 'judges' | 'aboutSection' | 'organizersSection';

// 配置数据接口
export interface HeroSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image?: string; // 旧版海报图片，已废弃
  backgroundImage: string; // 全尺寸背景图
  backgroundPosition?: string; // 背景定位，默认 'center'
  backgroundSize?: string; // 背景尺寸，默认 'cover'
  cta: string;
  secondaryCta?: string;
  stats?: Record<string, string>; // 已废弃
  theme?: string; // 已废弃，使用背景图代替
  features?: string[]; // 已废弃
  highlights?: string[]; // 已废弃
  sponsors?: string[]; // 已废弃
}

export interface EventInfo {
  date: string;
  location: string;
  description: string;
  countdownTarget: string;
  importantNotice?: string;
  timeline: {
    phase: string;
    date: string;
    status: 'current' | 'upcoming' | 'completed';
    description?: string;
    icon?: string;
  }[];
}

export interface Judge {
  id: number;
  name: string;
  title: string;
  avatar: string;
  company: string;
  rating: string;
}

export interface AboutSectionData {
  title: string;
  subtitle: string;
  backgroundTitle: string;
  backgroundDescription: string;
  objectivesTitle: string;
  objectives: string[];
  educationalValues: string[];
  highlights?: string[];
}

export interface OrganizersSectionData {
  title: string;
  subtitle: string;
  organizer: string;
  undertakers: { name: string; icon: string; logo?: string }[];
}

export interface ContestConfigData {
  heroSlides: HeroSlide[];
  eventInfo: EventInfo;
  judges: Judge[];
  aboutSection: AboutSectionData;
  organizersSection: OrganizersSectionData;
}

// 默认空配置数据
const DEFAULT_CONFIG: ContestConfigData = {
  heroSlides: [],
  eventInfo: {
    date: "",
    location: "",
    description: "",
    countdownTarget: "", // 需要在活动管理页面配置，不使用默认值
    timeline: []
  },
  judges: [],
  aboutSection: {
    title: "",
    subtitle: "",
    backgroundTitle: "",
    backgroundDescription: "",
    objectivesTitle: "",
    objectives: [],
    educationalValues: [],
    highlights: []
  },
  organizersSection: {
    title: "组织机构",
    subtitle: "齐心协力，共创辉煌，打造游戏教育新标杆",
    organizer: "广州华商学院",
    undertakers: [
      { name: "动漫游戏产业学院", icon: "Gamepad2" },
      { name: "数智文创产业学院", icon: "Palette" },
      { name: "创意与设计学院", icon: "Puzzle" },
      { name: "数字传播学院", icon: "Rocket" },
      { name: "人工智能学院", icon: "Cpu" },
      { name: "产教融合办公室", icon: "Layers" },
      { name: "国际交流与合作处暨港澳台事务办公室", icon: "Globe" }
    ]
  }
};

export class ContestService {
  // 获取指定类型的配置
  static async getConfig<T>(configType: ConfigType): Promise<T | null> {
    try {
      const config = await prisma.contestConfig.findFirst({
        where: {
          configType,
          isActive: true
        },
        orderBy: {
          updatedAt: 'desc'
        }
      });

      if (!config) {
        return DEFAULT_CONFIG[configType] as T;
      }

      return JSON.parse(config.configData) as T;
    } catch (error) {
      console.error(`获取${configType}配置失败:`, error);
      return DEFAULT_CONFIG[configType] as T;
    }
  }

  // 获取所有配置
  static async getAllConfigs(): Promise<ContestConfigData> {
    try {
      // Optimized: Single query to get all active configs
      const configs = await prisma.contestConfig.findMany({
        where: {
          isActive: true,
          configType: {
            in: ['heroSlides', 'eventInfo', 'judges', 'aboutSection', 'organizersSection']
          }
        },
        orderBy: {
          updatedAt: 'desc'
        },
        select: {
          configType: true,
          configData: true
        }
      });

      // Process results into a map for faster lookup
      const configMap = new Map<string, unknown>();
      for (const config of configs) {
        if (!configMap.has(config.configType)) {
          try {
            configMap.set(config.configType, JSON.parse(config.configData));
          } catch (parseError) {
            console.error(`Failed to parse ${config.configType} config:`, parseError);
          }
        }
      }

      const result: ContestConfigData = {
        heroSlides: (configMap.get('heroSlides') as HeroSlide[] | undefined) || DEFAULT_CONFIG.heroSlides,
        eventInfo: (configMap.get('eventInfo') as EventInfo | undefined) || DEFAULT_CONFIG.eventInfo,
        judges: (configMap.get('judges') as Judge[] | undefined) || DEFAULT_CONFIG.judges,
        aboutSection: (configMap.get('aboutSection') as AboutSectionData | undefined) || DEFAULT_CONFIG.aboutSection,
        organizersSection: (configMap.get('organizersSection') as OrganizersSectionData | undefined) || DEFAULT_CONFIG.organizersSection
      };

      // 性能优化：移除评委头像中的 base64 数据，使用默认头像
      // 这可以将响应体从 7.7MB 减少到 ~9KB
      if (result.judges && Array.isArray(result.judges)) {
        result.judges = result.judges.map(judge => ({
          ...judge,
          // 如果 avatar 是 base64 数据，替换为默认头像
          avatar: judge.avatar && judge.avatar.startsWith('data:')
            ? '/images/default-avatar.svg'
            : judge.avatar || '/images/default-avatar.svg'
        }));
      }

      return result;
    } catch (error) {
      console.error('获取所有配置失败:', error);
      return DEFAULT_CONFIG;
    }
  }

  // 性能优化：过滤掉 base64 图片数据，避免存储过大的数据
  private static filterBase64Images(configData: unknown, configType: ConfigType): unknown {
    if (configType === 'judges' && Array.isArray(configData)) {
      return configData.map((judge: Record<string, unknown>) => ({
        ...judge,
        // 将 base64 头像替换为默认头像
        avatar: (judge.avatar as string)?.startsWith('data:')
          ? '/images/default-avatar.svg'
          : judge.avatar || '/images/default-avatar.svg'
      }));
    }
    if (configType === 'heroSlides' && Array.isArray(configData)) {
      return configData.map((slide: Record<string, unknown>) => ({
        ...slide,
        // 将 base64 背景图片替换为默认图片
        image: (slide.image as string)?.startsWith('data:')
          ? '/images/default-hero-bg.svg'
          : slide.image || ''
      }));
    }
    return configData;
  }

  // 保存指定类型的配置
  static async saveConfig(
    configType: ConfigType,
    configData: unknown,
    createdBy?: string,
    description?: string
  ): Promise<boolean> {
    try {
      // 性能优化：过滤掉 base64 图片数据
      const filteredData = this.filterBase64Images(configData, configType);

      // 使用事务确保操作的原子性
      await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
        // 删除所有该类型的活动配置
        await tx.contestConfig.deleteMany({
          where: {
            configType,
            isActive: true
          }
        });

        // 创建新的配置记录
        await tx.contestConfig.create({
          data: {
            configType,
            configData: JSON.stringify(filteredData),
            isActive: true,
            version: '1.0',
            createdBy,
            description
          }
        });
      });

      return true;
    } catch (error) {
      console.error(`保存${configType}配置失败:`, error);
      return false;
    }
  }

  // 保存所有配置
  static async saveAllConfigs(
    data: ContestConfigData,
    createdBy?: string
  ): Promise<boolean> {
    try {
      const results = await Promise.all([
        this.saveConfig('heroSlides', data.heroSlides, createdBy, '轮播配置'),
        this.saveConfig('eventInfo', data.eventInfo, createdBy, '活动信息配置'),
        this.saveConfig('judges', data.judges, createdBy, '评委配置'),
        this.saveConfig('aboutSection', data.aboutSection, createdBy, '关于赛事配置'),
        this.saveConfig('organizersSection', data.organizersSection, createdBy, '组织机构配置')
      ]);

      return results.every(result => result);
    } catch (error) {
      console.error('保存所有配置失败:', error);
      return false;
    }
  }

  // 获取配置历史版本
  static async getConfigHistory(configType: ConfigType, limit: number = 10) {
    try {
      return await prisma.contestConfig.findMany({
        where: {
          configType
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: limit,
        select: {
          id: true,
          version: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          createdBy: true,
          description: true
        }
      });
    } catch (error) {
      console.error(`获取${configType}配置历史失败:`, error);
      return [];
    }
  }

  // 恢复到指定版本
  static async restoreConfig(configId: number): Promise<boolean> {
    try {
      const config = await prisma.contestConfig.findUnique({
        where: { id: configId }
      });

      if (!config) {
        return false;
      }

      // 先将现有的活动配置设为非活动状态
      await prisma.contestConfig.updateMany({
        where: {
          configType: config.configType,
          isActive: true
        },
        data: {
          isActive: false
        }
      });

      // 将指定配置设为活动状态
      await prisma.contestConfig.update({
        where: { id: configId },
        data: {
          isActive: true,
          updatedAt: new Date()
        }
      });

      return true;
    } catch (error) {
      console.error('恢复配置失败:', error);
      return false;
    }
  }

  // 删除配置
  static async deleteConfig(configId: number): Promise<boolean> {
    try {
      await prisma.contestConfig.delete({
        where: { id: configId }
      });
      return true;
    } catch (error) {
      console.error('删除配置失败:', error);
      return false;
    }
  }

  // 获取关于赛事配置
  static async getAboutSection(): Promise<AboutSectionData> {
    const config = await this.getConfig<AboutSectionData>('aboutSection');
    return config !== null ? config : DEFAULT_CONFIG.aboutSection;
  }

  // 获取组织机构配置
  static async getOrganizersSection(): Promise<OrganizersSectionData> {
    const config = await this.getConfig<OrganizersSectionData>('organizersSection');
    return config !== null ? config : DEFAULT_CONFIG.organizersSection;
  }
}