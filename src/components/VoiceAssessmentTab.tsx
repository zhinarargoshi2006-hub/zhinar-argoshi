import React, { useState, useRef } from 'react';
import {
  AssessmentResult,
  TargetLanguage,
  UILanguage,
  VoiceHistoryItem,
  SavedBookmark,
} from '../types';
import { getStageForTargetLanguage } from '../data/speakingStages1000';
import { getLearningLanguageMeta, pickUi } from '../data/languages';
import { assessVoiceInput } from '../services/api';
import { playWordOrSentence, VoiceRecorder } from '../utils/audio';
import { AudioVisualizer } from './AudioVisualizer';
import {
  Mic,
  Square,
  Volume2,
  Snail,
  Loader2,
  AlertCircle,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Lock,
  CheckCircle,
  Compass,
} from 'lucide-react';

interface VoiceAssessmentTabProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  voiceSpeed: number;
  unlockedStage: number;
  voiceHistory: VoiceHistoryItem[];
  onAssessmentCompleted: (result: AssessmentResult, stageId: number, item: VoiceHistoryItem) => void;
  onToggleBookmark: (item: SavedBookmark) => void;
  bookmarks: SavedBookmark[];
  onOpenPlacementTest: () => void;
}

export const VoiceAssessmentTab: React.FC<VoiceAssessmentTabProps> = ({
  uiLang,
  targetLang,
  selectedVoice,
  unlockedStage,
  voiceHistory,
  onAssessmentCompleted,
  onToggleBookmark,
  bookmarks,
  onOpenPlacementTest,
}) => {
  const [selectedStageId, setSelectedStageId] = useState<number>(unlockedStage);
  const [hideTextMode, setHideTextMode] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AssessmentResult | null>(null);

  const recorderRef = useRef<VoiceRecorder | null>(null);
  const recordStartTimeRef = useRef<number>(0);

  const currentStageId = Math.min(unlockedStage, Math.max(1, selectedStageId));
  const stageData = getStageForTargetLanguage(currentStageId, targetLang, uiLang);
  const langMeta = getLearningLanguageMeta(targetLang);

  const isBookmarked = bookmarks.some(
    (b) => b.text.trim().toLowerCase() === stageData.targetSentence.trim().toLowerCase()
  );

  const handleStartRecording = async () => {
    setErrorMsg(null);
    setResult(null);
    try {
      const rec = new VoiceRecorder();
      await rec.start();
      recorderRef.current = rec;
      recordStartTimeRef.current = Date.now();
      setIsRecording(true);
    } catch (err: any) {
      setErrorMsg(
        err?.message === 'PERMISSION_DENIED'
          ? pickUi(uiLang, {
              ku: 'تکایە ڕێگە بە مایکرۆفۆن بدە بۆ هەڵسەنگاندنی دەنگت.',
              badini: 'هیڤیە رێکێ بدە مایکرۆفۆنی بۆ هەلسەنگاندنا دەنگێ تە.',
              ar: 'يرجى السماح بالوصول إلى الميكروفون لتقييم نطقك الفعلي.',
              en: 'Microphone permission is required to evaluate your speaking.',
            })
          : 'Microphone unavailable.'
      );
    }
  };

  const handleStopAndAssess = async () => {
    if (!recorderRef.current) return;
    setIsRecording(false);
    setAnalyzing(true);
    setErrorMsg(null);

    try {
      const { base64, mimeType } = await recorderRef.current.stop();
      const durationSeconds = Math.max(1, Math.round((Date.now() - recordStartTimeRef.current) / 1000));
      const res = await assessVoiceInput({
        audioBase64: base64,
        mimeType,
        targetText: stageData.targetSentence,
        language: targetLang,
        taskType: 'pronunciation',
      });

      setResult(res);

      const historyItem: VoiceHistoryItem = {
        id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        stageId: currentStageId,
        stageLevel: stageData.stage.level,
        stageTitle: pickUi(uiLang, {
          ku: stageData.stage.titleKu,
          badini: stageData.stage.titleBadini,
          ar: stageData.stage.titleAr,
          en: stageData.stage.titleEn,
        }),
        language: targetLang,
        timestamp: Date.now(),
        durationSeconds,
        audioBase64: '',
        mimeType,
        overallScore: res.overallScore,
        cefrLevel: res.cefrLevel,
        scores: res.scores,
        recognizedText: res.recognizedText,
      };
      onAssessmentCompleted(res, currentStageId, historyItem);
    } catch (err: any) {
      setErrorMsg(
        err?.message === 'MICROPHONE_AUDIO_REQUIRED'
          ? pickUi(uiLang, {
              ku: 'هیچ دەنگێکی ڕوون تۆمار نەکرا. تکایە بە مایکرۆفۆن قسە بکە.',
              badini: 'چ دەنگێ روون نەهاتە تۆمارکرن. ب مایکرۆفۆنی بێژە.',
              ar: 'لم يتم التقاط صوت كافٍ. يرجى التحدث بوضوح في الميكروفون.',
              en: 'No clear microphone audio detected. Please speak clearly and retry.',
            })
          : err?.message || 'Speech assessment failed.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const feedbackText = result
    ? uiLang === 'ar'
      ? result.feedbackArabic || result.feedbackEnglish
      : uiLang === 'badini'
      ? result.feedbackBadini || result.feedbackKurdish
      : uiLang === 'en'
      ? result.feedbackEnglish
      : result.feedbackKurdish
    : '';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-black text-[#009739] dark:text-[#FFD100]">
            {langMeta.names[uiLang]} · {stageData.stage.level}
          </span>
          <h1 className="text-xl sm:text-2xl font-black">
            {pickUi(uiLang, {
              ku: 'تاقیکردنەوەی ڕاستەوخۆی دەنگ و بێژەکردن',
              badini: 'ئەزموونا راستەقینە یا دەنگ و گۆتنێ',
              ar: 'مختبر تقييم النطق المباشر بالميكروفون',
              en: 'Live Microphone Pronunciation Exam',
            })}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {pickUi(uiLang, {
              ku: 'هەڵسەنگاندن تەنها لەسەر بنەمای دەنگی ڕاستەقینەی مایکرۆفۆنە و نمرەکان تەنها نمرەی مەشقن.',
              badini: 'هەلسەنگاندن ب تنێ ل سەر دەنگێ راستەقینە یێ مایکرۆفۆنی یە و نمرە تەنها بۆ مەشقێ نە.',
              ar: 'التقييم يعتمد حصرياً على صوتك الفعلي عبر الميكروفون، والنتائج تدريبية فقط.',
              en: 'Scores require genuine microphone speech only. Results reflect practice performance only.',
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenPlacementTest}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-[#FFD100] text-xs font-black flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
        >
          <Compass className="w-4 h-4" />
          <span>{pickUi(uiLang, { ku: 'تاقیکردنەوەی دیاریکردنی ئاست', badini: 'ئەزموونا دیارکرنا ئاستی', ar: 'اختبار تحديد المستوى', en: 'Placement Test' })}</span>
        </button>
      </div>

      {/* Stage Selector (Locked beyond unlockedStage) */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentStageId <= 1}
              onClick={() => setSelectedStageId(Math.max(1, currentStageId - 1))}
              className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-black">
              {pickUi(uiLang, { ku: 'قۆناغی', badini: 'قۆناغا', ar: 'المرحلة', en: 'Stage' })} {currentStageId} / {unlockedStage}
            </div>
            <button
              type="button"
              disabled={currentStageId >= unlockedStage}
              onClick={() => setSelectedStageId(Math.min(unlockedStage, currentStageId + 1))}
              className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer disabled:opacity-40"
              title={currentStageId >= unlockedStage ? 'Unlock previous stage first' : 'Next unlocked stage'}
            >
              {currentStageId >= unlockedStage ? <Lock className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          </div>

          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 wrap-safe">
            {pickUi(uiLang, {
              ku: stageData.stage.titleKu,
              badini: stageData.stage.titleBadini,
              ar: stageData.stage.titleAr,
              en: stageData.stage.titleEn,
            })}
          </span>
        </div>

        {/* Prompt Card */}
        <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 min-w-0 flex-1">
              {hideTextMode && !result ? (
                <p className="text-sm font-bold text-amber-700 dark:text-[#FFD100] wrap-safe">
                  {pickUi(uiLang, {
                    ku: 'دۆخی تاقیکردنەوەی بیستن چالاکە — سەرەتا گوێ بگرە و پاشان بە مایکرۆفۆن قسە بکە.',
                    badini: 'دۆخێ ئەزموونا گوهلێبوونێ چالاکە — دەستپێکێ گوهـ بدێ و ب مایکرۆفۆنی بێژە.',
                    ar: 'وضع اختبار الاستماع مفعل — النص مخفي، استمع ثم انطق عبر الميكروفون.',
                    en: 'Listening-only mode active — text hidden. Listen and speak into the microphone.',
                  })}
                </p>
              ) : (
                <>
                  <p dir={langMeta.isRTL ? 'rtl' : 'ltr'} className="text-lg sm:text-xl font-black wrap-safe isolate-bidi">
                    {stageData.targetSentence}
                  </p>
                  {stageData.phrase.phoneticHint && (
                    <p dir="ltr" className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {stageData.phrase.phoneticHint}
                    </p>
                  )}
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 wrap-safe">
                    {stageData.uiTranslation}
                  </p>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                onToggleBookmark({
                  id: `bm_stage_${currentStageId}_${targetLang}`,
                  text: stageData.targetSentence,
                  translation: stageData.uiTranslation,
                  phonetic: stageData.phrase.phoneticHint,
                  language: targetLang,
                  category: stageData.stage.level,
                  timestamp: Date.now(),
                })
              }
              className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer ${
                isBookmarked
                  ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-400 text-amber-600 dark:text-[#FFD100]'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
              }`}
              aria-label="Bookmark sentence"
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => playWordOrSentence(stageData.targetSentence, targetLang, 1.0, selectedVoice)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#009739] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>{pickUi(uiLang, { ku: 'گوێگرتنی ئاسایی', badini: 'گوهلێبوونا ئاسایی', ar: 'نطق عادي', en: 'Play Normal' })}</span>
            </button>
            <button
              type="button"
              onClick={() => playWordOrSentence(stageData.targetSentence, targetLang, 0.65, selectedVoice)}
              className="min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Snail className="w-4 h-4" />
              <span>{pickUi(uiLang, { ku: 'گوێگرتنی هێواش و ڕوون', badini: 'گوهلێبوونا هێدی و روون', ar: 'نطق بطيء وواضح', en: 'Play Slow Clear' })}</span>
            </button>
            <button
              type="button"
              onClick={() => setHideTextMode((v) => !v)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                hideTextMode
                  ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B] border-transparent'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700'
              }`}
            >
              {hideTextMode
                ? pickUi(uiLang, { ku: 'پیشاندانی دەق', badini: 'نیشاندانا دەقی', ar: 'إظهار النص', en: 'Show Text' })
                : pickUi(uiLang, { ku: 'شاردنەوەی دەق (بیستن)', badini: 'ڤەشارتنا دەقی', ar: 'إخفاء النص (استماع)', en: 'Hide Text (Listening)' })}
            </button>
          </div>
        </div>

        {/* Waveform */}
        <AudioVisualizer
          isRecording={isRecording}
          getFrequencyData={() => recorderRef.current?.getFrequencyData() || null}
        />

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Record CTA */}
        {!isRecording ? (
          <button
            type="button"
            disabled={analyzing}
            onClick={handleStartRecording}
            className="w-full py-4 rounded-2xl bg-[#009739] hover:bg-emerald-700 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {analyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Mic className="w-5 h-5" />}
            <span>
              {analyzing
                ? pickUi(uiLang, { ku: 'شیکردنەوەی دەنگ...', badini: 'شیکارکرنا دەنگی...', ar: 'جارٍ تحليل صوتك...', en: 'Analyzing Microphone Speech...' })
                : pickUi(uiLang, { ku: 'دەستپێکردنی تۆمارکردن بە مایکرۆفۆن', badini: 'دەستپێکرنا تۆمارکرنێ ب مایکرۆفۆنی', ar: 'تحدث الآن بالميكروفون', en: 'Speak Into Microphone' })}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStopAndAssess}
            className="w-full py-4 rounded-2xl bg-[#ED2024] text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
          >
            <Square className="w-5 h-5" />
            <span>{pickUi(uiLang, { ku: 'وەستان و هەڵسەنگاندنی دەنگ', badini: 'راوەستاندن و هەلسەنگاندن', ar: 'إيقاف وتقييم النطق', en: 'Stop & Evaluate Audio' })}</span>
          </button>
        )}

        {/* Real Audio Feedback Result */}
        {result && (
          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-[#009739]" />
                <span className="text-base font-black">
                  {pickUi(uiLang, { ku: 'ئەنجامی مەشق:', badini: 'ئەنجامێ مەشقێ:', ar: 'نتيجة التدريب:', en: 'Practice Score:' })}{' '}
                  {result.overallScore}%
                </span>
              </div>
              <span className="text-xs font-bold text-amber-600 dark:text-[#FFD100]">
                {pickUi(uiLang, { ku: 'تەنها نمرەی مەشق (بڕوانامەی فەرمی نییە)', badini: 'نمرەیا مەشقێ (فەرمی نینە)', ar: 'نتيجة تدريبية فقط', en: 'Practice score only' })} · {result.cefrLevel}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: pickUi(uiLang, { ku: 'بێژەکردن', badini: 'گۆتن', ar: 'النطق', en: 'Pronunciation' }), val: result.scores.pronunciation },
                { label: pickUi(uiLang, { ku: 'ڕەوانی', badini: 'رەوانی', ar: 'الطلاقة', en: 'Fluency' }), val: result.scores.fluency },
                { label: pickUi(uiLang, { ku: 'وشەسازی', badini: 'پەیڤ', ar: 'المفردات', en: 'Vocabulary' }), val: result.scores.vocabulary },
                { label: pickUi(uiLang, { ku: 'ڕێزمان', badini: 'رێزمان', ar: 'القواعد', en: 'Grammar' }), val: result.scores.grammar },
              ].map((m) => (
                <div key={m.label} className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 block">{m.label}</span>
                  <span className="text-base font-black tabular-nums">{m.val}%</span>
                </div>
              ))}
            </div>

            {result.recognizedText && (
              <div className="text-xs">
                <span className="font-bold text-slate-500 dark:text-slate-400">
                  {pickUi(uiLang, { ku: 'دەنگی تۆمارکراو:', badini: 'دەنگێ تۆمارکری:', ar: 'ما سُمع منك:', en: 'Recognized Audio:' })}{' '}
                </span>
                <span className="font-bold">{result.recognizedText}</span>
              </div>
            )}

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 wrap-safe">{feedbackText}</p>

            {result.wordsAnalysis && result.wordsAnalysis.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {result.wordsAnalysis.map((w, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => playWordOrSentence(w.word, targetLang, 0.65, selectedVoice)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-bold border cursor-pointer ${
                      w.status === 'excellent'
                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 text-emerald-700 dark:text-emerald-300'
                        : w.status === 'good'
                        ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-300 text-sky-700 dark:text-sky-300'
                        : 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 text-rose-700 dark:text-rose-300'
                    }`}
                    title={w.tip || 'Tap to hear slow'}
                  >
                    {w.word}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Recent Attempts List */}
      {voiceHistory.length > 0 && (
        <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 space-y-3">
          <h2 className="text-sm font-black">
            {pickUi(uiLang, { ku: 'دوایین مەشقە دەنگییەکانت', badini: 'دووماهی مەشقێن تە یێن دەنگی', ar: 'سجل تدريباتك الصوتية الأخيرة', en: 'Recent Voice Practice Attempts' })}
          </h2>
          <div className="space-y-2">
            {voiceHistory.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs"
              >
                <span className="font-bold truncate">
                  #{item.stageId} · {item.stageLevel} · {item.language.toUpperCase()}
                </span>
                <span className="font-black text-[#009739] dark:text-[#FFD100] tabular-nums">
                  {item.overallScore}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
