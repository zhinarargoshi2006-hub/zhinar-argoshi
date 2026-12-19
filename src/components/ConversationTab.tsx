import React, { useState, useRef } from 'react';
import { ChatMessage, TargetLanguage, UILanguage } from '../types';
import { getLearningLanguageMeta, pickUi } from '../data/languages';
import { chatWithTutor } from '../services/api';
import { playBase64Audio, playWordOrSentence, VoiceRecorder } from '../utils/audio';
import {
  Send,
  Mic,
  Square,
  Volume2,
  Snail,
  Loader2,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  MessageSquare,
} from 'lucide-react';

interface ConversationTabProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  currentCefr: string;
  unlockedScenarios: string[];
}

const SCENARIOS = [
  {
    id: 'daily_greeting',
    title: { ku: 'گفتوگۆی ڕۆژانە و هاوڕێیەتی', badini: 'ئاخفتنا رۆژانە و هەڤالینی', ar: 'المحادثة اليومية الودية', en: 'Everyday Friendly Chat' },
  },
  {
    id: 'cafe_travel',
    title: { ku: 'گەشتکردن و کافتریا', badini: 'گەشت و کافتریا', ar: 'السفر والمقهى', en: 'Travel & Cafe Ordering' },
  },
  {
    id: 'medical_pro',
    title: { ku: 'سەردانی پزیشک و نەخۆشخانە', badini: 'سەرەدانا نۆشداری', ar: 'العيادة والصحة', en: 'Medical & Clinic Visit' },
  },
  {
    id: 'career_pro',
    title: { ku: 'چاوپێکەوتنی کار و خوێندن', badini: 'چاڤپێکەفتنا کاری', ar: 'مقابلة العمل والدراسة', en: 'Career & Academic Interview' },
  },
];

export const ConversationTab: React.FC<ConversationTabProps> = ({
  uiLang,
  targetLang,
  selectedVoice,
  currentCefr,
}) => {
  const [scenario, setScenario] = useState(SCENARIOS[0].id);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recorderRef = useRef<VoiceRecorder | null>(null);
  const langMeta = getLearningLanguageMeta(targetLang);

  const sendToAiFriend = async (opts: { text?: string; audioBase64?: string; mimeType?: string }) => {
    setLoading(true);
    setErrorMsg(null);
    const userDisplayText =
      opts.text ||
      pickUi(uiLang, {
        ku: '[تۆماری دەنگ نێردرا]',
        badini: '[تۆمارا دەنگی هاتە فرێکرن]',
        ar: '[تم إرسال رسالة صوتية]',
        en: '[Voice recording sent]',
      });

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: userDisplayText,
      timestamp: Date.now(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputText('');

    try {
      const resp = await chatWithTutor({
        messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
        scenario,
        targetLanguage: targetLang,
        uiLanguage: uiLang,
        userLevel: currentCefr,
        requestAudio: true,
        voiceName: selectedVoice,
        audioBase64: opts.audioBase64,
        mimeType: opts.mimeType,
      });

      const assistantMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: resp.replyText,
        translation: resp.translation,
        phoneticHint: resp.phoneticHint,
        audioBase64: resp.audioBase64 || undefined,
        correctionTip: resp.correctionTip,
        suggestedReplies: resp.suggestedReplies,
        timestamp: Date.now(),
      };
      setMessages((prev) => {
        const updated = resp.heardTranscript
          ? prev.map((m) => (m.id === userMsg.id ? { ...m, content: resp.heardTranscript! } : m))
          : prev;
        return [...updated, assistantMsg];
      });

      if (resp.audioBase64) {
        playBase64Audio(resp.audioBase64, undefined, 1.0);
      } else {
        playWordOrSentence(resp.replyText, targetLang, 1.0, selectedVoice);
      }
    } catch (err: any) {
      const code = String(err?.message || '');
      if (code === 'NO_SPEECH_DETECTED') {
        setMessages((prev) => prev.filter((m) => m.id !== userMsg.id));
        setErrorMsg(
          pickUi(uiLang, {
            ku: 'هیچ دەنگێکی ڕوون لە تۆمارەکەدا نەبیسترا. تکایە نزیکتر لە مایکرۆفۆن قسە بکە.',
            badini: 'چ دەنگەکێ رۆهن نەهاتە گوهلێبوون. تکایە نێزیکتر ژ مایکرۆفۆنی باخڤە.',
            ar: 'لم يتم سماع كلام واضح في التسجيل. يرجى التحدث بالقرب من الميكروفون.',
            en: 'No clear speech detected in recording. Please speak closer to the microphone.',
          })
        );
      } else if (code === 'NETWORK_UNAVAILABLE') {
        setErrorMsg(
          pickUi(uiLang, {
            ku: 'پەیوەندی ئینتەرنێت بڕاوە. تکایە دووبارە هەوڵبدە.',
            badini: 'پەیوەندیا ئینتەرنێتێ بڕیا. تکایە دوبارە هەول بدە.',
            ar: 'انقطع الاتصال بالإنترنت. يرجى المحاولة مرة أخرى.',
            en: 'Network connection unavailable. Please try again.',
          })
        );
      } else {
        setErrorMsg(
          pickUi(uiLang, {
            ku: 'هاوڕێی زیرەک لە ئێستادا وەڵامی نەدایەوە. تکایە دووبارە هەوڵبدە.',
            badini: 'هەڤالێ زیرەک نها بەرسڤ نەدا. تکایە دوبارە هەول بدە.',
            ar: 'تعذر الرد من المساعد الذكي حالياً. يرجى المحاولة مرة أخرى.',
            en: 'AI Voice Friend could not respond right now. Please try again.',
          })
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStartMic = async () => {
    setErrorMsg(null);
    try {
      const rec = new VoiceRecorder();
      await rec.start();
      recorderRef.current = rec;
      setIsRecording(true);
    } catch {
      setErrorMsg(
        pickUi(uiLang, {
          ku: 'مۆڵەتی مایکرۆفۆن بدە بۆ قسەکردن لەگەڵ هاوڕێی زیرەک.',
          badini: 'مۆلەتا مایکرۆفۆنی بدە دا دگەل هەڤالێ زیرەک باخڤی.',
          ar: 'يرجى السماح بالوصول إلى الميكروفون للتحدث صوتياً.',
          en: 'Microphone permission is required for voice conversation.',
        })
      );
    }
  };

  const handleStopMic = async () => {
    if (!recorderRef.current) return;
    setIsRecording(false);
    try {
      const { base64, mimeType } = await recorderRef.current.stop();
      if (!base64 || base64.length < 200) {
        setErrorMsg('Audio recording was too short.');
        return;
      }
      await sendToAiFriend({ audioBase64: base64, mimeType });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Could not process recorded speech.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header & Scenario Picker */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-5 h-5 text-[#009739]" />
            <div>
              <h1 className="text-lg sm:text-xl font-black">
                {pickUi(uiLang, {
                  ku: 'هاوڕێی دەنگیی زیرەک و ڕاستکردنەوەی هەڵە',
                  badini: 'هەڤالێ دەنگی یێ زیرەک و راستڤەکرنا خەلەتیان',
                  ar: 'المحادثة الصوتية الذكية وتصحيح النطق والقواعد',
                  en: 'AI Voice Friend & Real-Time Coach',
                })}
              </h1>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {langMeta.names[uiLang]} · {currentCefr}
              </p>
            </div>
          </div>

          <select
            value={scenario}
            onChange={(e) => {
              setScenario(e.target.value);
              setMessages([]);
            }}
            className="h-9 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-xs font-bold"
          >
            {SCENARIOS.map((sc) => (
              <option key={sc.id} value={sc.id}>
                {pickUi(uiLang, sc.title)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Chat Area */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-6 min-h-[380px] flex flex-col justify-between gap-4">
        <div className="space-y-4 max-h-[460px] overflow-y-auto pe-1">
          {messages.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <Sparkles className="w-9 h-9 mx-auto text-[#FFD100]" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200 max-w-md mx-auto">
                {pickUi(uiLang, {
                  ku: `بە دەنگ یان نووسین بە زمانی ${langMeta.names.ku} قسە بکە؛ هاوڕێی زیرەک وەڵامت دەداتەوە و هەڵەی ڕێزمان و بێژەکردنت ڕاست دەکاتەوە.`,
                  badini: `ب دەنگ یان نڤیسین ب زمانێ ${langMeta.names.badini} باخڤە؛ هەڤالێ زیرەک بەرسڤێ ددەت و خەلەتیان راست دکەت.`,
                  ar: `تحدث أو اكتب بلغة ${langMeta.names.ar}؛ سيرد عليك المساعد الذكي ويصحح نطقك وقواعدك فوراً.`,
                  en: `Speak or write in ${langMeta.names.en}. Your AI friend replies naturally and corrects grammar and pronunciation.`,
                })}
              </p>
              <button
                type="button"
                onClick={() => sendToAiFriend({ text: 'Hello! Let us start practicing together.' })}
                className="px-4 py-2 rounded-xl bg-[#009739] text-white text-xs font-black cursor-pointer"
              >
                {pickUi(uiLang, { ku: 'دەستپێکردنی گفتوگۆ', badini: 'دەستپێکرنا ئاخفتنێ', ar: 'بدء المحادثة الآن', en: 'Start Conversation' })}
              </button>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} gap-2`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl p-4 space-y-2 ${
                    msg.role === 'user'
                      ? 'bg-[#0F172A] text-white dark:bg-[#FFD100] dark:text-[#0B132B]'
                      : 'bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <p dir={msg.role === 'assistant' && langMeta.isRTL ? 'rtl' : 'auto'} className="text-sm font-bold wrap-safe">
                    {msg.content}
                  </p>

                  {msg.translation && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 wrap-safe border-t border-slate-200 dark:border-slate-800 pt-2">
                      {msg.translation}
                    </p>
                  )}

                  {msg.role === 'assistant' && (
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          msg.audioBase64
                            ? playBase64Audio(msg.audioBase64, undefined, 1.0)
                            : playWordOrSentence(msg.content, targetLang, 1.0, selectedVoice)
                        }
                        className="px-2.5 py-1 rounded-xl bg-emerald-500/15 text-[#009739] dark:text-emerald-400 text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{pickUi(uiLang, { ku: 'ئاسایی', badini: 'ئاسایی', ar: 'عادي', en: 'Play' })}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          msg.audioBase64
                            ? playBase64Audio(msg.audioBase64, undefined, 0.65)
                            : playWordOrSentence(msg.content, targetLang, 0.65, selectedVoice)
                        }
                        className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-700 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Snail className="w-3.5 h-3.5" />
                        <span>{pickUi(uiLang, { ku: 'هێواش', badini: 'هێدی', ar: 'بطيء', en: 'Slow' })}</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Real Grammar & Pronunciation Correction Card */}
                {msg.correctionTip && (msg.correctionTip.betterWay || msg.correctionTip.explanation || msg.correctionTip.pronunciationFocus) && (
                  <div className="max-w-[88%] rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-600/50 p-3.5 space-y-1.5 text-xs">
                    <div className="flex items-center gap-1.5 font-black text-amber-800 dark:text-[#FFD100]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        {pickUi(uiLang, {
                          ku: 'ڕاستکردنەوەی مامۆستای زیرەک',
                          badini: 'راستڤەکرنا مامۆستایێ زیرەک',
                          ar: 'تصحيح المعلم الذكي',
                          en: 'Grammar & Pronunciation Tip',
                        })}
                      </span>
                    </div>
                    {msg.correctionTip.studentMistake && (
                      <p className="text-rose-600 dark:text-rose-400 line-through">{msg.correctionTip.studentMistake}</p>
                    )}
                    {msg.correctionTip.betterWay && (
                      <p className="font-bold text-[#009739] dark:text-emerald-400">✓ {msg.correctionTip.betterWay}</p>
                    )}
                    {msg.correctionTip.pronunciationFocus && (
                      <p className="text-slate-700 dark:text-slate-300">{msg.correctionTip.pronunciationFocus}</p>
                    )}
                    <p className="text-slate-600 dark:text-slate-300">
                      {uiLang === 'ar'
                        ? msg.correctionTip.explanationArabic || msg.correctionTip.explanation
                        : uiLang === 'badini'
                        ? msg.correctionTip.explanationBadini || msg.correctionTip.explanationKurdish || msg.correctionTip.explanation
                        : uiLang === 'en'
                        ? msg.correctionTip.explanation
                        : msg.correctionTip.explanationKurdish || msg.correctionTip.explanation}
                    </p>
                  </div>
                )}

                {msg.suggestedReplies && msg.suggestedReplies.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {msg.suggestedReplies.map((sr, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => sendToAiFriend({ text: sr.text })}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-[#009739] cursor-pointer text-start"
                      >
                        {sr.text}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (inputText.trim() && !loading) {
              sendToAiFriend({ text: inputText.trim() });
            }
          }}
          className="flex items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800"
        >
          {!isRecording ? (
            <button
              type="button"
              disabled={loading}
              onClick={handleStartMic}
              className="w-11 h-11 rounded-2xl bg-[#009739] text-white flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
              title="Voice reply"
            >
              <Mic className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStopMic}
              className="w-11 h-11 rounded-2xl bg-[#ED2024] text-white flex items-center justify-center shrink-0 cursor-pointer"
              title="Stop & send voice"
            >
              <Square className="w-5 h-5" />
            </button>
          )}

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={pickUi(uiLang, {
              ku: 'نامەکەت بنووسە یان بە مایکرۆفۆن قسە بکە...',
              badini: 'ناما خۆ بنڤیسە یان ب مایکرۆفۆنی باخڤە...',
              ar: 'اكتب رسالتك أو تحدث بالميكروفون...',
              en: 'Type your message or speak into the microphone...',
            })}
            className="flex-1 h-11 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 text-sm"
          />

          <button
            type="submit"
            disabled={loading || !inputText.trim()}
            className="w-11 h-11 rounded-2xl bg-[#0F172A] dark:bg-[#FFD100] text-white dark:text-[#0B132B] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
      </div>
    </div>
  );
};
