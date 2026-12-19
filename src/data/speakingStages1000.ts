import type { TestStep, TargetLanguage, UILanguage } from '../types/index.ts';
import {
  MULTILINGUAL_CURRICULUM_BANK,
  getPhraseForStageAndLanguage,
} from './languageCurricula15.ts';
import { STAGE_TOPICS_PART_1, type StageTopicTuple } from './stageTopics1000Part1.ts';
import { STAGE_TOPICS_PART_2 } from './stageTopics1000Part2.ts';

export interface StageDefinition {
  id: number;
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  academicTierKu: string;
  academicTierBadini: string;
  academicTierEn: string;
  academicTierAr: string;
  academicBadge: string;
  category: string;
  worldId: number;
  worldTitleKu: string;
  worldTitleBadini: string;
  worldTitleEn: string;
  worldTitleAr: string;
  titleKu: string;
  titleBadini: string;
  titleEn: string;
  titleAr: string;
  instructionKu: string;
  instructionBadini: string;
  instructionEn: string;
  instructionAr: string;
  promptKu: string;
  promptBadini: string;
  promptEn: string;
  promptAr: string;
  sampleAnswerKu: string;
  sampleAnswerBadini: string;
  sampleAnswerEn: string;
  sampleAnswerAr: string;
  seconds: number;
  videoTitleKu: string;
  videoTitleEn: string;
}

export const WORLDS_CONFIG = [
  {
    id: 1,
    range: [1, 100],
    level: 'A1' as const,
    academicTierKu: 'سەرەتایی ١ (A1)',
    academicTierBadini: 'سەرەتایی ١ (A1)',
    academicTierEn: 'Beginner Foundation I (A1)',
    academicTierAr: 'المستوى المبتدئ الأول (A1)',
    titleKu: '١. سەرەتایی: سڵاو، خێزان و وشە سادەکان (١-١٠٠)',
    titleBadini: '١. سەرەتایی: سڵاڤ، خێزان و پەیڤێن سادە (١-١٠٠)',
    titleEn: '1. A1 Beginner: Greetings, Family & Core Words (1-100)',
    titleAr: '١. المبتدئ A1: التحيات، العائلة والكلمات الأساسية (١-١٠٠)',
    icon: '1',
    videoTitleKu: 'وانەی بنەڕەتی: سڵاوکردن و ناساندن',
    videoTitleEn: 'Beginner Lesson: Greetings & Introductions',
  },
  {
    id: 2,
    range: [101, 200],
    level: 'A1' as const,
    academicTierKu: 'سەرەتایی ٢ (A1)',
    academicTierBadini: 'سەرەتایی ٢ (A1)',
    academicTierEn: 'Beginner Foundation II (A1)',
    academicTierAr: 'المستوى المبتدئ الثاني (A1)',
    titleKu: '٢. سەرەتایی باڵا: کات، ڕەنگ و خواردن (١٠١-٢٠٠)',
    titleBadini: '٢. سەرەتایی بلند: دەم، رەنگ و خوارن (١٠١-٢٠٠)',
    titleEn: '2. A1+: Time, Numbers, Colors & Meals (101-200)',
    titleAr: '٢. المبتدئ المتقدم: الوقت والألوان والطعام (١٠١-٢٠٠)',
    icon: '2',
    videoTitleKu: 'وانەی سەرەتایی: خواردن و کاتی ڕۆژ',
    videoTitleEn: 'A1+ Lesson: Food, Colors & Time',
  },
  {
    id: 3,
    range: [201, 300],
    level: 'A2' as const,
    academicTierKu: 'ناوەندی سەرەتایی (A2)',
    academicTierBadini: 'ناڤنجیێ سەرەتایی (A2)',
    academicTierEn: 'Elementary I (A2)',
    academicTierAr: 'المستوى الأساسي الأول (A2)',
    titleKu: '٣. ناوەندی سەرەتایی: بازاڕ، کەشوهەوا و پیاسە (٢٠١-٣٠٠)',
    titleBadini: '٣. ناڤنجی: بازار، هەوا و گەڕیان (٢٠١-٣٠٠)',
    titleEn: '3. A2 Elementary: Shopping, Weather & Daily Routine (201-300)',
    titleAr: '٣. الأساسي A2: التسوق والطقس والحياة اليومية (٢٠١-٣٠٠)',
    icon: '3',
    videoTitleKu: 'وانەی ناوەندی: بازاڕکردن و کەشوهەوا',
    videoTitleEn: 'A2 Lesson: Shopping & Weather',
  },
  {
    id: 4,
    range: [301, 400],
    level: 'A2' as const,
    academicTierKu: 'ناوەندی ٢ (A2)',
    academicTierBadini: 'ناڤنجی ٢ (A2)',
    academicTierEn: 'Elementary II (A2)',
    academicTierAr: 'المستوى الأساسي الثاني (A2)',
    titleKu: '٤. ناوەندی: ئاراستە، گەشت و خولیاکان (٣٠١-٤٠٠)',
    titleBadini: '٤. ناڤنجی ٢: رێنیشاندان، گەشت و حەز (٣٠١-٤٠٠)',
    titleEn: '4. A2+: Directions, Hobbies & Community (301-400)',
    titleAr: '٤. الأساسي المتقدم: الاتجاهات والهوايات (٣٠١-٤٠٠)',
    icon: '4',
    videoTitleKu: 'وانەی ناوەندی: پرسیاری ڕێگا و سەردان',
    videoTitleEn: 'A2+ Lesson: Directions & Local Travel',
  },
  {
    id: 5,
    range: [401, 500],
    level: 'B1' as const,
    academicTierKu: 'ئامادەیی ١ (B1)',
    academicTierBadini: 'ئامادەیی ١ (B1)',
    academicTierEn: 'Intermediate I (B1)',
    academicTierAr: 'المستوى المتوسط الأول (B1)',
    titleKu: '٥. ئامادەیی: فڕۆکەخانە، هۆتێل و خوێندن (٤٠١-٥٠٠)',
    titleBadini: '٥. ئامادەیی: فرۆکەخانە، هۆتێل و خواندن (٤٠١-٥٠٠)',
    titleEn: '5. B1 Intermediate: Airport, Hotels & Study Habits (401-500)',
    titleAr: '٥. المتوسط B1: المطار والفنادق والدراسة (٤٠١-٥٠٠)',
    icon: '5',
    videoTitleKu: 'وانەی ئامادەیی: گەشت و پلاندانان',
    videoTitleEn: 'B1 Lesson: Travel & Study Plans',
  },
  {
    id: 6,
    range: [501, 600],
    level: 'B1' as const,
    academicTierKu: 'ئامادەیی ٢ (B1)',
    academicTierBadini: 'ئامادەیی ٢ (B1)',
    academicTierEn: 'Intermediate II (B1)',
    academicTierAr: 'المستوى المتوسط الثاني (B1)',
    titleKu: '٦. ئامادەیی باڵا: تەندروستی و خزمەتگوزاری (٥٠١-٦٠٠)',
    titleBadini: '٦. ئامادەیی بلند: ساخلەمی و خزمەتگوزاری (٥٠١-٦٠٠)',
    titleEn: '6. B1+: Healthcare Visits, Emails & Public Services (501-600)',
    titleAr: '٦. المتوسط المتقدم: الصحة والخدمات العامة (٥٠١-٦٠٠)',
    icon: '6',
    videoTitleKu: 'وانەی ئامادەیی باڵا: کلینیک و پەیوەندی',
    videoTitleEn: 'B1+ Lesson: Practical Communication',
  },
  {
    id: 7,
    range: [601, 700],
    level: 'B2' as const,
    academicTierKu: 'دبلۆم و کار (B2)',
    academicTierBadini: 'دبلۆم و کار (B2)',
    academicTierEn: 'Upper-Intermediate (B2)',
    academicTierAr: 'فوق المتوسط (B2)',
    titleKu: '٧. دبلۆم: کار، تەکنەلۆژیا و وزەی پاک (٦٠١-٧٠٠)',
    titleBadini: '٧. دبلۆم: کار، تەکنۆلۆژیا و وزەیا پاقژ (٦٠١-٧٠٠)',
    titleEn: '7. B2 Professional: Career, Tech & Sustainability (601-700)',
    titleAr: '٧. فوق المتوسط B2: العمل والتقنية والبيئة (٦٠١-٧٠٠)',
    icon: '7',
    videoTitleKu: 'وانەی دبلۆم: چاوپێکەوتنی کار و ژینگە',
    videoTitleEn: 'B2 Lesson: Workplace & Clean Energy',
  },
  {
    id: 8,
    range: [701, 800],
    level: 'C1' as const,
    academicTierKu: 'بەکالۆریۆس و زانکۆ (C1)',
    academicTierBadini: 'بەکالۆریۆس و زانکۆ (C1)',
    academicTierEn: 'Advanced University (C1)',
    academicTierAr: 'المتقدم الجامعي (C1)',
    titleKu: '٨. بەکالۆریۆس: توێژینەوەی زانکۆیی و ئابووری (٧٠١-٨٠٠)',
    titleBadini: '٨. بەکالۆریۆس: ڤەکۆلینا زانکۆیی و ئابووری (٧٠١-٨٠٠)',
    titleEn: '8. C1 Advanced: Academic Research & Global Dialogue (701-800)',
    titleAr: '٨. المتقدم C1: البحث الجامعي والحوار الدولي (٧٠١-٨٠٠)',
    icon: '8',
    videoTitleKu: 'وانەی بەکالۆریۆس: توێژینەوەی زانستی',
    videoTitleEn: 'C1 Lesson: Academic Analysis & Discourse',
  },
  {
    id: 9,
    range: [801, 900],
    level: 'C1' as const,
    academicTierKu: 'ماستەر (C1+)',
    academicTierBadini: 'ماستەر (C1+)',
    academicTierEn: "Master's Seminar (C1+)",
    academicTierAr: 'مرحلة الماجستير (C1+)',
    titleKu: '٩. ماستەر: میتۆدی زانستی و دیبەیتی ئەکادیمی (٨٠١-٩٠٠)',
    titleBadini: '٩. ماستەر: میتۆدێ زانستی و دیبەیتا ئەکادیمی (٨٠١-٩٠٠)',
    titleEn: "9. Master's Track: Critical Reasoning & Policy (801-900)",
    titleAr: '٩. الماجستير: المنهج العلمي والسياسات (٨٠١-٩٠٠)',
    icon: '9',
    videoTitleKu: 'وانەی ماستەر: میتۆد و شیکاری باڵا',
    videoTitleEn: 'C1+ Master Lecture: Empirical Synthesis',
  },
  {
    id: 10,
    range: [901, 1000],
    level: 'C2' as const,
    academicTierKu: 'دکتۆرا و لووتکە (C2)',
    academicTierBadini: 'دکتۆرا و لوتکە (C2)',
    academicTierEn: 'Mastery & Doctorate Summit (C2)',
    academicTierAr: 'مرحلة الدكتوراه والإتقان (C2)',
    titleKu: '١٠. دکتۆرا: فەلسەفە، زانست و لووتکەی ڕەوانبێژی (٩٠١-١٠٠٠)',
    titleBadini: '١٠. دکتۆرا: فەلسەفە، زانست و لوتکەیا زمانزانیێ (٩٠١-١٠٠٠)',
    titleEn: '10. C2 Mastery: Ethics, Oratory & Doctoral Defense (901-1000)',
    titleAr: '١٠. الإتقان C2: الفلسفة والبحث والدكتوراه (٩٠١-١٠٠٠)',
    icon: '10',
    videoTitleKu: 'وانەی دکتۆرا: فەلسەفە و بەرگری زانستی',
    videoTitleEn: 'C2 Doctorate Summit: Rhetorical Mastery',
  },
];

const ALL_1000_TOPICS: StageTopicTuple[] = [
  ...STAGE_TOPICS_PART_1,
  ...STAGE_TOPICS_PART_2,
];

function build1000StagesClean(): StageDefinition[] {
  const result: StageDefinition[] = [];

  for (let stageId = 1; stageId <= 1000; stageId++) {
    const worldId = Math.min(10, Math.floor((stageId - 1) / 100) + 1);
    const world = WORLDS_CONFIG[worldId - 1];
    const level = world.level;

    const topicTuple = ALL_1000_TOPICS[stageId - 1];
    const topicKu = topicTuple ? topicTuple[0] : `بابەتی تایبەت ${stageId}`;
    const topicBadini = topicTuple ? topicTuple[1] : `بابەتێ تایبەت ${stageId}`;
    const topicEn = topicTuple ? topicTuple[2] : `Specialized Topic ${stageId}`;
    const topicAr = topicTuple ? topicTuple[3] : `موضوع متخصص ${stageId}`;
    const category = topicTuple ? topicTuple[4] : 'Practice';

    const phrase = getPhraseForStageAndLanguage(stageId, level, 'en');

    const seconds =
      level === 'A1' ? 6 : level === 'A2' ? 8 : level === 'B1' ? 12 : level === 'B2' ? 15 : level === 'C1' ? 18 : 22;

    result.push({
      id: stageId,
      level,
      academicTierKu: world.academicTierKu,
      academicTierBadini: world.academicTierBadini,
      academicTierEn: world.academicTierEn,
      academicTierAr: world.academicTierAr,
      academicBadge: world.icon,
      category,
      worldId,
      worldTitleKu: world.titleKu,
      worldTitleBadini: world.titleBadini,
      worldTitleEn: world.titleEn,
      worldTitleAr: world.titleAr,
      titleKu: `${stageId}. ${topicKu}`,
      titleBadini: `${stageId}. ${topicBadini}`,
      titleEn: `${stageId}. ${topicEn}`,
      titleAr: `${stageId}. ${topicAr}`,
      instructionKu: `گوێ بگرە و بە دەنگی ڕوون ڕستەکەی سەر «${topicKu}» بخوێنەرەوە (${level}).`,
      instructionBadini: `گۆهداری بکە و ب دەنگەکێ زەلال ڕستەیا سەر «${topicBadini}» بخوینە (${level}).`,
      instructionEn: `Listen carefully and speak the phrase for "${topicEn}" clearly (${level}).`,
      instructionAr: `استمع جيداً وانطق عبارة «${topicAr}» بوضوح (${level}).`,
      promptKu: phrase.uiMeaning.ku,
      promptBadini: phrase.uiMeaning.badini,
      promptEn: phrase.uiMeaning.en,
      promptAr: phrase.uiMeaning.ar,
      sampleAnswerKu: phrase.text.ku,
      sampleAnswerBadini: phrase.text.badini,
      sampleAnswerEn: phrase.text.en,
      sampleAnswerAr: phrase.text.ar,
      seconds,
      videoTitleKu: `${world.videoTitleKu} · ${topicKu}`,
      videoTitleEn: `${world.videoTitleEn} · ${topicEn}`,
    });
  }

  return result;
}

export const STAGES_1000_RAW: StageDefinition[] = build1000StagesClean();

export function getStageForTargetLanguage(
  stageId: number,
  targetLang: TargetLanguage,
  uiLang: UILanguage = 'ku'
) {
  const st = STAGES_1000_RAW.find((s) => s.id === stageId) || STAGES_1000_RAW[0];
  const phrase = getPhraseForStageAndLanguage(st.id, st.level, targetLang);
  const targetSentence = phrase.text[targetLang] || phrase.text.en;
  const uiTranslation = phrase.uiMeaning[uiLang] || phrase.uiMeaning.en;

  return {
    stage: st,
    phrase,
    targetSentence,
    uiTranslation,
  };
}

export function get1000TestStepsForLanguage(targetLang: TargetLanguage): TestStep[] {
  return STAGES_1000_RAW.map((st) => {
    const phrase = getPhraseForStageAndLanguage(st.id, st.level, targetLang);
    const targetSentence = phrase.text[targetLang] || phrase.text.en;

    return {
      id: st.id,
      level: st.level,
      title: targetLang === 'ar' ? st.titleAr : targetLang === 'badini' ? st.titleBadini : targetLang === 'ku' ? st.titleKu : st.titleEn,
      titleKu: st.titleKu,
      titleBadini: st.titleBadini,
      titleEn: st.titleEn,
      titleAr: st.titleAr,
      category: `${st.level} · ${st.category}`,
      instructionKurdish: st.instructionKu,
      instructionBadini: st.instructionBadini,
      instructionEnglish: st.instructionEn,
      instructionArabic: st.instructionAr,
      promptText: targetSentence,
      promptKu: phrase.text.ku,
      promptBadini: phrase.text.badini,
      promptEn: phrase.text.en,
      promptAr: phrase.text.ar,
      sampleIdealAnswer: targetSentence,
      sampleAnswerKu: phrase.text.ku,
      sampleAnswerBadini: phrase.text.badini,
      sampleAnswerEn: phrase.text.en,
      sampleAnswerAr: phrase.text.ar,
      translationKu: phrase.uiMeaning.ku,
      minSpeakingSeconds: st.seconds,
    };
  });
}

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

const CEFR_RANK: Record<CefrLevel, number> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

export function getCefrFromStageId(stageId: number): CefrLevel {
  if (stageId >= 901) return 'C2';
  if (stageId >= 701) return 'C1';
  if (stageId >= 601) return 'B2';
  if (stageId >= 401) return 'B1';
  if (stageId >= 201) return 'A2';
  return 'A1';
}

export function getCefrFromCompletedStages(
  completedStageScores: Record<number, number>
): CefrLevel {
  const completedIds = Object.entries(completedStageScores || {})
    .filter(([, score]) => typeof score === 'number' && score > 0)
    .map(([id]) => Number(id))
    .filter((id) => Number.isFinite(id) && id >= 1);

  if (completedIds.length === 0) return 'A1';
  const highestCompleted = Math.max(...completedIds);
  return getCefrFromStageId(highestCompleted);
}

export function inferPlacementCefrFromStage(unlockedStage: number): CefrLevel {
  if (unlockedStage >= 640) return 'B2';
  if (unlockedStage >= 440) return 'B1';
  if (unlockedStage >= 220) return 'A2';
  return 'A1';
}

export function getEarnedCefrLevel(
  completedStageScores: Record<number, number>,
  placementCompleted: boolean,
  placementCefr?: string,
  unlockedStage: number = 1
): CefrLevel {
  const stageCefr = getCefrFromCompletedStages(completedStageScores);
  if (!placementCompleted) {
    return stageCefr;
  }

  const candidate = placementCefr && placementCefr in CEFR_RANK
    ? (placementCefr as CefrLevel)
    : inferPlacementCefrFromStage(unlockedStage);

  return CEFR_RANK[candidate] > CEFR_RANK[stageCefr] ? candidate : stageCefr;
}

export function getWordOfTheDay(targetLang: TargetLanguage) {
  const dayIndex = Math.floor(Date.now() / 86400000) % MULTILINGUAL_CURRICULUM_BANK.length;
  const entry = MULTILINGUAL_CURRICULUM_BANK[dayIndex];
  return {
    id: entry.id,
    cefr: entry.cefr,
    category: entry.category,
    sentence: entry.text[targetLang] || entry.text.en,
    phoneticHint: entry.phoneticHint,
    meaning: entry.uiMeaning,
  };
}
