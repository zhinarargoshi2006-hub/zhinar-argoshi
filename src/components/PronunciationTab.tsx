import React, { useState, useRef } from 'react';
import { TargetLanguage, UILanguage, AssessmentResult } from '../types';
import { MINIMAL_PAIRS } from '../data/learningHubData';
import { getAllCurriculaForLanguage } from '../data/languageCurricula15';
import { getLearningLanguageMeta, pickUi } from '../data/languages';
import { playWordOrSentence, VoiceRecorder } from '../utils/audio';
import { assessVoiceInput } from '../services/api';
import { PitchWaveformAnalyzer } from './PitchWaveformAnalyzer';
import { Volume2, Snail, Mic, Square, Loader2, AlertCircle, Sparkles } from 'lucide-react';

interface PronunciationTabProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
}

export const PronunciationTab: React.FC<PronunciationTabProps> = ({
  uiLang,
  targetLang,
  selectedVoice,
}) => {
  const drills = getAllCurriculaForLanguage(targetLang).slice(0, 12);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlayingNative, setIsPlayingNative] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scoreResult, setScoreResult] = useState<AssessmentResult | null>(null);

  const recorderRef = useRef<VoiceRecorder | null>(null);
  const activeDrill = drills[selectedIdx] || drills[0];
  const langMeta = getLearningLanguageMeta(targetLang);

  const handleListen = async (speed: number) => {
    setIsPlayingNative(true);
    await playWordOrSentence(activeDrill.targetText, targetLang, speed, selectedVoice);
    setIsPlayingNative(false);
  };

  const handleStartMic = async () => {
    setErrorMsg(null);
    setScoreResult(null);
    try {
      const rec = new VoiceRecorder();
      await rec.start();
      recorderRef.current = rec;
      setIsRecording(true);
    } catch {
      setErrorMsg(
        pickUi(uiLang, {
          ku: 'مۆڵەتی مایکرۆفۆن بدە بۆ پشکنینی بێژەکردن.',
          badini: 'مۆلەتا مایکرۆفۆنی بدە بۆ پشکنینا گۆتنێ.',
          ar: 'يرجى السماح بالوصول إلى الميكروفون لاختبار النطق.',
          en: 'Microphone permission is required for pronunciation analysis.',
        })
      );
    }
  };

  const handleStopMic = async () => {
    if (!recorderRef.current) return;
    setIsRecording(false);
    setAnalyzing(true);
    try {
      const { base64, mimeType } = await recorderRef.current.stop();
      const res = await assessVoiceInput({
        audioBase64: base64,
        mimeType,
        targetText: activeDrill.targetText,
        language: targetLang,
        taskType: 'pronunciation',
      });
      setScoreResult(res);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Pronunciation check failed.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-2">
        <div className="flex items-center gap-2 text-xs font-black text-[#009739] dark:text-[#FFD100]">
          <Sparkles className="w-4 h-4" />
          <span>{langMeta.names[uiLang]}</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black">
          {pickUi(uiLang, {
            ku: 'ڕاهێنەری بێژەکردن و دەربڕینی دەنگەکان',
            badini: 'راهێنەرێ گۆتن و دەربڕینا دەنگان',
            ar: 'مدرب النطق ومخارج الحروف والصوتيات',
            en: 'Pronunciation & Phonetics Coach',
          })}
        </h1>
      </div>

      {/* Drill Picker + Active Lab */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 space-y-2 max-h-[520px] overflow-y-auto">
          {drills.map((d, idx) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setSelectedIdx(idx);
                setScoreResult(null);
              }}
              className={`w-full p-3 rounded-2xl border text-start cursor-pointer transition-colors ${
                selectedIdx === idx
                  ? 'bg-[#0F172A] text-white dark:bg-[#FFD100] dark:text-[#0B132B] border-transparent'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              <span className="text-[11px] font-bold opacity-75 block">{d.cefr} · {d.category}</span>
              <p dir={langMeta.isRTL ? 'rtl' : 'ltr'} className="text-xs font-black wrap-safe mt-0.5">
                {d.targetText}
              </p>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 space-y-4">
            <p dir={langMeta.isRTL ? 'rtl' : 'ltr'} className="text-xl font-black wrap-safe">
              {activeDrill.targetText}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 wrap-safe">
              {uiLang === 'ar'
                ? activeDrill.uiMeaning.ar
                : uiLang === 'badini'
                ? activeDrill.uiMeaning.badini
                : uiLang === 'en'
                ? activeDrill.uiMeaning.en
                : activeDrill.uiMeaning.ku}
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleListen(1.0)}
                className="px-3.5 py-2 rounded-xl bg-[#009739] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>{pickUi(uiLang, { ku: 'گوێگرتن', badini: 'گوهلێبوون', ar: 'استماع', en: 'Normal' })}</span>
              </button>
              <button
                type="button"
                onClick={() => handleListen(0.65)}
                className="px-3.5 py-2 rounded-xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Snail className="w-4 h-4" />
                <span>{pickUi(uiLang, { ku: 'هێواش و ڕوون', badini: 'هێدی و روون', ar: 'بطيء وواضح', en: 'Slow Clear' })}</span>
              </button>
            </div>

            <PitchWaveformAnalyzer
              uiLang={uiLang}
              targetLang={targetLang}
              targetPhrase={activeDrill.targetText}
              isRecording={isRecording}
              isPlayingNative={isPlayingNative}
              getTimeDomainData={() => recorderRef.current?.getTimeDomainData() || null}
              getFrequencyData={() => recorderRef.current?.getFrequencyData() || null}
              getSampleRate={() => recorderRef.current?.getSampleRate() || 44100}
              onWordClick={(w) => playWordOrSentence(w, targetLang, 0.65, selectedVoice)}
            />

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {!isRecording ? (
              <button
                type="button"
                disabled={analyzing}
                onClick={handleStartMic}
                className="w-full py-3 rounded-2xl bg-[#009739] hover:bg-emerald-700 text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
                <span>
                  {analyzing
                    ? pickUi(uiLang, { ku: 'پشکنینی بێژەکردن...', badini: 'پشکنینا گۆتنێ...', ar: 'جارٍ فحص النطق...', en: 'Analyzing Pronunciation...' })
                    : pickUi(uiLang, { ku: 'تاقیکردنەوە بە مایکرۆفۆن', badini: 'ئەزموون ب مایکرۆفۆنی', ar: 'تحدث للتحقق من النطق', en: 'Speak & Check' })}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopMic}
                className="w-full py-3 rounded-2xl bg-[#ED2024] text-white text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
              >
                <Square className="w-4 h-4" />
                <span>{pickUi(uiLang, { ku: 'وەستان و هەڵسەنگاندن', badini: 'راوەستاندن', ar: 'إيقاف وتقييم', en: 'Stop & Grade' })}</span>
              </button>
            )}

            {scoreResult && (
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                <p className="font-black text-sm text-[#009739] dark:text-[#FFD100]">
                  {scoreResult.overallScore}% · {scoreResult.cefrLevel}
                </p>
                <p className="wrap-safe">
                  {uiLang === 'ar'
                    ? scoreResult.feedbackArabic || scoreResult.feedbackEnglish
                    : uiLang === 'badini'
                    ? scoreResult.feedbackBadini || scoreResult.feedbackKurdish
                    : uiLang === 'en'
                    ? scoreResult.feedbackEnglish
                    : scoreResult.feedbackKurdish}
                </p>
              </div>
            )}
          </div>

          {/* Minimal Pairs Comparison */}
          <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 space-y-3">
            <h2 className="text-sm font-black">
              {pickUi(uiLang, { ku: 'وشە هاوشێوەکان لە دەنگدا', badini: 'پەیڤێن وەک ئێک د دەنگی دا', ar: 'التفريق بين الأصوات المتشابهة', en: 'Minimal Sound Pairs Practice' })}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MINIMAL_PAIRS.map((mp) => (
                <div key={mp.id} className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{mp.soundDifference}</span>
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => playWordOrSentence(mp.wordA, 'en', 0.65, selectedVoice)}
                      className="flex-1 py-1.5 px-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black flex items-center justify-between cursor-pointer"
                    >
                      <span>{mp.wordA}</span>
                      <Volume2 className="w-3.5 h-3.5 text-[#009739]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => playWordOrSentence(mp.wordB, 'en', 0.65, selectedVoice)}
                      className="flex-1 py-1.5 px-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black flex items-center justify-between cursor-pointer"
                    >
                      <span>{mp.wordB}</span>
                      <Volume2 className="w-3.5 h-3.5 text-amber-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
