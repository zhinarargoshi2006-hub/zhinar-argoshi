import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  IeltsSessionRecord,
  IeltsSpeakingFeedback,
  IeltsTrack,
  UILanguage,
} from '../../types';
import { IELTS_SPEAKING_PROMPTS } from '../../data/ieltsBank';
import { submitIeltsSpeakingTurn } from '../../services/api';
import { pickUi } from '../../data/languages';
import {
  playBase64Audio,
  playWordOrSentence,
  stopCurrentAudio,
  VoiceRecorder,
} from '../../utils/audio';
import {
  AlertCircle,
  Clock,
  Loader2,
  Mic,
  RefreshCw,
  Square,
  Volume2,
  Send,
  Radio,
  Play,
  Headphones,
} from 'lucide-react';

interface IeltsSpeakingCoachProps {
  track: IeltsTrack;
  uiLang: UILanguage;
  selectedVoice: string;
  initialPromptId?: string | null;
  onSaveSession: (session: Omit<IeltsSessionRecord, 'userId'>) => Promise<void>;
}

interface ChatTurn {
  role: 'assistant' | 'user';
  content: string;
  audioBase64?: string | null;
  userAudioUrl?: string | null;
}

export const IeltsSpeakingCoach: React.FC<IeltsSpeakingCoachProps> = ({
  track,
  uiLang,
  selectedVoice,
  initialPromptId,
  onSaveSession,
}) => {
  const [promptIdx, setPromptIdx] = useState(0);
  const [part, setPart] = useState<'part1' | 'part2' | 'part3'>('part1');
  const [handsFree, setHandsFree] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);
  const [typedReply, setTypedReply] = useState('');
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [latestFeedback, setLatestFeedback] = useState<IeltsSpeakingFeedback | null>(null);
  const [prepLeft, setPrepLeft] = useState(0);
  const [talkLeft, setTalkLeft] = useState(0);
  const [waveformLevels, setWaveformLevels] = useState<number[]>(() => Array(16).fill(12));
  const [lastRecordingUrl, setLastRecordingUrl] = useState<string | null>(null);
  const [playingUserUrl, setPlayingUserUrl] = useState<string | null>(null);

  const recorderRef = useRef<VoiceRecorder | null>(null);
  const startedAtRef = useRef<number>(0);
  const silenceTimerRef = useRef<number | null>(null);
  const waveformRafRef = useRef<number | null>(null);
  const userAudioUrlsRef = useRef<string[]>([]);
  const userPlaybackRef = useRef<HTMLAudioElement | null>(null);
  const hasSpokenRef = useRef<boolean>(false);
  const silenceStartRef = useRef<number>(0);
  const handsFreeRef = useRef<boolean>(handsFree);
  const lastFailedRef = useRef<
    | { type: 'voice'; base64: string; mimeType: string; durationSeconds: number; userAudioUrl?: string | null }
    | { type: 'typed'; text: string }
    | null
  >(null);

  useEffect(() => {
    handsFreeRef.current = handsFree;
  }, [handsFree]);

  useEffect(() => {
    if (!recording) {
      setRecordSeconds(0);
      setWaveformLevels(Array(16).fill(12));
      if (waveformRafRef.current) {
        cancelAnimationFrame(waveformRafRef.current);
        waveformRafRef.current = null;
      }
      return;
    }
    const timer = window.setInterval(() => {
      setRecordSeconds(Math.max(0, Math.floor((Date.now() - startedAtRef.current) / 1000)));
    }, 500);

    const sampleWaveform = () => {
      const freq = recorderRef.current?.getFrequencyData();
      if (freq && freq.length >= 16) {
        const next: number[] = [];
        const step = Math.max(1, Math.floor(freq.length / 2 / 16));
        for (let i = 0; i < 16; i++) {
          let sum = 0;
          for (let j = 0; j < step; j++) {
            sum += freq[i * step + j] || 0;
          }
          const avg = sum / step;
          next.push(Math.max(12, Math.min(100, Math.round((avg / 180) * 100))));
        }
        setWaveformLevels(next);
      }
      waveformRafRef.current = requestAnimationFrame(sampleWaveform);
    };
    waveformRafRef.current = requestAnimationFrame(sampleWaveform);

    return () => {
      window.clearInterval(timer);
      if (waveformRafRef.current) {
        cancelAnimationFrame(waveformRafRef.current);
        waveformRafRef.current = null;
      }
    };
  }, [recording]);

  const revokeAllUserAudioUrls = () => {
    if (userPlaybackRef.current) {
      try {
        userPlaybackRef.current.pause();
      } catch {}
      userPlaybackRef.current = null;
    }
    setPlayingUserUrl(null);
    userAudioUrlsRef.current.forEach((u) => {
      try {
        URL.revokeObjectURL(u);
      } catch {}
    });
    userAudioUrlsRef.current = [];
    setLastRecordingUrl(null);
  };

  const playUserRecording = (url: string) => {
    if (!url) return;
    stopCurrentAudio();
    if (userPlaybackRef.current) {
      try {
        userPlaybackRef.current.pause();
      } catch {}
      if (playingUserUrl === url) {
        userPlaybackRef.current = null;
        setPlayingUserUrl(null);
        return;
      }
    }
    const audio = new Audio(url);
    userPlaybackRef.current = audio;
    setPlayingUserUrl(url);
    audio.onended = () => {
      setPlayingUserUrl(null);
      userPlaybackRef.current = null;
    };
    audio.onerror = () => {
      setPlayingUserUrl(null);
      userPlaybackRef.current = null;
    };
    audio.play().catch(() => {
      setPlayingUserUrl(null);
      userPlaybackRef.current = null;
    });
  };

  useEffect(() => {
    if (initialPromptId) {
      const idx = IELTS_SPEAKING_PROMPTS.findIndex((p) => p.id === initialPromptId);
      if (idx >= 0) setPromptIdx(idx);
    }
  }, [initialPromptId]);

  const activePrompt = useMemo(
    () => IELTS_SPEAKING_PROMPTS[promptIdx] || IELTS_SPEAKING_PROMPTS[0],
    [promptIdx]
  );

  const currentQuestionText = useMemo(() => {
    if (part === 'part1') return activePrompt.part1Questions[0];
    if (part === 'part2') {
      return `${activePrompt.part2CueCard.title} — ${activePrompt.part2CueCard.bullets.join('; ')}`;
    }
    return activePrompt.part3Questions[0];
  }, [activePrompt, part]);

  useEffect(() => {
    stopCurrentAudio();
    revokeAllUserAudioUrls();
    setMessages([{ role: 'assistant', content: currentQuestionText }]);
    setLatestFeedback(null);
    setErrorMsg(null);
    setCanRetry(false);
    lastFailedRef.current = null;
    setPrepLeft(0);
    setTalkLeft(0);
  }, [activePrompt.id, part, currentQuestionText]);

  useEffect(() => {
    if (prepLeft <= 0 && talkLeft <= 0) return;
    const t = window.setInterval(() => {
      setPrepLeft((p) => (p > 0 ? p - 1 : 0));
      setTalkLeft((k) => (k > 0 ? k - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [prepLeft, talkLeft]);

  useEffect(() => {
    return () => {
      if (silenceTimerRef.current) window.clearInterval(silenceTimerRef.current);
      if (waveformRafRef.current) cancelAnimationFrame(waveformRafRef.current);
      revokeAllUserAudioUrls();
      stopCurrentAudio();
    };
  }, []);

  const clearSilenceWatcher = () => {
    if (silenceTimerRef.current) {
      window.clearInterval(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const evaluateVoicePayload = async (
    base64: string,
    mimeType: string,
    durationSeconds: number,
    userAudioUrl?: string | null
  ) => {
    setBusy(true);
    setErrorMsg(null);
    setCanRetry(false);
    try {
      const result = await submitIeltsSpeakingTurn({
        part,
        topic: activePrompt.topic,
        promptText: currentQuestionText,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        audioBase64: base64,
        mimeType,
        durationSeconds,
        requestAudio: true,
        voiceName: selectedVoice,
        uiLang,
      });

      lastFailedRef.current = null;
      setMessages((prev) => [
        ...prev,
        { role: 'user', content: result.transcript, userAudioUrl: userAudioUrl || null },
        { role: 'assistant', content: result.examinerReply, audioBase64: result.audioBase64 },
      ]);
      setLatestFeedback(result);

      await onSaveSession({
        id: `ielts_speaking_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        skill: 'speaking',
        track,
        mockId: `${activePrompt.id}_${part}`,
        title: `${activePrompt.topic} (${part.toUpperCase()})`,
        bandEstimate: result.overallBand,
        criteria: result.criteria,
        promptText: currentQuestionText,
        userResponse: result.transcript,
        feedbackSummary: pickUi(uiLang, result.summary),
        durationSeconds,
        timestamp: Date.now(),
      });

      if (result.audioBase64) {
        await playBase64Audio(result.audioBase64);
        if (handsFreeRef.current) {
          setTimeout(() => {
            if (handsFreeRef.current) startRecording();
          }, 300);
        }
      }
    } catch (err: any) {
      const code = String(err?.message || '');
      if (code === 'NO_SPEECH_DETECTED') {
        lastFailedRef.current = null;
        setCanRetry(false);
        setErrorMsg(
          pickUi(uiLang, {
            ku: 'دەنگ نەبیسترا — تکایە نزیکتر لە مایکرۆفۆن قسە بکە یان وەڵامەکەت لە خوارەوە بنووسە.',
            badini: 'دەنگ نەهاتە بیستن — نێزیکتر ل مایکرۆفۆنێ باخڤە یان ل خوارێ بنڤیسە.',
            ar: 'لم يُرصد صوت واضح — يرجى التحدث بالقرب من الميكروفون أو كتابة إجابتك بالأسفل.',
            en: 'No clear speech detected. Speak closer to the microphone or type your answer below.',
          })
        );
      } else {
        lastFailedRef.current = { type: 'voice', base64, mimeType, durationSeconds, userAudioUrl };
        setCanRetry(true);
        setErrorMsg(
          pickUi(uiLang, {
            ku: 'پەیوەندی لەگەڵ هەڵسەنگێنەر پچڕا. دوگمەی «دووبارە هەوڵدان» دابگرە.',
            badini: 'پەیوەندی دگەل هەلسەنگێنەری بچڕیا. «دووبارە هەول بدە» داگرە.',
            ar: 'تعذّر الاتصال بالمقيم مؤقتاً. اضغط على «إعادة المحاولة».',
            en: 'Could not reach the speaking evaluator right now. Tap Retry to try again.',
          })
        );
      }
    } finally {
      setBusy(false);
    }
  };

  const stopAndEvaluate = async () => {
    clearSilenceWatcher();
    const rec = recorderRef.current;
    if (!rec || !rec.isRecording()) return;
    setRecording(false);
    try {
      const { blob, base64, mimeType } = await rec.stop();
      const durationSeconds = Math.max(2, Math.round((Date.now() - startedAtRef.current) / 1000));
      let userAudioUrl: string | null = null;
      if (blob && blob.size > 0 && typeof URL !== 'undefined') {
        userAudioUrl = URL.createObjectURL(blob);
        userAudioUrlsRef.current.push(userAudioUrl);
        setLastRecordingUrl(userAudioUrl);
      }
      await evaluateVoicePayload(base64, mimeType, durationSeconds, userAudioUrl);
    } catch {
      setBusy(false);
      setErrorMsg(
        pickUi(uiLang, {
          ku: 'نەتوانرا تۆماری دەنگەکە بخوێنرێتەوە. تکایە دووبارە تۆمار بکەرەوە.',
          badini: 'نەشیا تۆمارێ بخوینیت. دووبارە تۆمار بکە.',
          ar: 'تعذّر قراءة التسجيل الصوتي. يرجى إعادة المحاولة.',
          en: 'Could not read the recorded audio. Please record again.',
        })
      );
    }
  };

  const startRecording = async () => {
    if (recording || busy) return;
    stopCurrentAudio();
    setErrorMsg(null);
    setCanRetry(false);
    hasSpokenRef.current = false;
    silenceStartRef.current = 0;

    try {
      const rec = new VoiceRecorder();
      await rec.start();
      recorderRef.current = rec;
      startedAtRef.current = Date.now();
      setRecording(true);

      if (handsFreeRef.current) {
        silenceTimerRef.current = window.setInterval(() => {
          const r = recorderRef.current;
          if (!r || !r.isRecording()) {
            clearSilenceWatcher();
            return;
          }
          const td = r.getTimeDomainData();
          if (!td) return;
          let sumSq = 0;
          for (let i = 0; i < td.length; i++) sumSq += td[i] * td[i];
          const rms = Math.sqrt(sumSq / td.length);
          const now = Date.now();
          if (rms > 0.025) {
            hasSpokenRef.current = true;
            silenceStartRef.current = 0;
          } else if (hasSpokenRef.current) {
            if (!silenceStartRef.current) silenceStartRef.current = now;
            if (now - silenceStartRef.current > 2100 && now - startedAtRef.current > 2200) {
              stopAndEvaluate();
            }
          }
        }, 180);
      }
    } catch (err: any) {
      const code = String(err?.message || err?.name || '');
      if (code === 'PERMISSION_DENIED' || code === 'NotAllowedError' || code === 'PermissionDeniedError') {
        setErrorMsg(
          pickUi(uiLang, {
            ku: 'مۆڵەتی مایکرۆفۆن ڕەتکرایەوە. تکایە لە ڕێکخستنی وێبگەڕ ڕێگە بە مایکرۆفۆن بدە، یان وەڵامەکەت لە خوارەوە بنووسە.',
            badini: 'مۆلەتا مایکرۆفۆنێ هاتە رەتکرن. ژ رێکخستنێن براوزەری رێکێ بدێ یان ل خوارێ بنڤیسە.',
            ar: 'تم رفض إذن الميكروفون. يرجى السماح بالوصول من إعدادات المتصفح أو كتابة إجابتك بالأسفل.',
            en: 'Microphone permission denied. Allow microphone access in your browser settings, or type your answer below.',
          })
        );
      } else if (code === 'BROWSER_UNSUPPORTED_MEDIA_DEVICES') {
        setErrorMsg(
          pickUi(uiLang, {
            ku: 'ئەم وێبگەڕە پشتگیری مایکرۆفۆن ناکات. دەتوانیت وەڵامەکەت بە نووسین بنێریت.',
            badini: 'ئەڤ براوزەرە پشتەڤانیا مایکرۆفۆنێ ناکەت. دشی ب نڤیسین بەرسڤ بدەی.',
            ar: 'هذا المتصفح لا يدعم تسجيل الصوت. يمكنك كتابة إجابتك بالأسفل.',
            en: 'This browser does not support microphone recording. You can type your answer below.',
          })
        );
      } else if (code === 'NotFoundError' || code === 'DevicesNotFoundError') {
        setErrorMsg(
          pickUi(uiLang, {
            ku: 'هیچ مایکرۆفۆنێک نەدۆزرایەوە. تکایە مایکرۆفۆن پەیوەست بکە یان بە نووسین وەڵام بدەرەوە.',
            badini: 'چ مایکرۆفۆن نەهاتنە دیتن. ب نڤیسین بەرسڤ بدە.',
            ar: 'لم يتم العثور على ميكروفون. يرجى توصيل ميكروفون أو كتابة إجابتك بالأسفل.',
            en: 'No microphone was detected. Connect a microphone or type your answer below.',
          })
        );
      } else {
        setErrorMsg(
          pickUi(uiLang, {
            ku: 'نەتوانرا مایکرۆفۆن کارپێبکرێت. دەتوانیت ڕێگە بە مایکرۆفۆن بدەیت یان وەڵامەکەت لە خوارەوە بنووسیت.',
            badini: 'نەشیا مایکرۆفۆنێ کارپێبکەت. دشی ل خوارێ بنڤیسی.',
            ar: 'تعذّر تشغيل الميكروفون. يمكنك المحاولة مجدداً أو كتابة إجابتك بالأسفل.',
            en: 'Could not start the microphone. Please check browser permissions or type your answer below.',
          })
        );
      }
    }
  };

  const evaluateTypedText = async (clean: string) => {
    setBusy(true);
    setErrorMsg(null);
    setCanRetry(false);
    try {
      const result = await submitIeltsSpeakingTurn({
        part,
        topic: activePrompt.topic,
        promptText: currentQuestionText,
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        userTranscript: clean,
        durationSeconds: Math.max(4, Math.round(clean.split(/\s+/).length / 2)),
        requestAudio: true,
        voiceName: selectedVoice,
        uiLang,
      });
      lastFailedRef.current = null;
      setTypedReply('');
      setMessages((prev) => [
        ...prev,
        { role: 'user', content: result.transcript },
        { role: 'assistant', content: result.examinerReply, audioBase64: result.audioBase64 },
      ]);
      setLatestFeedback(result);
      await onSaveSession({
        id: `ielts_speaking_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        skill: 'speaking',
        track,
        mockId: `${activePrompt.id}_${part}`,
        title: `${activePrompt.topic} (${part.toUpperCase()})`,
        bandEstimate: result.overallBand,
        criteria: result.criteria,
        promptText: currentQuestionText,
        userResponse: result.transcript,
        feedbackSummary: pickUi(uiLang, result.summary),
        durationSeconds: result.durationSeconds,
        timestamp: Date.now(),
      });
      if (result.audioBase64) await playBase64Audio(result.audioBase64);
    } catch {
      lastFailedRef.current = { type: 'typed', text: clean };
      setCanRetry(true);
      setErrorMsg(
        pickUi(uiLang, {
          ku: 'هەڵسەنگێنەر ئێستا وەڵامی نەدایەوە. دوگمەی «دووبارە هەوڵدان» دابگرە.',
          badini: 'هەلسەنگێنەری نوکە بەرسڤ نەدا. «دووبارە هەول بدە» داگرە.',
          ar: 'لم يتمكن المقيم من الرد حالياً. اضغط على «إعادة المحاولة».',
          en: 'The evaluator did not respond right now. Tap Retry to send your answer again.',
        })
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSendTyped = async () => {
    const clean = typedReply.trim();
    if (!clean || busy) return;
    await evaluateTypedText(clean);
  };

  const handleRetryLast = async () => {
    const last = lastFailedRef.current;
    if (!last || busy) return;
    if (last.type === 'typed') {
      await evaluateTypedText(last.text);
    } else {
      await evaluateVoicePayload(last.base64, last.mimeType, last.durationSeconds, last.userAudioUrl);
    }
  };

  const handleShuffle = () => {
    setPromptIdx((idx) => (idx + 1) % IELTS_SPEAKING_PROMPTS.length);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(['part1', 'part2', 'part3'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPart(p)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase cursor-pointer ${
                part === p
                  ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
                  : 'bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700'
              }`}
            >
              {p.replace('part', 'Part ')}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setHandsFree((h) => !h)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
              handsFree
                ? 'bg-[#009739]/15 border-[#009739] text-[#009739] dark:text-emerald-300'
                : 'bg-white dark:bg-[#14213D] border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            {handsFree
              ? pickUi(uiLang, { ku: 'بێ دەست (چالاک)', badini: 'بێ دەست (چالاک)', ar: 'تلقائي (نشط)', en: 'Hands-Free ON' })
              : pickUi(uiLang, { ku: 'دەستی (پاڵنان)', badini: 'دەستی (پالدان)', ar: 'اضغط للتحدث', en: 'Push-to-Talk' })}
          </button>

          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 text-xs font-bold cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            #{activePrompt.variantNumber}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black text-[#009739] dark:text-emerald-400">
            Topic: {activePrompt.topic}
          </span>
          {part === 'part2' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPrepLeft(60);
                  setTalkLeft(0);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-[#FFD100] text-[11px] font-black cursor-pointer"
              >
                <Clock className="w-3 h-3" />
                {prepLeft > 0 ? `Prep ${prepLeft}s` : '1 min Prep'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrepLeft(0);
                  setTalkLeft(120);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#009739]/15 text-[#009739] dark:text-emerald-300 text-[11px] font-black cursor-pointer"
              >
                <Clock className="w-3 h-3" />
                {talkLeft > 0 ? `Talk ${talkLeft}s` : '2 min Talk'}
              </button>
            </div>
          )}
        </div>

        {part === 'part2' ? (
          <div dir="ltr" className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5">
            <p className="text-sm font-black text-slate-900 dark:text-white">
              {activePrompt.part2CueCard.title}
            </p>
            <ul className="list-disc ps-5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-0.5">
              {activePrompt.part2CueCard.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        ) : (
          <p dir="ltr" className="text-sm font-bold text-slate-800 dark:text-slate-100">
            {currentQuestionText}
          </p>
        )}

        {/* Conversation Feed */}
        <div className="space-y-2.5 max-h-72 overflow-y-auto pt-1">
          {messages.map((m, idx) => (
            <div
              key={idx}
              dir="ltr"
              className={`p-3 rounded-2xl text-xs sm:text-sm flex items-start justify-between gap-2 ${
                m.role === 'assistant'
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white me-4 sm:me-6'
                  : 'bg-[#0F172A] text-[#FFD100] ms-4 sm:ms-6'
              }`}
            >
              <p className="leading-relaxed">
                <strong className="me-1.5 text-[11px] opacity-75">
                  {m.role === 'assistant' ? 'Examiner:' : 'You:'}
                </strong>
                {m.content}
              </p>
              {m.role === 'assistant' ? (
                <button
                  type="button"
                  onClick={() =>
                    m.audioBase64
                      ? playBase64Audio(m.audioBase64)
                      : playWordOrSentence(m.content, 'en', 1.0, selectedVoice)
                  }
                  className="shrink-0 p-1.5 rounded-lg bg-white/80 dark:bg-slate-700 text-slate-800 dark:text-white cursor-pointer"
                  aria-label="Listen"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
              ) : m.userAudioUrl ? (
                <button
                  type="button"
                  onClick={() => playUserRecording(m.userAudioUrl!)}
                  className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FFD100]/20 text-[#FFD100] text-[10px] font-black cursor-pointer"
                  aria-label="Play my recording"
                  title={pickUi(uiLang, {
                    ku: 'گوێگرتن لە دەنگی خۆت',
                    badini: 'گوهلێبوونا دەنگێ خۆ',
                    ar: 'استمع لتسجيلك',
                    en: 'Play my recording',
                  })}
                >
                  <Play className="w-3 h-3" />
                  <span>{playingUserUrl === m.userAudioUrl ? '...' : pickUi(uiLang, { ku: 'دەنگت', badini: 'دەنگێ تە', ar: 'صوتك', en: 'Play' })}</span>
                </button>
              ) : null}
            </div>
          ))}
        </div>

        {errorMsg && (
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#ED2024]/10 border border-[#ED2024]/30 text-xs font-bold text-[#ED2024]">
            <div className="flex items-start gap-2 min-w-0 flex-1">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
            {canRetry && (
              <button
                type="button"
                disabled={busy}
                onClick={handleRetryLast}
                className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#ED2024] text-white text-xs font-black cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {pickUi(uiLang, { ku: 'دووبارە هەوڵدان', badini: 'دووبارە هەول بدە', ar: 'إعادة المحاولة', en: 'Retry' })}
              </button>
            )}
          </div>
        )}

        {/* Live Microphone Waveform Visualizer */}
        {recording && (
          <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-[#ED2024]/10 border border-[#ED2024]/30">
            <div className="flex items-center gap-2 text-xs font-black text-[#ED2024] shrink-0 tabular-nums">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ED2024] animate-pulse" />
              <span>{recordSeconds}s</span>
            </div>
            <div className="flex-1 flex items-center justify-center gap-1 h-8" aria-hidden="true">
              {waveformLevels.map((lvl, i) => (
                <span
                  key={i}
                  className="w-1.5 rounded-full bg-[#ED2024] transition-all duration-75"
                  style={{ height: `${lvl}%` }}
                />
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          {!recording ? (
            <button
              type="button"
              disabled={busy}
              onClick={startRecording}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#009739] hover:bg-emerald-700 disabled:opacity-60 text-white font-black text-sm cursor-pointer"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mic className="w-4 h-4" />}
              {busy
                ? pickUi(uiLang, { ku: 'لە هەڵسەنگاندندایە...', badini: 'ل هەلسەنگاندنێ...', ar: 'جارٍ التحليل...', en: 'Analyzing...' })
                : pickUi(uiLang, { ku: 'دەستپێکردنی قسەکردن', badini: 'دەستپێکرنا ئاخفتنێ', ar: 'ابدأ التحدث', en: 'Speak Answer' })}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopAndEvaluate}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#ED2024] text-white font-black text-sm cursor-pointer tabular-nums"
            >
              <Square className="w-4 h-4" />
              {pickUi(uiLang, {
                ku: `وەستاندن و ناردن (${recordSeconds}s)`,
                badini: `راوستاندن و هنارتن (${recordSeconds}s)`,
                ar: `إيقاف وتقييم (${recordSeconds}ث)`,
                en: `Stop & Evaluate (${recordSeconds}s)`,
              })}
            </button>
          )}

          <div className="flex-1 flex items-center gap-2 min-w-[200px]">
            <input
              type="text"
              dir="ltr"
              value={typedReply}
              disabled={busy || recording}
              onChange={(e) => setTypedReply(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendTyped()}
              placeholder={pickUi(uiLang, {
                ku: 'یان وەڵامەکەت بە ئینگلیزی بنووسە...',
                badini: 'یان بەرسڤا خۆ ب ئینگلیزی بنڤیسە...',
                ar: 'أو اكتب إجابتك بالإنجليزية...',
                en: 'Or type your answer...',
              })}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#009739]"
            />
            <button
              type="button"
              disabled={busy || recording || !typedReply.trim()}
              onClick={handleSendTyped}
              className="p-2.5 rounded-xl bg-[#0F172A] text-[#FFD100] disabled:opacity-40 cursor-pointer"
              aria-label="Send reply"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Self-playback of the user's latest recorded answer */}
        {lastRecordingUrl && !recording && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs">
            <div className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200">
              <Headphones className="w-4 h-4 text-[#009739]" />
              <span>
                {pickUi(uiLang, {
                  ku: 'دوایین تۆماری دەنگت',
                  badini: 'دوماهی تۆمارا دەنگێ تە',
                  ar: 'آخر تسجيل صوتي لك',
                  en: 'Your latest voice recording',
                })}
              </span>
            </div>
            <button
              type="button"
              onClick={() => playUserRecording(lastRecordingUrl)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F172A] text-[#FFD100] text-xs font-black cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              {playingUserUrl === lastRecordingUrl
                ? pickUi(uiLang, { ku: 'ڕاگرتن', badini: 'راگرتن', ar: 'إيقاف', en: 'Stop' })
                : pickUi(uiLang, { ku: 'گوێبگرە', badini: 'گوهبدێ', ar: 'استمع لتسجيلك', en: 'Play Recording' })}
            </button>
          </div>
        )}
      </div>

      {latestFeedback && (
        <div className="bg-white dark:bg-[#14213D] border-2 border-[#009739]/40 rounded-3xl p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#009739] dark:text-emerald-300">
                {latestFeedback.isTyped
                  ? pickUi(uiLang, {
                      ku: 'خەمڵاندنی وەڵامی نووسراو (بێ نمرەی بێژەکردن)',
                      badini: 'خەملاندنا بەرسڤا نڤیسی (بێ نمرێ گۆتنێ)',
                      ar: 'تقدير الإجابة المكتوبة (بدون تقييم النطق)',
                      en: 'Typed Practice Estimate (Pronunciation N/A)',
                    })
                  : pickUi(uiLang, {
                      ku: 'خەمڵاندنی مەشقی قسەکردن (نافەرمی)',
                      badini: 'خەملاندنا مەشقا ئاخفتنێ (نافەرمی)',
                      ar: 'تقدير المحادثة التدريبي (غير رسمي)',
                      en: 'Speaking Estimate (Unofficial)',
                    })}
              </p>
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                Band {latestFeedback.overallBand.toFixed(1)}
              </p>
            </div>
            {!latestFeedback.isTyped ? (
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {latestFeedback.paceWpm} WPM
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                  {latestFeedback.durationSeconds}s
                </span>
              </div>
            ) : (
              <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-700 dark:text-[#FFD100] text-xs font-bold">
                {pickUi(uiLang, { ku: 'نووسراو', badini: 'نڤیسی', ar: 'مكتوب', en: 'Typed Mode' })}
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { k: 'Fluency', v: latestFeedback.criteria.fluencyCoherence, na: false },
              { k: 'Vocabulary', v: latestFeedback.criteria.lexicalResource, na: false },
              { k: 'Grammar', v: latestFeedback.criteria.grammaticalRange, na: false },
              {
                k: 'Pronunciation',
                v: latestFeedback.criteria.pronunciation,
                na: Boolean(latestFeedback.isTyped),
              },
            ].map((item) => (
              <div key={item.k} className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-center">
                <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{item.k}</p>
                <p className="text-lg font-black text-[#009739] dark:text-[#FFD100] tabular-nums">
                  {item.na ? 'N/A' : item.v.toFixed(1)}
                </p>
              </div>
            ))}
          </div>

          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-slate-50 dark:bg-slate-900 rounded-2xl p-3 border border-slate-200 dark:border-slate-700">
            {pickUi(uiLang, latestFeedback.summary)}
          </p>

          <div className="text-xs space-y-1">
            <p dir="ltr" className="text-slate-600 dark:text-slate-300">
              <strong>Pacing & Flow:</strong> {latestFeedback.pauseNotes}
            </p>
            {latestFeedback.fillerWordsFound.length > 0 && (
              <p dir="ltr" className="text-amber-700 dark:text-[#FFD100] font-bold">
                Filler words: {latestFeedback.fillerWordsFound.join(', ')}
              </p>
            )}
          </div>

          {latestFeedback.corrections.length > 0 && (
            <div className="space-y-2 pt-1">
              {latestFeedback.corrections.map((c, i) => (
                <div key={i} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                  <p dir="ltr" className="line-through text-[#ED2024] font-semibold">{c.original}</p>
                  <p dir="ltr" className="text-[#009739] dark:text-emerald-400 font-black">{c.improved}</p>
                  <p className="text-slate-700 dark:text-slate-300">{pickUi(uiLang, c.explanation)}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
