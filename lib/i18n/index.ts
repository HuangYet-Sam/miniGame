import { zhTranslations } from './locales/zh';
import { enTranslations } from './locales/en';

export const locales = {
  zh: zhTranslations,
  en: enTranslations
};

export type Locale = keyof typeof locales;
export type TranslationKeys = typeof zhTranslations; 