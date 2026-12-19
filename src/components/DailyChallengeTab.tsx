import React, { useState, useRef, useMemo } from 'react';
import {
  DailyReminderConfig,
  SavedBookmark,
  SpacedFlashcardItem,
  TargetLanguage,
  UILanguage,
} from '../types';
import { getWordOfTheDay } from '../data/speakingStages1000';
import { DAILY_MISSIONS_LIST } from '../data/learningHubData';
import { getLearningLanguageMeta, pickUi } from '../data/languages';
import { playWordOrSentence, VoiceRecorder } from '../utils/audio';
import { assessVoiceInput } from '../services/api';
import { generateChallengeSet, hashStringSeed } from '../utils/challengeEngine';
import {
  Flame,
  Volume2,
  Snail,
  Mic,
  Square,
  CalendarCheck,
  Bell,
  Trophy,
  Brain,
  Bookmark,
  Loader2,
  AlertCircle,
  CheckCircle,
  Zap,
  Sparkles,
  BookOpen,
} from 'lucide-react';

interface DailyChallengeTabProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  streakDays: number;
  dailyGoalTarget: number;
  dailyCompletedCount: number;
  weeklyChallengeProgress: number;
  dailyReminder: DailyReminderConfig;
  onUpdateReminder: (cfg: DailyReminderConfig) => void;
  mistakeDeck: SpacedFlashcardItem[];
  onReviewFlashcard: (id: string, score: number) => void;
  bookmarks: SavedBookmark[];
  onToggleBookmark: (item: SavedBookmark) => void;
  onAwardIdempotent: (claimId: string, earnedCoins: number, earnedXp: number, source: string) => Promise<boolean>;
  onInspectWord?: (word: string) => void;
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getIsoWeekKey(): string {
  const now = new Date();
  const oneJan = new Date(now.getFullYear(), 0, 1);
  const week = Math.ceil(((now.getTime() - oneJan.getTime()) / 86400000 + oneJan.getDay() + 1) / 7);
  return `${now.getFullYear()}-W${String(week).padStart(2, '0')}`;
}

export const DailyChallengeTab: React.FC<DailyChallengeTabProps> = ({
  uiLang,
  targetLang,
  selectedVoice,
  streakDays,
  dailyGoalTarget,
  dailyCompletedCount,
  weeklyChallengeProgress,
  dailyReminder,
  onUpdateReminder,
  mistakeDeck,
  onReviewFlashcard,
  bookmarks,
  onToggleBookmark,
  onAwardIdempotent,
  onInspectWord,
}) => {
  const wordOfDay = getWordOfTheDay(targetLang);
  const langMeta = getLearningLanguageMeta(targetLang);
  const todayMission = DAILY_MISSIONS_LIST[new Date().getDate() % DAILY_MISSIONS_LIST.length];
  const todayStr = getTodayIso();
  const weekStr = getIsoWeekKey();

  const [isRecording, setIsRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [missionScore, setMissionScore] = useState<number | null>(null);
  const [revealedCardIds, setRevealedCardIds] = useState<Record<string, boolean>>({});
  const recorderRef = useRef<VoiceRecorder | null>(null);

  // Interactive Daily & Weekly Quizzes (deterministic per day/week)
  const [activeQuizMode, setActiveQuizMode] = useState<'none' | 'daily' | 'weekly'>('none');
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState('');
  const [quizChecked, setQuizChecked] = useState(false);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [quizRewardText, setQuizRewardText] = useState<string | null>(null);

  const quizQuestions = useMemo(() => {
    if (activeQuizMode === 'none') return [];
    const seedStr = activeQuizMode === 'daily' ? `daily_${todayStr}_${targetLang}` : `weekly_${weekStr}_${targetLang}`;
    return generateChallengeSet({
      seed: hashStringSeed(seedStr),
      targetLang,
      uiLang,
      count: activeQuizMode === 'daily' ? 5 : 10,
      allowedTypes: ['meaning_choice', 'reverse_meaning', 'listening_choice', 'fill_gap', 'picture_matching', 'true_false'],
    });
  }, [activeQuizMode, todayStr, weekStr, targetLang, uiLang]);

  const startTimedQuiz = (mode: 'daily' | 'weekly') => {
    setActiveQuizMode(mode);
    setQuizIdx(0);
    setQuizSelected('');
    setQuizChecked(false);
    setQuizCorrect(0);
    setQuizFinished(false);
    setQuizRewardText(null);
  };

  const wordSaved = bookmarks.some(
    (b) => b.text.trim().toLowerCase() === wordOfDay.sentence.trim().toLowerCase()
  );

  const dueCards = mistakeDeck.filter((c) => c.nextReviewTime <= Date.now());
  const displayCards = dueCards.length > 0 ? dueCards : mistakeDeck;

  const handleStartMissionMic = async () => {
    setMicError(null);
    setMissionScore(null);
    try {
      const rec = new VoiceRecorder();
      await rec.start();
      recorderRef.current = rec;
      setIsRecording(true);
    } catch {
      setMicError(
        pickUi(uiLang, {
          ku: 'مۆڵەتی مایکرۆفۆن بدە بۆ تەواوکردنی ئەرکی ڕۆژانە.',
          badini: 'مۆلەتا مایکرۆفۆنی بدە بۆ تەمامکرنا ئەرکێ رۆژانە.',
          ar: 'يرجى منح إذن الميكروفون لإكمال تحدي اليوم.',
          en: 'Microphone access is required to complete the daily speaking task.',
        })
      );
    }
  };

  const handleStopMissionMic = async () => {
    if (!recorderRef.current) return;
    setIsRecording(false);
    setAnalyzing(true);
    try {
      const { base64, mimeType } = await recorderRef.current.stop();
      const res = await assessVoiceInput({
        audioBase64: base64,
        mimeType,
        targetText: wordOfDay.sentence,
        language: targetLang,
        taskType: 'pronunciation',
      });
      setMissionScore(res.overallScore);
      if (res.overallScore >= 65) {
        await onAwardIdempotent(`daily_mic_${todayStr}`, 20, 35, 'daily_mic_mission');
      }
    } catch (err: any) {
      setMicError(err?.message || 'Speech evaluation failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const dailyPct = Math.min(100, Math.round((Math.min(dailyCompletedCount, dailyGoalTarget) / Math.max(1, dailyGoalTarget)) * 100));
  const weeklyCapped = Math.min(7, weeklyChallengeProgress);
  const weeklyPct = Math.min(100, Math.round((weeklyCapped / 7) * 100));

  const curQuizQ = quizQuestions[quizIdx];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Daily Goal & Weekly Challenge (Strictly capped at 100%) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-[#ED2024] dark:text-rose-400 flex items-center gap-1.5">
              <Flame className="w-4 h-4" />
              {pickUi(uiLang, { ku: 'ئامانجی ڕۆژانە', badini: 'ئامانجا رۆژانە', ar: 'الهدف اليومي', en: 'Daily Goal' })}
            </span>
            <span className="text-sm font-black tabular-nums">
              {Math.min(dailyCompletedCount, dailyGoalTarget)} / {dailyGoalTarget} ({dailyPct}%)
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-[#009739] transition-all" style={{ width: `${dailyPct}%` }} />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {pickUi(uiLang, {
              ku: `زنجیرەی ئێستا: ${streakDays} ڕۆژ. بە تەواوکردنی مەشقی ڕاستەقینە پڕدەبێتەوە.`,
              badini: `زنجیرەیا نوکە: ${streakDays} رۆژ. ب مەشقا راستەقینە تژی دبیت.`,
              ar: `سلسلتك الحالية: ${streakDays} أيام. تكتمل عبر التدريب الفعلي فقط.`,
              en: `Active streak: ${streakDays} days. Advances only via real practice.`,
            })}
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-600 dark:text-[#FFD100] flex items-center gap-1.5">
              <Trophy className="w-4 h-4" />
              {pickUi(uiLang, { ku: 'تەحەدای هەفتانە', badini: 'تەحەدیا حەفتیانە', ar: 'التحدي الأسبوعي', en: 'Weekly Challenge' })}
            </span>
            <span className="text-sm font-black tabular-nums">{weeklyCapped} / 7 ({weeklyPct}%)</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-[#FFD100] transition-all" style={{ width: `${weeklyPct}%` }} />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {pickUi(uiLang, {
              ku: '٧ وانەی ڕۆژانە تەواو بکە لەم هەفتەیەدا',
              badini: '٧ وانێن رۆژانە د ئەڤێ حەفتیێ دا تەمام بکە',
              ar: 'أكمل ٧ جلسات تدريبية خلال هذا الأسبوع',
              en: 'Complete 7 real practice sessions this week',
            })}
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
              <Bell className="w-4 h-4" />
              {pickUi(uiLang, { ku: 'بیرخستنەوەی ڕۆژانە', badini: 'بیرا ئینانا رۆژانە', ar: 'التنبيه اليومي', en: 'Daily Reminder' })}
            </span>
            <button
              type="button"
              onClick={() => onUpdateReminder({ ...dailyReminder, enabled: !dailyReminder.enabled })}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-black cursor-pointer ${
                dailyReminder.enabled
                  ? 'bg-[#009739] text-white'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {dailyReminder.enabled
                ? pickUi(uiLang, { ku: 'چالاک', badini: 'چالاک', ar: 'مفعل', en: 'Active' })
                : pickUi(uiLang, { ku: 'ناچالاک', badini: 'نەچالاک', ar: 'معطل', en: 'Off' })}
            </button>
          </div>
          <input
            type="time"
            value={dailyReminder.timeHHMM}
            onChange={(e) => onUpdateReminder({ ...dailyReminder, timeHHMM: e.target.value })}
            className="w-full h-9 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-xs font-bold"
          />
        </div>
      </div>

      {/* Generated Daily & Weekly Challenge Missions */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#FFD100]" />
            <h2 className="text-base sm:text-lg font-black">
              {pickUi(uiLang, {
                ku: 'تاقیکردنەوەی ڕۆژانە و هەفتانە',
                badini: 'تاقیکرنا رۆژانە و حەفتیانە',
                ar: 'مهمة التحدي اليومي والأسبوعي',
                en: 'Interactive Daily & Weekly Quizzes',
              })}
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => startTimedQuiz('daily')}
              className="min-h-[42px] px-4 rounded-xl bg-[#009739] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{pickUi(uiLang, { ku: 'تەحەدای ڕۆژانە (٥ پرسیار)', badini: 'تەحەدایێ رۆژانە (٥)', ar: 'اختبار اليوم (٥ أسئلة)', en: 'Daily 5-Question Quiz' })}</span>
            </button>
            <button
              type="button"
              onClick={() => startTimedQuiz('weekly')}
              className="min-h-[42px] px-4 rounded-xl bg-[#FFD100] text-[#0B132B] text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
              <span>{pickUi(uiLang, { ku: 'ماراسۆنی هەفتانە (١٠ پرسیار)', badini: 'ماراسۆنا حەفتیێ (١٠)', ar: 'اختبار الأسبوع (١٠ أسئلة)', en: 'Weekly 10-Question Sprint' })}</span>
            </button>
          </div>
        </div>

        {activeQuizMode !== 'none' && !quizFinished && curQuizQ && (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between text-xs font-black text-[#009739] dark:text-[#FFD100]">
              <span>
                {activeQuizMode === 'daily' ? `Daily (${todayStr})` : `Weekly (${weekStr})`} · {quizIdx + 1}/{quizQuestions.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveQuizMode('none')}
                className="text-slate-500 cursor-pointer"
              >
                {pickUi(uiLang, { ku: 'داخستن', badini: 'گرتن', ar: 'إغلاق', en: 'Close' })}
              </button>
            </div>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">{curQuizQ.promptLabel}</p>
            <p className="text-base sm:text-lg font-black wrap-safe">
              {curQuizQ.type === 'listening_choice' && !quizChecked ? curQuizQ.promptMain : curQuizQ.promptMain}
            </p>
            {curQuizQ.audioText && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => playWordOrSentence(curQuizQ.audioText || curQuizQ.targetWord, targetLang, 1.0, selectedVoice)}
                  className="px-3 py-1 rounded-xl bg-[#009739] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{pickUi(uiLang, { ku: 'بیستن', badini: 'گوهلێبوون', ar: 'استماع', en: 'Listen' })}</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(curQuizQ.options || []).map((opt) => {
                const picked = quizSelected === opt;
                const corr = opt === curQuizQ.correctAnswer;
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={quizChecked}
                    onClick={() => setQuizSelected(opt)}
                    className={`p-3 rounded-xl border-2 text-start text-xs sm:text-sm font-bold cursor-pointer ${
                      quizChecked
                        ? corr
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 border-[#009739]'
                          : picked
                          ? 'bg-rose-50 dark:bg-rose-950/40 border-[#ED2024]'
                          : 'border-slate-200 dark:border-slate-700'
                        : picked
                        ? 'bg-amber-50 dark:bg-amber-500/20 border-[#FFD100]'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {quizChecked && (
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{curQuizQ.explanation}</p>
            )}

            <div className="flex justify-end">
              {!quizChecked ? (
                <button
                  type="button"
                  disabled={!quizSelected}
                  onClick={() => {
                    setQuizChecked(true);
                    if (quizSelected.trim().toLowerCase() === curQuizQ.correctAnswer.trim().toLowerCase()) {
                      setQuizCorrect((c) => c + 1);
                    }
                  }}
                  className="px-5 py-2 rounded-xl bg-[#0F172A] dark:bg-[#FFD100] text-white dark:text-[#0B132B] text-xs font-black cursor-pointer disabled:opacity-40"
                >
                  {pickUi(uiLang, { ku: 'پشکنین', badini: 'پشکنین', ar: 'تحقق', en: 'Check' })}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    if (quizIdx + 1 < quizQuestions.length) {
                      setQuizIdx((i) => i + 1);
                      setQuizSelected('');
                      setQuizChecked(false);
                    } else {
                      setQuizFinished(true);
                      const isWeekly = activeQuizMode === 'weekly';
                      const claimId = isWeekly ? `weekly_quiz_${weekStr}` : `daily_quiz_${todayStr}`;
                      const coinsEarned = isWeekly ? Math.max(10, quizCorrect * 3) : Math.max(8, quizCorrect * 3);
                      const xpEarned = isWeekly ? quizCorrect * 6 + 15 : quizCorrect * 5 + 10;
                      const ok = await onAwardIdempotent(claimId, coinsEarned, xpEarned, `${activeQuizMode}_quiz`);
                      setQuizRewardText(
                        ok
                          ? `+${coinsEarned} Coins · +${xpEarned} XP`
                          : pickUi(uiLang, {
                              ku: 'پاداشت پێشتر بۆ ئەم ئەرکە تۆمارکراوە.',
                              badini: 'خەلات بەرێ بۆ ئەڤێ ئەرکێ هاتیە وەرگرتن.',
                              ar: 'تم استلام مكافأة هذه المهمة مسبقاً لهذا اليوم/الأسبوع.',
                              en: 'Reward already claimed for this period.',
                            })
                      );
                    }
                  }}
                  className="px-5 py-2 rounded-xl bg-[#009739] text-white text-xs font-black cursor-pointer"
                >
                  {quizIdx + 1 >= quizQuestions.length
                    ? pickUi(uiLang, { ku: 'تەواوکردن', badini: 'تەمامکرن', ar: 'إنهاء', en: 'Finish' })
                    : pickUi(uiLang, { ku: 'داهاتوو', badini: 'داهاتی', ar: 'التالي', en: 'Next' })}
                </button>
              )}
            </div>
          </div>
        )}

        {activeQuizMode !== 'none' && quizFinished && (
          <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-[#009739] text-center space-y-2 text-xs font-black">
            <p className="text-base">
              {quizCorrect} / {quizQuestions.length}
            </p>
            {quizRewardText && <p className="text-[#009739] dark:text-[#FFD100]">{quizRewardText}</p>}
            <button
              type="button"
              onClick={() => setActiveQuizMode('none')}
              className="px-4 py-2 rounded-xl bg-[#009739] text-white cursor-pointer"
            >
              {pickUi(uiLang, { ku: 'باشە', badini: 'باشە', ar: 'حسناً', en: 'Done' })}
            </button>
          </div>
        )}
      </div>

      {/* Word of the Day + Verified Daily Mic Practice */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-black text-[#009739] dark:text-[#FFD100]">
            <CalendarCheck className="w-4 h-4" />
            <span>
              {pickUi(uiLang, { ku: 'وشە و ڕستەی ئەمڕۆ', badini: 'پەیڤ و رستا ئەڤرۆ', ar: 'كلمة وعبارة اليوم', en: 'Word of the Day' })} · {wordOfDay.cefr}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {onInspectWord && (
              <button
                type="button"
                onClick={() => onInspectWord(wordOfDay.sentence)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#009739]" />
                <span>{pickUi(uiLang, { ku: 'فەرهەنگ', badini: 'فەرهەنگ', ar: 'في القاموس', en: 'Dictionary' })}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onToggleBookmark({
                  id: `bm_wotd_${wordOfDay.id}_${targetLang}`,
                  text: wordOfDay.sentence,
                  translation: pickUi(uiLang, wordOfDay.meaning),
                  language: targetLang,
                  category: wordOfDay.category,
                  timestamp: Date.now(),
                })
              }
              className={`p-2 rounded-xl border cursor-pointer ${wordSaved ? 'text-amber-500 border-amber-400' : 'text-slate-400 border-slate-200 dark:border-slate-700'}`}
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>

        <p dir={langMeta.isRTL ? 'rtl' : 'ltr'} className="text-xl sm:text-2xl font-black wrap-safe">
          {wordOfDay.sentence}
        </p>
        <p className="text-sm text-slate-600 dark:text-slate-300 wrap-safe">
          {pickUi(uiLang, wordOfDay.meaning)}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => playWordOrSentence(wordOfDay.sentence, targetLang, 1.0, selectedVoice)}
            className="px-3.5 py-2 rounded-xl bg-[#009739] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'ئاسایی', badini: 'ئاسایی', ar: 'عادي', en: 'Play' })}</span>
          </button>
          <button
            type="button"
            onClick={() => playWordOrSentence(wordOfDay.sentence, targetLang, 0.65, selectedVoice)}
            className="px-3.5 py-2 rounded-xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Snail className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'هێواش', badini: 'هێدی', ar: 'بطيء', en: 'Slow Clear' })}</span>
          </button>

          {!isRecording ? (
            <button
              type="button"
              disabled={analyzing}
              onClick={handleStartMissionMic}
              className="px-4 py-2 rounded-xl bg-[#0F172A] dark:bg-[#FFD100] text-white dark:text-[#0B132B] text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
              <span>
                {analyzing
                  ? pickUi(uiLang, { ku: 'هەڵسەنگاندن...', badini: 'هەلسەنگاندن...', ar: 'جارٍ التقييم...', en: 'Scoring...' })
                  : pickUi(uiLang, { ku: 'ئەنجامدانی تەحەدای ئەمڕۆ بە مایکرۆفۆن', badini: 'ئەنجامدانا تەحەدیا ئەڤرۆ ب مایکرۆفۆنی', ar: 'تحدث الآن لإكمال تحدي اليوم', en: 'Speak to Complete Daily Challenge' })}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStopMissionMic}
              className="px-4 py-2 rounded-xl bg-[#ED2024] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Square className="w-4 h-4" />
              <span>{pickUi(uiLang, { ku: 'وەستان و پشکنین', badini: 'راوەستاندن', ar: 'إيقاف وتقييم', en: 'Stop & Grade' })}</span>
            </button>
          )}
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          {pickUi(uiLang, { ku: todayMission.titleKu, badini: todayMission.titleKu, ar: todayMission.titleAr, en: todayMission.titleEn })}
        </p>

        {micError && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{micError}</span>
          </div>
        )}

        {missionScore !== null && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 text-xs font-bold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-[#009739]" />
            <span>
              {pickUi(uiLang, {
                ku: `نمرەی مەشقی ئەمڕۆ: ${missionScore}٪`,
                badini: `نمرەیا مەشقا ئەڤرۆ: ${missionScore}٪`,
                ar: `درجة تدريب اليوم: ${missionScore}%`,
                en: `Today's Practice Score: ${missionScore}%`,
              })}
            </span>
          </div>
        )}
      </div>

      {/* Smart Spaced-Repetition Review of Wrong Words */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-[#009739]" />
            <div>
              <h2 className="text-base sm:text-lg font-black">
                {pickUi(uiLang, {
                  ku: 'پێداچوونەوەی زیرەکی وشە هەڵەکان',
                  badini: 'پێداچوونا زیرەک یا پەیڤێن خەلەت',
                  ar: 'المراجعة الذكية المتباعدة للأخطاء',
                  en: 'Smart Spaced-Repetition Review',
                })}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pickUi(uiLang, {
                  ku: 'ئەو وشانەی لە تاقیکردنەوەکان یان یارییەکاندا لاواز بوون لێرەدا دووبارە دەکرێنەوە.',
                  badini: 'ئەو پەیڤێن د ئەزموونان دا لاواز بوون ل ڤێرە دووبارە دبن.',
                  ar: 'الكلمات التي أخطأت فيها أثناء التمارين أو الألعاب تظهر هنا للمراجعة.',
                  en: 'Words you missed in voice tests, games, or added from the dictionary appear here.',
                })}
              </p>
            </div>
          </div>
          <span className="text-xs font-black text-amber-600 dark:text-[#FFD100]">
            {dueCards.length} {pickUi(uiLang, { ku: 'ئامادە', badini: 'ئامادە', ar: 'مستحق الآن', en: 'due now' })}
          </span>
        </div>

        {displayCards.length === 0 ? (
          <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center text-xs text-slate-500 dark:text-slate-400">
            {pickUi(uiLang, {
              ku: 'هێشتا هیچ وشەیەکی هەڵەت تۆمار نەبووە.',
              badini: 'هێشتا چ پەیڤێن خەلەت تۆمار نەبووینە.',
              ar: 'لا توجد كلمات مراجعة بعد. ستضاف تلقائياً عند الأخطاء أو من القاموس.',
              en: 'No missed words yet. Missed words from voice exams, games, or dictionary additions appear here.',
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {displayCards.map((card) => {
              const revealed = !!revealedCardIds[card.id];
              return (
                <div
                  key={card.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[#009739] dark:text-[#FFD100]">
                      {pickUi(uiLang, { ku: 'شارەزایی:', badini: 'شارەزایی:', ar: 'الإتقان:', en: 'Mastery:' })} {card.masteryLevel}/4
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => playWordOrSentence(card.word, card.language, 1.0, selectedVoice)}
                        className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#009739]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => playWordOrSentence(card.word, card.language, 0.65, selectedVoice)}
                        className="p-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        <Snail className="w-3.5 h-3.5 text-amber-500" />
                      </button>
                    </div>
                  </div>

                  <p className="text-lg font-black">{card.word}</p>

                  {revealed ? (
                    <div className="space-y-2 pt-1 border-t border-slate-200 dark:border-slate-800">
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        {uiLang === 'ar'
                          ? card.translationAr
                          : uiLang === 'badini'
                          ? card.translationBadini || card.translationKu
                          : uiLang === 'en'
                          ? card.translationEn
                          : card.translationKu}
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => onReviewFlashcard(card.id, 50)}
                          className="flex-1 py-1.5 rounded-xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] text-xs font-bold cursor-pointer"
                        >
                          {pickUi(uiLang, { ku: 'دووبارە نیشان بدە', badini: 'دووبارە نیشان بدە', ar: 'مراجعة مجدداً', en: 'Review Again Soon' })}
                        </button>
                        <button
                          type="button"
                          onClick={() => onReviewFlashcard(card.id, 90)}
                          className="flex-1 py-1.5 rounded-xl bg-[#009739] text-white text-xs font-bold cursor-pointer"
                        >
                          {pickUi(uiLang, { ku: 'تێگەیشتم', badini: 'تێگەهشتم', ar: 'أتقنتها', en: 'Got It' })}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setRevealedCardIds((p) => ({ ...p, [card.id]: true }))}
                      className="w-full py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
                    >
                      {pickUi(uiLang, { ku: 'پیشاندانی واتا و بڕیاردان', badini: 'نیشاندانا رامانێ', ar: 'إظهار المعنى للمراجعة', en: 'Show Meaning' })}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
