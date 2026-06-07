// HeroCarousel配置接口
export interface HeroSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image?: string; // 已废弃，保留向后兼容
  backgroundImage: string; // 全尺寸背景图
  backgroundPosition?: string; // 背景定位，默认 'center'
  backgroundSize?: string; // 背景尺寸，默认 'cover'
  cta: string;
  secondaryCta?: string;
  stats?: { // 已废弃
    prize?: string;
    participants?: string;
    projects?: string;
    plays?: string;
    viewers?: string;
  };
  theme?: string; // 已废弃
  features?: string[]; // 已废弃
  highlights?: string[]; // 已废弃
  sponsors?: string[]; // 已废弃
}

// CompactInfoSection配置接口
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
  bio?: string;
  achievements?: string[];
  expertise?: string[];
  isRevealed: boolean;
}
