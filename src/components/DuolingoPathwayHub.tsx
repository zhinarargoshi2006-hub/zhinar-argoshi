import React, { useState, useRef, useMemo } from 'react';
import { TargetLanguage, UILanguage, AssessmentResult } from '../types';
import {
  WORLDS_CONFIG,
  getStageForTargetLanguage,
  STAGES_1000_RAW,
} from '../data/speakingStages1000';
import { getLearningLanguageMeta, pickUi } from '../data/languages';
import { playWordOrSentence, VoiceRecorder } from '../utils/audio';
import { assessVoiceInput } from '../services/api';
import {
  saveOfflinePack,
  isUnitDownloadedOffline,
  getOfflineStageItem,
} from '../utils/offline';
import {
  Lock,
  CheckCircle,
  Play,
  Volume2,
  Snail,
  Mic,
  Square,
  Download,
  Check,
  Loader2,
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
} from 'lucide-react';

interface DuolingoPathwayHubProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  voiceSpeed: number;
  unlockedStage: number;
  completedScores: Record<number, number>;
  onCompleteStage: (
    stageId: number,
    score: number,
    earnedCoins: number,
    earnedXp: number,
    voiceRes?: AssessmentResult
  ) => void;
  onOpenPlacementTest: () => void;
}

export const DuolingoPathwayHub: React.FC<DuolingoPathwayHubProps> = ({
  uiLang,
  targetLang,
  selectedVoice,
  unlockedStage,
  completedScores,
  onCompleteStage,
  onOpenPlacementTest,
}) => {
  const [selectedWorldId, setSelectedWorldId] = useState<number>(() => {
    const found = WORLDS_CONFIG.find(
      (w) => unlockedStage >= w.range[0] && unlockedStage <= w.range[1]
    );
    return found ? found.id : 1;
  });

  const [activeStageId, setActiveStageId] = useState<number | null>(null);
  const [lessonStep, setLessonStep] = useState<1 | 2 | 3>(1);

  // Step 1: Listen & Comprehend (text strictly hidden until answered!)
  const [listenOptions, setListenOptions] = useState<string[]>([]);
  const [selectedListenAnswer, setSelectedListenAnswer] = useState<string | null>(null);
  const [listenVerified, setListenVerified] = useState(false);

  // Step 2: Word-order / Meaning matching without Hint/Auto-Fill cheat buttons
  const [step2Choices, setStep2Choices] = useState<string[]>([]);
  const [selectedStep2, setSelectedStep2] = useState<string | null>(null);
  const [step2Verified, setStep2Verified] = useState(false);

  // Step 3: Real Microphone Recording (NO Skip Mic, NO text fallback grading)
  const [isRecording, setIsRecording] = useState(false);
  const [analyzingVoice, setAnalyzingVoice] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [voiceResult, setVoiceResult] = useState<AssessmentResult | null>(null);

  const [offlineRefreshTick, setOfflineRefreshTick] = useState(0);

  const recorderRef = useRef<VoiceRecorder | null>(null);

  const activeWorld = WORLDS_CONFIG.find((w) => w.id === selectedWorldId) || WORLDS_CONFIG[0];
  const langMeta = getLearningLanguageMeta(targetLang);

  const worldStages = useMemo(() => {
    const [start, end] = activeWorld.range;
    return STAGES_1000_RAW.slice(start - 1, end);
  }, [activeWorld]);

  const activeStageInfo = useMemo(() => {
    if (!activeStageId) return null;
    const offlineItem = getOfflineStageItem(targetLang, activeStageId);
    const live = getStageForTargetLanguage(activeStageId, targetLang, uiLang);
    const title = pickUi(uiLang, {
      ku: live.stage.titleKu,
      badini: live.stage.titleBadini,
      ar: live.stage.titleAr,
      en: live.stage.titleEn,
    });
    if (offlineItem) {
      return {
        stageId: live.stage.id,
        level: live.stage.level,
        title,
        phonetic: offlineItem.phonetic || live.phrase.phoneticHint,
        targetSentence: offlineItem.targetSentence,
        uiTranslation:
          uiLang === 'ar'
            ? offlineItem.translationAr
            : uiLang === 'badini'
            ? offlineItem.translationBadini
            : uiLang === 'en'
            ? offlineItem.translationEn
            : offlineItem.translationKu,
      };
    }
    return {
      stageId: live.stage.id,
      level: live.stage.level,
      title,
      phonetic: live.phrase.phoneticHint,
      targetSentence: live.targetSentence,
      uiTranslation: live.uiTranslation,
    };
  }, [activeStageId, targetLang, uiLang]);

  const openStageLesson = (stageId: number) => {
    if (stageId > unlockedStage) return; // Strict sequential lock enforcement!

    const current = getStageForTargetLanguage(stageId, targetLang, uiLang);
    // Pick 2 distractor meanings from distant stages in same tier
    const d1 = getStageForTargetLanguage(Math.max(1, (stageId + 7) % 1000 || 1), targetLang, uiLang);
    const d2 = getStageForTargetLanguage(Math.max(1, (stageId + 19) % 1000 || 2), targetLang, uiLang);

    const meanings = Array.from(new Set([current.uiTranslation, d1.uiTranslation, d2.uiTranslation]));
    while (meanings.length < 3) {
      meanings.push(
        pickUi(uiLang, {
          ku: `واتای قۆناغی ${meanings.length + 10}`,
          badini: `رامانا قۆناغا ${meanings.length + 10}`,
          ar: `عبارة تدريبية ${meanings.length + 10}`,
          en: `Practice phrase ${meanings.length + 10}`,
        })
      );
    }

    const shuffledMeanings = [...meanings].sort((a, b) => a.localeCompare(b));

    const sentenceDistractor1 = d1.targetSentence;
    const sentenceDistractor2 = d2.targetSentence;
    const sentences = Array.from(
      new Set([current.targetSentence, sentenceDistractor1, sentenceDistractor2])
    ).sort((a, b) => a.localeCompare(b));

    setActiveStageId(stageId);
    setLessonStep(1);
    setListenOptions(shuffledMeanings);
    setSelectedListenAnswer(null);
    setListenVerified(false);

    setStep2Choices(sentences);
    setSelectedStep2(null);
    setStep2Verified(false);

    setVoiceError(null);
    setVoiceResult(null);
    setIsRecording(false);
    setAnalyzingVoice(false);

    // Play audio immediately for Step 1 listening while text remains hidden
    playWordOrSentence(current.targetSentence, targetLang, 1.0, selectedVoice);
  };

  const handleDownloadUnitOffline = (worldId: number) => {
    const w = WORLDS_CONFIG.find((x) => x.id === worldId);
    if (!w) return;
    const [start, end] = w.range;
    const packStages = [];
    for (let id = start; id <= end; id++) {
      const sKu = getStageForTargetLanguage(id, targetLang, 'ku');
      const sBd = getStageForTargetLanguage(id, targetLang, 'badini');
      const sAr = getStageForTargetLanguage(id, targetLang, 'ar');
      const sEn = getStageForTargetLanguage(id, targetLang, 'en');
      packStages.push({
        stageId: id,
        level: w.level,
        targetSentence: sKu.targetSentence,
        translationKu: sKu.uiTranslation,
        translationBadini: sBd.uiTranslation,
        translationAr: sAr.uiTranslation,
        translationEn: sEn.uiTranslation,
        phonetic: sKu.phrase.phoneticHint,
      });
    }
    saveOfflinePack({
      id: `${targetLang}_unit_${worldId}`,
      targetLanguage: targetLang,
      unitIndex: worldId,
      title: pickUi(uiLang, { ku: w.titleKu, badini: w.titleBadini, ar: w.titleAr, en: w.titleEn }),
      downloadedAt: Date.now(),
      lessonCount: packStages.length,
      stages: packStages,
    });
    setOfflineRefreshTick((t) => t + 1);
  };

  const handleStartMic = async () => {
    setVoiceError(null);
    try {
      const rec = new VoiceRecorder();
      await rec.start();
      recorderRef.current = rec;
      setIsRecording(true);
    } catch (err: any) {
      setVoiceError(
        err?.message === 'PERMISSION_DENIED'
          ? pickUi(uiLang, {
              ku: 'مۆڵەتی مایکرۆفۆن بدە بۆ تەواوکردنی قۆناغەکە.',
              badini: 'مۆلەتا مایکرۆفۆنی بدە دا قۆناغێ تەمام بکەی.',
              ar: 'يرجى منح إذن الميكروفون لإكمال المرحلة بصوتك.',
              en: 'Please grant microphone permission to evaluate your speech.',
            })
          : 'Microphone unavailable.'
      );
    }
  };

  const handleStopMic = async () => {
    if (!recorderRef.current || !activeStageInfo) return;
    setIsRecording(false);
    setAnalyzingVoice(true);
    setVoiceError(null);

    try {
      const { base64, mimeType } = await recorderRef.current.stop();
      const res = await assessVoiceInput({
        audioBase64: base64,
        mimeType,
        targetText: activeStageInfo.targetSentence,
        language: targetLang,
        taskType: 'pronunciation',
      });
      setVoiceResult(res);

      if ((res.overallScore || 0) >= 60) {
        const earnedCoins = res.overallScore >= 85 ? 25 : 15;
        const earnedXp = res.overallScore >= 85 ? 50 : 30;
        onCompleteStage(activeStageInfo.stageId, res.overallScore, earnedCoins, earnedXp, res);
      }
    } catch (err: any) {
      setVoiceError(
        err?.message === 'MICROPHONE_AUDIO_REQUIRED'
          ? pickUi(uiLang, {
              ku: 'دەنگی تۆمارکراو زۆر کەم بوو، تکایە دووبارە بە مایکرۆفۆن بیخوێنەرەوە.',
              badini: 'دەنگێ تۆمارکری زۆر کێم بوو، هیڤیە دووبارە ب مایکرۆفۆنی بێژە.',
              ar: 'التسجيل الصوتي قصير جداً، يرجى التحدث بوضوح في الميكروفون.',
              en: 'Microphone audio was too short. Please speak clearly and try again.',
            })
          : err?.message || 'Speech analysis failed.'
      );
    } finally {
      setAnalyzingVoice(false);
    }
  };

  const isUnitCached = useMemo(
    () => isUnitDownloadedOffline(targetLang, activeWorld.id),
    [targetLang, activeWorld.id, offlineRefreshTick]
  );

  // Active Lesson Runner View
  if (activeStageId && activeStageInfo) {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveStageId(null)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'گەڕانەوە بۆ نەخشە', badini: 'زڤرین بۆ نەخشەی', ar: 'العودة للمسار', en: 'Back to Map' })}</span>
          </button>

          <div className="text-xs font-black text-[#009739] dark:text-[#FFD100]">
            {pickUi(uiLang, { ku: 'قۆناغی', badini: 'قۆناغا', ar: 'المرحلة', en: 'Stage' })} {activeStageId} · {activeStageInfo.level} · {lessonStep}/3
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#ED2024] via-[#FFD100] to-[#009739] transition-all"
            style={{ width: `${(lessonStep / 3) * 100}%` }}
          />
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 shadow-lg p-5 sm:p-7 space-y-5">
          {/* STEP 1: LISTEN & COMPREHEND (TEXT HIDDEN UNTIL ANSWERED) */}
          {lessonStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-base sm:text-lg font-black">
                {pickUi(uiLang, {
                  ku: '١. گوێ بگرە و واتای دروست هەڵبژێرە',
                  badini: '١. گوهـ بدێ و رامانا درست هەلبژێرە',
                  ar: '١. استمع ثم اختر المعنى الصحيح',
                  en: '1. Listen & Select the Correct Meaning',
                })}
              </h3>

              {/* Listening Controls - target text stays hidden until verified! */}
              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {listenVerified
                    ? activeStageInfo.targetSentence
                    : pickUi(uiLang, {
                        ku: 'دەقی ڕستەکە شاردراوەتەوە لە کاتی تاقیکردنەوەی بیستندا. دوگمەی دەنگ دابگرە.',
                        badini: 'دەقێ رستێ ڤەشارتیە د دەمێ ئەزموونا گوهلێبوونێ دا. پەنجێ ل دەنگی بنێ.',
                        ar: 'النص مخفي أثناء اختبار الاستماع. اضغط للاستماع واختيار المعنى.',
                        en: 'Text is hidden during the listening check. Tap to listen.',
                      })}
                </p>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => playWordOrSentence(activeStageInfo.targetSentence, targetLang, 1.0, selectedVoice)}
                    className="px-3.5 py-2 rounded-xl bg-[#009739] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{pickUi(uiLang, { ku: 'ئاسایی', badini: 'ئاسایی', ar: 'عادي', en: 'Listen' })}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => playWordOrSentence(activeStageInfo.targetSentence, targetLang, 0.65, selectedVoice)}
                    className="px-3.5 py-2 rounded-xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Snail className="w-4 h-4" />
                    <span>{pickUi(uiLang, { ku: 'هێواش', badini: 'هێدی', ar: 'بطيء', en: 'Slow' })}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                {listenOptions.map((opt) => {
                  const isSelected = selectedListenAnswer === opt;
                  const isCorrect = opt === activeStageInfo.uiTranslation;
                  let style = 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700';
                  if (listenVerified) {
                    if (isCorrect) style = 'bg-emerald-50 dark:bg-emerald-950/50 border-[#009739] text-emerald-800 dark:text-emerald-300';
                    else if (isSelected) style = 'bg-rose-50 dark:bg-rose-950/50 border-[#ED2024] text-rose-700 dark:text-rose-300';
                  } else if (isSelected) {
                    style = 'bg-amber-50 dark:bg-amber-500/15 border-[#FFD100]';
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={listenVerified}
                      onClick={() => setSelectedListenAnswer(opt)}
                      className={`w-full p-3.5 rounded-2xl border-2 text-start text-sm font-bold wrap-safe cursor-pointer transition-colors ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end">
                {!listenVerified ? (
                  <button
                    type="button"
                    disabled={!selectedListenAnswer}
                    onClick={() => setListenVerified(true)}
                    className="px-5 py-2.5 rounded-xl bg-[#0F172A] dark:bg-[#FFD100] text-white dark:text-[#0B132B] text-xs font-black cursor-pointer disabled:opacity-40"
                  >
                    {pickUi(uiLang, { ku: 'پشکنینی وەڵام', badini: 'پشکنینا بەرسڤێ', ar: 'تحقق من الإجابة', en: 'Check Answer' })}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLessonStep(2)}
                    className="px-5 py-2.5 rounded-xl bg-[#009739] text-white text-xs font-black cursor-pointer flex items-center gap-1.5"
                  >
                    <span>{pickUi(uiLang, { ku: 'هەنگاوی دووەم', badini: 'پێنگاڤا دووێ', ar: 'الخطوة التالية', en: 'Next Step' })}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP 2: IDENTIFY EXACT TARGET TRANSLATION (NO CHEAT BUTTONS) */}
          {lessonStep === 2 && (
            <div className="space-y-4">
              <h3 className="text-base sm:text-lg font-black">
                {pickUi(uiLang, {
                  ku: '٢. وەرگێڕانی دروست بۆ ئەم واتایە هەڵبژێرە',
                  badini: '٢. وەرگێڕانا درست بۆ ئەڤێ رامانێ هەلبژێرە',
                  ar: '٢. اختر الترجمة المطابقة لهذا المعنى',
                  en: '2. Choose the Matching Sentence',
                })}
              </h3>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                <p className="text-base font-black wrap-safe">{activeStageInfo.uiTranslation}</p>
              </div>

              <div className="space-y-2">
                {step2Choices.map((sent) => {
                  const isSelected = selectedStep2 === sent;
                  const isCorrect = sent === activeStageInfo.targetSentence;
                  let style = 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700';
                  if (step2Verified) {
                    if (isCorrect) style = 'bg-emerald-50 dark:bg-emerald-950/50 border-[#009739] text-emerald-800 dark:text-emerald-300';
                    else if (isSelected) style = 'bg-rose-50 dark:bg-rose-950/50 border-[#ED2024] text-rose-700 dark:text-rose-300';
                  } else if (isSelected) {
                    style = 'bg-amber-50 dark:bg-amber-500/15 border-[#FFD100]';
                  }
                  return (
                    <button
                      key={sent}
                      type="button"
                      disabled={step2Verified}
                      onClick={() => setSelectedStep2(sent)}
                      dir={langMeta.isRTL ? 'rtl' : 'ltr'}
                      className={`w-full p-3.5 rounded-2xl border-2 text-start text-sm font-bold wrap-safe cursor-pointer ${style}`}
                    >
                      {sent}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end">
                {!step2Verified ? (
                  <button
                    type="button"
                    disabled={!selectedStep2}
                    onClick={() => setStep2Verified(true)}
                    className="px-5 py-2.5 rounded-xl bg-[#0F172A] dark:bg-[#FFD100] text-white dark:text-[#0B132B] text-xs font-black cursor-pointer disabled:opacity-40"
                  >
                    {pickUi(uiLang, { ku: 'پشکنینی وەڵام', badini: 'پشکنینا بەرسڤێ', ar: 'تحقق من الإجابة', en: 'Check Answer' })}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setLessonStep(3)}
                    className="px-5 py-2.5 rounded-xl bg-[#009739] text-white text-xs font-black cursor-pointer flex items-center gap-1.5"
                  >
                    <span>{pickUi(uiLang, { ku: 'هەنگاوی سێیەم: قسەکردن', badini: 'پێنگاڤا سێیێ: ئاخفتن', ar: 'الخطوة ٣: النطق بالميكروفون', en: 'Step 3: Speak' })}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: REAL MICROPHONE SPEAKING CHECK ONLY */}
          {lessonStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-base sm:text-lg font-black">
                {pickUi(uiLang, {
                  ku: '٣. بێژەکردن بە مایکرۆفۆن (دەنگی ڕاستەقینە)',
                  badini: '٣. گۆتن ب مایکرۆفۆنی (دەنگێ راستەقینە)',
                  ar: '٣. اختبار النطق الحقيقي عبر الميكروفون',
                  en: '3. Real Microphone Pronunciation Check',
                })}
              </h3>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5">
                <p dir={langMeta.isRTL ? 'rtl' : 'ltr'} className="text-lg font-black wrap-safe">
                  {activeStageInfo.targetSentence}
                </p>
                {activeStageInfo.phonetic && (
                  <p dir="ltr" className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {activeStageInfo.phonetic}
                  </p>
                )}
                <p className="text-xs text-slate-600 dark:text-slate-400 wrap-safe">{activeStageInfo.uiTranslation}</p>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => playWordOrSentence(activeStageInfo.targetSentence, targetLang, 1.0, selectedVoice)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-[#009739] dark:text-emerald-400 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{pickUi(uiLang, { ku: 'بیستن', badini: 'گوهلێبوون', ar: 'استماع', en: 'Play' })}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => playWordOrSentence(activeStageInfo.targetSentence, targetLang, 0.65, selectedVoice)}
                    className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Snail className="w-3.5 h-3.5" />
                    <span>{pickUi(uiLang, { ku: 'هێواش و ڕوون', badini: 'هێدی و روون', ar: 'بطيء وواضح', en: 'Slow Clear' })}</span>
                  </button>
                </div>
              </div>

              {voiceError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{voiceError}</span>
                </div>
              )}

              {!isRecording ? (
                <button
                  type="button"
                  disabled={analyzingVoice}
                  onClick={handleStartMic}
                  className="w-full py-3.5 rounded-2xl bg-[#009739] hover:bg-emerald-700 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {analyzingVoice ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
                  <span>
                    {analyzingVoice
                      ? pickUi(uiLang, { ku: 'هەڵسەنگاندنی دەنگ...', badini: 'هەلسەنگاندنا دەنگی...', ar: 'جارٍ تقييم النطق...', en: 'Scoring Microphone Audio...' })
                      : pickUi(uiLang, { ku: 'تۆمارکردن و پشکنینی دەنگ', badini: 'تۆمارکرن و پشکنینا دەنگی', ar: 'تحدث الآن عبر الميكروفون', en: 'Record with Microphone' })}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopMic}
                  className="w-full py-3.5 rounded-2xl bg-[#ED2024] text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Square className="w-4 h-4" />
                  <span>{pickUi(uiLang, { ku: 'وەستان و هەڵسەنگاندن', badini: 'راوەستاندن و هەلسەنگاندن', ar: 'إيقاف وتقييم', en: 'Stop & Evaluate' })}</span>
                </button>
              )}

              {voiceResult && (
                <div
                  className={`p-4 rounded-2xl border space-y-2 ${
                    voiceResult.overallScore >= 60
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-[#009739]'
                      : 'bg-amber-50 dark:bg-amber-950/40 border-amber-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-black">
                      {pickUi(uiLang, { ku: 'نمرەی مەشقی دەنگی:', badini: 'نمرەیا مەشقا دەنگی:', ar: 'درجة التدريب الصوتي:', en: 'Practice Speech Score:' })}{' '}
                      {voiceResult.overallScore}%
                    </span>
                    <span className="text-xs font-bold">{voiceResult.cefrLevel}</span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 wrap-safe">
                    {uiLang === 'ar'
                      ? voiceResult.feedbackArabic || voiceResult.feedbackEnglish
                      : uiLang === 'badini'
                      ? voiceResult.feedbackBadini || voiceResult.feedbackKurdish
                      : uiLang === 'en'
                      ? voiceResult.feedbackEnglish
                      : voiceResult.feedbackKurdish}
                  </p>
                  {voiceResult.overallScore >= 60 && (
                    <button
                      type="button"
                      onClick={() => setActiveStageId(null)}
                      className="mt-2 w-full py-2.5 rounded-xl bg-[#FFD100] text-[#0B132B] text-xs font-black cursor-pointer"
                    >
                      {pickUi(uiLang, {
                        ku: `قۆناغی ${activeStageId + 1} کرایەوە! گەڕانەوە بۆ نەخشە`,
                        badini: `قۆناغا ${activeStageId + 1} ڤەبوو! زڤرین بۆ نەخشەی`,
                        ar: `تم فتح المرحلة ${activeStageId + 1}! العودة للمسار`,
                        en: `Stage ${activeStageId + 1} Unlocked! Return to Map`,
                      })}
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Unit Header Card */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-black text-[#009739] dark:text-[#FFD100]">
            <span>{langMeta.names[uiLang]}</span>
            <span>·</span>
            <span>
              {pickUi(uiLang, { ku: 'قۆناغی کراوە:', badini: 'قۆناغا ڤەکری:', ar: 'المرحلة المفتوحة:', en: 'Unlocked Stage:' })} {unlockedStage} / 1,000
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black">
            {pickUi(uiLang, {
              ku: 'نەخشەی ١,٠٠٠ ئاست (A1 تا C2)',
              badini: 'نەخشێ ١,٠٠٠ ئاستان (A1 هەتا C2)',
              ar: 'مسار الـ ١,٠٠٠ مستوى المتدرج (A1 إلى C2)',
              en: '1,000-Stage CEFR Pathway (A1 to C2)',
            })}
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {pickUi(uiLang, {
              ku: 'هەموو ئاستەکان بە ڕیز دەکرێنەوە لە سەرەتایی تا دکتۆرا، لەگەڵ دەنگی هێواش و داگرتنی ئۆفلاین.',
              badini: 'هەمی ئاست ب رێز ڤەدبن ژ سەرەتایی هەتا دکتۆرایێ، دگەل دەنگێ هێدی و داگرتنا ئۆفلاین.',
              ar: 'تفتح المراحل بالترتيب من المبتدئ A1 إلى الإتقان C2 مع النطق البطيء والتنزيل بدون إنترنت.',
              en: 'Stages unlock strictly in order from A1 Beginner to C2 Mastery, with slow audio and offline packs.',
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenPlacementTest}
            className="px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-[#FFD100] text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'دیاریکردنی ئاست', badini: 'دیارکرنا ئاستی', ar: 'اختبار تحديد المستوى', en: 'Placement Test' })}</span>
          </button>

          <button
            type="button"
            onClick={() => openStageLesson(unlockedStage)}
            className="px-4 py-2.5 rounded-xl bg-[#009739] hover:bg-emerald-700 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            <span>
              {pickUi(uiLang, {
                ku: `بەردەوامبوون: قۆناغی ${unlockedStage}`,
                badini: `بەردەوامبوون: قۆناغا ${unlockedStage}`,
                ar: `متابعة المرحلة ${unlockedStage}`,
                en: `Continue Stage ${unlockedStage}`,
              })}
            </span>
          </button>
        </div>
      </div>

      {/* 10 Academic Worlds Selector (1-1000) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
        {WORLDS_CONFIG.map((w) => {
          const isWorldUnlocked = unlockedStage >= w.range[0];
          const isActive = selectedWorldId === w.id;
          return (
            <button
              key={w.id}
              type="button"
              onClick={() => setSelectedWorldId(w.id)}
              className={`p-3 rounded-2xl border text-start transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#0F172A] text-white dark:bg-[#FFD100] dark:text-[#0B132B] border-transparent shadow-md'
                  : isWorldUnlocked
                  ? 'bg-white dark:bg-[#14213D] border-slate-200 dark:border-slate-700 hover:border-[#009739]'
                  : 'bg-slate-100 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-black mb-1">
                <span>{w.level}</span>
                {!isWorldUnlocked && <Lock className="w-3 h-3" />}
              </div>
              <p className="text-xs font-bold line-clamp-2">
                {pickUi(uiLang, { ku: w.academicTierKu, badini: w.academicTierBadini, ar: w.academicTierAr, en: w.academicTierEn })}
              </p>
              <span className="text-[10px] opacity-75 block mt-0.5">
                {w.range[0]}–{w.range[1]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected World Detail & Offline Download Action */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-3">
          <div>
            <h2 className="text-base sm:text-lg font-black">
              {pickUi(uiLang, {
                ku: activeWorld.titleKu,
                badini: activeWorld.titleBadini,
                ar: activeWorld.titleAr,
                en: activeWorld.titleEn,
              })}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeWorld.range[0]} – {activeWorld.range[1]} · {activeWorld.level}
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleDownloadUnitOffline(activeWorld.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              isUnitCached
                ? 'bg-emerald-50 dark:bg-emerald-950/40 text-[#009739] dark:text-emerald-400 border border-[#009739]/40'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {isUnitCached ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            <span>
              {isUnitCached
                ? pickUi(uiLang, { ku: 'داگیراوە بۆ ئۆفلاین', badini: 'داگرتیە بۆ ئۆفلاین', ar: 'محفوظ بدون إنترنت', en: 'Downloaded Offline' })
                : pickUi(uiLang, { ku: 'داگرتنی ئەم یەکەیە (ئۆفلاین)', badini: 'داگرتنا ئەڤێ ئێکەیێ', ar: 'تنزيل الوحدة بدون إنترنت', en: 'Download Unit Offline' })}
            </span>
          </button>
        </div>

        {/* Sequential Stage Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {worldStages.map((st) => {
            const isLocked = st.id > unlockedStage;
            const score = completedScores[st.id];
            const isDone = score !== undefined && score >= 60;
            const stageLang = getStageForTargetLanguage(st.id, targetLang, uiLang);

            return (
              <div
                key={st.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                  isLocked
                    ? 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-65'
                    : isDone
                    ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-700/50'
                    : 'bg-slate-50 dark:bg-slate-900 border-amber-400 dark:border-[#FFD100]/60 shadow-sm'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className="text-[#009739] dark:text-[#FFD100]">
                      #{st.id} · {st.level}
                    </span>
                    {isLocked ? (
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                    ) : isDone ? (
                      <span className="flex items-center gap-1 text-[#009739] dark:text-emerald-400">
                        <CheckCircle className="w-3.5 h-3.5" />
                        {score}%
                      </span>
                    ) : (
                      <span className="text-amber-600 dark:text-[#FFD100]">
                        {pickUi(uiLang, { ku: 'ئامادەیە', badini: 'ئامادەیە', ar: 'متاح الآن', en: 'Ready' })}
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 wrap-safe leading-snug">
                    {pickUi(uiLang, {
                      ku: stageLang.stage.titleKu,
                      badini: stageLang.stage.titleBadini,
                      ar: stageLang.stage.titleAr,
                      en: stageLang.stage.titleEn,
                    })}
                  </h3>

                  <p dir={langMeta.isRTL ? 'rtl' : 'ltr'} className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 wrap-safe">
                    {isLocked
                      ? pickUi(uiLang, {
                          ku: `قۆناغی ${st.id - 1} تەواو بکە بۆ کردنەوە`,
                          badini: `قۆناغا ${st.id - 1} تەمام بکە دا ڤەبیت`,
                          ar: `أكمل المرحلة ${st.id - 1} للفتح`,
                          en: `Complete Stage ${st.id - 1} to unlock`,
                        })
                      : isDone
                      ? stageLang.targetSentence
                      : pickUi(uiLang, {
                          ku: 'وانەی بیستن و قسەکردن — دەق شاردراوەتەوە تا کاتی تاقیکردنەوەی بیستن',
                          badini: 'وانەیا گوهلێبوون و ئاخفتنێ — دەق ڤەشارتیە هەتا ئەزموونا گوهلێبوونێ',
                          ar: 'درس استماع ونطق — النص مخفي حتى تجتاز اختبار الاستماع',
                          en: 'Listening & speaking lesson — text hidden until listening test',
                        })}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  {!isLocked ? (
                    <>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => playWordOrSentence(stageLang.targetSentence, targetLang, 1.0, selectedVoice)}
                          className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#009739] dark:text-emerald-400 cursor-pointer"
                          title="Listen"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => playWordOrSentence(stageLang.targetSentence, targetLang, 0.65, selectedVoice)}
                          className="min-w-[44px] min-h-[44px] rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-amber-600 dark:text-[#FFD100] cursor-pointer"
                          title="Slow Clear"
                        >
                          <Snail className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => openStageLesson(st.id)}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F172A] dark:bg-[#FFD100] text-white dark:text-[#0B132B] text-xs font-black cursor-pointer"
                      >
                        {isDone
                          ? pickUi(uiLang, { ku: 'مەشقکردنەوە', badini: 'مەشقکرنا دووبارە', ar: 'تدريب مجدداً', en: 'Practice' })
                          : pickUi(uiLang, { ku: 'دەستپێکردن', badini: 'دەستپێکرن', ar: 'ابدأ', en: 'Start' })}
                      </button>
                    </>
                  ) : (
                    <span className="min-h-[44px] text-[11px] font-bold text-slate-400 flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5" />
                      {pickUi(uiLang, { ku: 'داخراوە بە ڕیزبەندی', badini: 'گرتیە ب رێزبەندی', ar: 'مقفل بالترتيب', en: 'Locked in order' })}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Next / Previous World Quick Pagination */}
        <div className="flex items-center justify-between pt-3">
          <button
            type="button"
            disabled={selectedWorldId <= 1}
            onClick={() => setSelectedWorldId((id) => Math.max(1, id - 1))}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'یەکەی پێشوو', badini: 'ئێکەیا بەری', ar: 'الوحدة السابقة', en: 'Previous Unit' })}</span>
          </button>

          <button
            type="button"
            disabled={selectedWorldId >= WORLDS_CONFIG.length}
            onClick={() => setSelectedWorldId((id) => Math.min(WORLDS_CONFIG.length, id + 1))}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40"
          >
            <span>{pickUi(uiLang, { ku: 'یەکەی داهاتوو', badini: 'ئێکەیا داهاتی', ar: 'الوحدة التالية', en: 'Next Unit' })}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
