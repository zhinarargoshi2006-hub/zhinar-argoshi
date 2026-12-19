import { TargetLanguage, UILanguage } from '../types';

export interface UILanguageMeta {
  code: UILanguage;
  nativeName: string;
  englishName: string;
  isRTL: boolean;
  shortLabel: string;
}

export const UI_LANGUAGES: UILanguageMeta[] = [
  { code: 'ku', nativeName: 'کوردیی سۆرانی', englishName: 'Sorani Kurdish', isRTL: true, shortLabel: 'سۆرانی' },
  { code: 'badini', nativeName: 'کوردیی بادینی', englishName: 'Badini Kurdish', isRTL: true, shortLabel: 'بادینی' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', isRTL: true, shortLabel: 'العربية' },
  { code: 'en', nativeName: 'English', englishName: 'English', isRTL: false, shortLabel: 'EN' },
];

export interface LearningLanguageMeta {
  code: TargetLanguage;
  nativeName: string;
  names: Record<UILanguage, string>;
  speechLocale: string;
  isRTL: boolean;
  flagText: string;
}

export const LEARNING_LANGUAGES: LearningLanguageMeta[] = [
  {
    code: 'en',
    nativeName: 'English',
    names: { ku: 'ئینگلیزی', badini: 'ئینگلیزی', ar: 'الإنجليزية', en: 'English' },
    speechLocale: 'en-US',
    isRTL: false,
    flagText: 'EN',
  },
  {
    code: 'ku',
    nativeName: 'کوردیی سۆرانی',
    names: { ku: 'کوردیی سۆرانی', badini: 'کوردییا سۆرانی', ar: 'الكردية السورانية', en: 'Sorani Kurdish' },
    speechLocale: 'ckb-IQ',
    isRTL: true,
    flagText: 'KU',
  },
  {
    code: 'badini',
    nativeName: 'کوردیی بادینی',
    names: { ku: 'کوردیی بادینی', badini: 'کوردییا بادینی', ar: 'الكردية البادينية', en: 'Badini Kurdish' },
    speechLocale: 'ku-IQ',
    isRTL: true,
    flagText: 'BD',
  },
  {
    code: 'ar',
    nativeName: 'العربية',
    names: { ku: 'عەرەبی', badini: 'عەرەبی', ar: 'العربية', en: 'Arabic' },
    speechLocale: 'ar-SA',
    isRTL: true,
    flagText: 'AR',
  },
  {
    code: 'tr',
    nativeName: 'Türkçe',
    names: { ku: 'تورکی', badini: 'تورکی', ar: 'التركية', en: 'Turkish' },
    speechLocale: 'tr-TR',
    isRTL: false,
    flagText: 'TR',
  },
  {
    code: 'fa',
    nativeName: 'فارسی',
    names: { ku: 'فارسی', badini: 'فارسی', ar: 'الفارسية', en: 'Persian' },
    speechLocale: 'fa-IR',
    isRTL: true,
    flagText: 'FA',
  },
  {
    code: 'de',
    nativeName: 'Deutsch',
    names: { ku: 'ئەڵمانی', badini: 'ئەڵمانی', ar: 'الألمانية', en: 'German' },
    speechLocale: 'de-DE',
    isRTL: false,
    flagText: 'DE',
  },
  {
    code: 'fr',
    nativeName: 'Français',
    names: { ku: 'فەڕەنسی', badini: 'فەرەنسی', ar: 'الفرنسية', en: 'French' },
    speechLocale: 'fr-FR',
    isRTL: false,
    flagText: 'FR',
  },
  {
    code: 'ru',
    nativeName: 'Русский',
    names: { ku: 'ڕووسی', badini: 'رووسی', ar: 'الروسية', en: 'Russian' },
    speechLocale: 'ru-RU',
    isRTL: false,
    flagText: 'RU',
  },
  {
    code: 'zh',
    nativeName: '中文',
    names: { ku: 'چینی', badini: 'چینی', ar: 'الصينية', en: 'Chinese' },
    speechLocale: 'zh-CN',
    isRTL: false,
    flagText: 'ZH',
  },
  {
    code: 'ja',
    nativeName: '日本語',
    names: { ku: 'ژاپۆنی', badini: 'ژاپۆنی', ar: 'اليابانية', en: 'Japanese' },
    speechLocale: 'ja-JP',
    isRTL: false,
    flagText: 'JA',
  },
  {
    code: 'ko',
    nativeName: '한국어',
    names: { ku: 'کۆری', badini: 'کۆری', ar: 'الكورية', en: 'Korean' },
    speechLocale: 'ko-KR',
    isRTL: false,
    flagText: 'KO',
  },
  {
    code: 'it',
    nativeName: 'Italiano',
    names: { ku: 'ئیتاڵی', badini: 'ئیتاڵی', ar: 'الإيطالية', en: 'Italian' },
    speechLocale: 'it-IT',
    isRTL: false,
    flagText: 'IT',
  },
  {
    code: 'es',
    nativeName: 'Español',
    names: { ku: 'ئیسپانی', badini: 'ئیسپانی', ar: 'الإسبانية', en: 'Spanish' },
    speechLocale: 'es-ES',
    isRTL: false,
    flagText: 'ES',
  },
  {
    code: 'pt',
    nativeName: 'Português',
    names: { ku: 'پۆرتوگالی', badini: 'پورتوگالی', ar: 'البرتغالية', en: 'Portuguese' },
    speechLocale: 'pt-BR',
    isRTL: false,
    flagText: 'PT',
  },
];

export const VALID_TARGET_LANGUAGE_CODES: TargetLanguage[] = LEARNING_LANGUAGES.map((l) => l.code);

export function normalizeTargetLanguage(code?: string | null): TargetLanguage {
  if (!code) return 'en';
  const clean = String(code).trim().toLowerCase();
  if ((VALID_TARGET_LANGUAGE_CODES as string[]).includes(clean)) {
    return clean as TargetLanguage;
  }
  return 'en';
}

export function resolveTargetLanguageCode(raw?: string | null): TargetLanguage | null {
  if (!raw) return null;
  const clean = raw.trim().toLowerCase();
  if (!clean || clean === 'auto' || clean.includes('auto-detected')) return null;
  if ((VALID_TARGET_LANGUAGE_CODES as string[]).includes(clean)) {
    return clean as TargetLanguage;
  }
  if (clean.includes('badini') || clean.includes('bahdini') || clean.includes('بادینی')) return 'badini';
  if (clean.includes('sorani') || clean.includes('kurdish') || clean.includes('سۆرانی') || clean.includes('کورد')) return 'ku';
  if (clean.includes('arab') || clean.includes('عرب')) return 'ar';
  if (clean.includes('english') || clean.includes('ئینگل') || clean.includes('إنجليز')) return 'en';
  if (clean.includes('turk') || clean.includes('türk') || clean.includes('تورک')) return 'tr';
  if (clean.includes('persian') || clean.includes('farsi') || clean.includes('فارس')) return 'fa';
  if (clean.includes('german') || clean.includes('deutsch') || clean.includes('ئەڵمان') || clean.includes('ألمان')) return 'de';
  if (clean.includes('french') || clean.includes('français') || clean.includes('فەڕەن') || clean.includes('فرنس')) return 'fr';
  if (clean.includes('russian') || clean.includes('рус') || clean.includes('ڕووس') || clean.includes('روس')) return 'ru';
  if (clean.includes('chinese') || clean.includes('mandarin') || clean.includes('中文') || clean.includes('چین') || clean.includes('صين')) return 'zh';
  if (clean.includes('japan') || clean.includes('日本') || clean.includes('ژاپۆن') || clean.includes('يابان')) return 'ja';
  if (clean.includes('korean') || clean.includes('한국') || clean.includes('کۆر') || clean.includes('كور')) return 'ko';
  if (clean.includes('italian') || clean.includes('ئیتاڵ') || clean.includes('إيطال')) return 'it';
  if (clean.includes('spanish') || clean.includes('español') || clean.includes('ئیسپان') || clean.includes('إسبان')) return 'es';
  if (clean.includes('portug') || clean.includes('پۆرتوگال') || clean.includes('برتغال')) return 'pt';
  return null;
}

export function resolveLanguageDisplayName(raw: string | undefined | null, uiLang: UILanguage): string {
  const code = resolveTargetLanguageCode(raw);
  if (code) {
    return getLearningLanguageMeta(code).names[uiLang];
  }
  if (!raw || raw.trim().toLowerCase() === 'auto') {
    return pickUi(uiLang, { ku: 'خۆکار', badini: 'خۆکار', ar: 'تلقائي', en: 'Auto' });
  }
  return raw.trim();
}

export function getLearningLanguageMeta(code: TargetLanguage): LearningLanguageMeta {
  const safeCode = normalizeTargetLanguage(code);
  return LEARNING_LANGUAGES.find((l) => l.code === safeCode) || LEARNING_LANGUAGES[0];
}

export function isUiRTL(uiLang: UILanguage): boolean {
  return uiLang === 'ku' || uiLang === 'badini' || uiLang === 'ar';
}

export function pickUi<T>(uiLang: UILanguage, map: { ku: T; badini?: T; ar: T; en: T }): T {
  if (uiLang === 'ar') return map.ar;
  if (uiLang === 'en') return map.en;
  if (uiLang === 'badini') return map.badini ?? map.ku;
  return map.ku;
}
