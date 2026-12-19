import React, { useState, useEffect, useMemo } from 'react';
import {
  IeltsMockSet,
  IeltsQuestion,
  IeltsSessionRecord,
  IeltsTrack,
  UILanguage,
} from '../../types';
import {
  buildIeltsMockCatalog,
  IELTS_QUESTION_TYPE_LABELS,
  rawToBandListening,
  rawToBandReading,
} from '../../data/ieltsBank';
import { pickUi } from '../../data/languages';
import { playWordOrSentence, stopCurrentAudio } from '../../utils/audio';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Headphones,
  BookOpen,
  Play,
  Search,
  Snail,
  Square,
  XCircle,
  RotateCcw,
} from 'lucide-react';

interface IeltsListeningReadingProps {
  skill: 'listening' | 'reading';
  track: IeltsTrack;
  uiLang: UILanguage;
  selectedVoice: string;
  onSaveSession: (session: Omit<IeltsSessionRecord, 'userId'>) => Promise<void>;
}

const OPTION_TYPES = new Set([
  'multiple_choice',
  'true_false_ng',
  'yes_no_ng',
  'matching_headings',
  'matching_information',
  'matching_features',
  'matching_sentence_endings',
  'map_plan',
]);

function normalizeAnswer(val: string): string {
  return (val || '').trim().toLowerCase().replace(/[.,!?;:"'()]/g, '').replace(/\s+/g, ' ');
}

function isQuestionCorrect(q: IeltsQuestion, userAnswer: string): boolean {
  const cleanUser = normalizeAnswer(userAnswer);
  if (!cleanUser) return false;
  const targets = [q.correctAnswer, ...(q.acceptableAnswers || [])].map(normalizeAnswer);
  return targets.includes(cleanUser);
}

export const IeltsListeningReading: React.FC<IeltsListeningReadingProps> = ({
  skill,
  track,
  uiLang,
  selectedVoice,
  onSaveSession,
}) => {
  const catalog = useMemo(() => buildIeltsMockCatalog(skill, track), [skill, track]);
  const [modeFilter, setModeFilter] = useState<'all' | 'section' | 'full'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMock, setActiveMock] = useState<IeltsMockSet | null>(null);

  // Active mock state
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [revealTranscript, setRevealTranscript] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

  useEffect(() => {
    setActiveMock(null);
    setAnswers({});
    setSubmitted(false);
    setRevealTranscript(false);
    stopCurrentAudio();
    setPlayingId(null);
  }, [skill, track]);

  useEffect(() => {
    if (!activeMock || submitted) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeMock, submitted]);

  useEffect(() => {
    return () => {
      stopCurrentAudio();
    };
  }, []);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((m) => {
      if (modeFilter !== 'all' && m.mode !== modeFilter) return false;
      if (!q) return true;
      return (
        m.title.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.difficulty.toLowerCase().includes(q)
      );
    });
  }, [catalog, modeFilter, searchQuery]);

  const startMock = (mock: IeltsMockSet) => {
    stopCurrentAudio();
    setPlayingId(null);
    setActiveMock(mock);
    setAnswers({});
    setSubmitted(false);
    setRevealTranscript(false);
    setSecondsLeft(mock.timeMinutes * 60);
    setElapsedSeconds(0);
  };

  const handlePlayScript = async (sectionId: string, script: string, speed: number) => {
    if (playingId === `${sectionId}:${speed}`) {
      stopCurrentAudio();
      setPlayingId(null);
      return;
    }
    setPlayingId(`${sectionId}:${speed}`);
    try {
      await playWordOrSentence(script.slice(0, 580), 'en', speed, selectedVoice);
    } finally {
      setPlayingId(null);
    }
  };

  const handleStopAudio = () => {
    stopCurrentAudio();
    setPlayingId(null);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const allQuestions = useMemo(() => {
    if (!activeMock) return [];
    return activeMock.sections.flatMap((s) => s.questions);
  }, [activeMock]);

  const scoreSummary = useMemo(() => {
    if (!submitted || !activeMock || allQuestions.length === 0) return null;
    const correct = allQuestions.filter((q) => isQuestionCorrect(q, answers[q.id] || '')).length;
    const scaledRaw40 = Math.round((correct / allQuestions.length) * 40);
    const band =
      skill === 'listening'
        ? rawToBandListening(scaledRaw40)
        : rawToBandReading(scaledRaw40, track);
    return { correct, total: allQuestions.length, scaledRaw40, band };
  }, [submitted, activeMock, allQuestions, answers, skill, track]);

  const handleSubmit = async () => {
    if (!activeMock || submitted) return;
    stopCurrentAudio();
    setPlayingId(null);
    setSubmitted(true);
    setRevealTranscript(true);

    const correct = allQuestions.filter((q) => isQuestionCorrect(q, answers[q.id] || '')).length;
    const scaledRaw40 = Math.round((correct / Math.max(1, allQuestions.length)) * 40);
    const band =
      skill === 'listening'
        ? rawToBandListening(scaledRaw40)
        : rawToBandReading(scaledRaw40, track);

    await onSaveSession({
      id: `ielts_${skill}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      skill,
      track,
      mockId: activeMock.id,
      title: activeMock.title,
      bandEstimate: band,
      rawScore: correct,
      maxScore: allQuestions.length,
      durationSeconds: Math.max(5, elapsedSeconds),
      timestamp: Date.now(),
    });
  };

  if (activeMock) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-2xl p-3">
          <button
            type="button"
            onClick={() => {
              handleStopAudio();
              setActiveMock(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            {pickUi(uiLang, { ku: 'گەڕانەوە بۆ لیست', badini: 'ڤەگەڕیان', ar: 'رجوع للقائمة', en: 'Back to Mocks' })}
          </button>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black tabular-nums ${
                secondsLeft < 120
                  ? 'bg-[#ED2024]/15 text-[#ED2024]'
                  : 'bg-[#0F172A] text-[#FFD100]'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {formatTimer(secondsLeft)}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 sm:p-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white" dir="ltr">
              {activeMock.title}
            </h3>
            <span className="text-xs font-bold uppercase text-[#009739] dark:text-emerald-400">
              {activeMock.mode === 'full' ? 'Full Mock' : 'Section Practice'} · {activeMock.difficulty}
            </span>
          </div>
          {skill === 'listening' && (
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {pickUi(uiLang, {
                ku: 'دەقەکە شاردراوەتەوە تا دوای ناردنی وەڵامەکان — گوێ بگرە و وەڵام بدەرەوە.',
                badini: 'دەق هاتیە ڤەشارتن هەتا پشتی بەرسڤدانێ — گوهـ بدێ و بەرسڤ بدە.',
                ar: 'النص مخفي حتى تسليم الإجابات — استمع جيداً ثم أجب.',
                en: 'Audio script stays hidden until you submit your answers.',
              })}
            </p>
          )}
        </div>

        {submitted && scoreSummary && (
          <div className="rounded-3xl border-2 border-[#009739]/50 bg-[#009739]/10 dark:bg-[#009739]/15 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#009739] dark:text-emerald-300">
                {pickUi(uiLang, {
                  ku: 'ئەنجامی مەشق (خەمڵاندنی نافەرمی)',
                  badini: 'ئەنجامێ مەشقێ (خەملاندنا نافەرمی)',
                  ar: 'نتيجة التدريب (تقدير غير رسمي)',
                  en: 'Practice Result (Unofficial Estimate)',
                })}
              </p>
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                Band {scoreSummary.band.toFixed(1)}{' '}
                <span className="text-sm font-bold text-slate-600 dark:text-slate-300">
                  ({scoreSummary.correct}/{scoreSummary.total} · ≈{scoreSummary.scaledRaw40}/40)
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => startMock(activeMock)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F172A] text-[#FFD100] text-xs font-black cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {pickUi(uiLang, { ku: 'دووبارەکردنەوە', badini: 'دووبارەکرن', ar: 'إعادة المحاولة', en: 'Retry' })}
            </button>
          </div>
        )}

        <div className="space-y-5">
          {activeMock.sections.map((section, sIdx) => (
            <div
              key={section.id}
              className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 sm:p-5 space-y-4"
            >
              <div className="space-y-1">
                <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white" dir="ltr">
                  {sIdx + 1}. {section.title}
                </h4>
                {skill === 'listening' && section.audioScript ? (
                  <div className="space-y-2.5 pt-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handlePlayScript(section.id, section.audioScript!, 1.0)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#009739] text-white text-xs font-black cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5" />
                        {playingId === `${section.id}:1`
                          ? pickUi(uiLang, { ku: 'لە پەخشە...', badini: 'ل پەخشێ یە...', ar: 'جارٍ التشغيل...', en: 'Playing...' })
                          : pickUi(uiLang, { ku: 'گوێگرتن', badini: 'گوهلێبوون', ar: 'تشغيل الصوت', en: 'Play Audio' })}
                      </button>
                      <button
                        type="button"
                        onClick={() => handlePlayScript(section.id, section.audioScript!, 0.78)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 text-amber-700 dark:text-[#FFD100] border border-amber-500/30 text-xs font-bold cursor-pointer"
                      >
                        <Snail className="w-3.5 h-3.5" />
                        {pickUi(uiLang, { ku: 'هێواش', badini: 'هێدی', ar: 'بطيء', en: 'Slow 0.8×' })}
                      </button>
                      {playingId && (
                        <button
                          type="button"
                          onClick={handleStopAudio}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#ED2024]/15 text-[#ED2024] text-xs font-bold cursor-pointer"
                        >
                          <Square className="w-3.5 h-3.5" />
                          {pickUi(uiLang, { ku: 'وەستان', badini: 'راوستاندن', ar: 'إيقاف', en: 'Stop' })}
                        </button>
                      )}
                      {submitted && (
                        <button
                          type="button"
                          onClick={() => setRevealTranscript((v) => !v)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
                        >
                          {revealTranscript ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          {revealTranscript
                            ? pickUi(uiLang, { ku: 'شاردنەوەی دەق', badini: 'ڤەشارتنا دەقی', ar: 'إخفاء النص', en: 'Hide Script' })
                            : pickUi(uiLang, { ku: 'پیشاندانی دەق', badini: 'نیشاندانا دەقی', ar: 'إظهار النص', en: 'Show Script' })}
                        </button>
                      )}
                    </div>
                    {submitted && revealTranscript && (
                      <div
                        dir="ltr"
                        className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200"
                      >
                        {section.audioScript}
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    dir="ltr"
                    className="mt-2 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line"
                  >
                    {section.contextText}
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-2">
                {section.questions.map((q, qIdx) => {
                  const userVal = answers[q.id] || '';
                  const correct = submitted ? isQuestionCorrect(q, userVal) : false;
                  const useOptions = OPTION_TYPES.has(q.type) && Array.isArray(q.options) && q.options.length > 0;
                  return (
                    <div
                      key={q.id}
                      className={`p-3.5 rounded-2xl border space-y-2.5 ${
                        submitted
                          ? correct
                            ? 'border-[#009739]/50 bg-[#009739]/5'
                            : 'border-[#ED2024]/50 bg-[#ED2024]/5'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white" dir="ltr">
                          Q{qIdx + 1}. {q.prompt}
                        </p>
                        <span className="shrink-0 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                          {pickUi(uiLang, IELTS_QUESTION_TYPE_LABELS[q.type])}
                        </span>
                      </div>

                      {useOptions ? (
                        <div className="grid sm:grid-cols-2 gap-2">
                          {q.options!.map((opt) => {
                            const selected = userVal === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                disabled={submitted}
                                dir="ltr"
                                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                                className={`text-left px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold transition cursor-pointer ${
                                  selected
                                    ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B] border-transparent'
                                    : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-[#009739]'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <input
                          type="text"
                          dir="ltr"
                          disabled={submitted}
                          value={userVal}
                          onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                          placeholder="Type your exact answer..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#009739]"
                        />
                      )}

                      {submitted && (
                        <div className="pt-2 border-t border-slate-200 dark:border-slate-700/70 space-y-1 text-xs">
                          <div className="flex items-center gap-1.5 font-black">
                            {correct ? (
                              <CheckCircle2 className="w-4 h-4 text-[#009739]" />
                            ) : (
                              <XCircle className="w-4 h-4 text-[#ED2024]" />
                            )}
                            <span dir="ltr" className={correct ? 'text-[#009739]' : 'text-[#ED2024]'}>
                              Correct answer: {q.correctAnswer}
                            </span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            {pickUi(uiLang, q.explanation)}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {!submitted && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSubmit}
              className="px-6 py-3 rounded-2xl bg-[#009739] hover:bg-emerald-700 text-white font-black text-sm shadow-lg cursor-pointer"
            >
              {pickUi(uiLang, {
                ku: 'ناردن و هەژمارکردنی نمرە',
                badini: 'هنارتن و هەژمارکرنا نمرێ',
                ar: 'تسليم وحساب الدرجة التقديرية',
                en: 'Submit & Check Band Estimate',
              })}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setModeFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
              modeFilter === 'all'
                ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
                : 'bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {pickUi(uiLang, { ku: 'هەموو (٨٠)', badini: 'هەمی (٨٠)', ar: 'الكل (٨٠)', en: 'All (80)' })}
          </button>
          <button
            type="button"
            onClick={() => setModeFilter('section')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
              modeFilter === 'section'
                ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
                : 'bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {pickUi(uiLang, { ku: 'بەشەکان', badini: 'بەش', ar: 'أقسام', en: 'Sections' })}
          </button>
          <button
            type="button"
            onClick={() => setModeFilter('full')}
            className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
              modeFilter === 'full'
                ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
                : 'bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {pickUi(uiLang, { ku: 'تاقیکردنەوەی تەواو', badini: 'ئەزموونا تەمام', ar: 'اختبار كامل', en: 'Full Mocks' })}
          </button>
        </div>

        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={pickUi(uiLang, { ku: 'گەڕان لە ٨٠ مۆک...', badini: 'لێگەڕیان...', ar: 'ابحث في ٨٠ اختباراً...', en: 'Search 80 mocks...' })}
            className="w-full ps-9 pe-3 py-2 rounded-xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-[#009739]"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredCatalog.slice(0, visibleCount).map((mock) => (
          <button
            key={mock.id}
            type="button"
            onClick={() => startMock(mock)}
            className="text-start p-4 rounded-2xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 hover:border-[#009739] transition space-y-2 cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#009739] dark:text-emerald-400">
                {skill === 'listening' ? <Headphones className="w-4 h-4" /> : <BookOpen className="w-4 h-4" />}
                #{mock.variantNumber}
              </span>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 capitalize">
                {mock.mode} · {mock.timeMinutes}m
              </span>
            </div>
            <p className="text-sm font-black text-slate-900 dark:text-white leading-snug" dir="ltr">
              {mock.title}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">
              {mock.difficulty} · {mock.sections.reduce((acc, s) => acc + s.questions.length, 0)}{' '}
              {pickUi(uiLang, { ku: 'پرسیار', badini: 'پسیار', ar: 'أسئلة', en: 'questions' })}
            </p>
          </button>
        ))}
      </div>

      {filteredCatalog.length > visibleCount && (
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 16)}
            className="px-5 py-2.5 rounded-xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 text-xs font-black text-slate-800 dark:text-white hover:border-[#FFD100] cursor-pointer"
          >
            {pickUi(uiLang, {
              ku: `پیشاندانی زیاتر (${filteredCatalog.length - visibleCount} ماوە)`,
              badini: `نیشاندانا زێدەتر (${filteredCatalog.length - visibleCount} ماینە)`,
              ar: `عرض المزيد (${filteredCatalog.length - visibleCount} متبقية)`,
              en: `Show more (${filteredCatalog.length - visibleCount} remaining)`,
            })}
          </button>
        </div>
      )}
    </div>
  );
};
