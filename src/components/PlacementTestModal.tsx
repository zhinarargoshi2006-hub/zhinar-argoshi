import React, { useState, useRef } from 'react';
import { TargetLanguage, UILanguage } from '../types';
import { getLearningLanguageMeta, pickUi } from '../data/languages';
import { getStageForTargetLanguage } from '../data/speakingStages1000';
import { assessVoiceInput } from '../services/api';
import { playWordOrSentence, VoiceRecorder } from '../utils/audio';
import { X, Mic, Square, Volume2, Snail, CheckCircle, AlertCircle, Loader2, Compass } from 'lucide-react';

interface PlacementTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  onCompletePlacement: (recommendedCefr: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2', recommendedStage: number) => void;
}

const CHECKPOINT_STAGES = [
  { cefr: 'A1' as const, stageId: 10 },
  { cefr: 'A2' as const, stageId: 220 },
  { cefr: 'B1' as const, stageId: 440 },
  { cefr: 'B2' as const, stageId: 640 },
];

export const PlacementTestModal: React.FC<PlacementTestModalProps> = ({
  isOpen,
  onClose,
  uiLang,
  targetLang,
  selectedVoice,
  onCompletePlacement,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [passedHighestCefr, setPassedHighestCefr] = useState<'A1' | 'A2' | 'B1' | 'B2'>('A1');
  const [passedHighestStage, setPassedHighestStage] = useState<number>(1);
  const [stepScores, setStepScores] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);

  const recorderRef = useRef<VoiceRecorder | null>(null);

  if (!isOpen) return null;

  const checkpoint = CHECKPOINT_STAGES[stepIdx] || CHECKPOINT_STAGES[0];
  const stageData = getStageForTargetLanguage(checkpoint.stageId, targetLang, uiLang);
  const langMeta = getLearningLanguageMeta(targetLang);

  const handleStartRecord = async () => {
    setErrorMsg(null);
    try {
      const rec = new VoiceRecorder();
      await rec.start();
      recorderRef.current = rec;
      setIsRecording(true);
    } catch (err: any) {
      setErrorMsg(
        err?.message === 'PERMISSION_DENIED'
          ? pickUi(uiLang, {
              ku: 'مۆڵەتی مایکرۆفۆن پێویستە بۆ تاقیکردنەوەی دیاریکردنی ئاست.',
              badini: 'مۆلەتا مایکرۆفۆنی پێدڤیە بۆ ئەزموونا دیارکرنا ئاستی.',
              ar: 'إذن الميكروفون مطلوب لتحديد مستواك عبر الصوت الحقيقي.',
              en: 'Microphone permission is required for the real placement test.',
            })
          : 'Could not start microphone.'
      );
    }
  };

  const handleStopAndGrade = async () => {
    if (!recorderRef.current) return;
    setIsRecording(false);
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      const { base64, mimeType } = await recorderRef.current.stop();
      const res = await assessVoiceInput({
        audioBase64: base64,
        mimeType,
        targetText: stageData.targetSentence,
        language: targetLang,
        taskType: 'level_test',
      });

      const score = res.overallScore || 0;
      setStepScores((prev) => [...prev, score]);

      if (score >= 70) {
        const unlocked = Math.max(1, checkpoint.stageId);
        setPassedHighestCefr(checkpoint.cefr);
        setPassedHighestStage(unlocked);

        if (stepIdx < CHECKPOINT_STAGES.length - 1) {
          setStepIdx((i) => i + 1);
        } else {
          setFinished(true);
        }
      } else {
        setFinished(true);
      }
    } catch (err: any) {
      setErrorMsg(
        err?.message === 'MICROPHONE_AUDIO_REQUIRED'
          ? pickUi(uiLang, {
              ku: 'تۆماری دەنگ زۆر کورت بوو، تکایە بە ڕوونی قسە بکە.',
              badini: 'تۆمارا دەنگی زۆر کورت بوو، ب روونی بێژە.',
              ar: 'التسجيل قصير جداً، يرجى التحدث بوضوح في الميكروفون.',
              en: 'Recording was too short. Please speak clearly into the microphone.',
            })
          : err?.message || 'Voice evaluation error.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFinishApply = () => {
    onCompletePlacement(passedHighestCefr, passedHighestStage);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4">
      <div className="w-full h-[100dvh] sm:h-auto sm:max-w-lg sm:max-h-[92vh] overflow-y-auto rounded-none sm:rounded-3xl bg-white dark:bg-[#14213D] border-0 sm:border border-slate-200 dark:border-slate-700 shadow-2xl p-4 sm:p-6 space-y-5 text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <Compass className="w-5 h-5 text-[#FFD100] shrink-0" />
            <h2 className="text-base sm:text-lg font-black wrap-safe">
              {pickUi(uiLang, {
                ku: 'تاقیکردنەوەی دیاریکردنی ئاستی سەرەتا',
                badini: 'ئەزموونا دیارکرنا ئاستێ دەستپێکێ',
                ar: 'اختبار تحديد المستوى الأولي',
                en: 'Initial Placement Test',
              })}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!finished ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
              <span>
                {pickUi(uiLang, { ku: 'هەنگاو', badini: 'پێنگاڤ', ar: 'الخطوة', en: 'Step' })} {stepIdx + 1} / {CHECKPOINT_STAGES.length}
              </span>
              <span className="text-[#009739] dark:text-[#FFD100]">
                {langMeta.names[uiLang]} · {checkpoint.cefr}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                {pickUi(uiLang, {
                  ku: 'گوێ بگرە و بە مایکرۆفۆن ئەم ڕستەیە بخوێنەرەوە:',
                  badini: 'گوهـ بدێ و ب مایکرۆفۆنی ئەڤێ رستەیێ بخوینە:',
                  ar: 'استمع ثم اقرأ الجملة التالية بصوتك عبر الميكروفون:',
                  en: 'Listen and read this sentence aloud into your microphone:',
                })}
              </p>

              <p dir={langMeta.isRTL ? 'rtl' : 'ltr'} className="text-lg font-black wrap-safe">
                {stageData.targetSentence}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 wrap-safe">{stageData.uiTranslation}</p>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => playWordOrSentence(stageData.targetSentence, targetLang, 1.0, selectedVoice)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-[#009739] dark:text-emerald-400 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{pickUi(uiLang, { ku: 'ئاسایی', badini: 'ئاسایی', ar: 'عادي', en: 'Normal' })}</span>
                </button>
                <button
                  type="button"
                  onClick={() => playWordOrSentence(stageData.targetSentence, targetLang, 0.65, selectedVoice)}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Snail className="w-3.5 h-3.5" />
                  <span>{pickUi(uiLang, { ku: 'هێواش و ڕوون', badini: 'هێدی و روون', ar: 'بطيء وواضح', en: 'Slow Clear' })}</span>
                </button>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex items-center gap-2">
              {!isRecording ? (
                <button
                  type="button"
                  disabled={analyzing}
                  onClick={handleStartRecord}
                  className="flex-1 py-3 rounded-2xl bg-[#009739] hover:bg-emerald-700 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
                  <span>
                    {analyzing
                      ? pickUi(uiLang, { ku: 'هەڵسەنگاندنی دەنگ...', badini: 'هەلسەنگاندنا دەنگی...', ar: 'جارٍ التقييم الصوتي...', en: 'Analyzing Voice...' })
                      : pickUi(uiLang, { ku: 'تۆمارکردنی دەنگ', badini: 'تۆمارکرنا دەنگی', ar: 'بدء التسجيل الصوتي', en: 'Start Speaking' })}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopAndGrade}
                  className="flex-1 py-3 rounded-2xl bg-[#ED2024] text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Square className="w-4 h-4" />
                  <span>{pickUi(uiLang, { ku: 'وەستان و هەڵسەنگاندن', badini: 'راوەستاندن و هەلسەنگاندن', ar: 'إيقاف وتقييم', en: 'Stop & Grade' })}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setPassedHighestCefr('A1');
                  setPassedHighestStage(1);
                  setFinished(true);
                }}
                className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
              >
                {pickUi(uiLang, { ku: 'لە سەرەتاوە (A1)', badini: 'ژ دەستپێکێ (A1)', ar: 'البدء من A1', en: 'Start at A1' })}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-center py-4">
            <CheckCircle className="w-12 h-12 text-[#009739] mx-auto" />
            <div className="space-y-1">
              <h3 className="text-xl font-black">
                {pickUi(uiLang, { ku: 'ئاستی دیاریکراوی تۆ:', badini: 'ئاستێ تە یێ دیارکری:', ar: 'المستوى المحدد لك:', en: 'Your Placed Level:' })}{' '}
                <span className="text-[#009739] dark:text-[#FFD100]">{passedHighestCefr}</span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {pickUi(uiLang, {
                  ku: `قۆناغی ${passedHighestStage} بۆ مەشقکردنت کرایەوە. ئەنجامەکان تەنها نمرەی مەشقن.`,
                  badini: `قۆناغا ${passedHighestStage} بۆ مەشقا تە هاتە ڤەکرن.`,
                  ar: `تم فتح المرحلة ${passedHighestStage} لتبدأ مسارك التعليمي. النتائج تدريبية فقط.`,
                  en: `Stage ${passedHighestStage} has been unlocked on your pathway. Scores are practice results only.`,
                })}
              </p>
              {stepScores.length > 0 && (
                <p className="text-xs font-bold text-slate-500">
                  {stepScores.map((s, i) => `#${i + 1}: ${s}%`).join(' · ')}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={handleFinishApply}
              className="w-full py-3 rounded-2xl bg-[#FFD100] text-[#0B132B] text-sm font-black cursor-pointer"
            >
              {pickUi(uiLang, { ku: 'دەستپێکردنی فێربوون', badini: 'دەستپێکرنا فێربوونێ', ar: 'بدء التعلم الآن', en: 'Start Learning' })}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
