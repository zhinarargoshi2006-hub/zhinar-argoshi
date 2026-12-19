import React, { useState, useRef, useEffect } from 'react';
import { SavedBookmark, TargetLanguage, TranslatorHistoryEntry, UILanguage } from '../types';
import {
  LEARNING_LANGUAGES,
  getLearningLanguageMeta,
  pickUi,
  resolveLanguageDisplayName,
  resolveTargetLanguageCode,
} from '../data/languages';
import { translateText, translateImageCamera, TranslationResponse } from '../services/api';
import { playWordOrSentence } from '../utils/audio';
import {
  X,
  Languages,
  Camera,
  Volume2,
  Snail,
  ArrowLeftRight,
  ArrowRight,
  Loader2,
  Upload,
  AlertCircle,
  Copy,
  Check,
  Bookmark,
  Heart,
  History,
  Trash2,
  BookOpen,
} from 'lucide-react';

interface RealtimeTranslatorModalProps {
  isOpen: boolean;
  onClose?: () => void;
  uiLang: UILanguage;
  defaultTargetLang: TargetLanguage;
  selectedVoice: string;
  embedded?: boolean;
  bookmarks?: SavedBookmark[];
  onToggleBookmark?: (item: SavedBookmark) => void;
  translatorFavourites?: string[];
  onToggleTranslatorFavourite?: (normText: string) => void;
  translatorHistory?: TranslatorHistoryEntry[];
  onSaveTranslatorHistory?: (entry: Omit<TranslatorHistoryEntry, 'userId'>) => void;
  onDeleteTranslatorHistory?: (entryId: string) => void;
  onInspectWord?: (word: string, sourceLang?: TargetLanguage) => void;
}

function getFriendlyTranslatorError(code: string | undefined, uiLang: UILanguage): string {
  switch (code) {
    case 'TEXT_REQUIRED':
      return pickUi(uiLang, {
        ku: 'تکایە سەرەتا دەقێک بنووسە بۆ وەرگێڕان.',
        badini: 'هیڤیە دەستپێکێ دەقەکێ بنڤیسە بۆ وەرگێڕانێ.',
        ar: 'يرجى كتابة نص أولاً للترجمة.',
        en: 'Please enter some text to translate.',
      });
    case 'IMAGE_REQUIRED':
      return pickUi(uiLang, {
        ku: 'تکایە وێنەیەکی ڕوون هەڵبژێرە یان بگرە.',
        badini: 'هیڤیە وێنەیەکێ ڕوون هەلبژێرە.',
        ar: 'يرجى اختيار صورة واضحة للنص.',
        en: 'Please select or capture a clear photo of text.',
      });
    case 'CAMERA_NO_TEXT_FOUND':
      return pickUi(uiLang, {
        ku: 'هیچ نووسینێکی ڕوون لەم وێنەیەدا نەدۆزرایەوە. تکایە وێنەیەکی نزیکتر و ڕووناکتر بگرە.',
        badini: 'چ نڤیسینەکا ڕوون د ئەڤی وێنەی دا نەهاتە دیتن. وێنەیەکێ ڕوونتر بگرە.',
        ar: 'لم يتم العثور على نص واضح في الصورة. يرجى التقاط صورة أوضح بإضاءة جيدة.',
        en: 'No readable text was found in this photo. Try a clearer, well-lit image.',
      });
    case 'NETWORK_UNAVAILABLE':
      return pickUi(uiLang, {
        ku: 'پەیوەندی ئینتەرنێت نییە. تکایە پەیوەندییەکەت بپشکنە و دووبارە هەوڵ بدەرەوە.',
        badini: 'پەیوەندیا ئینتەرنێتێ نینە. هیڤیە پەیوەندیا خۆ بپشکنە و دووبارە هەول بدە.',
        ar: 'لا يوجد اتصال بالإنترنت حالياً. يرجى التحقق من الشبكة والمحاولة مجدداً.',
        en: 'No internet connection detected. Please check your connection and try again.',
      });
    case 'CAMERA_TRANSLATION_UNAVAILABLE':
      return pickUi(uiLang, {
        ku: 'لەم ساتەدا وەرگێڕانی وێنە سەرکەوتوو نەبوو. تکایە دووبارە هەوڵ بدەرەوە.',
        badini: 'د ئەڤێ دەمێ دا وەرگێڕانا وێنەی سەرکەفتی نەبوو. هیڤیە دووبارە هەول بدە.',
        ar: 'تعذرت قراءة وترجمة الصورة الآن. يرجى المحاولة مرة أخرى.',
        en: 'Could not translate the photo right now. Please try again.',
      });
    default:
      return pickUi(uiLang, {
        ku: 'لەم ساتەدا وەرگێڕان سەرکەوتوو نەبوو. تکایە کەمێکی تر دووبارە هەوڵ بدەرەوە.',
        badini: 'نوکە وەرگێڕان سەرکەفتی نەبوو. هیڤیە دەمەکێ دی دووبارە هەول بدە.',
        ar: 'تعذرت الترجمة في الوقت الحالي. يرجى المحاولة مرة أخرى بعد قليل.',
        en: 'Translation is unavailable right now. Please try again shortly.',
      });
  }
}

export const RealtimeTranslatorModal: React.FC<RealtimeTranslatorModalProps> = ({
  isOpen,
  onClose,
  uiLang,
  defaultTargetLang,
  selectedVoice,
  embedded = false,
  bookmarks = [],
  onToggleBookmark,
  translatorFavourites,
  onToggleTranslatorFavourite,
  translatorHistory = [],
  onSaveTranslatorHistory,
  onDeleteTranslatorHistory,
  onInspectWord,
}) => {
  const [mode, setMode] = useState<'text' | 'camera'>('text');
  const [sourceLang, setSourceLang] = useState<'auto' | TargetLanguage>('auto');
  const [targetLang, setTargetLang] = useState<TargetLanguage>(defaultTargetLang);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<TranslationResponse | null>(null);
  const [cameraPreview, setCameraPreview] = useState<string | null>(null);
  const [cameraResult, setCameraResult] = useState<{
    extractedText: string;
    translatedText: string;
    detectedSource: string;
    phonetic?: string;
    notes?: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);
  const [favouriteTexts, setFavouriteTexts] = useState<string[]>(() => {
    if (translatorFavourites) return translatorFavourites;
    try {
      const raw = localStorage.getItem('ziman_saz_translator_favs');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (translatorFavourites) {
      setFavouriteTexts(translatorFavourites);
    }
  }, [translatorFavourites]);

  useEffect(() => {
    setTargetLang(defaultTargetLang);
  }, [defaultTargetLang]);

  const isTextSaved = (text?: string) => {
    if (!text) return false;
    const norm = text.trim().toLowerCase();
    return bookmarks.some((b) => b.text.trim().toLowerCase() === norm);
  };

  const isTextFavourited = (text?: string) => {
    if (!text) return false;
    return favouriteTexts.includes(text.trim().toLowerCase());
  };

  const handleSaveTranslation = (translated: string, original: string, phonetic?: string) => {
    if (!onToggleBookmark || !translated.trim()) return;
    onToggleBookmark({
      id: `trans_${Date.now()}`,
      text: translated.trim(),
      translation: original.trim(),
      phonetic,
      language: targetLang,
      category: 'Translator',
      timestamp: Date.now(),
    });
  };

  const handleToggleFavourite = (translated: string, original: string, phonetic?: string) => {
    if (!translated.trim()) return;
    const norm = translated.trim().toLowerCase();
    if (onToggleTranslatorFavourite) {
      onToggleTranslatorFavourite(norm);
    }
    setFavouriteTexts((prev) => {
      const exists = prev.includes(norm);
      const next = exists ? prev.filter((item) => item !== norm) : [norm, ...prev].slice(0, 150);
      try {
        localStorage.setItem('ziman_saz_translator_favs', JSON.stringify(next));
      } catch {}
      if (!exists && onToggleBookmark && !isTextSaved(translated)) {
        onToggleBookmark({
          id: `fav_${Date.now()}`,
          text: translated.trim(),
          translation: original.trim(),
          phonetic,
          language: targetLang,
          category: 'Favourite',
          timestamp: Date.now(),
        });
      }
      return next;
    });
  };

  if (!isOpen && !embedded) return null;

  const targetMeta = getLearningLanguageMeta(targetLang);

  const resolvedDetectedCode =
    sourceLang !== 'auto'
      ? sourceLang
      : resolveTargetLanguageCode(result?.detectedSource);

  const canSwapLanguages = Boolean(resolvedDetectedCode);

  const handleSwapLanguages = () => {
    if (!resolvedDetectedCode) return;
    const prevSource = resolvedDetectedCode;
    const nextInput = result?.translatedText ? result.translatedText : inputText;
    setSourceLang(targetLang);
    setTargetLang(prevSource);
    setInputText(nextInput);
    setResult(null);
    setErrorMsg(null);
  };

  const handleTranslate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) {
      setErrorMsg(getFriendlyTranslatorError('TEXT_REQUIRED', uiLang));
      return;
    }
    if (loading) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await translateText({
        text: inputText.trim(),
        sourceLang,
        targetLang,
        requestAudio: false,
      });
      setResult(data);
      if (onSaveTranslatorHistory) {
        onSaveTranslatorHistory({
          id: `th_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          sourceLang,
          targetLang,
          sourceText: inputText.trim(),
          translatedText: data.translatedText,
          phonetic: data.phonetic,
          timestamp: Date.now(),
        });
      }
    } catch (err: any) {
      setErrorMsg(getFriendlyTranslatorError(err?.message, uiLang));
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setCameraResult(null);
    setLoading(true);

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const dataUrl = reader.result as string;
        setCameraPreview(dataUrl);
        const [header, base64] = dataUrl.split(',');
        const mimeMatch = header?.match(/data:([^;]+);/);
        const mimeType = mimeMatch ? mimeMatch[1] : file.type || 'image/jpeg';

        const resp = await translateImageCamera({
          imageBase64: base64,
          mimeType,
          targetLang,
          uiLang,
        });
        setCameraResult(resp);
        if (onSaveTranslatorHistory) {
          onSaveTranslatorHistory({
            id: `th_cam_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            sourceLang: 'auto',
            targetLang,
            sourceText: resp.extractedText,
            translatedText: resp.translatedText,
            phonetic: resp.phonetic,
            timestamp: Date.now(),
          });
        }
      } catch (err: any) {
        setErrorMsg(getFriendlyTranslatorError(err?.message, uiLang));
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCopy = (textToCopy: string) => {
    navigator.clipboard?.writeText(textToCopy).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const innerContent = (
    <div
      className={
        embedded
          ? 'w-full min-h-[calc(100dvh-10rem)] rounded-2xl sm:rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 shadow-sm p-4 sm:p-6 space-y-4 text-slate-900 dark:text-slate-100'
          : 'w-full h-full sm:h-auto sm:max-w-2xl sm:max-h-[92dvh] overflow-y-auto sm:rounded-3xl bg-white dark:bg-[#14213D] sm:border border-slate-200 dark:border-slate-700 shadow-2xl p-4 sm:p-6 pb-8 space-y-4 text-slate-900 dark:text-slate-100'
      }
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <Languages className="w-5 h-5 text-[#009739] shrink-0" />
          <h2 className="text-base sm:text-lg font-black wrap-safe">
            {pickUi(uiLang, {
              ku: 'وەرگێڕی خێرا و کامێرا (١٥ زمان)',
              badini: 'وەرگێڕا بلەز و کامێرا (١٥ زمان)',
              ar: 'المترجم الفوري والكاميرا (١٥ لغة)',
              en: '15-Language & Camera Translator',
            })}
          </h2>
        </div>
        {!embedded && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Text vs Camera Tabs */}
      <div className="grid grid-cols-2 gap-2 bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl">
        <button
          type="button"
          onClick={() => {
            setMode('text');
            setErrorMsg(null);
          }}
          className={`flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-black cursor-pointer transition-colors ${
            mode === 'text'
              ? 'bg-[#0F172A] dark:bg-[#FFD100] text-white dark:text-[#0B132B]'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Languages className="w-4 h-4 shrink-0" />
          <span>{pickUi(uiLang, { ku: 'وەرگێڕانی دەق', badini: 'وەرگێڕانا دەقی', ar: 'ترجمة النصوص', en: 'Text Translator' })}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('camera');
            setErrorMsg(null);
          }}
          className={`flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-black cursor-pointer transition-colors ${
            mode === 'camera'
              ? 'bg-[#009739] text-white'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Camera className="w-4 h-4 shrink-0" />
          <span>{pickUi(uiLang, { ku: 'وەرگێڕانی کامێرا', badini: 'وەرگێڕانا کامێرایێ', ar: 'ترجمة الكاميرا', en: 'Camera Scan' })}</span>
        </button>
      </div>

      {/* Language Selector Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        {mode === 'text' && (
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <select
              value={sourceLang}
              onChange={(e) => {
                setSourceLang(e.target.value as 'auto' | TargetLanguage);
                setResult(null);
                setErrorMsg(null);
              }}
              className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-xs sm:text-sm font-bold"
            >
              <option value="auto">
                {pickUi(uiLang, { ku: 'دیاریکردنی خۆکار', badini: 'دیارکرنا خۆکار', ar: 'كشف تلقائي للغة', en: 'Auto-Detect' })}
              </option>
              {LEARNING_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.names[uiLang]})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSwapLanguages}
              disabled={!canSwapLanguages}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer disabled:opacity-40 shrink-0"
              title="Swap languages"
            >
              <ArrowLeftRight className="w-4 h-4" />
            </button>
          </div>
        )}

        <select
          value={targetLang}
          onChange={(e) => {
            setTargetLang(e.target.value as TargetLanguage);
            setResult(null);
            setErrorMsg(null);
          }}
          className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-xs sm:text-sm font-bold"
        >
          {LEARNING_LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>
              {l.nativeName} ({l.names[uiLang]})
            </option>
          ))}
        </select>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="wrap-safe">{errorMsg}</span>
        </div>
      )}

      {mode === 'text' ? (
        <form onSubmit={handleTranslate} className="space-y-4">
          <textarea
            rows={4}
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              if (result) setResult(null);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder={pickUi(uiLang, {
              ku: 'دەقەکەت لێرە بنووسە یان بیلکێنە...',
              badini: 'دەقێ خۆ ل ڤێرە بنڤیسە...',
              ar: 'اكتب أو الصق النص هنا للترجمة الفورية...',
              en: 'Type or paste text to translate completely...',
            })}
            className="w-full rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3.5 text-sm sm:text-base wrap-safe focus:outline-none focus:ring-2 focus:ring-[#009739]"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] py-3 rounded-2xl bg-[#009739] hover:bg-emerald-700 text-white text-sm sm:text-base font-black flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {loading && <Loader2 className="w-5 h-5 animate-spin" />}
            <span>
              {loading
                ? pickUi(uiLang, { ku: 'وەرگێڕان لە کاردایە...', badini: 'وەرگێڕان ل کاریدایە...', ar: 'جارٍ الترجمة الكاملة...', en: 'Translating...' })
                : pickUi(uiLang, { ku: 'وەرگێڕانی تەواو', badini: 'وەرگێڕانا تەمام', ar: 'ترجمة كاملة', en: 'Translate Completely' })}
            </span>
          </button>

          {loading && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-700/60 text-[#009739] dark:text-emerald-300 text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 animate-pulse">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>
                {pickUi(uiLang, {
                  ku: 'تکایە چاوەڕێ بە، وەرگێڕانی تەواو ئامادە دەکرێت...',
                  badini: 'هیڤیە چاڤەڕێ بە، وەرگێڕانا تەمام تێتە بەرهەڤکرن...',
                  ar: 'يرجى الانتظار، جارٍ تجهيز الترجمة الكاملة...',
                  en: 'Please wait, preparing complete translation...',
                })}
              </span>
            </div>
          )}

          {result && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 text-xs font-bold text-[#009739] dark:text-emerald-400"
                >
                  <span>
                    {sourceLang !== 'auto'
                      ? getLearningLanguageMeta(sourceLang).names[uiLang]
                      : resolveLanguageDisplayName(result.detectedSource, uiLang)}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  <span>{targetMeta.names[uiLang]}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => playWordOrSentence(result.translatedText, targetLang, 1.0, selectedVoice)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-emerald-500/15 text-[#009739] dark:text-emerald-400 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{pickUi(uiLang, { ku: 'دەنگ', badini: 'دەنگ', ar: 'استماع', en: 'Listen' })}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => playWordOrSentence(result.translatedText, targetLang, 0.65, selectedVoice)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Snail className="w-4 h-4" />
                    <span>{pickUi(uiLang, { ku: 'هێواش', badini: 'هێدی', ar: 'بطيء', en: 'Slow' })}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(result.translatedText)}
                    className="min-w-[40px] min-h-[40px] rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    aria-label="Copy"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                  {onToggleBookmark && (
                    <button
                      type="button"
                      onClick={() =>
                        handleSaveTranslation(result.translatedText, inputText, result.phonetic)
                      }
                      className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                        isTextSaved(result.translatedText)
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-[#009739] dark:text-emerald-300'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                      aria-label="Save translation"
                    >
                      <Bookmark
                        className={`w-4 h-4 ${isTextSaved(result.translatedText) ? 'fill-current' : ''}`}
                      />
                      <span className="hidden sm:inline">
                        {pickUi(uiLang, { ku: 'پاشەکەوت', badini: 'پاشەکەوت', ar: 'حفظ', en: 'Save' })}
                      </span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      handleToggleFavourite(result.translatedText, inputText, result.phonetic)
                    }
                    className={`min-w-[40px] min-h-[40px] px-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                      isTextFavourited(result.translatedText)
                        ? 'bg-rose-500/15 border-rose-400/50 text-rose-500'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                    aria-label="Favourite translation"
                  >
                    <Heart
                      className={`w-4 h-4 ${isTextFavourited(result.translatedText) ? 'fill-current' : ''}`}
                    />
                  </button>
                </div>
              </div>

              <p
                dir={targetMeta.isRTL ? 'rtl' : 'ltr'}
                className="text-base sm:text-lg font-black leading-relaxed wrap-safe isolate-bidi"
              >
                {result.translatedText}
              </p>

              {result.phonetic && (
                <p dir="ltr" className="text-xs font-mono text-slate-500 dark:text-slate-400 wrap-safe">
                  {result.phonetic}
                </p>
              )}

              {result.alternativeTranslations && result.alternativeTranslations.length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                    {pickUi(uiLang, { ku: 'واتای هاوشێوە:', badini: 'رامانێن دی:', ar: 'صياغات بديلة:', en: 'Alternatives:' })}
                  </span>
                  {result.alternativeTranslations.map((alt, i) => (
                    <p key={i} dir={targetMeta.isRTL ? 'rtl' : 'ltr'} className="text-xs font-bold text-slate-700 dark:text-slate-300 wrap-safe">
                      • {alt}
                    </p>
                  ))}
                </div>
              )}

              {result.wordBreakdown && result.wordBreakdown.length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                    {pickUi(uiLang, { ku: 'شیکردنەوەی وشەکان (کلیک بکە بۆ فەرهەنگ):', badini: 'شیکارکرنا پەیڤان (پەنجێ بنێ):', ar: 'تفصيل الكلمات (اضغط للقاموس):', en: 'Word Breakdown (Tap to look up):' })}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {result.wordBreakdown.map((wb, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onInspectWord && onInspectWord(wb.translated, targetLang)}
                        className="px-3 py-2 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 hover:border-[#009739] text-xs flex items-center justify-between gap-2 cursor-pointer text-start"
                      >
                        <span className="font-bold wrap-safe">{wb.original}</span>
                        <span className="text-[#009739] dark:text-emerald-400 font-bold wrap-safe flex items-center gap-1">
                          {wb.translated}
                          {onInspectWord && <BookOpen className="w-3 h-3 shrink-0 opacity-70" />}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </form>
      ) : (
        <div className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageSelected}
            className="hidden"
          />
          <div className="p-6 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-center space-y-3">
            <Camera className="w-10 h-10 mx-auto text-[#009739]" />
            <p className="text-xs sm:text-sm font-bold wrap-safe">
              {pickUi(uiLang, {
                ku: 'وێنەی هەر نووسین، تابلۆ، یان پەڕەیەک بگرە بۆ وەرگێڕانی ڕاستەوخۆ',
                badini: 'وێنێ هەر نڤیسین یان پەڕەیەکێ بگرە بۆ وەرگێڕانا ئێکسەر',
                ar: 'التقط صورة لأي نص أو لافتة أو كتاب لترجمته فوراً',
                en: 'Snap or upload a photo of any printed or handwritten text to translate it',
              })}
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#009739] hover:bg-emerald-700 text-white text-xs sm:text-sm font-black inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span>
                {loading
                  ? pickUi(uiLang, { ku: 'شیکردنەوەی وێنە...', badini: 'شیکارکرنا وێنەی...', ar: 'جارٍ قراءة الصورة...', en: 'Reading & Translating...' })
                  : pickUi(uiLang, { ku: 'کردنەوەی کامێرا / هەڵبژاردنی وێنە', badini: 'ڤەکرنا کامێرا / هەلبژارتنا وێنەی', ar: 'فتح الكاميرا / اختيار صورة', en: 'Open Camera / Choose Photo' })}
              </span>
            </button>
          </div>

          {cameraPreview && (
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 max-h-52 flex items-center justify-center bg-black/5">
              <img src={cameraPreview} alt="Captured text" className="max-h-52 object-contain" />
            </div>
          )}

          {cameraResult && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
              <div>
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  {pickUi(uiLang, { ku: 'دەقی خوێندراو لە وێنەکەدا:', badini: 'دەقێ خواندی د وێنەی دا:', ar: 'النص المستخرج:', en: 'Extracted Text:' })} ({cameraResult.detectedSource})
                </span>
                <p className="text-xs sm:text-sm font-bold mt-1 wrap-safe">{cameraResult.extractedText}</p>
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-[#009739] dark:text-emerald-400">
                    {pickUi(uiLang, { ku: 'وەرگێڕانی تەواو:', badini: 'وەرگێڕانا تەمام:', ar: 'الترجمة الكاملة:', en: 'Translation:' })}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => playWordOrSentence(cameraResult.translatedText, targetLang, 1.0, selectedVoice)}
                      className="min-h-[40px] px-3 py-1 rounded-xl bg-emerald-500/15 text-[#009739] dark:text-emerald-400 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                      <span>{pickUi(uiLang, { ku: 'دەنگ', badini: 'دەنگ', ar: 'نطق', en: 'Speak' })}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => playWordOrSentence(cameraResult.translatedText, targetLang, 0.65, selectedVoice)}
                      className="min-h-[40px] px-3 py-1 rounded-xl bg-amber-500/15 text-amber-700 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Snail className="w-4 h-4" />
                      <span>{pickUi(uiLang, { ku: 'هێواش', badini: 'هێدی', ar: 'بطيء', en: 'Slow' })}</span>
                    </button>
                    {onToggleBookmark && (
                      <button
                        type="button"
                        onClick={() =>
                          handleSaveTranslation(
                            cameraResult.translatedText,
                            cameraResult.extractedText,
                            cameraResult.phonetic
                          )
                        }
                        className={`min-w-[40px] min-h-[40px] rounded-xl border flex items-center justify-center cursor-pointer ${
                          isTextSaved(cameraResult.translatedText)
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-[#009739] dark:text-emerald-300'
                            : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}
                        aria-label="Save camera translation"
                      >
                        <Bookmark
                          className={`w-4 h-4 ${isTextSaved(cameraResult.translatedText) ? 'fill-current' : ''}`}
                        />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleFavourite(
                          cameraResult.translatedText,
                          cameraResult.extractedText,
                          cameraResult.phonetic
                        )
                      }
                      className={`min-w-[40px] min-h-[40px] rounded-xl border flex items-center justify-center cursor-pointer ${
                        isTextFavourited(cameraResult.translatedText)
                          ? 'bg-rose-500/15 border-rose-400/50 text-rose-500'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                      aria-label="Favourite camera translation"
                    >
                      <Heart
                        className={`w-4 h-4 ${isTextFavourited(cameraResult.translatedText) ? 'fill-current' : ''}`}
                      />
                    </button>
                  </div>
                </div>
                <p dir={targetMeta.isRTL ? 'rtl' : 'ltr'} className="text-base sm:text-lg font-black wrap-safe isolate-bidi">
                  {cameraResult.translatedText}
                </p>
                {cameraResult.notes && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 wrap-safe">{cameraResult.notes}</p>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Persistent Account Translator History */}
      {translatorHistory.length > 0 && (
        <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-black text-slate-500 dark:text-slate-400">
            <History className="w-4 h-4 text-[#009739]" />
            <span>
              {pickUi(uiLang, {
                ku: 'مێژووی وەرگێڕانە پاشەکەوتکراوەکان',
                badini: 'مێژوویا وەرگێڕانێن تۆمارکری',
                ar: 'سجل الترجمات المحفوظ',
                en: 'Recent Translator History',
              })}
            </span>
          </div>
          <div className="space-y-2 max-h-56 overflow-y-auto">
            {translatorHistory.slice(0, 10).map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMode('text');
                    setInputText(item.sourceText);
                    setTargetLang(item.targetLang);
                    setResult({
                      translatedText: item.translatedText,
                      detectedSource: String(item.sourceLang || 'auto'),
                      phonetic: item.phonetic,
                    });
                  }}
                  className="min-w-0 flex-1 text-start cursor-pointer"
                >
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 truncate">
                    {item.sourceText}
                  </p>
                  <p className="text-xs sm:text-sm font-black truncate text-[#009739] dark:text-[#FFD100]">
                    {item.translatedText}
                  </p>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => playWordOrSentence(item.translatedText, item.targetLang, 1.0, selectedVoice)}
                    className="min-w-[36px] min-h-[36px] rounded-xl bg-emerald-500/15 text-[#009739] dark:text-emerald-400 flex items-center justify-center cursor-pointer"
                    aria-label="Listen"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  {onDeleteTranslatorHistory && (
                    <button
                      type="button"
                      onClick={() => onDeleteTranslatorHistory(item.id)}
                      className="min-w-[36px] min-h-[36px] rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center cursor-pointer"
                      aria-label="Delete history entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  if (embedded) {
    return innerContent;
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center sm:p-4">
      {innerContent}
    </div>
  );
};
