export type UILanguage = 'ku' | 'badini' | 'ar' | 'en';

export type TargetLanguage =
  | 'ar'
  | 'ku'
  | 'badini'
  | 'en'
  | 'tr'
  | 'fa'
  | 'de'
  | 'fr'
  | 'ru'
  | 'zh'
  | 'ja'
  | 'ko'
  | 'it'
  | 'es'
  | 'pt';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type ThemeMode = 'dark' | 'light';

export type MainTabId =
  | 'home'
  | 'roadmap'
  | 'pronunciation'
  | 'assessment'
  | 'conversation'
  | 'stories'
  | 'dictionary'
  | 'translator'
  | 'games'
  | 'daily'
  | 'analytics'
  | 'library'
  | 'ielts'
  | 'store'
  | 'settings';

export type DictionaryCategory =
  | 'daily'
  | 'travel'
  | 'work'
  | 'health'
  | 'school'
  | 'business'
  | 'technology'
  | 'family'
  | 'food'
  | 'emotions';

export type PartOfSpeech =
  | 'noun'
  | 'verb'
  | 'adjective'
  | 'adverb'
  | 'phrase'
  | 'pronoun'
  | 'preposition'
  | 'conjunction'
  | 'number';

export interface DictionaryExampleSentence {
  kind: 'short' | 'medium' | 'long' | 'question' | 'dialogue';
  targetText: string;
  uiTranslation: string;
  highlightWord: string;
}

export interface DictionaryEntry {
  id: string;
  cefr: CefrLevel;
  category: DictionaryCategory;
  partOfSpeech: PartOfSpeech;
  phonetic: string;
  svgKind: string;
  accentColor?: string;
  translations: Record<TargetLanguage, string>;
  forms: string[];
  synonyms: string[];
  antonyms: string[];
  wordFamily: string[];
  collocations: string[];
  idiom?: {
    en: string;
    ku: string;
    badini: string;
    ar: string;
  };
  examples: DictionaryExampleSentence[];
  multilingualExamples?: Array<{
    kind: 'short' | 'medium' | 'long' | 'question' | 'dialogue';
    en: string;
    ku: string;
    badini: string;
    ar: string;
    pt: string;
  }>;
  isPhrase?: boolean;
  isOnlineExpanded?: boolean;
}

export interface PersonalBests {
  quickChallengeBest: number;
  wordRaceBest: number;
  memoryBestMoves: number;
  challengesCompleted: number;
  storiesCompleted: number;
}

export interface KidsProgressState {
  stars: number;
  completedLessons: string[];
  tracedLetters: string[];
  countingSolved: number;
  sortingSolved: number;
  matchingSolved: number;
}

export interface ChallengeHistoryEntry {
  id: string;
  userId: string;
  mode: string;
  targetLanguage: TargetLanguage;
  cefrLevel: 'ALL' | CefrLevel;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationMs: number;
  coinsEarned: number;
  xpEarned: number;
  timestamp: number;
}

export interface TranslatorHistoryEntry {
  id: string;
  userId: string;
  sourceLang: 'auto' | TargetLanguage;
  targetLang: TargetLanguage;
  sourceText: string;
  translatedText: string;
  phonetic?: string;
  timestamp: number;
}

export interface ScoreBreakdown {
  pronunciation: number;
  fluency: number;
  vocabulary: number;
  grammar: number;
}

export interface WordAnalysis {
  word: string;
  status: 'excellent' | 'good' | 'needs_work';
  phonetic?: string;
  tip?: string;
}

export interface GrammarCorrection {
  original: string;
  improved: string;
  explanationKurdish: string;
  explanationEnglish: string;
  explanationArabic?: string;
  explanationBadini?: string;
}

export interface AssessmentResult {
  recognizedText: string;
  detectedLanguage?: string;
  overallScore: number;
  cefrLevel: CefrLevel;
  scores: ScoreBreakdown;
  feedbackKurdish: string;
  feedbackEnglish: string;
  feedbackArabic?: string;
  feedbackBadini?: string;
  phoneticGuide?: string;
  strengths: string[];
  improvements: string[];
  wordsAnalysis?: WordAnalysis[];
  corrections?: GrammarCorrection[];
  timestamp?: number;
}

export interface TestStep {
  id: number;
  level: string;
  title: string;
  titleKu?: string;
  titleEn?: string;
  titleAr?: string;
  titleBadini?: string;
  category?: string;
  instructionKurdish: string;
  instructionEnglish: string;
  instructionArabic?: string;
  instructionBadini?: string;
  promptText: string;
  promptKu?: string;
  promptEn?: string;
  promptAr?: string;
  promptBadini?: string;
  sampleIdealAnswer: string;
  sampleAnswerKu?: string;
  sampleAnswerEn?: string;
  sampleAnswerAr?: string;
  sampleAnswerBadini?: string;
  translationKu?: string;
  minSpeakingSeconds: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  translation?: string;
  phoneticHint?: string;
  audioBase64?: string;
  correctionTip?: {
    studentMistake?: string;
    betterWay?: string;
    explanation?: string;
    explanationKurdish?: string;
    explanationArabic?: string;
    explanationBadini?: string;
    pronunciationFocus?: string;
  };
  suggestedReplies?: Array<{
    text: string;
    translation: string;
  }>;
  timestamp: number;
}

export interface Scenario {
  id: string;
  titleKu: string;
  titleEn: string;
  titleAr?: string;
  titleBadini?: string;
  descriptionKu: string;
  descriptionEn: string;
  descriptionAr?: string;
  descriptionBadini?: string;
  icon: string;
  initialPromptKu: string;
  initialPromptEn: string;
  initialPromptAr?: string;
  initialPromptBadini?: string;
  difficulty: 'A1-A2' | 'A2-B1' | 'B1-B2' | 'B2-C1' | 'C1-C2';
  category?: 'hospital' | 'career' | 'academic' | 'travel' | 'daily';
  tutorRoleKu?: string;
  tutorRoleEn?: string;
  tutorRoleAr?: string;
}

export interface PronunciationDrill {
  id: string;
  textEn: string;
  textKu: string;
  textAr?: string;
  phonetic: string;
  category: 'daily' | 'business' | 'travel' | 'idiom' | 'challenge' | 'medical';
  difficulty: 'easy' | 'medium' | 'hard';
  audioTipsKu: string;
  audioTipsEn: string;
  audioTipsAr?: string;
}

export interface VoiceHistoryItem {
  id: string;
  stageId: number;
  stageLevel: string;
  stageTitle: string;
  language: TargetLanguage;
  timestamp: number;
  durationSeconds: number;
  audioBase64: string;
  mimeType: string;
  overallScore: number;
  cefrLevel: string;
  scores: ScoreBreakdown;
  recognizedText?: string;
}

export interface AchievementBadge {
  id: string;
  titleKu: string;
  titleEn: string;
  titleAr: string;
  titleBadini?: string;
  descriptionKu: string;
  descriptionEn: string;
  descriptionAr?: string;
  icon: string;
  unlocked: boolean;
  progress: number;
  max: number;
}

export interface DailyMission {
  id: string;
  titleKu: string;
  titleEn: string;
  titleAr: string;
  promptKu: string;
  promptEn: string;
  promptAr: string;
  targetScore: number;
  category: string;
  completed: boolean;
}

export interface SavedBookmark {
  id: string;
  text: string;
  translation: string;
  phonetic?: string;
  language: TargetLanguage;
  category: string;
  timestamp: number;
}

export interface MinimalPairItem {
  id: string;
  wordA: string;
  wordB: string;
  phoneticA: string;
  phoneticB: string;
  meaningKuA: string;
  meaningKuB: string;
  meaningEnA: string;
  meaningEnB: string;
  soundDifference: string;
}

export interface TutorPersona {
  id: string;
  name: string;
  nameKu?: string;
  nameAr?: string;
  nameEn?: string;
  roleKu: string;
  roleEn: string;
  roleAr?: string;
  avatar: string;
  voiceName: string;
  tone: 'clinical' | 'friendly' | 'academic' | 'coach';
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  weeklyXp: number;
  totalXp?: number;
  quickChallengeBest?: number;
  cefrLevel: string;
  avatar?: string;
  rank?: number;
  streakDays?: number;
  language?: string;
  friendCode?: string;
  updatedAt: string;
  isCurrentUser?: boolean;
}

export type GamificationMode = 'hybrid' | 'unlimited';
export type AccentStyle = 'us' | 'uk' | 'academic';

export interface SpacedFlashcardItem {
  id: string;
  word: string;
  phonetic: string;
  translationKu: string;
  translationAr: string;
  translationEn: string;
  translationBadini?: string;
  sampleSentence: string;
  language: TargetLanguage;
  masteryLevel: 0 | 1 | 2 | 3 | 4;
  lastScore: number;
  nextReviewTime: number;
  mistakeCount: number;
}

export interface StoryQuestion {
  id: string;
  question: Record<'ku' | 'badini' | 'ar' | 'en', string>;
  options: Array<Record<'ku' | 'badini' | 'ar' | 'en', string>>;
  correctIndex: number;
  explanation?: Record<'ku' | 'badini' | 'ar' | 'en', string>;
}

export interface ShortStoryItem {
  id: string;
  cefr: CefrLevel;
  category: string;
  title: Record<'ku' | 'badini' | 'ar' | 'en', string>;
  paragraphs: Array<{
    targetSampleEn: string;
    ku: string;
    badini: string;
    ar: string;
    en: string;
  }>;
  questions: StoryQuestion[];
  glossaryIds?: string[];
}

export interface PictureDictItem {
  id: string;
  category: 'animals' | 'food' | 'family' | 'nature' | 'home' | 'body' | 'city' | 'school';
  svgKind: string;
  accentColor: string;
  wordEn: string;
  wordKu: string;
  wordBadini: string;
  wordAr: string;
  translations: Partial<Record<TargetLanguage, string>>;
  phonetic: string;
}

export interface KidsLessonItem {
  id: string;
  type: 'illustrated' | 'song';
  ageGroup?: '3-5' | '6-8' | '9-11';
  title: Record<'ku' | 'badini' | 'ar' | 'en', string>;
  svgKind: string;
  color: string;
  lines: Array<{
    en: string;
    ku: string;
    badini: string;
    ar: string;
  }>;
}

export interface DailyReminderConfig {
  enabled: boolean;
  timeHHMM: string;
  lastRemindedDate?: string;
}

export interface FriendRace {
  id: string;
  inviteCode?: string;
  seed?: number;
  questionCount?: number;
  cefrLevel?: string;
  creatorUid: string;
  creatorFriendCode?: string;
  creatorName: string;
  creatorScore: number;
  creatorTimeMs: number;
  challengerUid?: string;
  challengerName?: string;
  challengerScore?: number;
  challengerTimeMs?: number;
  targetLanguage: TargetLanguage;
  status: 'open' | 'finished';
  winnerUid?: string;
  rematchOfId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OfflinePack {
  id: string;
  targetLanguage: TargetLanguage;
  unitIndex: number;
  title: string;
  downloadedAt: number;
  lessonCount: number;
  stages: Array<{
    stageId: number;
    level: string;
    targetSentence: string;
    translationKu: string;
    translationBadini: string;
    translationAr: string;
    translationEn: string;
    phonetic: string;
  }>;
}

// ---------- IELTS COACH (ORIGINAL ZIMAN SAZ CONTENT) ----------

export type IeltsTrack = 'academic' | 'general';
export type IeltsSkill = 'listening' | 'reading' | 'writing' | 'speaking';

export type IeltsQuestionType =
  | 'multiple_choice'
  | 'true_false_ng'
  | 'yes_no_ng'
  | 'matching_headings'
  | 'matching_information'
  | 'matching_features'
  | 'matching_sentence_endings'
  | 'sentence_completion'
  | 'summary_completion'
  | 'note_completion'
  | 'short_answer'
  | 'label_completion'
  | 'form_completion'
  | 'map_plan';

export interface IeltsQuestion {
  id: string;
  type: IeltsQuestionType;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  acceptableAnswers?: string[];
  explanation: Record<UILanguage, string>;
}

export interface IeltsSection {
  id: string;
  title: string;
  contextText: string;
  audioScript?: string;
  questions: IeltsQuestion[];
}

export interface IeltsMockSet {
  id: string;
  variantNumber: number;
  skill: 'listening' | 'reading';
  track: IeltsTrack;
  mode: 'section' | 'full';
  title: string;
  difficulty: 'foundation' | 'standard' | 'intensive';
  timeMinutes: number;
  sections: IeltsSection[];
}

export interface IeltsChartSeries {
  label: string;
  values: number[];
  color: string;
}

export interface IeltsWritingPrompt {
  id: string;
  variantNumber: number;
  track: IeltsTrack;
  task: 'task1' | 'task2';
  category: string;
  title: string;
  prompt: string;
  minWords: number;
  timeMinutes: number;
  chartData?: {
    kind: 'bar' | 'line' | 'table';
    title: string;
    unit: string;
    labels: string[];
    series: IeltsChartSeries[];
  };
}

export interface IeltsSpeakingPrompt {
  id: string;
  variantNumber: number;
  topic: string;
  part1Questions: string[];
  part2CueCard: {
    title: string;
    bullets: string[];
  };
  part3Questions: string[];
}

export interface IeltsVocabCard {
  id: string;
  word: string;
  theme: 'environment' | 'technology' | 'education' | 'health' | 'economy' | 'work';
  partOfSpeech: string;
  phonetic: string;
  definitionEn: string;
  meanings: Record<UILanguage, string>;
  example: string;
  collocation: string;
  bandTag: '6.5' | '7.0' | '7.5' | '8.0+';
}

export interface IeltsVocabProgress {
  cardId: string;
  masteryLevel: 0 | 1 | 2 | 3 | 4;
  nextReviewTime: number;
  wrongCount: number;
}

export interface IeltsWritingFeedback {
  overallBand: number;
  wordCount: number;
  criteria: {
    taskAchievement: number;
    coherenceCohesion: number;
    lexicalResource: number;
    grammaticalRange: number;
  };
  criteriaComments: {
    taskAchievement: string;
    coherenceCohesion: string;
    lexicalResource: string;
    grammaticalRange: string;
  };
  summary: Record<UILanguage, string>;
  grammarCorrections: Array<{
    original: string;
    improved: string;
    explanation: Record<UILanguage, string>;
  }>;
  vocabUpgrades: Array<{
    basic: string;
    upgraded: string;
    example: string;
  }>;
  modelImprovedVersion: string;
}

export interface IeltsSpeakingFeedback {
  transcript: string;
  examinerReply: string;
  audioBase64?: string | null;
  isTyped?: boolean;
  overallBand: number;
  criteria: {
    fluencyCoherence: number;
    lexicalResource: number;
    grammaticalRange: number;
    pronunciation: number;
  };
  paceWpm: number;
  durationSeconds: number;
  fillerWordsFound: string[];
  pauseNotes: string;
  summary: Record<UILanguage, string>;
  corrections: Array<{
    original: string;
    improved: string;
    explanation: Record<UILanguage, string>;
  }>;
}

export interface IeltsEstimatedBands {
  listening: number;
  reading: number;
  writing: number;
  speaking: number;
  overall: number;
}

export interface IeltsSkillCounts {
  listening: number;
  reading: number;
  writing: number;
  speaking: number;
}

export interface IeltsUserState {
  uid: string;
  track: IeltsTrack;
  targetBand: number;
  testDate: string;
  dailyMinutes: number;
  completedPlanDays: string[];
  vocabProgress: IeltsVocabProgress[];
  estimatedBands: IeltsEstimatedBands;
  mockCounts: IeltsSkillCounts;
  createdAt: string;
  updatedAt: string;
}

export interface IeltsSessionRecord {
  id: string;
  userId: string;
  skill: IeltsSkill;
  track: IeltsTrack;
  mockId: string;
  title: string;
  bandEstimate: number;
  rawScore?: number;
  maxScore?: number;
  criteria?: Record<string, number>;
  promptText?: string;
  userResponse?: string;
  feedbackSummary?: string;
  durationSeconds: number;
  timestamp: number;
}

