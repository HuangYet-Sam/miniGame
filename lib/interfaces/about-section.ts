export interface AboutSection {
  title: string;
  subtitle: string;
  backgroundTitle: string;
  backgroundDescription: string;
  objectivesTitle: string;
  objectives: string[];
  educationalValuesTitle: string;
  educationalValues: string[];
  highlights?: string[];
}

// 默认空配置，实际数据从数据库获取
export const defaultAboutSection: AboutSection = {
  title: "",
  subtitle: "",
  backgroundTitle: "",
  backgroundDescription: "",
  objectivesTitle: "",
  objectives: [],
  educationalValuesTitle: "",
  educationalValues: [],
  highlights: []
};