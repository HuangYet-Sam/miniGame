export interface OrganizerUnit {
  name: string;
  icon: string; // 图标名称，对应 Lucide 图标
  logo?: string; // 添加 logo 属性
}

export interface OrganizersSection {
  title: string;
  subtitle: string;
  organizer: string;
  undertakers: OrganizerUnit[];
}

// 默认配置，当数据库中没有数据时使用
export const defaultOrganizersSection: OrganizersSection = {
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
};