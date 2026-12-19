import type {
  CefrLevel,
  DictionaryCategory,
  DictionaryEntry,
  TargetLanguage,
  UILanguage,
} from '../types/index.ts';
import {
  CORE_DICTIONARY_ENTRIES,
  CORE_EXAMPLE_SUPPORTED_LANGS,
  getAllDictionaryEntries,
  getEntryExamples,
  getSituationPhrasebooks,
} from '../data/dictionaryDatabase.ts';
import { getExactIllustrationKind } from '../components/VectorIllustrations.tsx';

export type ChallengeQuestionType =
  | 'meaning_choice'
  | 'reverse_meaning'
  | 'listening_choice'
  | 'fill_gap'
  | 'sentence_building'
  | 'letter_tiles'
  | 'picture_matching'
  | 'true_false'
  | 'write_from_audio'
  | 'synonym_antonym'
  | 'verb_form';

export const ALL_CHALLENGE_TYPES: ChallengeQuestionType[] = [
  'meaning_choice',
  'reverse_meaning',
  'listening_choice',
  'fill_gap',
  'sentence_building',
  'letter_tiles',
  'picture_matching',
  'true_false',
  'write_from_audio',
  'synonym_antonym',
  'verb_form',
];

export interface GeneratedChallengeQuestion {
  id: string;
  entryId: string;
  type: ChallengeQuestionType;
  cefr: CefrLevel;
  category: DictionaryCategory;
  targetLang: TargetLanguage;
  svgKind: string;
  promptLabel: string;
  promptMain: string;
  audioText?: string;
  hidePromptText?: boolean;
  options?: string[];
  tiles?: string[];
  correctAnswer: string;
  correctSequence?: string[];
  explanation: string;
  exampleSentence: string;
  exampleTranslation: string;
  targetWord: string;
  uiMeaning: string;
  entry: DictionaryEntry;
}

export function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashStringSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededShuffle<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function uiLabel(uiLang: UILanguage, map: Record<UILanguage, string>): string {
  return map[uiLang] || map.en;
}

function pickSmartDistractors(
  correctEntry: DictionaryEntry,
  pool: DictionaryEntry[],
  extractText: (e: DictionaryEntry) => string,
  count: number,
  rng: () => number
): string[] {
  const correctVal = extractText(correctEntry).trim();
  const seen = new Set<string>([correctVal.toLowerCase()]);
  const sameCat = seededShuffle(
    pool.filter((e) => e.id !== correctEntry.id && e.category === correctEntry.category),
    rng
  );
  const sameCefr = seededShuffle(
    pool.filter((e) => e.id !== correctEntry.id && e.cefr === correctEntry.cefr),
    rng
  );
  const rest = seededShuffle(pool.filter((e) => e.id !== correctEntry.id), rng);

  const out: string[] = [];
  for (const candidate of [...sameCat, ...sameCefr, ...rest]) {
    const val = extractText(candidate).trim();
    if (!val || seen.has(val.toLowerCase())) continue;
    seen.add(val.toLowerCase());
    out.push(val);
    if (out.length >= count) break;
  }
  return out;
}

function buildLetterTiles(word: string, rng: () => number): string[] {
  const chars = Array.from(word.trim());
  return seededShuffle(chars, rng);
}

function tryMakeGapSentence(rawSent: string, targetWord: string): string | null {
  if (!rawSent || !targetWord) return null;
  const escaped = targetWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const exactRegex = new RegExp(escaped, 'i');
  if (exactRegex.test(rawSent)) {
    return rawSent.replace(exactRegex, '_____');
  }
  const primary = targetWord.split(/\s+/)[0];
  if (primary && primary.length >= 4) {
    const stem = primary.slice(0, Math.max(3, Math.min(primary.length - 1, 5))).toLowerCase();
    const tokenRegex = /([\p{L}\p{M}]+)/gu;
    let m: RegExpExecArray | null;
    while ((m = tokenRegex.exec(rawSent)) !== null) {
      if (m[0].toLowerCase().includes(stem)) {
        return rawSent.slice(0, m.index) + '_____' + rawSent.slice(m.index + m[0].length);
      }
    }
  }
  return null;
}

export function generateChallengeSet(params: {
  seed: number;
  targetLang: TargetLanguage;
  uiLang: UILanguage;
  cefr?: CefrLevel | 'all';
  category?: DictionaryCategory | 'all';
  count?: number;
  allowedTypes?: ChallengeQuestionType[];
  seenIds?: string[];
}): GeneratedChallengeQuestion[] {
  const {
    seed,
    targetLang,
    uiLang,
    cefr = 'all',
    category = 'all',
    count = 10,
    allowedTypes = ALL_CHALLENGE_TYPES,
    seenIds = [],
  } = params;

  const rng = mulberry32(seed);
  const allEntries = getAllDictionaryEntries();
  let pool = allEntries.filter((e) => {
    const t = (e.translations[targetLang] || '').trim();
    const u = (e.translations[uiLang] || e.translations.en || '').trim();
    if (!t || !u) return false;
    if (cefr !== 'all' && e.cefr !== cefr) return false;
    if (category !== 'all' && e.category !== category) return false;
    return true;
  });

  if (pool.length < 6) {
    pool = allEntries.filter(
      (e) =>
        (category === 'all' || e.category === category) &&
        Boolean((e.translations[targetLang] || '').trim())
    );
  }
  if (pool.length < 6) {
    pool = allEntries;
  }

  const seenSet = new Set(seenIds);
  const unseen = pool.filter((e) => !seenSet.has(e.id));
  const prioritized = unseen.length >= count ? unseen : [...unseen, ...pool];
  const chosenPool = seededShuffle(prioritized, rng);

  const concretePool = chosenPool.filter((e) => getExactIllustrationKind(e) !== null);
  const concreteFallbackPool = seededShuffle(
    CORE_DICTIONARY_ENTRIES.filter(
      (e) => getExactIllustrationKind(e) !== null && (category === 'all' || e.category === category)
    ),
    rng
  );
  const allConcreteFallback =
    concreteFallbackPool.length >= count
      ? concreteFallbackPool
      : seededShuffle(CORE_DICTIONARY_ENTRIES.filter((e) => getExactIllustrationKind(e) !== null), rng);

  const phrases = getSituationPhrasebooks(category === 'all' ? 'all' : category);
  const questions: GeneratedChallengeQuestion[] = [];
  const usedEntries = new Set<string>();
  const usedPicIds = new Set<string>();

  for (let i = 0; i < chosenPool.length && questions.length < count; i++) {
    const entry = chosenPool[i];
    if (usedEntries.has(entry.id) && chosenPool.length > count) continue;
    usedEntries.add(entry.id);

    const targetWord = (entry.translations[targetLang] || entry.translations.en).trim();
    const uiMeaning = (entry.translations[uiLang] || entry.translations.en).trim();
    const examples = getEntryExamples(entry, targetLang, uiLang);
    const chosenExample = examples[i % examples.length];
    const qType = allowedTypes[(i + Math.floor(rng() * allowedTypes.length)) % allowedTypes.length];

    const baseExplanation = uiLabel(uiLang, {
      ku: `«${targetWord}» واتە «${uiMeaning}» (${entry.cefr} · ${entry.partOfSpeech}).`,
      badini: `«${targetWord}» رامانا وێ «${uiMeaning}» یە (${entry.cefr} · ${entry.partOfSpeech}).`,
      ar: `«${targetWord}» معناها «${uiMeaning}» (${entry.cefr} · ${entry.partOfSpeech}).`,
      en: `"${targetWord}" means "${uiMeaning}" (${entry.cefr} · ${entry.partOfSpeech}).`,
    });

    if (qType === 'meaning_choice') {
      const dist = pickSmartDistractors(entry, allEntries, (e) => e.translations[uiLang] || e.translations.en, 3, rng);
      questions.push({
        id: `q_${seed}_${i}_${entry.id}`,
        entryId: entry.id,
        type: 'meaning_choice',
        cefr: entry.cefr,
        category: entry.category,
        targetLang,
        svgKind: entry.svgKind,
        promptLabel: uiLabel(uiLang, { ku: 'واتای دروست هەڵبژێرە', badini: 'رامانا درست هەلبژێرە', ar: 'اختر المعنى الصحيح', en: 'Choose the correct meaning' }),
        promptMain: targetWord,
        audioText: targetWord,
        options: seededShuffle([uiMeaning, ...dist], rng),
        correctAnswer: uiMeaning,
        explanation: baseExplanation,
        exampleSentence: chosenExample.targetText,
        exampleTranslation: chosenExample.uiTranslation,
        targetWord,
        uiMeaning,
        entry,
      });
    } else if (qType === 'reverse_meaning') {
      const dist = pickSmartDistractors(entry, allEntries, (e) => e.translations[targetLang] || e.translations.en, 3, rng);
      questions.push({
        id: `q_${seed}_${i}_${entry.id}`,
        entryId: entry.id,
        type: 'reverse_meaning',
        cefr: entry.cefr,
        category: entry.category,
        targetLang,
        svgKind: entry.svgKind,
        promptLabel: uiLabel(uiLang, { ku: 'وشەی بەرامبەر هەڵبژێرە', badini: 'پەیڤا بەرامبەر هەلبژێرە', ar: 'اختر الكلمة المطابقة', en: 'Pick the matching word' }),
        promptMain: uiMeaning,
        audioText: targetWord,
        options: seededShuffle([targetWord, ...dist], rng),
        correctAnswer: targetWord,
        explanation: baseExplanation,
        exampleSentence: chosenExample.targetText,
        exampleTranslation: chosenExample.uiTranslation,
        targetWord,
        uiMeaning,
        entry,
      });
    } else if (qType === 'listening_choice') {
      const dist = pickSmartDistractors(entry, allEntries, (e) => e.translations[uiLang] || e.translations.en, 3, rng);
      questions.push({
        id: `q_${seed}_${i}_${entry.id}`,
        entryId: entry.id,
        type: 'listening_choice',
        cefr: entry.cefr,
        category: entry.category,
        targetLang,
        svgKind: entry.svgKind,
        promptLabel: uiLabel(uiLang, { ku: 'گوێ بگرە و واتاکە دیاری بکە (دەق شاردراوەیە)', badini: 'گوهـ بدێ و رامانێ دیار بکە', ar: 'استمع واختر المعنى (النص مخفي)', en: 'Listen and pick the meaning (text hidden)' }),
        promptMain: uiLabel(uiLang, { ku: 'دەنگەکە ببیستە پاشان وەڵام بدەرەوە', badini: 'گوهـ ل دەنگی بگرە پاشی بەرسڤێ بدە', ar: 'اضغط للاستماع ثم اختر الإجابة', en: 'Tap Listen, then select the answer' }),
        audioText: targetWord,
        hidePromptText: true,
        options: seededShuffle([uiMeaning, ...dist], rng),
        correctAnswer: uiMeaning,
        explanation: baseExplanation,
        exampleSentence: chosenExample.targetText,
        exampleTranslation: chosenExample.uiTranslation,
        targetWord,
        uiMeaning,
        entry,
      });
    } else if (qType === 'fill_gap') {
      const hasNativeExamples = CORE_EXAMPLE_SUPPORTED_LANGS.includes(targetLang) ||
        (examples[0]?.targetText !== examples[0]?.uiTranslation || targetLang === uiLang || targetLang === 'en');
      let matchedEx = chosenExample;
      let gapped: string | null = hasNativeExamples ? tryMakeGapSentence(chosenExample.targetText, targetWord) : null;
      if (!gapped && hasNativeExamples) {
        for (const cand of examples) {
          const attempt = tryMakeGapSentence(cand.targetText, targetWord);
          if (attempt) {
            matchedEx = cand;
            gapped = attempt;
            break;
          }
        }
      }
      if (!gapped) {
        const dist = pickSmartDistractors(entry, allEntries, (e) => e.translations[uiLang] || e.translations.en, 3, rng);
        questions.push({
          id: `q_${seed}_${i}_${entry.id}`,
          entryId: entry.id,
          type: 'meaning_choice',
          cefr: entry.cefr,
          category: entry.category,
          targetLang,
          svgKind: entry.svgKind,
          promptLabel: uiLabel(uiLang, { ku: 'واتای دروست هەڵبژێرە', badini: 'رامانا درست هەلبژێرە', ar: 'اختر المعنى الصحيح', en: 'Choose the correct meaning' }),
          promptMain: targetWord,
          audioText: targetWord,
          options: seededShuffle([uiMeaning, ...dist], rng),
          correctAnswer: uiMeaning,
          explanation: baseExplanation,
          exampleSentence: chosenExample.targetText,
          exampleTranslation: chosenExample.uiTranslation,
          targetWord,
          uiMeaning,
          entry,
        });
      } else {
        const dist = pickSmartDistractors(entry, allEntries, (e) => e.translations[targetLang] || e.translations.en, 3, rng);
        questions.push({
          id: `q_${seed}_${i}_${entry.id}`,
          entryId: entry.id,
          type: 'fill_gap',
          cefr: entry.cefr,
          category: entry.category,
          targetLang,
          svgKind: entry.svgKind,
          promptLabel: uiLabel(uiLang, { ku: 'بۆشاییەکە بە وشەی دروست پڕبکەرەوە', badini: 'بۆشایێ ب پەیڤا درست تژی بکە', ar: 'أكمل الفراغ بالكلمة الصحيحة', en: 'Fill in the missing word' }),
          promptMain: gapped,
          audioText: matchedEx.targetText,
          options: seededShuffle([targetWord, ...dist], rng),
          correctAnswer: targetWord,
          explanation: baseExplanation,
          exampleSentence: matchedEx.targetText,
          exampleTranslation: matchedEx.uiTranslation,
          targetWord,
          uiMeaning,
          entry,
        });
      }
    } else if (qType === 'sentence_building') {
      const phrase = phrases[(i + seed) % phrases.length];
      const targetSent = (phrase?.translations[targetLang] || chosenExample.targetText).trim();
      const uiSent = (phrase?.translations[uiLang] || chosenExample.uiTranslation).trim();
      const rawWords = targetSent.split(/\s+/).filter(Boolean);
      const tokens = rawWords.length >= 3 && rawWords.length <= 10 ? rawWords : chosenExample.targetText.split(/\s+/).filter(Boolean);
      const shuffled = seededShuffle(tokens, rng);
      // Avoid identical order when possible
      if (shuffled.join(' ') === tokens.join(' ') && tokens.length > 1) {
        [shuffled[0], shuffled[shuffled.length - 1]] = [shuffled[shuffled.length - 1], shuffled[0]];
      }
      questions.push({
        id: `q_${seed}_${i}_${entry.id}`,
        entryId: entry.id,
        type: 'sentence_building',
        cefr: phrase?.cefr || entry.cefr,
        category: entry.category,
        targetLang,
        svgKind: entry.svgKind,
        promptLabel: uiLabel(uiLang, { ku: 'وشەکان ڕێکبخە بۆ دروستکردنی ڕستەکە', badini: 'پەیڤان رێکبئێخە بۆ چێکرنا رستێ', ar: 'رتّب الكلمات لتكوين الجملة الصحيحة', en: 'Tap tiles in order to build the sentence' }),
        promptMain: uiSent,
        audioText: tokens.join(' '),
        tiles: shuffled,
        correctSequence: tokens,
        correctAnswer: tokens.join(' '),
        explanation: `${uiLabel(uiLang, { ku: 'ڕستەی تەواو:', badini: 'رستا تەمام:', ar: 'الجملة الصحيحة:', en: 'Correct sentence:' })} ${tokens.join(' ')}`,
        exampleSentence: tokens.join(' '),
        exampleTranslation: uiSent,
        targetWord,
        uiMeaning,
        entry,
      });
    } else if (qType === 'letter_tiles' || qType === 'write_from_audio') {
      // Ensure word length is friendly for letter tiles (<= 14 chars, or take first token)
      const tokenWord = targetWord.includes(' ') && targetWord.length > 12 ? targetWord.split(' ')[0] : targetWord;
      const chars = buildLetterTiles(tokenWord, rng);
      const isAudioOnly = qType === 'write_from_audio';
      questions.push({
        id: `q_${seed}_${i}_${entry.id}`,
        entryId: entry.id,
        type: qType,
        cefr: entry.cefr,
        category: entry.category,
        targetLang,
        svgKind: entry.svgKind,
        promptLabel: isAudioOnly
          ? uiLabel(uiLang, { ku: 'گوێ بگرە و وشەکە بە پیتەکان دروست بکە', badini: 'گوهـ بدێ و پەیڤێ ب پیتان چێبکە', ar: 'استمع ثم كوّن الكلمة بالضغط على الحروف', en: 'Listen and spell the word using letter tiles' })
          : uiLabel(uiLang, { ku: 'بە پیتەکان وشە دروستەکە بنووسە', badini: 'ب پیتان پەیڤا درست بنڤیسە', ar: 'رتّب الحروف لتكوين الكلمة', en: 'Tap the letter tiles to spell the word' }),
        promptMain: isAudioOnly ? uiMeaning : uiMeaning,
        audioText: tokenWord,
        hidePromptText: isAudioOnly,
        tiles: chars,
        correctSequence: Array.from(tokenWord),
        correctAnswer: tokenWord,
        explanation: baseExplanation,
        exampleSentence: chosenExample.targetText,
        exampleTranslation: chosenExample.uiTranslation,
        targetWord: tokenWord,
        uiMeaning,
        entry,
      });
    } else if (qType === 'picture_matching') {
      const exactForCurrent = getExactIllustrationKind(entry);
      const picEntry =
        exactForCurrent && !usedPicIds.has(entry.id)
          ? entry
          : concretePool.find((e) => !usedPicIds.has(e.id)) ||
            allConcreteFallback.find((e) => !usedPicIds.has(e.id)) ||
            allConcreteFallback[i % Math.max(1, allConcreteFallback.length)] ||
            entry;

      usedPicIds.add(picEntry.id);
      const exactKind = getExactIllustrationKind(picEntry) || picEntry.svgKind;
      const picTargetWord = (picEntry.translations[targetLang] || picEntry.translations.en).trim();
      const picUiMeaning = (picEntry.translations[uiLang] || picEntry.translations.en).trim();
      const picExamples = getEntryExamples(picEntry, targetLang, uiLang);
      const picChosenExample = picExamples[i % picExamples.length];
      const picExplanation = uiLabel(uiLang, {
        ku: `«${picTargetWord}» واتە «${picUiMeaning}» (${picEntry.cefr} · ${picEntry.partOfSpeech}).`,
        badini: `«${picTargetWord}» رامانا وێ «${picUiMeaning}» یە (${picEntry.cefr} · ${picEntry.partOfSpeech}).`,
        ar: `«${picTargetWord}» معناها «${picUiMeaning}» (${picEntry.cefr} · ${picEntry.partOfSpeech}).`,
        en: `"${picTargetWord}" means "${picUiMeaning}" (${picEntry.cefr} · ${picEntry.partOfSpeech}).`,
      });
      const dist = pickSmartDistractors(picEntry, allEntries, (e) => e.translations[targetLang] || e.translations.en, 3, rng);
      questions.push({
        id: `q_${seed}_${i}_${picEntry.id}`,
        entryId: picEntry.id,
        type: 'picture_matching',
        cefr: picEntry.cefr,
        category: picEntry.category,
        targetLang,
        svgKind: exactKind,
        promptLabel: uiLabel(uiLang, { ku: 'وێنەکە و واتاکە بگونجێنە لەگەڵ وشەکە', badini: 'وێنەی و رامانێ دگەل پەیڤێ بگونجینە', ar: 'طابق الصورة والمعنى مع الكلمة الصحيحة', en: 'Match the picture & cue to the word' }),
        promptMain: picUiMeaning,
        audioText: picTargetWord,
        options: seededShuffle([picTargetWord, ...dist], rng),
        correctAnswer: picTargetWord,
        explanation: picExplanation,
        exampleSentence: picChosenExample.targetText,
        exampleTranslation: picChosenExample.uiTranslation,
        targetWord: picTargetWord,
        uiMeaning: picUiMeaning,
        entry: picEntry,
      });
    } else if (qType === 'true_false') {
      const makeTrue = rng() >= 0.48;
      const dist = pickSmartDistractors(entry, allEntries, (e) => e.translations[uiLang] || e.translations.en, 1, rng);
      const shownMeaning = makeTrue || dist.length === 0 ? uiMeaning : dist[0];
      const trueStr = uiLabel(uiLang, { ku: 'ڕاستە', badini: 'راستە', ar: 'صحيح', en: 'True' });
      const falseStr = uiLabel(uiLang, { ku: 'هەڵەیە', badini: 'خەلەتە', ar: 'خطأ', en: 'False' });
      questions.push({
        id: `q_${seed}_${i}_${entry.id}`,
        entryId: entry.id,
        type: 'true_false',
        cefr: entry.cefr,
        category: entry.category,
        targetLang,
        svgKind: entry.svgKind,
        promptLabel: uiLabel(uiLang, { ku: 'ئایا ئەم واتایە ڕاستە یان هەڵەیە؟', badini: 'ئەرێ ئەڤ رامانە راستە یان خەلەتە؟', ar: 'هل هذه الترجمة صحيحة أم خاطئة؟', en: 'True or False?' }),
        promptMain: `${targetWord}  =  ${shownMeaning}`,
        audioText: targetWord,
        options: [trueStr, falseStr],
        correctAnswer: makeTrue ? trueStr : falseStr,
        explanation: baseExplanation,
        exampleSentence: chosenExample.targetText,
        exampleTranslation: chosenExample.uiTranslation,
        targetWord,
        uiMeaning,
        entry,
      });
    } else if (qType === 'synonym_antonym') {
      const antonymWord = entry.antonyms[0];
      const matchedOpposite = antonymWord
        ? allEntries.find((e) => e.translations.en.toLowerCase() === antonymWord.toLowerCase())
        : undefined;
      if (matchedOpposite) {
        const oppTarget = matchedOpposite.translations[targetLang] || matchedOpposite.translations.en;
        const dist = pickSmartDistractors(matchedOpposite, allEntries, (e) => e.translations[targetLang] || e.translations.en, 3, rng);
        questions.push({
          id: `q_${seed}_${i}_${entry.id}`,
          entryId: entry.id,
          type: 'synonym_antonym',
          cefr: entry.cefr,
          category: entry.category,
          targetLang,
          svgKind: entry.svgKind,
          promptLabel: uiLabel(uiLang, { ku: 'دژواتای ئەم وشەیە هەڵبژێرە', badini: 'دژواتایا ئەڤێ پەیڤێ هەلبژێرە', ar: 'اختر الكلمة المضادة لهذه الكلمة', en: 'Choose the opposite (antonym)' }),
          promptMain: `${targetWord} (${uiMeaning})`,
          audioText: targetWord,
          options: seededShuffle([oppTarget, ...dist], rng),
          correctAnswer: oppTarget,
          explanation: `${targetWord} ↔ ${oppTarget}. ${baseExplanation}`,
          exampleSentence: chosenExample.targetText,
          exampleTranslation: chosenExample.uiTranslation,
          targetWord,
          uiMeaning,
          entry,
        });
      } else {
        const dist = pickSmartDistractors(entry, allEntries, (e) => e.translations[uiLang] || e.translations.en, 3, rng);
        questions.push({
          id: `q_${seed}_${i}_${entry.id}`,
          entryId: entry.id,
          type: 'synonym_antonym',
          cefr: entry.cefr,
          category: entry.category,
          targetLang,
          svgKind: entry.svgKind,
          promptLabel: uiLabel(uiLang, { ku: 'واتای نزیک و دروست هەڵبژێرە', badini: 'رامانا نێزیک هەلبژێرە', ar: 'اختر المعنى الأقرب', en: 'Choose the closest meaning' }),
          promptMain: targetWord,
          audioText: targetWord,
          options: seededShuffle([uiMeaning, ...dist], rng),
          correctAnswer: uiMeaning,
          explanation: baseExplanation,
          exampleSentence: chosenExample.targetText,
          exampleTranslation: chosenExample.uiTranslation,
          targetWord,
          uiMeaning,
          entry,
        });
      }
    } else {
      // verb_form / partOfSpeech grammar check
      const posOptions = ['noun', 'verb', 'adjective', 'adverb', 'phrase'];
      const correctPos = posOptions.includes(entry.partOfSpeech) ? entry.partOfSpeech : 'noun';
      const filteredPos = seededShuffle(posOptions.filter((p) => p !== correctPos), rng).slice(0, 3);
      questions.push({
        id: `q_${seed}_${i}_${entry.id}`,
        entryId: entry.id,
        type: 'verb_form',
        cefr: entry.cefr,
        category: entry.category,
        targetLang,
        svgKind: entry.svgKind,
        promptLabel: uiLabel(uiLang, { ku: 'جۆری ڕێزمانی ئەم وشەیە چییە؟', badini: 'جۆرێ رێزمانی یێ ئەڤێ پەیڤێ چیە؟', ar: 'ما التصنيف النحوي لهذه الكلمة؟', en: 'Identify the part of speech' }),
        promptMain: `${targetWord} · ${uiMeaning}`,
        audioText: targetWord,
        options: seededShuffle([correctPos, ...filteredPos], rng),
        correctAnswer: correctPos,
        explanation: `${baseExplanation} Forms: ${entry.forms.join(', ')}.`,
        exampleSentence: chosenExample.targetText,
        exampleTranslation: chosenExample.uiTranslation,
        targetWord,
        uiMeaning,
        entry,
      });
    }
  }

  return questions;
}

export function getChallengeCatalogMetrics() {
  const phrases = getSituationPhrasebooks('all').length;
  return {
    coreWords: CORE_DICTIONARY_ENTRIES.length,
    phrases,
    questionFormats: ALL_CHALLENGE_TYPES.length,
    categories: 10,
    uniqueItemsPossible: CORE_DICTIONARY_ENTRIES.length * ALL_CHALLENGE_TYPES.length,
  };
}
