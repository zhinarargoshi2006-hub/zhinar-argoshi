import React, { useState, useMemo } from 'react';
import {
  IeltsSessionRecord,
  IeltsTrack,
  IeltsUserState,
  IeltsVocabProgress,
  UILanguage,
} from '../../types';
import {
  buildIeltsWritingPrompts,
  computeOverallBand,
  IELTS_SPEAKING_PROMPTS,
  IELTS_VOCAB_DECK,
  rawToBandListening,
  rawToBandReading,
} from '../../data/ieltsBank';
import { pickUi } from '../../data/languages';
import { playWordOrSentence } from '../../utils/audio';
import {
  BarChart3,
  BookOpen,
  Calculator,
  Calendar,
  CheckCircle2,
  RefreshCw,
  Shuffle,
  Volume2,
} from 'lucide-react';

interface IeltsToolsPanelProps {
  track: IeltsTrack;
  uiLang: UILanguage;
  selectedVoice: string;
  ieltsState: IeltsUserState;
  sessions: IeltsSessionRecord[];
  onUpdateState: (patch: Partial<IeltsUserState>) => Promise<void>;
  onJumpToWriting: (promptId: string) => void;
  onJumpToSpeaking: (promptId: string) => void;
}

export const IeltsToolsPanel: React.FC<IeltsToolsPanelProps> = ({
  track,
  uiLang,
  selectedVoice,
  ieltsState,
  sessions,
  onUpdateState,
  onJumpToWriting,
  onJumpToSpeaking,
}) => {
  // Band calculator state
  const [rawL, setRawL] = useState(28);
  const [rawR, setRawR] = useState(28);
  const [bandW, setBandW] = useState(6.5);
  const [bandS, setBandS] = useState(6.5);

  const calcL = rawToBandListening(rawL);
  const calcR = rawToBandReading(rawR, track);
  const calcOverall = computeOverallBand(calcL, calcR, bandW, bandS);

  // Generators
  const writingPrompts = useMemo(() => buildIeltsWritingPrompts(track), [track]);
  const [genWriteIdx, setGenWriteIdx] = useState(0);
  const [genSpeakIdx, setGenSpeakIdx] = useState(0);

  // SRS Flashcards
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const activeCard = IELTS_VOCAB_DECK[cardIdx % IELTS_VOCAB_DECK.length];
  const cardProgress = ieltsState.vocabProgress.find((p) => p.cardId === activeCard.id);

  const handleRateCard = async (rating: 'again' | 'good' | 'easy') => {
    const prev: IeltsVocabProgress = cardProgress || {
      cardId: activeCard.id,
      masteryLevel: 0,
      nextReviewTime: Date.now(),
      wrongCount: 0,
    };
    const now = Date.now();
    const dayMs = 86400000;
    const nextMastery =
      rating === 'again'
        ? 0
        : (Math.min(4, prev.masteryLevel + (rating === 'easy' ? 2 : 1)) as 0 | 1 | 2 | 3 | 4);
    const intervalDays = rating === 'again' ? 0.1 : rating === 'good' ? nextMastery * 2 : nextMastery * 4;
    const updated: IeltsVocabProgress = {
      cardId: activeCard.id,
      masteryLevel: nextMastery,
      nextReviewTime: now + intervalDays * dayMs,
      wrongCount: rating === 'again' ? prev.wrongCount + 1 : prev.wrongCount,
    };
    const nextList = [
      ...ieltsState.vocabProgress.filter((p) => p.cardId !== activeCard.id),
      updated,
    ];
    await onUpdateState({ vocabProgress: nextList });
    setFlipped(false);
    setCardIdx((i) => (i + 1) % IELTS_VOCAB_DECK.length);
  };

  // Study plan days until chosen test date
  const planDays = useMemo(() => {
    const focusRotation = [
      pickUi(uiLang, { ku: 'گوێگرتن + وشەکان', badini: 'گوهلێبوون + پەیڤ', ar: 'استماع + مفردات', en: 'Listening + Vocab' }),
      pickUi(uiLang, { ku: 'خوێندنەوە (TFNG/Headings)', badini: 'خواندن', ar: 'قراءة + مطابقة', en: 'Reading Practice' }),
      pickUi(uiLang, { ku: 'نووسینی Task 2 + AI', badini: 'نڤیسینا Task 2', ar: 'كتابة Task 2 + AI', en: 'Writing Task 2 + AI' }),
      pickUi(uiLang, { ku: 'قسەکردنی Part 1-3', badini: 'ئاخفتنا Part 1-3', ar: 'محادثة Part 1-3', en: 'Speaking Mock' }),
      pickUi(uiLang, { ku: 'نووسینی Task 1', badini: 'نڤیسینا Task 1', ar: 'كتابة Task 1', en: 'Writing Task 1' }),
      pickUi(uiLang, { ku: 'پێداچوونەوەی هەڵەکان', badini: 'پێداچوونا شاشیان', ar: 'مراجعة الأخطاء', en: 'Error Review' }),
      pickUi(uiLang, { ku: 'تاقیکردنەوەی کاتی تەواو', badini: 'ئەزموونا تەمام', ar: 'اختبار زمني كامل', en: 'Timed Mini Mock' }),
    ];
    const start = new Date();
    const total = ieltsState.testDate
      ? Math.max(7, Math.min(14, Math.ceil((new Date(ieltsState.testDate).getTime() - start.getTime()) / 86400000)))
      : 7;
    return Array.from({ length: total }, (_, idx) => {
      const d = new Date(start.getTime() + idx * 86400000);
      const iso = d.toISOString().slice(0, 10);
      return {
        iso,
        label: `Day ${idx + 1}`,
        task: focusRotation[idx % focusRotation.length],
        done: ieltsState.completedPlanDays.includes(iso),
      };
    });
  }, [ieltsState.testDate, ieltsState.completedPlanDays, uiLang]);

  const togglePlanDay = async (iso: string) => {
    const exists = ieltsState.completedPlanDays.includes(iso);
    const next = exists
      ? ieltsState.completedPlanDays.filter((d) => d !== iso)
      : [...ieltsState.completedPlanDays, iso];
    await onUpdateState({ completedPlanDays: next });
  };

  return (
    <div className="space-y-5">
      {/* 1. Band Score Calculator */}
      <div className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white inline-flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#FFD100]" />
            {pickUi(uiLang, { ku: 'ژمێریاری نمرەی Band', badini: 'ژمێریارێ نمرێ Band', ar: 'حاسبة درجة Band', en: 'Band-Score Calculator' })}
          </h3>
          <span className="text-lg font-black text-[#009739] dark:text-[#FFD100] tabular-nums">
            Overall {calcOverall.toFixed(1)}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="space-y-1">
            <span className="font-bold text-slate-600 dark:text-slate-300">
              Listening ({rawL}/40 → {calcL.toFixed(1)})
            </span>
            <input type="range" min={0} max={40} value={rawL} onChange={(e) => setRawL(Number(e.target.value))} className="w-full accent-[#009739]" />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-slate-600 dark:text-slate-300">
              Reading {track} ({rawR}/40 → {calcR.toFixed(1)})
            </span>
            <input type="range" min={0} max={40} value={rawR} onChange={(e) => setRawR(Number(e.target.value))} className="w-full accent-[#009739]" />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-slate-600 dark:text-slate-300">
              Writing ({bandW.toFixed(1)})
            </span>
            <input type="range" min={0} max={9} step={0.5} value={bandW} onChange={(e) => setBandW(Number(e.target.value))} className="w-full accent-[#FFD100]" />
          </label>
          <label className="space-y-1">
            <span className="font-bold text-slate-600 dark:text-slate-300">
              Speaking ({bandS.toFixed(1)})
            </span>
            <input type="range" min={0} max={9} step={0.5} value={bandS} onChange={(e) => setBandS(Number(e.target.value))} className="w-full accent-[#FFD100]" />
          </label>
        </div>
      </div>

      {/* 2. Daily Study Plan */}
      <div className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white inline-flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#009739]" />
            {pickUi(uiLang, { ku: 'پلانی ڕۆژانەی خوێندن', badini: 'پلانا رۆژانە یا خواندنێ', ar: 'خطة الدراسة اليومية', en: 'Daily Study Plan' })}
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <input
              type="date"
              value={ieltsState.testDate}
              onChange={(e) => onUpdateState({ testDate: e.target.value })}
              className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />
            <select
              value={ieltsState.dailyMinutes}
              onChange={(e) => onUpdateState({ dailyMinutes: Number(e.target.value) })}
              className="px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            >
              <option value={30}>30 min/day</option>
              <option value={45}>45 min/day</option>
              <option value={60}>60 min/day</option>
              <option value={90}>90 min/day</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {planDays.map((d) => (
            <button
              key={d.iso}
              type="button"
              onClick={() => togglePlanDay(d.iso)}
              className={`text-start p-3 rounded-2xl border transition space-y-1 cursor-pointer ${
                d.done
                  ? 'bg-[#009739]/10 border-[#009739]/50 text-slate-900 dark:text-white'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-black">
                <span>{d.label} · {d.iso.slice(5)}</span>
                {d.done && <CheckCircle2 className="w-3.5 h-3.5 text-[#009739]" />}
              </div>
              <p className="text-xs font-bold">{d.task}</p>
              <p className="text-[10px] text-slate-500">{ieltsState.dailyMinutes} min</p>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Topic Generators */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-black text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <Shuffle className="w-4 h-4 text-[#009739]" />
              {pickUi(uiLang, { ku: 'دروستکەری بابەتی نووسین', badini: 'دروستکەرێ بابەتێ نڤیسینێ', ar: 'مولّد مواضيع الكتابة', en: 'Writing Topic Generator' })}
            </h4>
            <button
              type="button"
              onClick={() => setGenWriteIdx(Math.floor(Math.random() * writingPrompts.length))}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer"
              aria-label="Shuffle writing topic"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
          <p dir="ltr" className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed min-h-[48px]">
            {writingPrompts[genWriteIdx % writingPrompts.length]?.prompt}
          </p>
          <button
            type="button"
            onClick={() => onJumpToWriting(writingPrompts[genWriteIdx % writingPrompts.length].id)}
            className="w-full py-2 rounded-xl bg-[#0F172A] text-[#FFD100] text-xs font-black cursor-pointer"
          >
            {pickUi(uiLang, { ku: 'دەستپێکردن بە نووسین', badini: 'دەستپێکرن ب نڤیسینێ', ar: 'ابدأ الكتابة الآن', en: 'Practice This Topic' })}
          </button>
        </div>

        <div className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-black text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <Shuffle className="w-4 h-4 text-sky-500" />
              {pickUi(uiLang, { ku: 'دروستکەری بابەتی قسەکردن', badini: 'دروستکەرێ بابەتێ ئاخفتنێ', ar: 'مولّد مواضيع المحادثة', en: 'Speaking Topic Generator' })}
            </h4>
            <button
              type="button"
              onClick={() => setGenSpeakIdx(Math.floor(Math.random() * IELTS_SPEAKING_PROMPTS.length))}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer"
              aria-label="Shuffle speaking topic"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
          <p dir="ltr" className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed min-h-[48px]">
            {IELTS_SPEAKING_PROMPTS[genSpeakIdx % IELTS_SPEAKING_PROMPTS.length]?.part2CueCard.title}
          </p>
          <button
            type="button"
            onClick={() => onJumpToSpeaking(IELTS_SPEAKING_PROMPTS[genSpeakIdx % IELTS_SPEAKING_PROMPTS.length].id)}
            className="w-full py-2 rounded-xl bg-[#009739] text-white text-xs font-black cursor-pointer"
          >
            {pickUi(uiLang, { ku: 'دەستپێکردن بە قسەکردن', badini: 'دەستپێکرن ب ئاخفتنێ', ar: 'ابدأ المحادثة الآن', en: 'Practice This Cue Card' })}
          </button>
        </div>
      </div>

      {/* 4. Spaced-Repetition Vocabulary Flashcards */}
      <div className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white inline-flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#FFD100]" />
            {pickUi(uiLang, { ku: 'کارتی وشە بەرزەکان (SRS)', badini: 'کارتێن پەیڤان (SRS)', ar: 'بطاقات المفردات المتقدمة', en: 'High-Band Vocabulary SRS' })}
          </h3>
          <span className="text-xs font-bold text-slate-500">
            {(cardIdx % IELTS_VOCAB_DECK.length) + 1}/{IELTS_VOCAB_DECK.length} · Band {activeCard.bandTag}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="w-full min-h-[150px] p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center space-y-2 cursor-pointer"
        >
          <p dir="ltr" className="text-2xl font-black text-slate-900 dark:text-white">
            {activeCard.word}
          </p>
          <p dir="ltr" className="text-xs text-slate-500">
            {activeCard.phonetic} · {activeCard.partOfSpeech} · {activeCard.theme}
          </p>
          {flipped ? (
            <div className="pt-2 space-y-1.5 text-xs sm:text-sm">
              <p className="font-black text-[#009739] dark:text-[#FFD100]">
                {pickUi(uiLang, activeCard.meanings)}
              </p>
              <p dir="ltr" className="text-slate-600 dark:text-slate-300">{activeCard.definitionEn}</p>
              <p dir="ltr" className="italic text-slate-500 dark:text-slate-400">"{activeCard.example}"</p>
              <p dir="ltr" className="text-[11px] font-bold text-sky-600 dark:text-sky-400">
                Collocation: {activeCard.collocation}
              </p>
            </div>
          ) : (
            <p className="text-xs text-slate-400 pt-2">
              {pickUi(uiLang, { ku: 'کلیک بکە بۆ بینینی واتا', badini: 'کلیک بکە بۆ دیتنا رامانێ', ar: 'اضغط لإظهار المعنى', en: 'Tap to reveal meaning' })}
            </p>
          )}
        </button>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => playWordOrSentence(activeCard.word, 'en', 0.9, selectedVoice)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-[#009739]" />
            {pickUi(uiLang, { ku: 'گوێگرتن', badini: 'گوهلێبوون', ar: 'استماع', en: 'Listen' })}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleRateCard('again')}
              className="px-3.5 py-2 rounded-xl bg-[#ED2024]/15 text-[#ED2024] text-xs font-black cursor-pointer"
            >
              {pickUi(uiLang, { ku: 'دووبارە', badini: 'دووبارە', ar: 'إعادة', en: 'Again' })}
            </button>
            <button
              type="button"
              onClick={() => handleRateCard('good')}
              className="px-3.5 py-2 rounded-xl bg-[#009739]/15 text-[#009739] dark:text-emerald-300 text-xs font-black cursor-pointer"
            >
              {pickUi(uiLang, { ku: 'باش', badini: 'باش', ar: 'جيد', en: 'Good' })}
            </button>
            <button
              type="button"
              onClick={() => handleRateCard('easy')}
              className="px-3.5 py-2 rounded-xl bg-[#FFD100]/20 text-amber-700 dark:text-[#FFD100] text-xs font-black cursor-pointer"
            >
              {pickUi(uiLang, { ku: 'ئاسان', badini: 'ئاسان', ar: 'سهل', en: 'Easy' })}
            </button>
          </div>
        </div>
      </div>

      {/* 5. Skill Progress Bars */}
      <div className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 sm:p-5 space-y-3">
        <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white inline-flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-sky-500" />
          {pickUi(uiLang, { ku: 'پێشکەوتن بەپێی کارامەیی', badini: 'پێشڤەچوون ل دویڤ کارامەییێ', ar: 'تقدمك حسب المهارة', en: 'Skill Progress Chart' })}
        </h3>
        {sessions.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {pickUi(uiLang, {
              ku: 'هێشتا هیچ مەشقێکت تەواو نەکردووە — بە تەواوکردنی یەکەم مۆک هێڵکارییەکە پڕ دەبێتەوە.',
              badini: 'هێشتا هیچ مەشق نەهاتینە تەمامکرن.',
              ar: 'لم تكمل أي جلسة تدريبية بعد — ستظهر نتائجك الحقيقية هنا بعد أول تمرين.',
              en: 'No IELTS sessions saved yet. Complete any mock to see your real progress chart.',
            })}
          </p>
        ) : (
          <div className="space-y-2.5">
            {(['listening', 'reading', 'writing', 'speaking'] as const).map((sk) => {
              const val = ieltsState.estimatedBands[sk] || 0;
              const pct = Math.min(100, Math.round((val / 9) * 100));
              return (
                <div key={sk} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="capitalize">{sk} ({ieltsState.mockCounts[sk]})</span>
                    <span className="tabular-nums text-[#009739] dark:text-[#FFD100]">
                      {val > 0 ? `Band ${val.toFixed(1)}` : '—'}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#009739] to-[#FFD100] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
