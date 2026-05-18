// HeroCarousel配置接口
export interface HeroSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  cta: string;
  secondaryCta?: string;
  stats?: {
    prize?: string;
    participants?: string;
    projects?: string;
    plays?: string;
    viewers?: string;
  };
  theme: string;
  features: string[];
  highlights: string[];
  sponsors?: string[];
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
