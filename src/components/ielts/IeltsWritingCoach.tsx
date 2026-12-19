import React, { useState, useEffect, useMemo } from 'react';
import {
  IeltsSessionRecord,
  IeltsTrack,
  IeltsWritingFeedback,
  IeltsWritingPrompt,
  UILanguage,
} from '../../types';
import { buildIeltsWritingPrompts } from '../../data/ieltsBank';
import { gradeIeltsWriting } from '../../services/api';
import { pickUi } from '../../data/languages';
import { Clock, Loader2, PenLine, RefreshCw, Sparkles, CheckCircle2, AlertCircle } from 'lucide-react';

interface IeltsWritingCoachProps {
  track: IeltsTrack;
  uiLang: UILanguage;
  initialPromptId?: string | null;
  onSaveSession: (session: Omit<IeltsSessionRecord, 'userId'>) => Promise<void>;
}

const ChartPreview: React.FC<{ chartData: NonNullable<IeltsWritingPrompt['chartData']> }> = ({ chartData }) => {
  const maxVal = Math.max(
    1,
    ...chartData.series.flatMap((s) => s.values)
  );

  if (chartData.kind === 'table') {
    return (
      <div dir="ltr" className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
        <p className="text-xs font-black text-slate-900 dark:text-white mb-2">
          {chartData.title} ({chartData.unit})
        </p>
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
              <th className="py-1.5 pe-3">Series</th>
              {chartData.labels.map((lbl) => (
                <th key={lbl} className="py-1.5 px-2 text-center">{lbl}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {chartData.series.map((s) => (
              <tr key={s.label} className="border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                <td className="py-1.5 pe-3 font-bold" style={{ color: s.color }}>{s.label}</td>
                {s.values.map((v, i) => (
                  <td key={i} className="py-1.5 px-2 text-center tabular-nums text-slate-800 dark:text-slate-200">
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  const width = 420;
  const height = 180;
  const padL = 34;
  const padB = 26;
  const plotW = width - padL - 16;
  const plotH = height - padB - 16;

  return (
    <div dir="ltr" className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 space-y-2">
      <p className="text-xs font-black text-slate-900 dark:text-white">
        {chartData.title} ({chartData.unit})
      </p>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-lg h-auto">
        {[0, 0.5, 1].map((t) => {
          const y = 12 + plotH * (1 - t);
          return (
            <g key={t}>
              <line x1={padL} x2={width - 12} y1={y} y2={y} stroke="currentColor" strokeOpacity="0.12" />
              <text x={padL - 6} y={y + 4} textAnchor="end" fontSize="10" fill="currentColor" opacity="0.55">
                {Math.round(maxVal * t)}
              </text>
            </g>
          );
        })}

        {chartData.kind === 'bar' &&
          chartData.labels.map((lbl, idx) => {
            const groupW = plotW / chartData.labels.length;
            const barW = Math.max(10, (groupW - 14) / chartData.series.length);
            const baseX = padL + idx * groupW + 7;
            return (
              <g key={lbl}>
                {chartData.series.map((s, si) => {
                  const val = s.values[idx] || 0;
                  const h = (val / maxVal) * plotH;
                  return (
                    <rect
                      key={s.label}
                      x={baseX + si * barW}
                      y={12 + plotH - h}
                      width={Math.max(8, barW - 2)}
                      height={h}
                      rx={3}
                      fill={s.color}
                    />
                  );
                })}
                <text
                  x={padL + idx * groupW + groupW / 2}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill="currentColor"
                  opacity="0.7"
                >
                  {lbl}
                </text>
              </g>
            );
          })}

        {chartData.kind === 'line' && (
          <>
            {chartData.series.map((s) => {
              const step = chartData.labels.length > 1 ? plotW / (chartData.labels.length - 1) : plotW;
              const pts = s.values
                .map((v, idx) => `${padL + idx * step},${12 + plotH - (v / maxVal) * plotH}`)
                .join(' ');
              return (
                <g key={s.label}>
                  <polyline fill="none" stroke={s.color} strokeWidth="2.5" points={pts} />
                  {s.values.map((v, idx) => (
                    <circle
                      key={idx}
                      cx={padL + idx * step}
                      cy={12 + plotH - (v / maxVal) * plotH}
                      r="3.2"
                      fill={s.color}
                    />
                  ))}
                </g>
              );
            })}
            {chartData.labels.map((lbl, idx) => {
              const step = chartData.labels.length > 1 ? plotW / (chartData.labels.length - 1) : plotW;
              return (
                <text
                  key={lbl}
                  x={padL + idx * step}
                  y={height - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fill="currentColor"
                  opacity="0.7"
                >
                  {lbl}
                </text>
              );
            })}
          </>
        )}
      </svg>
      <div className="flex flex-wrap gap-3 text-[11px] font-bold">
        {chartData.series.map((s) => (
          <span key={s.label} className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
    </div>
  );
};

export const IeltsWritingCoach: React.FC<IeltsWritingCoachProps> = ({
  track,
  uiLang,
  initialPromptId,
  onSaveSession,
}) => {
  const prompts = useMemo(() => buildIeltsWritingPrompts(track), [track]);
  const [taskFilter, setTaskFilter] = useState<'task2' | 'task1'>('task2');
  const [selectedPromptId, setSelectedPromptId] = useState<string>('');
  const [responseText, setResponseText] = useState('');
  const [timerActive, setTimerActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(40 * 60);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<IeltsWritingFeedback | null>(null);

  const filteredPrompts = useMemo(
    () => prompts.filter((p) => p.task === taskFilter),
    [prompts, taskFilter]
  );

  useEffect(() => {
    if (initialPromptId) {
      const found = prompts.find((p) => p.id === initialPromptId);
      if (found) {
        setTaskFilter(found.task);
        setSelectedPromptId(found.id);
        return;
      }
    }
    const first = filteredPrompts[0];
    if (first && !filteredPrompts.some((p) => p.id === selectedPromptId)) {
      setSelectedPromptId(first.id);
    }
  }, [initialPromptId, prompts, filteredPrompts, selectedPromptId]);

  const activePrompt = useMemo(
    () => filteredPrompts.find((p) => p.id === selectedPromptId) || filteredPrompts[0],
    [filteredPrompts, selectedPromptId]
  );

  useEffect(() => {
    if (activePrompt) {
      setSecondsLeft(activePrompt.timeMinutes * 60);
      setElapsedSeconds(0);
      setTimerActive(false);
      setFeedback(null);
      setErrorMsg(null);
    }
  }, [activePrompt?.id]);

  useEffect(() => {
    if (!timerActive) return;
    const t = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(t);
  }, [timerActive]);

  const wordCount = useMemo(() => {
    const clean = responseText.trim();
    return clean ? clean.split(/\s+/).filter(Boolean).length : 0;
  }, [responseText]);

  const handleRandomPrompt = () => {
    if (!filteredPrompts.length) return;
    const next = filteredPrompts[Math.floor(Math.random() * filteredPrompts.length)];
    setSelectedPromptId(next.id);
    setResponseText('');
  };

  const handleGrade = async () => {
    if (!activePrompt) return;
    if (responseText.trim().length < 20) {
      setErrorMsg(
        pickUi(uiLang, {
          ku: 'تکایە لانیکەم چەند ڕستەیەک بنووسە پێش ناردن.',
          badini: 'هیڤیە کێمەکێ رستەیان بنڤیسە بەری هنارتنێ.',
          ar: 'يرجى كتابة عدة جمل على الأقل قبل التقييم.',
          en: 'Please write at least a few sentences before submitting.',
        })
      );
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      const result = await gradeIeltsWriting({
        track,
        task: activePrompt.task,
        prompt: activePrompt.prompt,
        responseText: responseText.trim(),
        uiLang,
      });
      setFeedback(result);
      setTimerActive(false);
      await onSaveSession({
        id: `ielts_writing_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        skill: 'writing',
        track,
        mockId: activePrompt.id,
        title: activePrompt.title,
        bandEstimate: result.overallBand,
        criteria: result.criteria,
        promptText: activePrompt.prompt,
        userResponse: responseText.trim(),
        feedbackSummary: pickUi(uiLang, result.summary),
        durationSeconds: Math.max(10, elapsedSeconds),
        timestamp: Date.now(),
      });
    } catch {
      setErrorMsg(
        pickUi(uiLang, {
          ku: 'هەڵسەنگاندنی AI ئێستا بەردەست نییە. تکایە دووبارە هەوڵ بدەرەوە.',
          badini: 'هەلسەنگاندنا AI نوکە بەردەست نینە. دووبارە هەول بدە.',
          ar: 'خدمة التقييم الذكي غير متاحة حالياً. يرجى المحاولة مرة أخرى.',
          en: 'AI writing evaluator is temporarily unavailable. Please try again.',
        })
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimer = (sec: number) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

  if (!activePrompt) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTaskFilter('task1')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer ${
              taskFilter === 'task1'
                ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
                : 'bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700'
            }`}
          >
            {track === 'academic' ? 'Task 1 (Chart/Table)' : 'Task 1 (Letter)'}
          </button>
          <button
            type="button"
            onClick={() => setTaskFilter('task2')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer ${
              taskFilter === 'task2'
                ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
                : 'bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700'
            }`}
          >
            Task 2 (Essay)
          </button>
        </div>

        <button
          type="button"
          onClick={handleRandomPrompt}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {pickUi(uiLang, { ku: 'بابەتێکی نوێ', badini: 'بابەتەکێ نوو', ar: 'موضوع عشوائي', en: 'New Prompt' })}
        </button>
      </div>

      <div className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black text-[#009739] dark:text-emerald-400">
            #{activePrompt.variantNumber} · {activePrompt.category} · Min {activePrompt.minWords} words
          </span>
          <button
            type="button"
            onClick={() => setTimerActive((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F172A] text-[#FFD100] text-xs font-black tabular-nums cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            {formatTimer(secondsLeft)} {timerActive ? '⏸' : '▶'}
          </button>
        </div>

        <h3 className="text-base font-black text-slate-900 dark:text-white" dir="ltr">
          {activePrompt.title}
        </h3>
        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed" dir="ltr">
          {activePrompt.prompt}
        </p>

        {activePrompt.chartData && <ChartPreview chartData={activePrompt.chartData} />}
      </div>

      <div className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-1.5 text-xs font-black text-slate-700 dark:text-slate-200">
            <PenLine className="w-4 h-4 text-[#009739]" />
            {pickUi(uiLang, { ku: 'وەڵامەکەت بنووسە', badini: 'بەرسڤا خۆ بنڤیسە', ar: 'اكتب إجابتك بالإنجليزية', en: 'Your Response' })}
          </label>
          <span
            className={`text-xs font-black tabular-nums ${
              wordCount >= activePrompt.minWords
                ? 'text-[#009739]'
                : 'text-amber-600 dark:text-[#FFD100]'
            }`}
          >
            {wordCount} / {activePrompt.minWords} {pickUi(uiLang, { ku: 'وشە', badini: 'پەیڤ', ar: 'كلمة', en: 'words' })}
          </span>
        </div>

        <textarea
          dir="ltr"
          rows={9}
          value={responseText}
          onFocus={() => {
            if (!timerActive && elapsedSeconds === 0) setTimerActive(true);
          }}
          onChange={(e) => setResponseText(e.target.value)}
          placeholder="Start writing your IELTS response here..."
          className="w-full p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white leading-relaxed focus:outline-none focus:border-[#009739]"
        />

        {errorMsg && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-[#ED2024]/10 border border-[#ED2024]/30 text-xs font-bold text-[#ED2024]">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="button"
            disabled={submitting}
            onClick={handleGrade}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#009739] hover:bg-emerald-700 disabled:opacity-60 text-white font-black text-sm cursor-pointer"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {submitting
              ? pickUi(uiLang, { ku: 'لە هەڵسەنگاندندایە...', badini: 'د هەلسەنگاندنێ دا...', ar: 'جارٍ التقييم بالذكاء الاصطناعي...', en: 'Grading your response...' })
              : pickUi(uiLang, { ku: 'هەڵسەنگاندنی AI (٤ پێوەر)', badini: 'هەلسەنگاندنا AI (٤ پێوەر)', ar: 'تقييم AI على ٤ معايير', en: 'Grade with AI (4 Criteria)' })}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="space-y-4 bg-white dark:bg-[#14213D] border-2 border-[#009739]/40 rounded-3xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#009739] dark:text-emerald-300">
                {pickUi(uiLang, {
                  ku: 'ئەنجامی خەمڵاندنی مەشق (نافەرمی)',
                  badini: 'ئەنجامێ خەملاندنا مەشقێ (نافەرمی)',
                  ar: 'نتيجة التقدير التدريبي (غير رسمي)',
                  en: 'Practice Estimate (Unofficial)',
                })}
              </p>
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                Band {feedback.overallBand.toFixed(1)}
              </p>
            </div>
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
              {feedback.wordCount} words
            </span>
          </div>

          <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 rounded-2xl p-3.5 border border-slate-200 dark:border-slate-700">
            {pickUi(uiLang, feedback.summary)}
          </p>

          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { label: 'Task Achievement / Response', val: feedback.criteria.taskAchievement, comment: feedback.criteriaComments.taskAchievement },
              { label: 'Coherence & Cohesion', val: feedback.criteria.coherenceCohesion, comment: feedback.criteriaComments.coherenceCohesion },
              { label: 'Lexical Resource', val: feedback.criteria.lexicalResource, comment: feedback.criteriaComments.lexicalResource },
              { label: 'Grammatical Range & Accuracy', val: feedback.criteria.grammaticalRange, comment: feedback.criteriaComments.grammaticalRange },
            ].map((c) => (
              <div key={c.label} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300" dir="ltr">{c.label}</span>
                  <span className="text-sm font-black text-[#009739] dark:text-[#FFD100] tabular-nums">
                    {c.val.toFixed(1)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed" dir="ltr">
                  {c.comment}
                </p>
              </div>
            ))}
          </div>

          {feedback.grammarCorrections.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-black text-slate-900 dark:text-white">
                {pickUi(uiLang, { ku: 'ڕاستکردنەوەی ڕێزمان', badini: 'راستڤەکرنا رێزمانێ', ar: 'تصحيحات القواعد', en: 'Grammar Corrections' })}
              </h4>
              {feedback.grammarCorrections.map((g, i) => (
                <div key={i} className="p-3 rounded-2xl bg-rose-50/70 dark:bg-slate-900 border border-rose-200/70 dark:border-slate-700 space-y-1 text-xs">
                  <p dir="ltr" className="line-through text-[#ED2024] font-semibold">{g.original}</p>
                  <p dir="ltr" className="text-[#009739] dark:text-emerald-400 font-black flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    {g.improved}
                  </p>
                  <p className="text-slate-700 dark:text-slate-300">{pickUi(uiLang, g.explanation)}</p>
                </div>
              ))}
            </div>
          )}

          {feedback.vocabUpgrades.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-black text-slate-900 dark:text-white">
                {pickUi(uiLang, { ku: 'بەرزکردنەوەی وشەکان', badini: 'بەرزکرنا پەیڤان', ar: 'ترقية المفردات', en: 'Vocabulary Upgrades' })}
              </h4>
              <div className="grid sm:grid-cols-2 gap-2">
                {feedback.vocabUpgrades.map((v, i) => (
                  <div key={i} dir="ltr" className="p-3 rounded-2xl bg-amber-50/70 dark:bg-slate-900 border border-amber-200/70 dark:border-slate-700 text-xs space-y-1">
                    <p className="font-black text-slate-900 dark:text-white">
                      <span className="text-slate-500 font-semibold">{v.basic}</span> →{' '}
                      <span className="text-amber-700 dark:text-[#FFD100]">{v.upgraded}</span>
                    </p>
                    <p className="text-slate-600 dark:text-slate-300 italic">{v.example}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {feedback.modelImprovedVersion && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-black text-slate-900 dark:text-white">
                {pickUi(uiLang, { ku: 'وەشانی باشترکراوی نموونەیی', badini: 'نموونا باشترکری', ar: 'النسخة المحسّنة المقترحة', en: 'Improved Model Version' })}
              </h4>
              <div dir="ltr" className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line">
                {feedback.modelImprovedVersion}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
