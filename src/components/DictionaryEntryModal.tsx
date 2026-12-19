import React, { useState, useEffect, useMemo, Component } from 'react';
import {
  DictionaryEntry,
  SavedBookmark,
  SpacedFlashcardItem,
  TargetLanguage,
  UILanguage,
} from '../types';
import {
  CATEGORY_LABELS,
  CORE_EXAMPLE_SUPPORTED_LANGS,
  getCachedTranslatedExamples,
  getCuratedPackForEntry,
  getEntryExamples,
  saveCachedTranslatedExamples,
} from '../data/dictionaryDatabase';
import { translateDictionaryExamples } from '../services/api';
import { getLearningLanguageMeta, pickUi } from '../data/languages';
import { playWordOrSentence } from '../utils/audio';
import { IllustrationOrWordBadge } from './VectorIllustrations';
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  Brain,
  Check,
  Copy,
  Heart,
  Loader2,
  Snail,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';

interface DictionaryEntryModalProps {
  entry: DictionaryEntry | null;
  onClose: () => void;
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  isFavourite: boolean;
  onToggleFavourite: (entryId: string) => void;
  bookmarks?: SavedBookmark[];
  onToggleBookmark?: (item: SavedBookmark) => void;
  onAddToMistakeDeck?: (card: Omit<SpacedFlashcardItem, 'id' | 'masteryLevel' | 'nextReviewTime' | 'mistakeCount'>) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class DictionaryErrorBoundary extends Component<
  { children: React.ReactNode; uiLang: UILanguage; onClose: () => void; resetKey: string },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(err: any) {
    console.error('Dictionary entry render error:', err);
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      const { uiLang, onClose } = this.props;
      return (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#14213D] border border-rose-300 dark:border-rose-700/70 shadow-2xl p-6 text-center space-y-4 text-slate-900 dark:text-slate-100"
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-500/15 text-[#ED2024] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black">
              {pickUi(uiLang, {
                ku: 'نەتوانرا ئەم وشەیە بکرێتەوە',
                badini: 'نەشیا ئەڤ پەیڤە بهێتە ڤەکرن',
                ar: 'تعذّر عرض تفاصيل هذه الكلمة',
                en: 'Could not open this word entry',
              })}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              {pickUi(uiLang, {
                ku: 'هەڵەیەک ڕوویدا لە کاتی پیشاندانی زانیارییەکانی ئەم وشەیە، بەڵام ئەپەکە سەلامەتە. بگەڕێوە و وشەیەکی تر هەڵبژێرە.',
                badini: 'شاشیەک روودا ل دەمێ نیشاندانا ڤێ پەیڤێ. ڤەگەڕە و پەیڤەکا دی هەلبژێرە.',
                ar: 'حدث خطأ أثناء عرض هذه الكلمة، لكن التطبيق يعمل بشكل طبيعي. ارجع واختر كلمة أخرى.',
                en: 'An error occurred while displaying this word. The rest of the app is safe — go back and try another word.',
              })}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                onClose();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#0F172A] dark:bg-[#FFD100] text-[#FFD100] dark:text-[#0B132B] text-sm font-black cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
              <span>{pickUi(uiLang, { ku: 'گەڕانەوە', badini: 'ڤەگەڕیان', ar: 'رجوع', en: 'Back' })}</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function renderHighlightedSentence(sentence: string, highlight: string, fallbackWord?: string) {
  const safeSentence = String(sentence || '');
  const candidates = [highlight, fallbackWord]
    .map((s) => String(s || '').trim())
    .filter(Boolean);

  for (const clean of candidates) {
    const idx = safeSentence.toLowerCase().indexOf(clean.toLowerCase());
    if (idx !== -1) {
      const before = safeSentence.slice(0, idx);
      const match = safeSentence.slice(idx, idx + clean.length);
      const after = safeSentence.slice(idx + clean.length);
      return (
        <>
          {before}
          <mark className="px-1 py-0.5 rounded bg-[#FFD100]/35 dark:bg-[#FFD100]/25 text-inherit font-black">
            {match}
          </mark>
          {after}
        </>
      );
    }
  }

  // Stem/prefix fallback for inflected or affixed words (3+ chars)
  const primary = candidates[0];
  if (primary && primary.length >= 4) {
    const baseWord = primary.split(/\s+/)[0];
    const stemLen = Math.max(3, Math.min(baseWord.length - 1, 5));
    const stem = baseWord.slice(0, stemLen).toLowerCase();
    try {
      const tokenRegex = /([\p{L}\p{M}]+)/gu;
      let m: RegExpExecArray | null;
      while ((m = tokenRegex.exec(safeSentence)) !== null) {
        if (m[0].toLowerCase().includes(stem)) {
          const before = safeSentence.slice(0, m.index);
          const match = m[0];
          const after = safeSentence.slice(m.index + match.length);
          return (
            <>
              {before}
              <mark className="px-1 py-0.5 rounded bg-[#FFD100]/35 dark:bg-[#FFD100]/25 text-inherit font-black">
                {match}
              </mark>
              {after}
            </>
          );
        }
      }
    } catch {
      // Safe fallback if regex engine rejects unicode property escape
    }
  }

  return safeSentence;
}

const EXAMPLE_KIND_LABELS: Record<'short' | 'medium' | 'long' | 'question' | 'dialogue', Record<UILanguage, string>> = {
  short: { ku: 'کورت', badini: 'کورت', ar: 'قصير', en: 'Short' },
  medium: { ku: 'مامناوەند', badini: 'ناڤنجی', ar: 'متوسط', en: 'Medium' },
  long: { ku: 'درێژ', badini: 'درێژ', ar: 'طويل', en: 'Long' },
  question: { ku: 'پرسیار', badini: 'پرسیار', ar: 'سؤال', en: 'Question' },
  dialogue: { ku: 'نەرێنی و گفتوگۆ', badini: 'نەرێنی و دیالۆگ', ar: 'نفي وحوار', en: 'Dialogue & Negative' },
};

const DictionaryEntryModalInner: React.FC<DictionaryEntryModalProps> = ({
  entry,
  onClose,
  uiLang,
  targetLang,
  selectedVoice,
  isFavourite,
  onToggleFavourite,
  bookmarks = [],
  onToggleBookmark,
  onAddToMistakeDeck,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [addedToDeck, setAddedToDeck] = useState(false);
  const [addedExampleIdx, setAddedExampleIdx] = useState<number | null>(null);
  const [translatingExamples, setTranslatingExamples] = useState(false);
  const [exCacheTick, setExCacheTick] = useState(0);

  // ALL hooks MUST execute unconditionally before any early return
  useEffect(() => {
    setAddedToDeck(false);
    setAddedExampleIdx(null);
    setCopiedId(null);
    if (!entry) {
      setTranslatingExamples(false);
      return;
    }
    if (CORE_EXAMPLE_SUPPORTED_LANGS.includes(targetLang)) {
      setTranslatingExamples(false);
      return;
    }
    if (getCachedTranslatedExamples(entry.id, targetLang)) {
      setTranslatingExamples(false);
      return;
    }
    const pack = getCuratedPackForEntry(entry);
    if (!pack || pack.length < 5) {
      setTranslatingExamples(false);
      return;
    }

    let cancelled = false;
    setTranslatingExamples(true);
    const targetWordVal = entry.translations?.[targetLang] || entry.translations?.en || '';

    translateDictionaryExamples({
      entryId: entry.id,
      targetWord: targetWordVal,
      englishExamples: pack.slice(0, 5).map((p) => ({ kind: p.kind, en: p.en })),
      targetLang,
      uiLang,
    })
      .then((translated) => {
        if (cancelled || !translated || translated.length < 5) return;
        saveCachedTranslatedExamples(entry.id, targetLang, translated, pack, uiLang);
        setExCacheTick((t) => t + 1);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setTranslatingExamples(false);
      });

    return () => {
      cancelled = true;
    };
  }, [entry?.id, targetLang, uiLang]);

  const examples = useMemo(() => {
    if (!entry) return [];
    return getEntryExamples(entry, targetLang, uiLang);
  }, [entry, targetLang, uiLang, exCacheTick]);

  if (!entry) return null;

  const targetMeta = getLearningLanguageMeta(targetLang);
  const translations = entry.translations || ({} as DictionaryEntry['translations']);
  const targetWord = translations[targetLang] || translations.en || '';
  const forms = Array.isArray(entry.forms) ? entry.forms : [];
  const synonyms = Array.isArray(entry.synonyms) ? entry.synonyms : [];
  const antonyms = Array.isArray(entry.antonyms) ? entry.antonyms : [];
  const wordFamily = Array.isArray(entry.wordFamily) ? entry.wordFamily : [];
  const collocations = Array.isArray(entry.collocations) ? entry.collocations : [];

  const isSaved = (txt: string) =>
    bookmarks.some((b) => (b.text || '').trim().toLowerCase() === (txt || '').trim().toLowerCase());

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const handleAddDeck = () => {
    if (!onAddToMistakeDeck) return;
    onAddToMistakeDeck({
      word: targetWord,
      phonetic: entry.phonetic || '',
      translationKu: translations.ku || translations.en || '',
      translationBadini: translations.badini || translations.ku || translations.en || '',
      translationAr: translations.ar || translations.en || '',
      translationEn: translations.en || targetWord,
      sampleSentence: examples[1]?.targetText || examples[0]?.targetText || targetWord,
      language: targetLang,
      lastScore: 60,
    });
    setAddedToDeck(true);
    setTimeout(() => setAddedToDeck(false), 2200);
  };

  const handleAddExampleToReview = (ex: { targetText: string; uiTranslation: string }, idx: number) => {
    if (!onAddToMistakeDeck) return;
    onAddToMistakeDeck({
      word: ex.targetText,
      phonetic: entry.phonetic || '',
      translationKu: uiLang === 'ku' ? ex.uiTranslation : translations.ku || ex.uiTranslation,
      translationBadini: uiLang === 'badini' ? ex.uiTranslation : translations.badini || ex.uiTranslation,
      translationAr: uiLang === 'ar' ? ex.uiTranslation : translations.ar || ex.uiTranslation,
      translationEn: uiLang === 'en' ? ex.uiTranslation : translations.en || ex.uiTranslation,
      sampleSentence: ex.targetText,
      language: targetLang,
      lastScore: 60,
    });
    setAddedExampleIdx(idx);
    setTimeout(() => setAddedExampleIdx((cur) => (cur === idx ? null : cur)), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full h-[94dvh] sm:h-auto sm:max-h-[90dvh] sm:max-w-2xl overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 shadow-2xl p-4 sm:p-6 space-y-5 text-slate-900 dark:text-slate-100"
      >
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-700 pb-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
              <IllustrationOrWordBadge entry={entry} targetWord={targetWord} size={46} />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black">
                <span className="px-2 py-0.5 rounded-lg bg-[#009739]/15 text-[#009739] dark:text-emerald-400">
                  {entry.cefr}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase">
                  {entry.partOfSpeech}
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-[#FFD100]">
                  {CATEGORY_LABELS[entry.category]?.[uiLang] || entry.category}
                </span>
                {entry.isOnlineExpanded && (
                  <span className="px-2 py-0.5 rounded-lg bg-sky-500/15 text-sky-600 dark:text-sky-300 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>{pickUi(uiLang, { ku: 'فراوانکراو', badini: 'بەرفرەهکری', ar: 'موسّع', en: 'Expanded' })}</span>
                  </span>
                )}
              </div>

              <h2
                dir={targetMeta.isRTL ? 'rtl' : 'ltr'}
                className="text-xl sm:text-2xl font-black wrap-safe"
              >
                {targetWord}
              </h2>
              {entry.phonetic && (
                <p dir="ltr" className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {entry.phonetic}
                </p>
              )}
            </div>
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

        {/* Action Strip */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => playWordOrSentence(targetWord, targetLang, 1.0, selectedVoice)}
            className="min-h-[44px] px-4 rounded-2xl bg-[#009739] hover:bg-emerald-700 text-white text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'گوێگرتن', badini: 'گوهلێبوون', ar: 'نطق طبيعي', en: 'Normal Audio' })}</span>
          </button>
          <button
            type="button"
            onClick={() => playWordOrSentence(targetWord, targetLang, 0.65, selectedVoice)}
            className="min-h-[44px] px-4 rounded-2xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] text-xs sm:text-sm font-black flex items-center gap-1.5 cursor-pointer"
          >
            <Snail className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'هێواش و ڕوون', badini: 'هێدی و روون', ar: 'بطيء وواضح', en: 'Slow Clear' })}</span>
          </button>
          <button
            type="button"
            onClick={() => handleCopy('main', targetWord)}
            className="min-h-[44px] px-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            {copiedId === 'main' ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            <span>{pickUi(uiLang, { ku: 'کۆپی', badini: 'کۆپی', ar: 'نسخ', en: 'Copy' })}</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleFavourite(entry.id)}
            className={`min-h-[44px] px-3.5 rounded-2xl border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              isFavourite
                ? 'bg-rose-500/15 border-rose-400 text-rose-500'
                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavourite ? 'fill-current' : ''}`} />
            <span>{pickUi(uiLang, { ku: 'دڵخواز', badini: 'دلخواز', ar: 'مفضلة', en: 'Favourite' })}</span>
          </button>
          {onAddToMistakeDeck && (
            <button
              type="button"
              onClick={handleAddDeck}
              className="min-h-[44px] px-3.5 rounded-2xl bg-[#0F172A] dark:bg-[#FFD100] text-white dark:text-[#0B132B] text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Brain className="w-4 h-4" />
              <span>
                {addedToDeck
                  ? pickUi(uiLang, { ku: 'زیادکرا!', badini: 'زێدەبوو!', ar: 'تمت الإضافة!', en: 'Added!' })
                  : pickUi(uiLang, { ku: 'پێداچوونەوەی زیرەک', badini: 'پێداچوونا زیرەک', ar: 'أضف للمراجعة', en: 'Smart Review' })}
              </span>
            </button>
          )}
        </div>

        {/* Multilingual Meanings (Sorani, Badini, Arabic, English) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {[
            { code: 'ku', label: 'کوردیی سۆرانی', val: translations.ku || '', rtl: true },
            { code: 'badini', label: 'کوردیا بادینی', val: translations.badini || '', rtl: true },
            { code: 'ar', label: 'العربية', val: translations.ar || '', rtl: true },
            { code: 'en', label: 'English', val: translations.en || '', rtl: false },
          ].map((m) => (
            <div
              key={m.code}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                  {m.label}
                </span>
                <p dir={m.rtl ? 'rtl' : 'ltr'} className="text-sm font-black wrap-safe">
                  {m.val}
                </p>
              </div>
              <button
                type="button"
                onClick={() => playWordOrSentence(m.val, m.code as TargetLanguage, 0.9, selectedVoice)}
                className="min-w-[38px] min-h-[38px] rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#009739] cursor-pointer shrink-0"
                aria-label={`Play ${m.label}`}
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Grammar Details: Forms, Synonyms, Antonyms, Word Family, Collocations, Idiom */}
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5 text-xs">
          {forms.length > 0 && (
            <div className="wrap-safe">
              <span className="font-black text-slate-500 dark:text-slate-400">
                {pickUi(uiLang, { ku: 'شێواز و فۆرمەکان: ', badini: 'شێواز و فۆرم: ', ar: 'التصريفات والجمع: ', en: 'Forms: ' })}
              </span>
              <span className="font-bold">{forms.join(' · ')}</span>
            </div>
          )}
          {synonyms.length > 0 && (
            <div className="wrap-safe">
              <span className="font-black text-emerald-600 dark:text-emerald-400">
                {pickUi(uiLang, { ku: 'هاوواتا: ', badini: 'هەڤواتا: ', ar: 'المرادفات: ', en: 'Synonyms: ' })}
              </span>
              <span className="font-bold">{synonyms.join(', ')}</span>
            </div>
          )}
          {antonyms.length > 0 && (
            <div className="wrap-safe">
              <span className="font-black text-rose-600 dark:text-rose-400">
                {pickUi(uiLang, { ku: 'دژواتا: ', badini: 'دژواتا: ', ar: 'الأضداد: ', en: 'Antonyms: ' })}
              </span>
              <span className="font-bold">{antonyms.join(', ')}</span>
            </div>
          )}
          {wordFamily.length > 0 && (
            <div className="wrap-safe">
              <span className="font-black text-sky-600 dark:text-sky-400">
                {pickUi(uiLang, { ku: 'خێزانی وشە: ', badini: 'خێزانا پەیڤێ: ', ar: 'عائلة الكلمة: ', en: 'Word Family: ' })}
              </span>
              <span className="font-bold">{wordFamily.join(' · ')}</span>
            </div>
          )}
          {collocations.length > 0 && (
            <div className="wrap-safe">
              <span className="font-black text-amber-600 dark:text-[#FFD100]">
                {pickUi(uiLang, { ku: 'پێکەوەهاتن (Collocations): ', badini: 'تێکهەلبوون: ', ar: 'متلازمات لفظية: ', en: 'Collocations: ' })}
              </span>
              <span className="font-bold">{collocations.join(' · ')}</span>
            </div>
          )}
          {entry.idiom && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 wrap-safe">
              <span className="font-black text-purple-600 dark:text-purple-300">
                {pickUi(uiLang, { ku: 'ئیدیۆم / دەستەواژە: ', badini: 'ئیدیەم: ', ar: 'تعبير اصطلاحي: ', en: 'Idiom: ' })}
              </span>
              <span className="font-bold">
                {uiLang === 'ar'
                  ? entry.idiom.ar
                  : uiLang === 'badini'
                  ? entry.idiom.badini
                  : uiLang === 'ku'
                  ? entry.idiom.ku
                  : entry.idiom.en}
              </span>
            </div>
          )}
        </div>

        {/* 5 Varied Example Sentences */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-black">
              {pickUi(uiLang, {
                ku: '٥ نموونەی جیاواز لە ڕستەدا (کورت، مامناوەند، درێژ، پرسیار، نەرێنی)',
                badini: '٥ نموونەیێن جودا د رستان دا',
                ar: '٥ جمل توضيحية متنوعة (قصيرة، متوسطة، طويلة، سؤال، حوار)',
                en: '5 Varied Example Sentences (Short, Medium, Long, Question, Dialogue)',
              })}
            </h3>
            {translatingExamples && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#009739] dark:text-[#FFD100] shrink-0">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>{targetMeta.nativeName}</span>
              </span>
            )}
          </div>

          {examples.map((ex, idx) => (
            <div
              key={`${ex.kind}_${idx}`}
              className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black text-[#009739] dark:text-[#FFD100]">
                  {EXAMPLE_KIND_LABELS[ex.kind]?.[uiLang] || ex.kind}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => playWordOrSentence(ex.targetText, targetLang, 1.0, selectedVoice)}
                    className="min-w-[34px] min-h-[34px] rounded-xl bg-emerald-500/15 text-[#009739] dark:text-emerald-400 flex items-center justify-center cursor-pointer"
                    aria-label="Listen example"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => playWordOrSentence(ex.targetText, targetLang, 0.65, selectedVoice)}
                    className="min-w-[34px] min-h-[34px] rounded-xl bg-amber-500/15 text-amber-700 dark:text-[#FFD100] flex items-center justify-center cursor-pointer"
                    aria-label="Slow listen example"
                  >
                    <Snail className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(`ex_${idx}`, ex.targetText)}
                    className="min-w-[34px] min-h-[34px] rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center cursor-pointer"
                    aria-label="Copy example"
                  >
                    {copiedId === `ex_${idx}` ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  {onToggleBookmark && (
                    <button
                      type="button"
                      onClick={() =>
                        onToggleBookmark({
                          id: `bm_dict_${entry.id}_${idx}_${targetLang}`,
                          text: ex.targetText,
                          translation: ex.uiTranslation,
                          phonetic: entry.phonetic || '',
                          language: targetLang,
                          category: entry.category,
                          timestamp: Date.now(),
                        })
                      }
                      className={`min-w-[34px] min-h-[34px] rounded-xl border flex items-center justify-center cursor-pointer ${
                        isSaved(ex.targetText)
                          ? 'bg-emerald-500/20 border-emerald-500 text-[#009739]'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                      }`}
                      aria-label="Save example"
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved(ex.targetText) ? 'fill-current' : ''}`} />
                    </button>
                  )}
                  {onAddToMistakeDeck && (
                    <button
                      type="button"
                      onClick={() => handleAddExampleToReview(ex, idx)}
                      className={`min-w-[34px] min-h-[34px] rounded-xl border flex items-center justify-center cursor-pointer ${
                        addedExampleIdx === idx
                          ? 'bg-[#FFD100]/25 border-[#FFD100] text-amber-700 dark:text-[#FFD100]'
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                      aria-label={pickUi(uiLang, { ku: 'زیادکردن بۆ پێداچوونەوە', badini: 'زێدەکرن بۆ پێداچوونێ', ar: 'أضف للمراجعة', en: 'Add to review' })}
                      title={pickUi(uiLang, { ku: 'زیادکردن بۆ پێداچوونەوە', badini: 'زێدەکرن بۆ پێداچوونێ', ar: 'أضف للمراجعة', en: 'Add to review' })}
                    >
                      {addedExampleIdx === idx ? <Check className="w-3.5 h-3.5" /> : <Brain className="w-3.5 h-3.5" />}
                    </button>
                  )}
                </div>
              </div>

              <p dir={targetMeta.isRTL ? 'rtl' : 'ltr'} className="text-sm font-black wrap-safe">
                {renderHighlightedSentence(ex.targetText, ex.highlightWord, targetWord)}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 wrap-safe">
                {ex.uiTranslation}
              </p>
            </div>
          ))}
        </div>

        {/* Footer Back Button */}
        <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-black cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{pickUi(uiLang, { ku: 'گەڕانەوە بۆ فەرهەنگ', badini: 'ڤەگەڕیان بۆ فەرهەنگێ', ar: 'العودة إلى القاموس', en: 'Back to Dictionary' })}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const DictionaryEntryModal: React.FC<DictionaryEntryModalProps> = (props) => {
  return (
    <DictionaryErrorBoundary
      uiLang={props.uiLang}
      onClose={props.onClose}
      resetKey={props.entry?.id || 'closed'}
    >
      <DictionaryEntryModalInner {...props} />
    </DictionaryErrorBoundary>
  );
};

