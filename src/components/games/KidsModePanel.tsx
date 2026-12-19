import React, { useState, useRef, useEffect, useMemo } from 'react';
import { KidsProgressState, TargetLanguage, UILanguage } from '../../types';
import { getAllDictionaryEntries } from '../../data/dictionaryDatabase';
import { KIDS_LESSONS } from '../../data/richModulesData';
import { pickUi } from '../../data/languages';
import { playKidsMelodyNote, playWordOrSentence } from '../../utils/audio';
import { VectorIllustration, IllustrationOrWordBadge, getExactIllustrationKind } from '../VectorIllustrations';
import {
  Baby,
  CheckCircle2,
  Eraser,
  Music,
  PenTool,
  Shapes,
  Snail,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';

interface KidsModePanelProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  kidsProgress: KidsProgressState;
  onUpdateKidsProgress: (next: KidsProgressState) => void;
  onAwardIdempotent: (claimId: string, coins: number, xp: number, source: string) => Promise<boolean>;
}

type KidsActivity = 'cards' | 'songs' | 'tracing' | 'counting' | 'sorting';

const TRACE_LETTERS = [
  { char: 'ب', name: 'بێ / ب' },
  { char: 'چ', name: 'چێ / چ' },
  { char: 'ڕ', name: 'ڕێ قورس / ڕ' },
  { char: 'ژ', name: 'ژێ / ژ' },
  { char: 'ک', name: 'کاف / ک' },
  { char: 'گ', name: 'گاف / گ' },
  { char: 'A', name: 'Letter A' },
  { char: 'Z', name: 'Letter Z' },
  { char: 'S', name: 'Letter S' },
  { char: 'M', name: 'Letter M' },
];

const KIDS_NOTES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];

export const KidsModePanel: React.FC<KidsModePanelProps> = ({
  uiLang,
  targetLang,
  selectedVoice,
  kidsProgress,
  onUpdateKidsProgress,
  onAwardIdempotent,
}) => {
  const [ageGroup, setAgeGroup] = useState<'3-5' | '6-8' | '9-11'>('6-8');
  const [activity, setActivity] = useState<KidsActivity>('cards');

  // Interactive Counting state
  const [countTarget, setCountTarget] = useState<number>(3);
  const [countSvg, setCountSvg] = useState<'apple' | 'star'>('apple');
  const [countFeedback, setCountFeedback] = useState<'idle' | 'good' | 'try'>('idle');

  // Interactive Tracing state
  const [traceIdx, setTraceIdx] = useState(0);
  const [hasDrawn, setHasDrawn] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  // Kids Sorting state
  const [sortSeed, setSortSeed] = useState(1);
  const [pickedBucket, setPickedBucket] = useState<'food' | 'family' | 'daily'>('food');
  const [kidBucketMap, setKidBucketMap] = useState<Record<string, 'food' | 'family' | 'daily'>>({});
  const [sortDoneMsg, setSortDoneMsg] = useState<string | null>(null);

  // Pull varied illustrated cards dynamically from core dictionary (only exact 1-to-1 illustrated words!)
  const kidWordCards = useMemo(() => {
    const allIllustrated = getAllDictionaryEntries().filter((e) => getExactIllustrationKind(e) !== null);
    const filtered = allIllustrated.filter((e) => {
      if (ageGroup === '3-5') return e.cefr === 'A1' && !e.isPhrase;
      if (ageGroup === '6-8') return (e.cefr === 'A1' || e.cefr === 'A2') && !e.isPhrase;
      return e.cefr === 'A1' || e.cefr === 'A2' || e.cefr === 'B1';
    });
    const list = (filtered.length >= 12 ? filtered : allIllustrated).slice(0, 18);
    return list;
  }, [ageGroup]);

  // Setup Canvas guide when letter changes
  useEffect(() => {
    if (activity !== 'tracing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Faint dotted guide character
    ctx.save();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.font = 'bold 130px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(TRACE_LETTERS[traceIdx].char, canvas.width / 2, canvas.height / 2);
    ctx.restore();
    setHasDrawn(false);
  }, [activity, traceIdx]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    drawingRef.current = true;
    setHasDrawn(true);
    ctx.strokeStyle = '#009739';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getPointerPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const awardKidStar = async (claimId: string, updater: (prev: KidsProgressState) => KidsProgressState) => {
    const next = updater(kidsProgress);
    onUpdateKidsProgress(next);
    playKidsMelodyNote(523.25, 0.22);
    await onAwardIdempotent(`kids_${claimId}`, 4, 8, 'kids_activity');
  };

  const handleCompleteTrace = async () => {
    if (!hasDrawn) return;
    const ch = TRACE_LETTERS[traceIdx].char;
    await awardKidStar(`trace_${ch}`, (prev) => ({
      ...prev,
      stars: prev.stars + 1,
      tracedLetters: Array.from(new Set([...prev.tracedLetters, ch])),
    }));
    setTraceIdx((i) => (i + 1) % TRACE_LETTERS.length);
  };

  const handleCountingPick = async (num: number) => {
    if (num === countTarget) {
      setCountFeedback('good');
      await awardKidStar(`count_${countTarget}_${kidsProgress.countingSolved}`, (prev) => ({
        ...prev,
        stars: prev.stars + 1,
        countingSolved: prev.countingSolved + 1,
      }));
      setTimeout(() => {
        setCountFeedback('idle');
        setCountTarget(((countTarget + 2) % 9) + 1);
        setCountSvg((s) => (s === 'apple' ? 'star' : 'apple'));
      }, 900);
    } else {
      setCountFeedback('try');
      playKidsMelodyNote(261.63, 0.15);
    }
  };

  const kidSortWords = useMemo(() => {
    const pool = getAllDictionaryEntries().filter(
      (e) => ['food', 'family', 'daily'].includes(e.category) && e.cefr === 'A1'
    );
    const start = (sortSeed * 3) % Math.max(1, pool.length - 6);
    return pool.slice(start, start + 6);
  }, [sortSeed]);

  return (
    <div className="space-y-4">
      {/* Child-safe calm banner (NO stressful countdowns, NO adult chats/rankings) */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-50 to-amber-50 dark:from-[#14213D] dark:to-[#0F172A] border-2 border-[#FFD100]/60 p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-2xl bg-[#FFD100] text-[#0B132B] flex items-center justify-center shrink-0">
              <Baby className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black">
                {pickUi(uiLang, {
                  ku: 'بەشی منداڵان — ئارام و سەلامەت',
                  badini: 'بەشێ زارۆکان — ئارام و سەلامەت',
                  ar: 'ركن الأطفال — تعلم آمن وممتع',
                  en: 'Kids Safe Corner (Calm & Ad-Free)',
                })}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {pickUi(uiLang, {
                  ku: 'بێ کاتژمێری فشار، بێ چات و بێ پلەبەندی گەوران — تەنها فێربوونی ڕەنگاوڕەنگ و ئەستێرە.',
                  badini: 'بێ دەمژمێرا فشارێ و بێ چات — ب تنێ فێربوون و ستێر.',
                  ar: 'بدون مؤقتات توتر أو دردشة أو تصنيفات — استمتع بالتعلم والنجوم.',
                  en: 'No stressful timers, no adult rankings, no chat — just playful learning & stars.',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-2xl border border-amber-300 dark:border-[#FFD100]/40">
            <Star className="w-5 h-5 text-[#FFD100] fill-[#FFD100]" />
            <span className="text-sm font-black tabular-nums">{kidsProgress.stars}</span>
          </div>
        </div>

        {/* Age Group Selector */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
            {pickUi(uiLang, { ku: 'تەمەن:', badini: 'تەمەن:', ar: 'الفئة العمرية:', en: 'Age Group:' })}
          </span>
          {(['3-5', '6-8', '9-11'] as const).map((age) => (
            <button
              key={age}
              type="button"
              onClick={() => setAgeGroup(age)}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-black cursor-pointer ${
                ageGroup === age
                  ? 'bg-[#009739] text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {age} {pickUi(uiLang, { ku: 'ساڵ', badini: 'سال', ar: 'سنوات', en: 'yrs' })}
            </button>
          ))}
        </div>

        {/* 5 Activity Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {[
            { id: 'cards' as const, icon: <Sparkles className="w-4 h-4" />, label: pickUi(uiLang, { ku: 'وێنە و دەنگ', badini: 'وێنە و دەنگ', ar: 'صور وكلمات', en: 'Cards' }) },
            { id: 'songs' as const, icon: <Music className="w-4 h-4" />, label: pickUi(uiLang, { ku: 'گۆرانی و چیرۆک', badini: 'ستران و چیڕۆک', ar: 'أناشيد وقصص', en: 'Songs' }) },
            { id: 'tracing' as const, icon: <PenTool className="w-4 h-4" />, label: pickUi(uiLang, { ku: 'نووسینی پیت', badini: 'نڤیسینا پیتان', ar: 'رسم الحروف', en: 'Trace' }) },
            { id: 'counting' as const, icon: <Star className="w-4 h-4" />, label: pickUi(uiLang, { ku: 'ژماردن', badini: 'هەژمارتن', ar: 'العدّ والأرقام', en: 'Counting' }) },
            { id: 'sorting' as const, icon: <Shapes className="w-4 h-4" />, label: pickUi(uiLang, { ku: 'جیاکردنەوە', badini: 'ژێکجوداکرن', ar: 'التصنيف', en: 'Sorting' }) },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActivity(tab.id)}
              className={`min-h-[44px] px-3 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
                activity === tab.id
                  ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B] border-transparent'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Activity 1: Picture & Word Cards */}
      {activity === 'cards' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {kidWordCards.map((card, i) => {
            const word = card.translations[targetLang] || card.translations.en;
            const meaning = card.translations[uiLang] || card.translations.en;
            return (
              <div
                key={card.id}
                className="p-4 rounded-3xl bg-white dark:bg-[#14213D] border-2 border-slate-200 dark:border-slate-700 flex flex-col items-center text-center gap-2 shadow-sm"
              >
                <VectorIllustration kind={getExactIllustrationKind(card) || card.svgKind || 'star'} size={64} />
                <p className="text-base font-black wrap-safe">{word}</p>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 wrap-safe">{meaning}</p>
                <div className="flex items-center gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      playKidsMelodyNote(KIDS_NOTES[i % KIDS_NOTES.length], 0.18);
                      playWordOrSentence(word, targetLang, 1.0, selectedVoice);
                      awardKidStar(`card_${card.id}`, (prev) => ({
                        ...prev,
                        stars: prev.stars + 1,
                        matchingSolved: prev.matchingSolved + 1,
                      }));
                    }}
                    className="min-w-[42px] min-h-[40px] rounded-xl bg-[#009739] text-white flex items-center justify-center cursor-pointer"
                    aria-label="Play word"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => playWordOrSentence(word, targetLang, 0.65, selectedVoice)}
                    className="min-w-[42px] min-h-[40px] rounded-xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] flex items-center justify-center cursor-pointer"
                    aria-label="Slow word"
                  >
                    <Snail className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Activity 2: Sing-Along Songs & Illustrated Stories */}
      {activity === 'songs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {KIDS_LESSONS.map((lesson, idx) => {
            const done = kidsProgress.completedLessons.includes(lesson.id);
            return (
              <div
                key={lesson.id}
                className="p-5 rounded-3xl bg-white dark:bg-[#14213D] border-2 border-slate-200 dark:border-slate-700 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <VectorIllustration kind={lesson.svgKind} size={52} />
                    <div>
                      <h3 className="text-sm sm:text-base font-black">{lesson.title[uiLang]}</h3>
                      <span className="text-[11px] font-bold text-[#009739]">
                        {lesson.type === 'song'
                          ? pickUi(uiLang, { ku: 'گۆرانی', badini: 'ستران', ar: 'أنشودة', en: 'Sing-Along' })
                          : pickUi(uiLang, { ku: 'چیرۆک', badini: 'چیڕۆک', ar: 'قصة مصورة', en: 'Story' })}
                      </span>
                    </div>
                  </div>
                  {done && <CheckCircle2 className="w-6 h-6 text-[#009739]" />}
                </div>

                <div className="space-y-2">
                  {lesson.lines.map((line, lIdx) => (
                    <div
                      key={lIdx}
                      className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 flex items-center justify-between gap-2"
                    >
                      <div className="text-xs space-y-0.5 min-w-0">
                        <p className="font-black wrap-safe">{line.en}</p>
                        <p className="text-slate-600 dark:text-slate-300 wrap-safe">{line[uiLang]}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          playKidsMelodyNote(KIDS_NOTES[(idx + lIdx) % KIDS_NOTES.length], 0.25);
                          playWordOrSentence(line.en, 'en', 0.85, selectedVoice);
                        }}
                        className="min-w-[40px] min-h-[40px] rounded-xl bg-[#009739] text-white flex items-center justify-center cursor-pointer shrink-0"
                        aria-label="Play line"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    awardKidStar(`lesson_${lesson.id}`, (prev) => ({
                      ...prev,
                      stars: prev.stars + (done ? 0 : 2),
                      completedLessons: Array.from(new Set([...prev.completedLessons, lesson.id])),
                    }))
                  }
                  className="w-full min-h-[44px] rounded-2xl bg-[#FFD100] text-[#0B132B] text-xs font-black cursor-pointer"
                >
                  {done
                    ? pickUi(uiLang, { ku: 'تەواوکراوە ⭐', badini: 'تەمامکریە ⭐', ar: 'مكتمل ⭐', en: 'Completed ⭐' })
                    : pickUi(uiLang, { ku: 'ئەستێرە وەربگرە ⭐', badini: 'ستێر وەربگرە ⭐', ar: 'احصل على نجمة ⭐', en: 'Collect Stars ⭐' })}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Activity 3: Interactive Letter Tracing Canvas */}
      {activity === 'tracing' && (
        <div className="rounded-3xl bg-white dark:bg-[#14213D] border-2 border-slate-200 dark:border-slate-700 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-black">
                {pickUi(uiLang, {
                  ku: 'بە پەنجەکانت لەسەر پیتەکە بنووسە',
                  badini: 'ب تبلێن خۆ ل سەر پیتێ بنڤیسە',
                  ar: 'تتبّع الحرف بإصبعك داخل اللوحة',
                  en: 'Trace the Letter with Your Finger',
                })}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {TRACE_LETTERS[traceIdx].name}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TRACE_LETTERS.map((item, idx) => (
                <button
                  key={item.char}
                  type="button"
                  onClick={() => setTraceIdx(idx)}
                  className={`min-w-[38px] min-h-[38px] rounded-xl text-sm font-black cursor-pointer ${
                    traceIdx === idx
                      ? 'bg-[#009739] text-white'
                      : 'bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {item.char}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-center">
            <canvas
              ref={canvasRef}
              width={320}
              height={220}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="touch-none w-full max-w-[340px] rounded-3xl border-2 border-dashed border-[#009739] bg-slate-50 dark:bg-slate-900 cursor-crosshair"
            />
          </div>

          <div className="flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setTraceIdx((i) => i)} // triggers clean redraw below via key force? Let's clear directly
              onPointerDown={() => {
                const canvas = canvasRef.current;
                if (!canvas) return;
                const ctx = canvas.getContext('2d');
                if (!ctx) return;
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.save();
                ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
                ctx.font = 'bold 130px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(TRACE_LETTERS[traceIdx].char, canvas.width / 2, canvas.height / 2);
                ctx.restore();
                setHasDrawn(false);
              }}
              className="min-h-[44px] px-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Eraser className="w-4 h-4" />
              <span>{pickUi(uiLang, { ku: 'سڕینەوە', badini: 'ژێبرن', ar: 'مسح', en: 'Clear' })}</span>
            </button>

            <button
              type="button"
              disabled={!hasDrawn}
              onClick={handleCompleteTrace}
              className="min-h-[44px] px-6 rounded-2xl bg-[#009739] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <Star className="w-4 h-4" />
              <span>{pickUi(uiLang, { ku: 'تەواوم کرد! پیتی داهاتوو', badini: 'من تەمام کر! پیتا داهاتی', ar: 'أحسنت! الحرف التالي', en: 'Great! Next Letter ⭐' })}</span>
            </button>
          </div>
        </div>
      )}

      {/* Activity 4: Interactive Counting */}
      {activity === 'counting' && (
        <div className="rounded-3xl bg-white dark:bg-[#14213D] border-2 border-slate-200 dark:border-slate-700 p-5 text-center space-y-4">
          <h3 className="text-base font-black">
            {pickUi(uiLang, {
              ku: 'چەند دانە دەبینیت؟ ژمارە دروستەکە دابگرە:',
              badini: 'چەند دانان دبینی؟ ژمارا درست هەلبژێرە:',
              ar: 'كم شكلاً ترى هنا؟ اختر الرقم الصحيح:',
              en: 'How many do you count? Tap the right number!',
            })}
          </h3>

          <div className="flex flex-wrap items-center justify-center gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 min-h-[110px]">
            {Array.from({ length: countTarget }).map((_, i) => (
              <VectorIllustration key={i} kind={countSvg} size={50} />
            ))}
          </div>

          <div className="grid grid-cols-5 gap-2 max-w-md mx-auto">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleCountingPick(num)}
                className="min-h-[48px] rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-[#FFD100] hover:text-[#0B132B] text-base font-black cursor-pointer transition"
              >
                {num}
              </button>
            ))}
          </div>

          {countFeedback === 'good' && (
            <p className="text-sm font-black text-[#009739]">
              {pickUi(uiLang, { ku: 'ئافەرین! ژماردنەکەت ڕاستە ⭐', badini: 'ئافەرین! راستە ⭐', ar: 'رائع! إجابة صحيحة ⭐', en: 'Awesome counting! ⭐' })}
            </p>
          )}
          {countFeedback === 'try' && (
            <p className="text-xs font-bold text-amber-600">
              {pickUi(uiLang, { ku: 'جارێکی تر بیژمێرە، زۆر نزیکیت!', badini: 'جارەکا دی بژمێرە!', ar: 'عدّها مرة أخرى بهدوء!', en: 'Count one more time gently!' })}
            </p>
          )}
        </div>
      )}

      {/* Activity 5: Tap-to-Sort Kid Categories */}
      {activity === 'sorting' && (
        <div className="rounded-3xl bg-white dark:bg-[#14213D] border-2 border-slate-200 dark:border-slate-700 p-5 space-y-4">
          <h3 className="text-base font-black">
            {pickUi(uiLang, {
              ku: 'وشەکان بخەرە ناو سەبەتەی گونجاو',
              badini: 'پەیڤان بکە د ناڤ سەبەتێ گونجای دا',
              ar: 'ضع كل كلمة في السلة المناسبة',
              en: 'Tap a Basket, then Tap Matching Words',
            })}
          </h3>

          <div className="grid grid-cols-3 gap-2">
            {(['food', 'family', 'daily'] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setPickedBucket(b)}
                className={`min-h-[48px] rounded-2xl border-2 text-xs font-black cursor-pointer ${
                  pickedBucket === b
                    ? 'bg-[#009739] text-white border-transparent'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                }`}
              >
                {b === 'food'
                  ? pickUi(uiLang, { ku: 'خواردن 🍎', badini: 'خوارن 🍎', ar: 'طعام 🍎', en: 'Food 🍎' })
                  : b === 'family'
                  ? pickUi(uiLang, { ku: 'خێزان 👨‍👩‍👧', badini: 'خێزان 👨‍👩‍👧', ar: 'عائلة 👨‍👩‍👧', en: 'Family 👨‍👩‍👧' })
                  : pickUi(uiLang, { ku: 'ڕۆژانە ☀️', badini: 'رۆژانە ☀️', ar: 'يومي ☀️', en: 'Daily ☀️' })}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {kidSortWords.map((item) => {
              const placed = kidBucketMap[item.id];
              const isCorrect = placed === item.category;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    const nextMap = { ...kidBucketMap, [item.id]: pickedBucket };
                    setKidBucketMap(nextMap);
                    if (pickedBucket === item.category) {
                      playKidsMelodyNote(523.25, 0.16);
                    }
                    const allDone = kidSortWords.every((w) => nextMap[w.id] === w.category);
                    if (allDone) {
                      setSortDoneMsg(
                        pickUi(uiLang, {
                          ku: 'هەموو سەبەتەکان ڕاست بوون! ⭐',
                          badini: 'هەمی سەبەت راست بوون! ⭐',
                          ar: 'أحسنت! جميع السلات صحيحة ⭐',
                          en: 'All Baskets Correct! ⭐',
                        })
                      );
                      awardKidStar(`sort_${sortSeed}`, (prev) => ({
                        ...prev,
                        stars: prev.stars + 2,
                        sortingSolved: prev.sortingSolved + 1,
                      }));
                    }
                  }}
                  className={`p-3 rounded-2xl border-2 text-center space-y-1 cursor-pointer ${
                    placed
                      ? isCorrect
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-[#009739]'
                        : 'bg-amber-50 dark:bg-amber-950/40 border-amber-400'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <IllustrationOrWordBadge
                    entry={item}
                    targetWord={item.translations[targetLang] || item.translations.en}
                    size={40}
                    className="mx-auto"
                  />
                  <p className="text-sm font-black">{item.translations[targetLang] || item.translations.en}</p>
                  <p className="text-xs text-slate-500">{item.translations[uiLang] || item.translations.en}</p>
                </button>
              );
            })}
          </div>

          {sortDoneMsg && (
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-xs font-black text-[#009739]">
              <span>{sortDoneMsg}</span>
              <button
                type="button"
                onClick={() => {
                  setSortSeed((s) => s + 1);
                  setKidBucketMap({});
                  setSortDoneMsg(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#009739] text-white cursor-pointer"
              >
                {pickUi(uiLang, { ku: 'یاری نوێ', badini: 'یاریا نوی', ar: 'مجموعة جديدة', en: 'Next Group' })}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Parent-Visible Progress Summary */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 space-y-2">
        <h4 className="text-xs font-black text-slate-500 dark:text-slate-400">
          {pickUi(uiLang, {
            ku: 'پوختەی پێشکەوتنی منداڵ (بۆ دایک و باوک)',
            badini: 'پوختەیا پێشکەفتنا زارۆکی (بۆ دایک و بابان)',
            ar: 'ملخص تقدّم الطفل (مرئي للأهل)',
            en: 'Parent-Visible Kids Progress',
          })}
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900">
            <span className="text-slate-500 block">{pickUi(uiLang, { ku: 'ئەستێرەکان', badini: 'ستێر', ar: 'النجوم', en: 'Stars' })}</span>
            <span className="text-base font-black text-[#FFD100]">{kidsProgress.stars}</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900">
            <span className="text-slate-500 block">{pickUi(uiLang, { ku: 'پیتە نووسراوەکان', badini: 'پیتێن نڤیسی', ar: 'الحروف المرسومة', en: 'Traced Letters' })}</span>
            <span className="text-base font-black">{kidsProgress.tracedLetters.length}</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900">
            <span className="text-slate-500 block">{pickUi(uiLang, { ku: 'ژماردن', badini: 'هەژمارتن', ar: 'تمارين العد', en: 'Counting Solved' })}</span>
            <span className="text-base font-black">{kidsProgress.countingSolved}</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900">
            <span className="text-slate-500 block">{pickUi(uiLang, { ku: 'چیرۆک و گۆرانی', badini: 'چیڕۆک و ستران', ar: 'الأناشيد والقصص', en: 'Stories & Songs' })}</span>
            <span className="text-base font-black">{kidsProgress.completedLessons.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
