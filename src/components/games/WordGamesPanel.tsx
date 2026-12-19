import React, { useState, useMemo } from 'react';
import {
  CefrLevel,
  ChallengeHistoryEntry,
  DictionaryCategory,
  PersonalBests,
  SpacedFlashcardItem,
  TargetLanguage,
  UILanguage,
} from '../../types';
import { CATEGORY_LABELS, DICTIONARY_CATEGORIES, getAllDictionaryEntries } from '../../data/dictionaryDatabase';
import { LEARNING_LANGUAGES, getLearningLanguageMeta, pickUi } from '../../data/languages';
import {
  ChallengeQuestionType,
  GeneratedChallengeQuestion,
  generateChallengeSet,
  seededShuffle,
  mulberry32,
} from '../../utils/challengeEngine';
import { playWordOrSentence } from '../../utils/audio';
import { IllustrationOrWordBadge } from '../VectorIllustrations';
import {
  AlertCircle,
  Brain,
  Check,
  CheckCircle2,
  Grid,
  Headphones,
  Layers,
  Play,
  RotateCcw,
  Snail,
  Sparkles,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';

export type WordGameSubMode =
  | 'picture_matching'
  | 'letter_tiles'
  | 'listening_choice'
  | 'memory_cards'
  | 'sentence_building'
  | 'fill_gap'
  | 'category_sorting'
  | 'word_race';

interface WordGamesPanelProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  seenChallengeIds: string[];
  personalBests: PersonalBests;
  onAwardIdempotent: (claimId: string, coins: number, xp: number, source: string) => Promise<boolean>;
  onSaveChallengeHistory: (entry: Omit<ChallengeHistoryEntry, 'userId'>) => void;
  onUpdatePersonalBests: (patch: Partial<PersonalBests>) => void;
  onAddToMistakeDeck: (
    card: Omit<SpacedFlashcardItem, 'id' | 'masteryLevel' | 'nextReviewTime' | 'mistakeCount'>
  ) => void;
  onMarkSeenChallengeIds: (ids: string[]) => void;
}

const SUBMODE_LABELS: Record<WordGameSubMode, Record<UILanguage, string>> = {
  picture_matching: { ku: 'وێنە و وشە', badini: 'وێنە و پەیڤ', ar: 'مطابقة الصور', en: 'Picture Match' },
  letter_tiles: { ku: 'پیتەکان', badini: 'پیتان', ar: 'تركيب الحروف', en: 'Letter Tiles' },
  listening_choice: { ku: 'گوێگرتن', badini: 'گوهلێبوون', ar: 'تحدي الاستماع', en: 'Listening Choice' },
  memory_cards: { ku: 'کارتی یادەوەری', badini: 'کارتێن بیرھاتنێ', ar: 'بطاقات الذاكرة', en: 'Memory Cards' },
  sentence_building: { ku: 'ڕستەسازی', badini: 'رستەسازی', ar: 'بناء الجمل', en: 'Sentence Build' },
  fill_gap: { ku: 'بۆشایی پڕکردنەوە', badini: 'بۆشایی تژیکرن', ar: 'أكمل الفراغ', en: 'Missing Words' },
  category_sorting: { ku: 'پۆلێنکردن', badini: 'پۆلینکرن', ar: 'تصنيف المجموعات', en: 'Category Sort' },
  word_race: { ku: 'تاقیکردنەوەی تێکەڵ', badini: 'تاقیکرنا تێکەل', ar: 'سباق المفردات', en: 'Word Race' },
};

export const WordGamesPanel: React.FC<WordGamesPanelProps> = ({
  uiLang,
  targetLang: defaultTargetLang,
  selectedVoice,
  seenChallengeIds,
  personalBests,
  onAwardIdempotent,
  onSaveChallengeHistory,
  onUpdatePersonalBests,
  onAddToMistakeDeck,
  onMarkSeenChallengeIds,
}) => {
  const [subMode, setSubMode] = useState<WordGameSubMode>('picture_matching');
  const [gameLang, setGameLang] = useState<TargetLanguage>(defaultTargetLang);
  const [cefr, setCefr] = useState<'all' | CefrLevel>('all');
  const [category, setCategory] = useState<'all' | DictionaryCategory>('all');
  const [questionCount, setQuestionCount] = useState<5 | 10 | 15>(10);

  // Run state
  const [runSeed, setRunSeed] = useState<number | null>(null);
  const [runStartMs, setRunStartMs] = useState<number>(0);
  const [questions, setQuestions] = useState<GeneratedChallengeQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [isCorrectCurrent, setIsCorrectCurrent] = useState(false);
  const [correctTotal, setCorrectTotal] = useState(0);
  const [finished, setFinished] = useState(false);
  const [exitedEarly, setExitedEarly] = useState(false);
  const [rewardClaimed, setRewardClaimed] = useState(false);
  const [claimedResultMsg, setClaimedResultMsg] = useState<string | null>(null);

  // Memory Cards mode state (6 pairs = 12 cards)
  const [memoryCards, setMemoryCards] = useState<
    Array<{ uid: string; pairId: string; text: string; side: 'target' | 'meaning'; matched: boolean }>
  >([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [memoryMatchedCount, setMemoryMatchedCount] = useState(0);

  // Category Sorting mode state (interactive tap-to-bucket)
  const [sortBuckets, setSortBuckets] = useState<DictionaryCategory[]>([]);
  const [sortItems, setSortItems] = useState<
    Array<{ id: string; word: string; meaning: string; correctCat: DictionaryCategory; chosenCat: DictionaryCategory | null }>
  >([]);
  const [activeSortBucket, setActiveSortBucket] = useState<DictionaryCategory | null>(null);
  const [sortChecked, setSortChecked] = useState(false);

  const langMeta = getLearningLanguageMeta(gameLang);

  const exitRunEarly = () => {
    if (!finished && !sortChecked) {
      setExitedEarly(true);
    }
    setRunSeed(null);
  };

  const startRun = () => {
    const seed = Date.now() ^ Math.floor(Math.random() * 99999);
    setRunSeed(seed);
    setRunStartMs(Date.now());
    setQIndex(0);
    setSelectedOption('');
    setSelectedTileIndices([]);
    setChecked(false);
    setIsCorrectCurrent(false);
    setCorrectTotal(0);
    setFinished(false);
    setExitedEarly(false);
    setRewardClaimed(false);
    setClaimedResultMsg(null);

    if (subMode === 'memory_cards') {
      const generated = generateChallengeSet({
        seed,
        targetLang: gameLang,
        uiLang,
        cefr,
        category,
        count: 6,
        allowedTypes: ['meaning_choice'],
        seenIds: seenChallengeIds,
      });
      const deck: typeof memoryCards = [];
      generated.forEach((q, idx) => {
        deck.push({ uid: `${idx}_t_${q.entryId}`, pairId: q.entryId, text: q.targetWord, side: 'target', matched: false });
        deck.push({ uid: `${idx}_m_${q.entryId}`, pairId: q.entryId, text: q.uiMeaning, side: 'meaning', matched: false });
      });
      setMemoryCards(seededShuffle(deck, mulberry32(seed + 7)));
      setFlippedIndices([]);
      setMemoryMoves(0);
      setMemoryMatchedCount(0);
      setQuestions(generated);
      return;
    }

    if (subMode === 'category_sorting') {
      const rng = mulberry32(seed);
      const pickedCats = seededShuffle(DICTIONARY_CATEGORIES, rng).slice(0, 3);
      const all = getAllDictionaryEntries().filter(
        (e) => pickedCats.includes(e.category) && (cefr === 'all' || e.cefr === cefr)
      );
      const chosen = seededShuffle(all.length >= 6 ? all : getAllDictionaryEntries().filter((e) => pickedCats.includes(e.category)), rng).slice(0, questionCount === 5 ? 6 : 9);
      setSortBuckets(pickedCats);
      setActiveSortBucket(pickedCats[0]);
      setSortItems(
        chosen.map((e) => ({
          id: e.id,
          word: e.translations[gameLang] || e.translations.en,
          meaning: e.translations[uiLang] || e.translations.en,
          correctCat: e.category,
          chosenCat: null,
        }))
      );
      setSortChecked(false);
      return;
    }

    const typeMap: Record<Exclude<WordGameSubMode, 'memory_cards' | 'category_sorting'>, ChallengeQuestionType[]> = {
      picture_matching: ['picture_matching'],
      letter_tiles: ['letter_tiles', 'write_from_audio'],
      listening_choice: ['listening_choice'],
      sentence_building: ['sentence_building'],
      fill_gap: ['fill_gap'],
      word_race: ['meaning_choice', 'reverse_meaning', 'true_false', 'synonym_antonym', 'verb_form'],
    };

    const qSet = generateChallengeSet({
      seed,
      targetLang: gameLang,
      uiLang,
      cefr,
      category,
      count: questionCount,
      allowedTypes: typeMap[subMode],
      seenIds: seenChallengeIds,
    });
    setQuestions(qSet);
    if (qSet[0]?.type === 'listening_choice' || qSet[0]?.type === 'write_from_audio') {
      playWordOrSentence(qSet[0].audioText || qSet[0].targetWord, gameLang, 1.0, selectedVoice);
    }
  };

  const currentQ = questions[qIndex];
  const isTileQuestion =
    currentQ &&
    (currentQ.type === 'sentence_building' ||
      currentQ.type === 'letter_tiles' ||
      currentQ.type === 'write_from_audio');

  const assembledTileAnswer = useMemo(() => {
    if (!currentQ?.tiles) return '';
    const parts = selectedTileIndices.map((i) => currentQ.tiles![i]);
    return currentQ.type === 'sentence_building' ? parts.join(' ') : parts.join('');
  }, [currentQ, selectedTileIndices]);

  const handleCheckQuestion = () => {
    if (!currentQ || checked) return;
    const given = isTileQuestion ? assembledTileAnswer.trim() : selectedOption.trim();
    if (!given) return;

    const ok = given.toLowerCase() === currentQ.correctAnswer.trim().toLowerCase();
    setChecked(true);
    setIsCorrectCurrent(ok);
    if (ok) {
      setCorrectTotal((c) => c + 1);
    } else {
      onAddToMistakeDeck({
        word: currentQ.targetWord,
        phonetic: currentQ.entry.phonetic,
        translationKu: currentQ.entry.translations.ku,
        translationBadini: currentQ.entry.translations.badini,
        translationAr: currentQ.entry.translations.ar,
        translationEn: currentQ.entry.translations.en,
        sampleSentence: currentQ.exampleSentence,
        language: gameLang,
        lastScore: 40,
      });
    }
  };

  const finishStandardRun = async (finalCorrect: number, totalQ: number) => {
    setFinished(true);
    const seedVal = runSeed || Date.now();
    const durationMs = Math.max(1000, Date.now() - runStartMs);
    const claimId = `wordgame_${subMode}_${seedVal}`;
    const accuracy = totalQ > 0 ? Math.round((finalCorrect / totalQ) * 100) : 0;
    const earnedCoins = finalCorrect > 0 ? Math.min(35, finalCorrect * 2 + (accuracy >= 80 ? 5 : 0)) : 0;
    const earnedXp = finalCorrect > 0 ? Math.min(80, finalCorrect * 5 + 5) : 5;

    if (!rewardClaimed) {
      setRewardClaimed(true);
      const granted = await onAwardIdempotent(claimId, earnedCoins, earnedXp, `word_game_${subMode}`);
      if (granted) {
        setClaimedResultMsg(`+${earnedCoins} Coins · +${earnedXp} XP`);
      }
      onSaveChallengeHistory({
        id: `hist_${claimId}`,
        mode: `word_${subMode}`,
        targetLanguage: gameLang,
        cefrLevel: cefr === 'all' ? 'ALL' : cefr,
        score: accuracy,
        correctCount: finalCorrect,
        totalQuestions: totalQ,
        durationMs,
        coinsEarned: granted ? earnedCoins : 0,
        xpEarned: granted ? earnedXp : 0,
        timestamp: Date.now(),
      });
      onMarkSeenChallengeIds(questions.map((q) => q.entryId));
      onUpdatePersonalBests({
        challengesCompleted: (personalBests.challengesCompleted || 0) + 1,
        wordRaceBest:
          subMode === 'word_race'
            ? Math.max(personalBests.wordRaceBest || 0, accuracy)
            : personalBests.wordRaceBest,
      });
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 >= questions.length) {
      finishStandardRun(correctTotal, questions.length);
      return;
    }
    const nextIdx = qIndex + 1;
    setQIndex(nextIdx);
    setSelectedOption('');
    setSelectedTileIndices([]);
    setChecked(false);
    setIsCorrectCurrent(false);
    const nq = questions[nextIdx];
    if (nq && (nq.type === 'listening_choice' || nq.type === 'write_from_audio')) {
      playWordOrSentence(nq.audioText || nq.targetWord, gameLang, 1.0, selectedVoice);
    }
  };

  // Memory card tap logic
  const handleFlipMemoryCard = (idx: number) => {
    if (memoryCards[idx].matched || flippedIndices.includes(idx) || flippedIndices.length >= 2) return;
    const nextFlipped = [...flippedIndices, idx];
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = memoryMoves + 1;
      setMemoryMoves(nextMoves);
      const [a, b] = nextFlipped;
      if (memoryCards[a].pairId === memoryCards[b].pairId && a !== b) {
        const nextMatched = memoryMatchedCount + 1;
        setMemoryMatchedCount(nextMatched);
        setMemoryCards((prev) =>
          prev.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c))
        );
        setFlippedIndices([]);
        if (nextMatched === 6 && !rewardClaimed) {
          setFinished(true);
          setRewardClaimed(true);
          const seedVal = runSeed || Date.now();
          const claimId = `memory_${seedVal}`;
          onAwardIdempotent(claimId, 18, 35, 'memory_cards').then((granted) => {
            if (granted) setClaimedResultMsg('+18 Coins · +35 XP');
          });
          onUpdatePersonalBests({
            challengesCompleted: (personalBests.challengesCompleted || 0) + 1,
            memoryBestMoves:
              personalBests.memoryBestMoves > 0
                ? Math.min(personalBests.memoryBestMoves, nextMoves)
                : nextMoves,
          });
          onSaveChallengeHistory({
            id: `hist_${claimId}`,
            mode: 'word_memory_cards',
            targetLanguage: gameLang,
            cefrLevel: cefr === 'all' ? 'ALL' : cefr,
            score: Math.max(50, 100 - Math.max(0, nextMoves - 6) * 4),
            correctCount: 6,
            totalQuestions: 6,
            durationMs: Math.max(1000, Date.now() - runStartMs),
            coinsEarned: 18,
            xpEarned: 35,
            timestamp: Date.now(),
          });
        }
      } else {
        setTimeout(() => setFlippedIndices([]), 650);
      }
    }
  };

  // Setup screen when no active run
  if (runSeed === null) {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-6 space-y-5 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-lg font-black flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#009739]" />
            <span>
              {pickUi(uiLang, {
                ku: 'یاری وشەکان (٨ جۆر مەشق لە بانکی ١,١٥٦+ وشە)',
                badini: 'یاریا پەیڤان (٨ جۆر مەشق ژ بانکا ١,١٥٦+ پەیڤان)',
                ar: 'ألعاب الكلمات (٨ أنماط من بنك ١,١٥٦+ كلمة)',
                en: 'Word Games (8 Modes · Dynamic Challenge Engine)',
              })}
            </span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {pickUi(uiLang, {
              ku: 'هەموو یارییەکان ڕاستەوخۆ بە هەڕەمەکی و ڕیزبەندی زیرەک دروست دەبن بەبێ دووبارەبوونەوەی خاڵ وەرنەگرتنی نایاسایی.',
              badini: 'هەمی یاری ئێکسەر ژ بنکێ پەیڤان تێنە چێکرن.',
              ar: 'تُولَّد الأسئلة برمجياً من القاموس دون تكرار، مع مكافأة واحدة موثقة لكل جولة.',
              en: 'Questions are procedurally generated from our multilingual word bank with anti-farming rewards.',
            })}
          </p>
        </div>

        {exitedEarly && (
          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-500/40 flex items-center justify-between gap-2 text-xs font-bold text-amber-800 dark:text-[#FFD100]">
            <span>
              {pickUi(uiLang, {
                ku: 'گەڕەکە پێش تەواوبوون ڕاگیرا — بۆ پاراستنی ڕاستگۆیی، ئەنجام و باشترین تۆمار هەژمار نەکرا.',
                badini: 'گەڕ بەری تەمامبوونێ هاتە ڕاگرتن — ئەنجام نەهاتە هەژمارتن.',
                ar: 'تم الخروج قبل إكمال الجولة — لم تُحتسب النتيجة أو الأرقام القياسية.',
                en: 'Previous round exited early — incomplete sessions are not counted toward Personal Bests or rewards.',
              })}
            </span>
            <button
              type="button"
              onClick={() => setExitedEarly(false)}
              className="px-2 py-1 rounded-lg bg-amber-500/20 text-[11px] font-black cursor-pointer shrink-0"
            >
              OK
            </button>
          </div>
        )}

        {/* Sub-mode Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(Object.keys(SUBMODE_LABELS) as WordGameSubMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setSubMode(m)}
              className={`min-h-[48px] px-3 py-2 rounded-2xl border text-xs font-black text-center cursor-pointer transition ${
                subMode === m
                  ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B] border-transparent shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              {SUBMODE_LABELS[m][uiLang]}
            </button>
          ))}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block">
              {pickUi(uiLang, { ku: 'زمانی یاری', badini: 'زمانێ یاریێ', ar: 'لغة اللعبة', en: 'Language' })}
            </label>
            <select
              value={gameLang}
              onChange={(e) => setGameLang(e.target.value as TargetLanguage)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-xs font-bold"
            >
              {LEARNING_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.names[uiLang]})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block">CEFR</label>
            <select
              value={cefr}
              onChange={(e) => setCefr(e.target.value as 'all' | CefrLevel)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-xs font-bold"
            >
              <option value="all">{pickUi(uiLang, { ku: 'هەموو ئاستەکان', badini: 'هەمی ئاست', ar: 'كل المستويات', en: 'All Levels' })}</option>
              {(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as CefrLevel[]).map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block">
              {pickUi(uiLang, { ku: 'بابەت', badini: 'بابەت', ar: 'الفئة', en: 'Category' })}
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'all' | DictionaryCategory)}
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-xs font-bold"
            >
              <option value="all">{pickUi(uiLang, { ku: 'هەموو بابەتەکان', badini: 'هەمی بابەت', ar: 'كل الفئات', en: 'All Categories' })}</option>
              {DICTIONARY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c][uiLang]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 block">
              {pickUi(uiLang, { ku: 'ژمارەی پرسیار', badini: 'ژمارەیا پرسیاران', ar: 'عدد الأسئلة', en: 'Questions' })}
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {([5, 10, 15] as const).map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  onClick={() => setQuestionCount(cnt)}
                  className={`min-h-[44px] rounded-xl border text-xs font-black cursor-pointer ${
                    questionCount === cnt
                      ? 'bg-[#009739] text-white border-transparent'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {cnt}
                </button>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={startRun}
          className="w-full min-h-[50px] rounded-2xl bg-[#009739] hover:bg-emerald-700 text-white text-sm sm:text-base font-black flex items-center justify-center gap-2 cursor-pointer shadow-md"
        >
          <Play className="w-5 h-5" />
          <span>{pickUi(uiLang, { ku: 'دەستپێکردنی یاری', badini: 'دەستپێکرنا یاریێ', ar: 'ابدأ الجولة الآن', en: 'Start Game Round' })}</span>
        </button>
      </div>
    );
  }

  // Memory Cards Run View
  if (subMode === 'memory_cards') {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-black">
            <Grid className="w-5 h-5 text-[#009739]" />
            <span>{SUBMODE_LABELS.memory_cards[uiLang]}</span>
          </div>
          <div className="flex items-center gap-3 text-xs font-bold">
            <span>{memoryMatchedCount}/6</span>
            <span>{memoryMoves} {pickUi(uiLang, { ku: 'جوڵە', badini: 'لڤین', ar: 'محاولة', en: 'Moves' })}</span>
            <button
              type="button"
              onClick={exitRunEarly}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
            >
              {pickUi(uiLang, { ku: 'گۆڕین', badini: 'گوهۆڕین', ar: 'خروج', en: 'Exit' })}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
          {memoryCards.map((card, idx) => {
            const isUp = card.matched || flippedIndices.includes(idx);
            return (
              <button
                key={card.uid}
                type="button"
                onClick={() => handleFlipMemoryCard(idx)}
                className={`min-h-[84px] p-2.5 rounded-2xl border-2 text-xs font-black flex items-center justify-center text-center wrap-safe cursor-pointer transition ${
                  card.matched
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-[#009739] text-[#009739] dark:text-emerald-300'
                    : isUp
                    ? 'bg-amber-50 dark:bg-amber-500/20 border-[#FFD100]'
                    : 'bg-slate-100 dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-400'
                }`}
              >
                {isUp ? card.text : '?'}
              </button>
            );
          })}
        </div>

        {finished && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-[#009739] text-center space-y-2">
            <Trophy className="w-8 h-8 text-[#FFD100] mx-auto" />
            <p className="text-sm font-black">
              {pickUi(uiLang, { ku: 'ئافەرین! هەموو جووتەکانت دۆزییەوە', badini: 'ئافەرین! هەمی جووت هاتنە دیتن', ar: 'أحسنت! طابقت جميع البطاقات', en: 'All 6 Pairs Matched!' })}
            </p>
            {claimedResultMsg && <p className="text-xs font-black text-[#009739] dark:text-[#FFD100]">{claimedResultMsg}</p>}
            <button
              type="button"
              onClick={startRun}
              className="px-5 py-2.5 rounded-xl bg-[#009739] text-white text-xs font-black cursor-pointer"
            >
              {pickUi(uiLang, { ku: 'دووبارە بە وشەی نوێ', badini: 'دووبارە ب پەیڤێن نوی', ar: 'جولة جديدة', en: 'Play New Set' })}
            </button>
          </div>
        )}
      </div>
    );
  }

  // Category Sorting Run View (tap-to-bucket)
  if (subMode === 'category_sorting') {
    const allAssigned = sortItems.every((it) => it.chosenCat !== null);
    const correctSorted = sortItems.filter((it) => it.chosenCat === it.correctCat).length;

    const handleCheckSort = () => {
      if (!allAssigned || sortChecked) return;
      setSortChecked(true);
      finishStandardRun(correctSorted, sortItems.length);
    };

    return (
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-black flex items-center gap-2">
            <Layers className="w-5 h-5 text-[#009739]" />
            <span>{SUBMODE_LABELS.category_sorting[uiLang]}</span>
          </h3>
          <button
            type="button"
            onClick={exitRunEarly}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
          >
            {pickUi(uiLang, { ku: 'گەڕانەوە', badini: 'زڤرین', ar: 'خروج', en: 'Back' })}
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300">
          {pickUi(uiLang, {
            ku: '١) سەرەتا بابەتێک هەڵبژێرە، ٢) پاشان دەست بدە وشە گونجاوەکانی خوارەوە:',
            badini: '١) سەرەتا بابەتەکی هەلبژێرە، ٢) پاشان دەست بدە پەیڤێن گونجای:',
            ar: '١) اختر فئة من الأعلى، ٢) ثم اضغط على الكلمات المناسبة لتصنيفها:',
            en: '1) Pick an active category bucket, 2) Tap words below to place them into it:',
          })}
        </p>

        <div className="grid grid-cols-3 gap-2">
          {sortBuckets.map((cat) => (
            <button
              key={cat}
              type="button"
              disabled={sortChecked}
              onClick={() => setActiveSortBucket(cat)}
              className={`min-h-[48px] p-2.5 rounded-2xl border-2 text-xs font-black cursor-pointer ${
                activeSortBucket === cat
                  ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B] border-transparent'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              {CATEGORY_LABELS[cat][uiLang]} ({sortItems.filter((it) => it.chosenCat === cat).length})
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {sortItems.map((it) => {
            const ok = it.chosenCat === it.correctCat;
            return (
              <button
                key={it.id}
                type="button"
                disabled={sortChecked}
                onClick={() => {
                  if (!activeSortBucket || sortChecked) return;
                  setSortItems((prev) =>
                    prev.map((x) => (x.id === it.id ? { ...x, chosenCat: activeSortBucket } : x))
                  );
                }}
                className={`p-3 rounded-2xl border-2 text-start text-xs space-y-1 cursor-pointer ${
                  sortChecked
                    ? ok
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-[#009739]'
                      : 'bg-rose-50 dark:bg-rose-950/40 border-[#ED2024]'
                    : it.chosenCat
                    ? 'bg-amber-50 dark:bg-amber-500/15 border-[#FFD100]'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                }`}
              >
                <p className="font-black text-sm">{it.word}</p>
                <p className="text-slate-500 dark:text-slate-400">{it.meaning}</p>
                {it.chosenCat && (
                  <span className="inline-block text-[10px] font-black text-[#009739] dark:text-[#FFD100]">
                    → {CATEGORY_LABELS[it.chosenCat][uiLang]}
                  </span>
                )}
                {sortChecked && !ok && (
                  <span className="block text-[10px] font-black text-emerald-600 dark:text-emerald-400">
                    ✓ {CATEGORY_LABELS[it.correctCat][uiLang]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {!sortChecked ? (
          <button
            type="button"
            disabled={!allAssigned}
            onClick={handleCheckSort}
            className="w-full min-h-[48px] rounded-2xl bg-[#009739] text-white text-sm font-black cursor-pointer disabled:opacity-40"
          >
            {pickUi(uiLang, { ku: 'پشکنینی پۆلێنکردن', badini: 'پشکنینا پۆلینکرنێ', ar: 'تحقق من التصنيف', en: 'Check Sorting' })}
          </button>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center space-y-2">
            <p className="text-sm font-black">
              {correctSorted}/{sortItems.length}{' '}
              {pickUi(uiLang, { ku: 'ڕاست', badini: 'راست', ar: 'صحيحة', en: 'Correct' })}
            </p>
            {claimedResultMsg && <p className="text-xs font-black text-[#009739] dark:text-[#FFD100]">{claimedResultMsg}</p>}
            <button
              type="button"
              onClick={startRun}
              className="px-5 py-2.5 rounded-xl bg-[#009739] text-white text-xs font-black cursor-pointer"
            >
              {pickUi(uiLang, { ku: 'جەولەی نوێ', badini: 'گەڕەکا نوی', ar: 'جولة جديدة', en: 'New Round' })}
            </button>
          </div>
        )}
      </div>
    );
  }

  // Standard Finished Summary
  if (finished) {
    const pct = questions.length > 0 ? Math.round((correctTotal / questions.length) * 100) : 0;
    return (
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-6 text-center space-y-4">
        <Trophy className="w-12 h-12 text-[#FFD100] mx-auto" />
        <h3 className="text-xl font-black">
          {pickUi(uiLang, { ku: 'گەڕەکە تەواو بوو!', badini: 'گەڕ ب دوماهی هات!', ar: 'اكتملت الجولة!', en: 'Round Complete!' })}
        </h3>
        <div className="flex items-center justify-center gap-6 text-sm font-black">
          <span>
            {correctTotal} / {questions.length}
          </span>
          <span className="text-[#009739] dark:text-emerald-400">{pct}%</span>
        </div>
        {claimedResultMsg && (
          <p className="text-xs font-black text-[#009739] dark:text-[#FFD100]">{claimedResultMsg}</p>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={startRun}
            className="min-h-[44px] px-5 rounded-2xl bg-[#009739] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'یاریکردنەوە بە وشەی نوێ', badini: 'دووبارە ب پەیڤێن نوی', ar: 'جولة جديدة بكلمات مختلفة', en: 'Play New Set' })}</span>
          </button>
          <button
            type="button"
            onClick={() => setRunSeed(null)}
            className="min-h-[44px] px-5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-black cursor-pointer"
          >
            {pickUi(uiLang, { ku: 'گۆڕینی جۆری یاری', badini: 'گوهۆڕینا جۆرێ یاریێ', ar: 'تغيير النمط', en: 'Change Mode' })}
          </button>
        </div>
      </div>
    );
  }

  if (!currentQ) {
    return (
      <div className="p-6 rounded-3xl bg-white dark:bg-[#14213D] text-center space-y-3">
        <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
        <button
          type="button"
          onClick={() => setRunSeed(null)}
          className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
        >
          Back
        </button>
      </div>
    );
  }

  const pctBar = Math.min(100, Math.round(((qIndex + (checked ? 1 : 0)) / Math.max(1, questions.length)) * 100));

  return (
    <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-black text-[#009739] dark:text-[#FFD100]">
          {SUBMODE_LABELS[subMode][uiLang]} · {qIndex + 1}/{questions.length} · {currentQ.cefr}
        </span>
        <button
          type="button"
          onClick={exitRunEarly}
          className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
        >
          {pickUi(uiLang, { ku: 'دەرچوون', badini: 'دەرکەفتن', ar: 'خروج', en: 'Exit' })}
        </button>
      </div>

      <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
        <div className="h-full bg-[#009739] transition-all" style={{ width: `${pctBar}%` }} />
      </div>

      {/* Prompt Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <span className="text-xs font-black text-[#009739] dark:text-[#FFD100] block">
              {currentQ.promptLabel}
            </span>
            {currentQ.type === 'listening_choice' && !checked ? (
              <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 pt-1">
                <Headphones className="w-5 h-5 text-[#009739]" />
                <span>{currentQ.promptMain}</span>
              </div>
            ) : (
              <p
                dir={currentQ.type === 'meaning_choice' || currentQ.type === 'fill_gap' ? (langMeta.isRTL ? 'rtl' : 'ltr') : 'auto'}
                className="text-lg sm:text-xl font-black wrap-safe"
              >
                {currentQ.promptMain}
              </p>
            )}
          </div>

          {currentQ.type === 'picture_matching' && (
            <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
              <IllustrationOrWordBadge entry={currentQ.entry} targetWord={currentQ.targetWord} size={52} />
            </div>
          )}
        </div>

        {(currentQ.audioText && (currentQ.type === 'listening_choice' || currentQ.type === 'write_from_audio' || checked || currentQ.type === 'meaning_choice')) && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => playWordOrSentence(currentQ.audioText || currentQ.targetWord, gameLang, 1.0, selectedVoice)}
              className="min-h-[38px] px-3 rounded-xl bg-[#009739] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>{pickUi(uiLang, { ku: 'بیستن', badini: 'گوهلێبوون', ar: 'استماع', en: 'Listen' })}</span>
            </button>
            <button
              type="button"
              onClick={() => playWordOrSentence(currentQ.audioText || currentQ.targetWord, gameLang, 0.65, selectedVoice)}
              className="min-h-[38px] px-3 rounded-xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Snail className="w-4 h-4" />
              <span>{pickUi(uiLang, { ku: 'هێواش', badini: 'هێدی', ar: 'بطيء', en: 'Slow' })}</span>
            </button>
          </div>
        )}
      </div>

      {/* Options or Tiles */}
      {isTileQuestion && currentQ.tiles ? (
        <div className="space-y-3">
          <div className="min-h-[54px] p-3 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex flex-wrap items-center gap-1.5">
            {selectedTileIndices.length === 0 ? (
              <span className="text-xs text-slate-400">
                {pickUi(uiLang, { ku: 'لێرە پیت/وشەکان دەردەکەون...', badini: 'ل ڤێرە دێ دیاربن...', ar: 'اضغط على البطاقات أدناه...', en: 'Tap tiles below to build your answer...' })}
              </span>
            ) : (
              selectedTileIndices.map((tileIdx, pos) => (
                <button
                  key={`${tileIdx}_${pos}`}
                  type="button"
                  disabled={checked}
                  onClick={() =>
                    setSelectedTileIndices((prev) => prev.filter((_, p) => p !== pos))
                  }
                  className="px-3 py-1.5 rounded-xl bg-[#0F172A] text-white dark:bg-[#FFD100] dark:text-[#0B132B] text-sm font-black cursor-pointer"
                >
                  {currentQ.tiles![tileIdx]}
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {currentQ.tiles.map((tile, idx) => {
              const used = selectedTileIndices.includes(idx);
              return (
                <button
                  key={`${tile}_${idx}`}
                  type="button"
                  disabled={used || checked}
                  onClick={() => setSelectedTileIndices((prev) => [...prev, idx])}
                  className={`min-w-[44px] min-h-[44px] px-3 rounded-xl border text-sm font-black cursor-pointer ${
                    used
                      ? 'opacity-30 bg-slate-200 dark:bg-slate-800 border-transparent'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-[#009739]'
                  }`}
                >
                  {tile}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(currentQ.options || []).map((opt) => {
            const isSel = selectedOption === opt;
            const isCorr = opt === currentQ.correctAnswer;
            let cls = 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700';
            if (checked) {
              if (isCorr) cls = 'bg-emerald-50 dark:bg-emerald-950/40 border-[#009739] text-[#009739] dark:text-emerald-300';
              else if (isSel) cls = 'bg-rose-50 dark:bg-rose-950/40 border-[#ED2024] text-rose-600 dark:text-rose-300';
            } else if (isSel) {
              cls = 'bg-amber-50 dark:bg-amber-500/15 border-[#FFD100]';
            }
            return (
              <button
                key={opt}
                type="button"
                disabled={checked}
                onClick={() => setSelectedOption(opt)}
                className={`min-h-[50px] p-3.5 rounded-2xl border-2 text-start text-sm font-bold wrap-safe cursor-pointer transition ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      )}

      {/* Feedback + Check / Next */}
      {checked && (
        <div
          className={`p-4 rounded-2xl border space-y-2 text-xs ${
            isCorrectCurrent
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-[#009739]'
              : 'bg-rose-50 dark:bg-rose-950/40 border-[#ED2024]'
          }`}
        >
          <div className="flex items-center justify-between gap-2 font-black">
            <span className="flex items-center gap-1.5">
              {isCorrectCurrent ? (
                <CheckCircle2 className="w-4 h-4 text-[#009739]" />
              ) : (
                <XCircle className="w-4 h-4 text-[#ED2024]" />
              )}
              {isCorrectCurrent
                ? pickUi(uiLang, { ku: 'ئافەرین! وەڵامەکە ڕاستە', badini: 'ئافەرین! بەرسڤ راستە', ar: 'أحسنت! إجابة صحيحة', en: 'Correct!' })
                : `${pickUi(uiLang, { ku: 'وەڵامی دروست:', badini: 'بەرسڤا درست:', ar: 'الإجابة الصحيحة:', en: 'Correct answer:' })} ${currentQ.correctAnswer}`}
            </span>
            {!isCorrectCurrent && (
              <span className="flex items-center gap-1 text-[11px] font-bold text-amber-700 dark:text-[#FFD100]">
                <Brain className="w-3.5 h-3.5" />
                {pickUi(uiLang, { ku: 'زیادکرا بۆ پێداچوونەوە', badini: 'زێدەبوو بۆ پێداچوونێ', ar: 'أُضيفت للمراجعة', en: 'Saved to Review' })}
              </span>
            )}
          </div>
          <p className="wrap-safe font-semibold">{currentQ.explanation}</p>
          <p className="wrap-safe text-slate-600 dark:text-slate-300">
            {currentQ.exampleSentence} — {currentQ.exampleTranslation}
          </p>
        </div>
      )}

      <div className="flex justify-end">
        {!checked ? (
          <button
            type="button"
            disabled={isTileQuestion ? selectedTileIndices.length === 0 : !selectedOption}
            onClick={handleCheckQuestion}
            className="w-full sm:w-auto min-h-[46px] px-6 rounded-2xl bg-[#0F172A] dark:bg-[#FFD100] text-white dark:text-[#0B132B] text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Check className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'پشکنینی وەڵام', badini: 'پشکنینا بەرسڤێ', ar: 'تحقق من الإجابة', en: 'Check Answer' })}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNextQuestion}
            className="w-full sm:w-auto min-h-[46px] px-6 rounded-2xl bg-[#009739] text-white text-xs sm:text-sm font-black cursor-pointer"
          >
            {qIndex + 1 >= questions.length
              ? pickUi(uiLang, { ku: 'تەواوکردن و ئەنجام', badini: 'تەمامکرن و ئەنجام', ar: 'إنهاء وعرض النتيجة', en: 'Finish & Claim Reward' })
              : pickUi(uiLang, { ku: 'پرسیاری داهاتوو', badini: 'پرسیارا داهاتی', ar: 'السؤال التالي', en: 'Next Question' })}
          </button>
        )}
      </div>
    </div>
  );
};
