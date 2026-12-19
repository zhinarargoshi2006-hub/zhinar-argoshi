import React, { useState, useEffect, useRef } from 'react';
import {
  CefrLevel,
  ChallengeHistoryEntry,
  LeaderboardEntry,
  PersonalBests,
  SpacedFlashcardItem,
  TargetLanguage,
  UILanguage,
} from '../../types';
import { LEARNING_LANGUAGES, pickUi } from '../../data/languages';
import { fetchWeeklyLeaderboard } from '../../firebase';
import { GeneratedChallengeQuestion, generateChallengeSet } from '../../utils/challengeEngine';
import { playWordOrSentence } from '../../utils/audio';
import {
  Brain,
  Flame,
  Play,
  RotateCcw,
  Shield,
  SkipForward,
  Snail,
  Snowflake,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';

interface QuickChallengePanelProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  personalBests: PersonalBests;
  seenChallengeIds: string[];
  onAwardIdempotent: (claimId: string, coins: number, xp: number, source: string) => Promise<boolean>;
  onSaveChallengeHistory: (entry: Omit<ChallengeHistoryEntry, 'userId'>) => void;
  onUpdatePersonalBests: (patch: Partial<PersonalBests>) => void;
  onAddToMistakeDeck: (
    card: Omit<SpacedFlashcardItem, 'id' | 'masteryLevel' | 'nextReviewTime' | 'mistakeCount'>
  ) => void;
}

export const QuickChallengePanel: React.FC<QuickChallengePanelProps> = ({
  uiLang,
  targetLang: defaultLang,
  selectedVoice,
  personalBests,
  seenChallengeIds,
  onAwardIdempotent,
  onSaveChallengeHistory,
  onUpdatePersonalBests,
  onAddToMistakeDeck,
}) => {
  const [sprintLang, setSprintLang] = useState<TargetLanguage>(defaultLang);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'summary' | 'abandoned'>('ready');
  const [newBestAchieved, setNewBestAchieved] = useState(false);
  const [runSeed, setRunSeed] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(60);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [answeredCount, setAnsweredCount] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);
  const [currentTier, setCurrentTier] = useState<CefrLevel>('A1');

  const [questions, setQuestions] = useState<GeneratedChallengeQuestion[]>([]);
  const [qIdx, setQIdx] = useState<number>(0);
  const [hiddenOptions, setHiddenOptions] = useState<string[]>([]);
  const [used5050, setUsed5050] = useState(false);
  const [usedSkip, setUsedSkip] = useState(false);
  const [usedFreeze, setUsedFreeze] = useState(false);
  const [mistakes, setMistakes] = useState<Array<{ q: GeneratedChallengeQuestion; chosen: string }>>([]);
  const [rewardBanner, setRewardBanner] = useState<string | null>(null);
  const [sprintBoard, setSprintBoard] = useState<LeaderboardEntry[]>([]);

  const endedRef = useRef(false);
  const scoreRef = useRef(0);
  const correctRef = useRef(0);
  const answeredRef = useRef(0);

  useEffect(() => {
    fetchWeeklyLeaderboard(30)
      .then((list) =>
        setSprintBoard(
          list
            .filter((e) => (e.quickChallengeBest || 0) > 0)
            .sort((a, b) => (b.quickChallengeBest || 0) - (a.quickChallengeBest || 0))
            .slice(0, 10)
        )
      )
      .catch(() => {});
  }, [phase]);

  const finishSprint = async (seedVal: number) => {
    if (endedRef.current) return;
    endedRef.current = true;
    setPhase('summary');

    const finalScore = scoreRef.current;
    const finalCorrect = correctRef.current;
    const finalAnswered = answeredRef.current;
    const previousBest = personalBests.quickChallengeBest || 0;
    const isNewBest = finalScore > 0 && finalScore > previousBest;
    setNewBestAchieved(isNewBest);

    if (isNewBest) {
      onUpdatePersonalBests({
        quickChallengeBest: finalScore,
        challengesCompleted: (personalBests.challengesCompleted || 0) + 1,
      });
    } else {
      onUpdatePersonalBests({
        challengesCompleted: (personalBests.challengesCompleted || 0) + 1,
      });
    }

    const earnedCoins = finalCorrect > 0 ? Math.min(35, Math.round(finalCorrect * 2 + finalScore / 35)) : 0;
    const earnedXp = finalCorrect > 0 ? Math.min(90, finalCorrect * 5 + 10) : 5;
    const claimId = `quick_sprint_${seedVal}`;

    const granted = await onAwardIdempotent(claimId, earnedCoins, earnedXp, 'quick_sprint');
    if (granted) {
      setRewardBanner(`+${earnedCoins} Coins · +${earnedXp} XP`);
    }

    onSaveChallengeHistory({
      id: `hist_${claimId}`,
      mode: 'quick_sprint_60s',
      targetLanguage: sprintLang,
      cefrLevel: 'ALL',
      score: finalScore,
      correctCount: finalCorrect,
      totalQuestions: finalAnswered,
      durationMs: 60000,
      coinsEarned: granted ? earnedCoins : 0,
      xpEarned: granted ? earnedXp : 0,
      timestamp: Date.now(),
    });
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finishSprint(runSeed);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [phase, runSeed]);

  const startSprint = () => {
    const seed = Date.now() ^ Math.floor(Math.random() * 88888);
    endedRef.current = false;
    scoreRef.current = 0;
    correctRef.current = 0;
    answeredRef.current = 0;

    // Build adaptive tiered pool (A1 -> A2 -> B1 -> B2 -> C1)
    const tierA = generateChallengeSet({
      seed,
      targetLang: sprintLang,
      uiLang,
      cefr: 'A1',
      count: 10,
      allowedTypes: ['meaning_choice', 'reverse_meaning', 'listening_choice', 'picture_matching', 'true_false'],
      seenIds: seenChallengeIds,
    });
    const tierB = generateChallengeSet({
      seed: seed + 17,
      targetLang: sprintLang,
      uiLang,
      cefr: 'A2',
      count: 10,
      allowedTypes: ['meaning_choice', 'fill_gap', 'synonym_antonym', 'listening_choice'],
      seenIds: seenChallengeIds,
    });
    const tierC = generateChallengeSet({
      seed: seed + 33,
      targetLang: sprintLang,
      uiLang,
      cefr: 'all',
      count: 25,
      allowedTypes: ['meaning_choice', 'reverse_meaning', 'fill_gap', 'synonym_antonym', 'verb_form', 'true_false'],
      seenIds: seenChallengeIds,
    });

    setRunSeed(seed);
    setQuestions([...tierA, ...tierB, ...tierC]);
    setQIdx(0);
    setTimeLeft(60);
    setScore(0);
    setCombo(0);
    setAnsweredCount(0);
    setCorrectCount(0);
    setCurrentTier('A1');
    setHiddenOptions([]);
    setUsed5050(false);
    setUsedSkip(false);
    setUsedFreeze(false);
    setMistakes([]);
    setRewardBanner(null);
    setNewBestAchieved(false);
    setPhase('playing');
  };

  const handleExitSprintEarly = () => {
    endedRef.current = true;
    setPhase('abandoned');
  };

  const multiplierForCombo = (c: number) => {
    if (c >= 6) return 3;
    if (c >= 4) return 2;
    if (c >= 2) return 1.5;
    return 1;
  };

  const advanceQuestion = (prevCombo: number) => {
    setHiddenOptions([]);
    if (prevCombo >= 10) setCurrentTier('B2');
    else if (prevCombo >= 5) setCurrentTier('B1');
    else if (prevCombo >= 2) setCurrentTier('A2');

    if (qIdx + 1 >= questions.length) {
      finishSprint(runSeed);
    } else {
      const nextI = qIdx + 1;
      setQIdx(nextI);
      const nq = questions[nextI];
      if (nq?.type === 'listening_choice') {
        playWordOrSentence(nq.audioText || nq.targetWord, sprintLang, 1.0, selectedVoice);
      }
    }
  };

  const handlePickOption = (opt: string) => {
    const cur = questions[qIdx];
    if (!cur || phase !== 'playing') return;

    answeredRef.current += 1;
    setAnsweredCount(answeredRef.current);

    const isOk = opt.trim().toLowerCase() === cur.correctAnswer.trim().toLowerCase();
    if (isOk) {
      const nextCombo = combo + 1;
      const mult = multiplierForCombo(nextCombo);
      const gained = Math.round(10 * mult);
      setCombo(nextCombo);
      correctRef.current += 1;
      setCorrectCount(correctRef.current);
      scoreRef.current += gained;
      setScore(scoreRef.current);
      advanceQuestion(nextCombo);
    } else {
      setCombo(0);
      setMistakes((prev) => [...prev, { q: cur, chosen: opt }]);
      onAddToMistakeDeck({
        word: cur.targetWord,
        phonetic: cur.entry.phonetic,
        translationKu: cur.entry.translations.ku,
        translationBadini: cur.entry.translations.badini,
        translationAr: cur.entry.translations.ar,
        translationEn: cur.entry.translations.en,
        sampleSentence: cur.exampleSentence,
        language: sprintLang,
        lastScore: 40,
      });
      advanceQuestion(0);
    }
  };

  const handleUse5050 = () => {
    const cur = questions[qIdx];
    if (used5050 || !cur?.options || cur.options.length < 4) return;
    const wrong = cur.options.filter((o) => o !== cur.correctAnswer).slice(0, 2);
    setHiddenOptions(wrong);
    setUsed5050(true);
  };

  const handleUseSkip = () => {
    if (usedSkip) return;
    setUsedSkip(true);
    advanceQuestion(combo);
  };

  const handleUseFreeze = () => {
    if (usedFreeze) return;
    setUsedFreeze(true);
    setTimeLeft((t) => Math.min(90, t + 5));
  };

  if (phase === 'ready') {
    return (
      <div className="space-y-4">
        <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-11 h-11 rounded-2xl bg-[#FFD100] text-[#0B132B] flex items-center justify-center">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black">
                  {pickUi(uiLang, {
                    ku: 'تەحەدای خێرای ٦٠ چرکە',
                    badini: 'تەحەدایێ بلەز یێ ٦٠ چرکان',
                    ar: 'التحدي السريع (٦٠ ثانية)',
                    en: '60-Second Quick Challenge Sprint',
                  })}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {pickUi(uiLang, {
                    ku: `باشترین تۆمارت: ${personalBests.quickChallengeBest || 0} خاڵ`,
                    badini: `باشترین ئەنجامێ تە: ${personalBests.quickChallengeBest || 0}`,
                    ar: `أفضل رقم قياسي لك: ${personalBests.quickChallengeBest || 0} نقطة`,
                    en: `Your Personal Best: ${personalBests.quickChallengeBest || 0} pts`,
                  })}
                </p>
              </div>
            </div>

            <select
              value={sprintLang}
              onChange={(e) => setSprintLang(e.target.value as TargetLanguage)}
              className="min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-xs font-bold"
            >
              {LEARNING_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.names[uiLang]})
                </option>
              ))}
            </select>
          </div>

          {/* Transparent Scoring Formula Card */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
            <p className="font-black text-[#009739] dark:text-[#FFD100]">
              {pickUi(uiLang, {
                ku: 'یاسای خاڵدانان و یارمەتییەکان:',
                badini: 'یاسایا خاڵدانێ و هاریکاریان:',
                ar: 'معادلة النقاط والمساعدات:',
                en: 'Transparent Scoring & Lifelines:',
              })}
            </p>
            <p className="font-semibold">
              {pickUi(uiLang, {
                ku: '• هەر وەڵامێکی ڕاست = +١٠ خاڵ × کۆمبۆ (٢+ = ١.٥×، ٤+ = ٢×، ٦+ = ٣×). ئاست خۆکارانە بەرز دەبێتەوە.',
                badini: '• هەر بەرسڤەکا راست = +١٠ خاڵ × کۆمبۆ هەتا ٣×.',
                ar: '• كل إجابة صحيحة = +١٠ نقاط × مضاعف التتابع (حتى 3x)، مع تدرّج تلقائي للصعوبة.',
                en: '• Base +10 pts × Combo Multiplier (2+ streak = 1.5×, 4+ = 2×, 6+ = 3×). Adaptive difficulty steps up with streaks.',
              })}
            </p>
            <p className="text-slate-500 dark:text-slate-400">
              {pickUi(uiLang, {
                ku: '• ٣ یارمەتی تەنها یەک جار لە هەر گەڕێکدا: ٥٠/٥٠ · تێپەڕاندن · +٥ چرکە بەستن.',
                badini: '• ٣ هاریکاری ب تنێ ئێک جار د هەر گەڕەکێ دا: ٥٠/٥٠ · دەربازکرن · +٥ چرکە.',
                ar: '• ٣ وسائل مساعدة لمرة واحدة لكل جولة: حذف إجابتين (50/50)، تخطي، تجميد الوقت (+٥ ثوانٍ).',
                en: '• 3 one-time lifelines per run: 50/50 · Skip · +5s Freeze.',
              })}
            </p>
          </div>

          <button
            type="button"
            onClick={startSprint}
            className="w-full min-h-[50px] rounded-2xl bg-[#009739] hover:bg-emerald-700 text-white text-sm sm:text-base font-black flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5" />
            <span>{pickUi(uiLang, { ku: 'دەستپێکردنی ٦٠ چرکە', badini: 'دەستپێکرنا ٦٠ چرکان', ar: 'ابدأ سباق الـ ٦٠ ثانية', en: 'Start 60-Second Sprint' })}</span>
          </button>
        </div>

        {/* Real Sprint Leaderboard (No Bots) */}
        <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-black flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#FFD100]" />
            <span>
              {pickUi(uiLang, {
                ku: 'باشترین خاڵەکانی تەحەدای خێرا (فێرخوازە ڕاستەقینەکان)',
                badini: 'باشترین خاڵێن تەحەدایێ بلەز',
                ar: 'قائمة أبطال التحدي السريع (متعلمون حقيقيون)',
                en: 'Real Sprint Leaderboard',
              })}
            </span>
          </h3>
          {sprintBoard.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {pickUi(uiLang, {
                ku: 'هێشتا کەس تۆماری نەکردووە — یەکەم تۆمار بنووسە!',
                badini: 'هێشتا چ تۆمار نینن — یێ ئێکێ بە!',
                ar: 'لا توجد نتائج مسجلة بعد — كن أول من يسجل نتيجة!',
                en: 'No sprint scores recorded yet — set the first record!',
              })}
            </p>
          ) : (
            <div className="space-y-1.5 text-xs">
              {sprintBoard.map((entry, idx) => (
                <div
                  key={entry.userId}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2 font-bold">
                    <span className="w-6 h-6 rounded-lg bg-[#FFD100]/25 text-amber-800 dark:text-[#FFD100] flex items-center justify-center font-black">
                      {idx + 1}
                    </span>
                    <span>{entry.displayName}</span>
                  </div>
                  <span className="font-black text-[#009739] dark:text-[#FFD100] tabular-nums">
                    {entry.quickChallengeBest} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (phase === 'playing') {
    const cur = questions[qIdx];
    const mult = multiplierForCombo(combo);
    if (!cur) return null;

    return (
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between text-xs font-black">
          <span>
            {pickUi(uiLang, {
              ku: 'تەحەدای ٦٠ چرکە',
              badini: 'تەحەدایێ ٦٠ چرکان',
              ar: 'التحدي السريع (٦٠ ثانية)',
              en: '60-Second Sprint',
            })}
          </span>
          <button
            type="button"
            onClick={handleExitSprintEarly}
            className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
          >
            {pickUi(uiLang, { ku: 'دەرچوون پێش کۆتایی', badini: 'دەرکەفتن', ar: 'إنهاء مبكر', en: 'End Early' })}
          </button>
        </div>

        {/* Live HUD */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className={`p-2.5 rounded-2xl border ${timeLeft <= 10 ? 'bg-rose-50 dark:bg-rose-950/40 border-[#ED2024] text-[#ED2024]' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
            <span className="text-[10px] font-bold block">{pickUi(uiLang, { ku: 'کات', badini: 'دەم', ar: 'الوقت', en: 'Time' })}</span>
            <span className="text-lg font-black tabular-nums">{timeLeft}s</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold text-slate-500 block">{pickUi(uiLang, { ku: 'خاڵ', badini: 'خاڵ', ar: 'النقاط', en: 'Score' })}</span>
            <span className="text-lg font-black text-[#009739] dark:text-[#FFD100] tabular-nums">{score}</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] font-bold text-slate-500 block">Combo ({currentTier})</span>
            <span className="text-lg font-black text-amber-600 dark:text-[#FFD100] flex items-center justify-center gap-1">
              <Flame className="w-4 h-4" /> {mult}x
            </span>
          </div>
        </div>

        {/* Lifelines Bar */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            disabled={used5050 || !cur.options || cur.options.length < 4}
            onClick={handleUse5050}
            className="min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-35"
          >
            <Shield className="w-3.5 h-3.5 text-sky-500" />
            <span>50/50</span>
          </button>
          <button
            type="button"
            disabled={usedSkip}
            onClick={handleUseSkip}
            className="min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-35"
          >
            <SkipForward className="w-3.5 h-3.5 text-amber-500" />
            <span>{pickUi(uiLang, { ku: 'تێپەڕ', badini: 'دەرباز', ar: 'تخطي', en: 'Skip' })}</span>
          </button>
          <button
            type="button"
            disabled={usedFreeze}
            onClick={handleUseFreeze}
            className="min-h-[40px] rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-35"
          >
            <Snowflake className="w-3.5 h-3.5 text-cyan-500" />
            <span>+5s</span>
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
          <span className="text-xs font-black text-[#009739] dark:text-[#FFD100]">{cur.promptLabel}</span>
          <p className="text-lg sm:text-xl font-black wrap-safe">
            {cur.type === 'listening_choice' ? cur.promptMain : cur.promptMain}
          </p>
          {cur.audioText && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playWordOrSentence(cur.audioText || cur.targetWord, sprintLang, 1.0, selectedVoice)}
                className="px-3 py-1 rounded-xl bg-[#009739] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{pickUi(uiLang, { ku: 'بیستن', badini: 'گوهلێبوون', ar: 'استماع', en: 'Listen' })}</span>
              </button>
              <button
                type="button"
                onClick={() => playWordOrSentence(cur.audioText || cur.targetWord, sprintLang, 0.65, selectedVoice)}
                className="px-3 py-1 rounded-xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Snail className="w-3.5 h-3.5" />
                <span>Slow</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(cur.options || []).map((opt) => {
            const removed = hiddenOptions.includes(opt);
            return (
              <button
                key={opt}
                type="button"
                disabled={removed}
                onClick={() => handlePickOption(opt)}
                className={`min-h-[50px] p-3.5 rounded-2xl border-2 text-start text-sm font-bold wrap-safe transition ${
                  removed
                    ? 'opacity-20 bg-slate-200 dark:bg-slate-800 border-transparent'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-[#009739] cursor-pointer'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (phase === 'abandoned') {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-amber-300 dark:border-amber-500/40 p-6 text-center space-y-4">
        <Zap className="w-10 h-10 text-amber-500 mx-auto" />
        <h3 className="text-lg font-black">
          {pickUi(uiLang, {
            ku: 'تەحەداکە پێش تەواوبوون داخرا',
            badini: 'تەحەدا بەری تەمامبوونێ هاتە گرتن',
            ar: 'تم إنهاء التحدي قبل إكمال الـ ٦٠ ثانية',
            en: 'Sprint Ended Early (Incomplete Session)',
          })}
        </h3>
        <p className="text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto">
          {pickUi(uiLang, {
            ku: `گەڕە ناتەواوەکان بۆ باشترین تۆمار (${personalBests.quickChallengeBest || 0} خاڵ) هەژمار ناکرێن. گەڕێکی تەواوی ٦٠ چرکە ئەنجام بدە بۆ تۆمارکردن.`,
            badini: `گەڕێن نەتەمامکری بۆ باشترین ئەنجامی (${personalBests.quickChallengeBest || 0}) ناهێنە هەژمارتن.`,
            ar: `الجولات غير المكتملة لا تُحتسب في الرقم القياسي (${personalBests.quickChallengeBest || 0} نقطة). أكمل جولة ٦٠ ثانية كاملة لتسجيل رقم جديد.`,
            en: `Incomplete runs are not counted toward Personal Best (remains ${personalBests.quickChallengeBest || 0} pts). Complete a full 60s sprint with at least 1 correct answer to set a record.`,
          })}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={startSprint}
            className="min-h-[44px] px-5 rounded-2xl bg-[#009739] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'دەستپێکردنەوە', badini: 'دووبارە دەستپێکرن', ar: 'ابدأ من جديد', en: 'Try Full Sprint' })}</span>
          </button>
          <button
            type="button"
            onClick={() => setPhase('ready')}
            className="min-h-[44px] px-5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-black cursor-pointer"
          >
            {pickUi(uiLang, { ku: 'گەڕانەوە', badini: 'زڤرین', ar: 'عودة', en: 'Back' })}
          </button>
        </div>
      </div>
    );
  }

  // Summary with Mistake Review
  return (
    <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-5">
      <div className="text-center space-y-2">
        <Trophy className="w-11 h-11 text-[#FFD100] mx-auto" />
        <h3 className="text-xl font-black">
          {pickUi(uiLang, { ku: 'تەحەدای ٦٠ چرکە تەواو بوو!', badini: 'تەحەدایێ ٦٠ چرکان ب دوماهی هات!', ar: 'انتهى سباق الـ ٦٠ ثانية!', en: '60-Second Sprint Finished!' })}
        </h3>
        <div className="flex items-center justify-center gap-6 text-sm font-black">
          <span className="text-[#009739] dark:text-[#FFD100]">{score} pts</span>
          <span>{correctCount}/{answeredCount}</span>
        </div>
        <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
          {newBestAchieved
            ? pickUi(uiLang, {
                ku: `تۆمارێکی نوێ! باشترین تۆمارت بوو بە ${score} خاڵ.`,
                badini: `ئەنجامەکی نوی! باشترین ئەنجامێ تە بوو ${score}.`,
                ar: `رقم قياسي جديد! أفضل نتيجة لك الآن ${score} نقطة.`,
                en: `New Personal Best! Your best sprint score is now ${score} pts.`,
              })
            : score === 0
            ? pickUi(uiLang, {
                ku: `هیچ وەڵامێکی ڕاست نەبوو بۆیە باشترین تۆمار وەک ${personalBests.quickChallengeBest || 0} مایەوە.`,
                badini: `چ بەرسڤێن راست نەبوون، باشترین ئەنجام وەک ${personalBests.quickChallengeBest || 0} ما.`,
                ar: `لم تُسجل نقاط في هذه الجولة؛ بقي الرقم القياسي عند ${personalBests.quickChallengeBest || 0} نقطة.`,
                en: `0 pts scored this run, so your Personal Best remains ${personalBests.quickChallengeBest || 0} pts.`,
              })
            : pickUi(uiLang, {
                ku: `باشترین تۆمارت: ${personalBests.quickChallengeBest || 0} خاڵ.`,
                badini: `باشترین ئەنجامێ تە: ${personalBests.quickChallengeBest || 0}.`,
                ar: `أفضل رقم قياسي مسجل لك: ${personalBests.quickChallengeBest || 0} نقطة.`,
                en: `Personal Best remains ${personalBests.quickChallengeBest || 0} pts.`,
              })}
        </p>
        {rewardBanner && <p className="text-xs font-black text-[#009739] dark:text-[#FFD100]">{rewardBanner}</p>}
      </div>

      {/* End-of-Run Mistake Review */}
      {mistakes.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-xs font-black flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
            <Brain className="w-4 h-4" />
            <span>
              {pickUi(uiLang, {
                ku: `پێداچوونەوەی هەڵەکان (${mistakes.length})`,
                badini: `پێداچوونا شاشیان (${mistakes.length})`,
                ar: `مراجعة الأخطاء (${mistakes.length})`,
                en: `Mistake Review (${mistakes.length})`,
              })}
            </span>
          </h4>
          {mistakes.map((m, i) => (
            <div
              key={`${m.q.id}_${i}`}
              className="p-3 rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-xs space-y-1"
            >
              <p className="font-black">
                {m.q.targetWord} = {m.q.correctAnswer}
              </p>
              <p className="text-rose-600 dark:text-rose-400">
                {pickUi(uiLang, { ku: 'وەڵامی تۆ:', badini: 'بەرسڤا تە:', ar: 'اختيارك:', en: 'Your pick:' })} {m.chosen}
              </p>
              <p className="text-slate-600 dark:text-slate-300">{m.q.explanation}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={startSprint}
          className="min-h-[46px] px-6 rounded-2xl bg-[#009739] text-white text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{pickUi(uiLang, { ku: 'تاقیکردنەوەی دووبارە', badini: 'دووبارەکرن', ar: 'جولة جديدة', en: 'Sprint Again' })}</span>
        </button>
        <button
          type="button"
          onClick={() => setPhase('ready')}
          className="min-h-[46px] px-5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-black cursor-pointer"
        >
          {pickUi(uiLang, { ku: 'پێشەنگەکان', badini: 'پێشەنگان', ar: 'لوحة الصدارة', en: 'View Leaderboard' })}
        </button>
      </div>
    </div>
  );
};
