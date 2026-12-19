import React, { useEffect, useMemo, useState } from 'react';
import {
  CefrLevel,
  DictionaryCategory,
  DictionaryEntry,
  PartOfSpeech,
  SavedBookmark,
  SpacedFlashcardItem,
  TargetLanguage,
  UILanguage,
} from '../types';
import { SHORT_STORIES_60 } from '../data/storiesDatabase';
import {
  CATEGORY_LABELS,
  DICTIONARY_CATEGORIES,
  getDictionaryStats,
  getSituationPhrasebooks,
  lookupWordInDictionary,
  saveExpandedAiEntryToCache,
  searchDictionary,
} from '../data/dictionaryDatabase';
import { getLearningLanguageMeta, pickUi } from '../data/languages';
import { expandDictionaryWord, translateText } from '../services/api';
import { playWordOrSentence } from '../utils/audio';
import { getOfflinePacks, removeOfflinePack } from '../utils/offline';
import { IllustrationOrWordBadge } from './VectorIllustrations';
import { DictionaryEntryModal } from './DictionaryEntryModal';
import {
  BookOpenText,
  CheckCircle,
  Globe,
  HardDrive,
  Heart,
  Image as ImageIcon,
  Loader2,
  Search,
  Snail,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';

interface StoriesAndDictionaryHubProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  completedStories: string[];
  initialSubTab?: 'stories' | 'dictionary' | 'offline';
  onCompleteStory: (storyId: string, earnedCoins: number, earnedXp: number) => void;
  dictFavourites?: string[];
  onToggleDictFavourite?: (entryId: string) => void;
  recentDictSearches?: string[];
  onRecordDictSearch?: (term: string) => void;
  bookmarks?: SavedBookmark[];
  onToggleBookmark?: (item: SavedBookmark) => void;
  onAddToMistakeDeck?: (
    card: Omit<SpacedFlashcardItem, 'id' | 'masteryLevel' | 'nextReviewTime' | 'mistakeCount'>
  ) => void;
  onInspectWord?: (word: string, sourceLang?: TargetLanguage) => void;
}

const POS_OPTIONS: Array<PartOfSpeech | 'all'> = ['all', 'noun', 'verb', 'adjective', 'adverb', 'phrase'];
const CEFR_FILTERS: Array<CefrLevel | 'all'> = ['all', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const StoriesAndDictionaryHub: React.FC<StoriesAndDictionaryHubProps> = ({
  uiLang,
  targetLang,
  selectedVoice,
  completedStories,
  initialSubTab = 'stories',
  onCompleteStory,
  dictFavourites = [],
  onToggleDictFavourite,
  recentDictSearches = [],
  onRecordDictSearch,
  bookmarks = [],
  onToggleBookmark,
  onAddToMistakeDeck,
  onInspectWord,
}) => {
  const [subTab, setSubTab] = useState<'stories' | 'dictionary' | 'offline'>(initialSubTab);

  // Stories state
  const [storyCefrFilter, setStoryCefrFilter] = useState<CefrLevel | 'all'>('all');
  const [selectedStoryId, setSelectedStoryId] = useState(SHORT_STORIES_60[0].id);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [translatedParagraphs, setTranslatedParagraphs] = useState<Record<string, string>>({});
  const [translatingStoryId, setTranslatingStoryId] = useState<string | null>(null);

  // Dictionary state
  const [dictViewMode, setDictViewMode] = useState<'words' | 'phrasebooks'>('words');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<DictionaryCategory | 'all'>('all');
  const [selectedCefr, setSelectedCefr] = useState<CefrLevel | 'all'>('all');
  const [selectedPos, setSelectedPos] = useState<PartOfSpeech | 'all'>('all');
  const [favouritesOnly, setFavouritesOnly] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [expandingWord, setExpandingWord] = useState(false);
  const [expandError, setExpandError] = useState<string | null>(null);
  const [cacheRevision, setCacheRevision] = useState(0);
  const [localModalEntry, setLocalModalEntry] = useState<DictionaryEntry | null>(null);
  const [phraseLimit, setPhraseLimit] = useState(40);
  const [wordLimit, setWordLimit] = useState(60);

  // Offline state
  const [offlinePacks, setOfflinePacks] = useState(() => getOfflinePacks());

  useEffect(() => {
    setSubTab(initialSubTab);
    if (initialSubTab === 'offline') {
      setOfflinePacks(getOfflinePacks());
    }
  }, [initialSubTab]);

  const filteredStories = useMemo(() => {
    if (storyCefrFilter === 'all') return SHORT_STORIES_60;
    return SHORT_STORIES_60.filter((s) => s.cefr === storyCefrFilter);
  }, [storyCefrFilter]);

  const activeStory =
    filteredStories.find((s) => s.id === selectedStoryId) ||
    filteredStories[0] ||
    SHORT_STORIES_60[0];

  const langMeta = getLearningLanguageMeta(targetLang);
  const isNativeStoryLang = ['ku', 'badini', 'ar', 'en'].includes(targetLang);

  // Translate story paragraphs on demand if targetLang is outside the 4 pre-authored story scripts
  useEffect(() => {
    if (subTab !== 'stories' || !activeStory || isNativeStoryLang) return;
    let cancelled = false;
    const missing = activeStory.paragraphs.some(
      (_, idx) => !translatedParagraphs[`${activeStory.id}_${targetLang}_${idx}`]
    );
    if (!missing) return;

    setTranslatingStoryId(`${activeStory.id}_${targetLang}`);
    (async () => {
      for (let i = 0; i < activeStory.paragraphs.length; i++) {
        if (cancelled) break;
        const key = `${activeStory.id}_${targetLang}_${i}`;
        if (translatedParagraphs[key]) continue;
        try {
          const resp = await translateText({
            text: activeStory.paragraphs[i].targetSampleEn,
            sourceLang: 'en',
            targetLang,
            requestAudio: false,
          });
          if (!cancelled && resp.translatedText) {
            setTranslatedParagraphs((prev) => ({ ...prev, [key]: resp.translatedText }));
          }
        } catch {
          // Graceful fallback to targetSampleEn if offline
        }
      }
      if (!cancelled) setTranslatingStoryId(null);
    })();

    return () => {
      cancelled = true;
    };
  }, [subTab, activeStory, targetLang, isNativeStoryLang]);

  const getParagraphInTargetLang = (p: (typeof activeStory.paragraphs)[number], idx: number) => {
    if (targetLang === 'ku') return p.ku;
    if (targetLang === 'badini') return p.badini;
    if (targetLang === 'ar') return p.ar;
    if (targetLang === 'en') return p.targetSampleEn;
    return translatedParagraphs[`${activeStory.id}_${targetLang}_${idx}`] || p.targetSampleEn;
  };

  const handleWordClick = async (rawToken: string) => {
    const clean = rawToken.replace(/[.,!?;:«»"'()؟،؛。、「」！？—–-]/g, '').trim();
    if (clean.length < 2) return;
    if (onInspectWord) {
      onInspectWord(clean, targetLang);
      return;
    }
    const found = lookupWordInDictionary(clean, targetLang);
    if (found) {
      setLocalModalEntry(found);
      return;
    }
    setExpandingWord(true);
    const expanded = await expandDictionaryWord(clean, targetLang);
    setExpandingWord(false);
    if (expanded) {
      saveExpandedAiEntryToCache(expanded);
      setCacheRevision((r) => r + 1);
      setLocalModalEntry(expanded);
    }
  };

  const handleAnswerQuestion = (qId: string, optIdx: number) => {
    const nextAnswers = { ...selectedAnswers, [`${activeStory.id}_${qId}`]: optIdx };
    setSelectedAnswers(nextAnswers);

    // Award completion once all questions of the story have been answered with passing accuracy (>= 60%)
    if (!completedStories.includes(activeStory.id)) {
      const totalQ = activeStory.questions.length;
      let answeredCount = 0;
      let correctCount = 0;
      for (const q of activeStory.questions) {
        const picked = nextAnswers[`${activeStory.id}_${q.id}`];
        if (picked !== undefined) {
          answeredCount++;
          if (picked === q.correctIndex) correctCount++;
        }
      }
      if (answeredCount === totalQ && Math.round((correctCount / totalQ) * 100) >= 60) {
        const xpReward = activeStory.cefr === 'C1' || activeStory.cefr === 'C2' ? 45 : 30;
        const coinReward = activeStory.cefr === 'C1' || activeStory.cefr === 'C2' ? 20 : 15;
        onCompleteStory(activeStory.id, coinReward, xpReward);
      }
    }
  };

  // Dictionary search & stats
  const dictStats = useMemo(() => getDictionaryStats(), [cacheRevision]);

  const searchResults = useMemo(
    () =>
      searchDictionary(searchQuery, {
        category: selectedCategory,
        cefr: selectedCefr,
        pos: selectedPos,
        favouritesOnly,
        favouriteIds: dictFavourites,
        targetLang,
        limit: wordLimit,
      }),
    [
      searchQuery,
      selectedCategory,
      selectedCefr,
      selectedPos,
      favouritesOnly,
      dictFavourites,
      targetLang,
      wordLimit,
      cacheRevision,
    ]
  );

  const instantSuggestions = useMemo(() => {
    if (searchQuery.trim().length < 2) return [];
    return searchDictionary(searchQuery, { targetLang, limit: 6 });
  }, [searchQuery, targetLang, cacheRevision]);

  const phrasebooks = useMemo(
    () => getSituationPhrasebooks(selectedCategory).slice(0, phraseLimit),
    [selectedCategory, phraseLimit]
  );

  const handleSubmitSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setShowSuggestions(false);
    if (onRecordDictSearch) onRecordDictSearch(q);
    if (searchResults.length === 0) {
      await handleExpandOnline(q);
    }
  };

  const handleExpandOnline = async (queryText?: string) => {
    const q = (queryText ?? searchQuery).trim();
    if (!q || expandingWord) return;
    setExpandingWord(true);
    setExpandError(null);
    if (onRecordDictSearch) onRecordDictSearch(q);
    const expanded = await expandDictionaryWord(q, targetLang);
    setExpandingWord(false);
    if (expanded) {
      saveExpandedAiEntryToCache(expanded);
      setCacheRevision((r) => r + 1);
      setLocalModalEntry(expanded);
    } else {
      setExpandError(
        pickUi(uiLang, {
          ku: 'لەم ساتەدا وشەکە لەسەر ئینتەرنێت نەدۆزرایەوە، تکایە پیتەکانی بپشکنە.',
          badini: 'ئەڤ پەیڤە نوکە ل سەر ئینتەرنێتێ نەهاتە دیتن.',
          ar: 'تعذّر العثور على الكلمة عبر الإنترنت حالياً. يرجى التحقق من الإملاء.',
          en: 'Could not expand that entry online right now. Please check spelling.',
        })
      );
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2 bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-2 rounded-2xl">
        <button
          type="button"
          onClick={() => setSubTab('stories')}
          className={`flex-1 min-w-[120px] min-h-[44px] py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
            subTab === 'stories'
              ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <BookOpenText className="w-4 h-4 shrink-0" />
          <span>
            {pickUi(uiLang, { ku: '٦٠ چیرۆکی ئاستدار', badini: '٦٠ چیرۆکێن ئاستدار', ar: '٦٠ قصة متدرجة', en: '60 Graded Stories' })}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSubTab('dictionary')}
          className={`flex-1 min-w-[120px] min-h-[44px] py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
            subTab === 'dictionary'
              ? 'bg-[#009739] text-white'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <ImageIcon className="w-4 h-4 shrink-0" />
          <span>
            {pickUi(uiLang, {
              ku: `فەرهەنگ (${dictStats.coreWordsCount}+)`,
              badini: `فەرهەنگ (${dictStats.coreWordsCount}+)`,
              ar: `القاموس (${dictStats.coreWordsCount}+)`,
              en: `Dictionary (${dictStats.coreWordsCount}+)`,
            })}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setOfflinePacks(getOfflinePacks());
            setSubTab('offline');
          }}
          className={`flex-1 min-w-[120px] min-h-[44px] py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer ${
            subTab === 'offline'
              ? 'bg-amber-500 text-[#0B132B]'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <HardDrive className="w-4 h-4 shrink-0" />
          <span>{pickUi(uiLang, { ku: 'وانە ئۆفلاینەکان', badini: 'وانێن ئۆفلاین', ar: 'الدروس المحفوظة', en: 'Offline Packs' })}</span>
        </button>
      </div>

      {/* TAB 1: 60 GRADED STORIES (A1–C2) */}
      {subTab === 'stories' && (
        <div className="space-y-4">
          {/* CEFR Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-3 rounded-2xl">
            <div className="flex flex-wrap gap-1.5">
              {CEFR_FILTERS.map((lvl) => {
                const count =
                  lvl === 'all'
                    ? SHORT_STORIES_60.length
                    : SHORT_STORIES_60.filter((s) => s.cefr === lvl).length;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setStoryCefrFilter(lvl)}
                    className={`min-h-[38px] px-3 py-1 rounded-xl text-xs font-black cursor-pointer ${
                      storyCefrFilter === lvl
                        ? 'bg-[#009739] text-white'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {lvl === 'all'
                      ? `${pickUi(uiLang, { ku: 'هەموو', badini: 'هەمی', ar: 'الكل', en: 'All' })} (${count})`
                      : `${lvl} (${count})`}
                  </button>
                );
              })}
            </div>
            <span className="text-xs font-bold text-[#009739] dark:text-[#FFD100]">
              {completedStories.length}/{SHORT_STORIES_60.length}{' '}
              {pickUi(uiLang, { ku: 'تەواوکراو', badini: 'تەمامکری', ar: 'مكتمل', en: 'Completed' })}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Story List */}
            <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-3.5 space-y-2 max-h-[420px] lg:max-h-[720px] overflow-y-auto">
              {filteredStories.map((st) => {
                const done = completedStories.includes(st.id);
                const wordCount = st.paragraphs
                  .map((p) => p.targetSampleEn)
                  .join(' ')
                  .split(/\s+/).length;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSelectedStoryId(st.id)}
                    className={`w-full p-3 rounded-2xl border text-start cursor-pointer transition-colors ${
                      st.id === activeStory.id
                        ? 'bg-[#0F172A] text-white dark:bg-[#FFD100] dark:text-[#0B132B] border-transparent'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-black mb-1">
                      <span>
                        {st.cefr} · {st.category} · ~{wordCount}w
                      </span>
                      {done && <CheckCircle className="w-3.5 h-3.5 text-[#009739]" />}
                    </div>
                    <p className="text-xs font-bold wrap-safe">{pickUi(uiLang, st.title)}</p>
                  </button>
                );
              })}
            </div>

            {/* Active Story Reader + Clickable Words + Questions */}
            <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-black text-[#009739] dark:text-[#FFD100]">
                    {activeStory.cefr} · {activeStory.category}
                  </span>
                  <h2 className="text-lg sm:text-xl font-black mt-1 wrap-safe">
                    {pickUi(uiLang, activeStory.title)}
                  </h2>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-emerald-500/15 text-[#009739] dark:text-emerald-300">
                  {pickUi(uiLang, {
                    ku: 'کلیک لە هەر وشەیەک بکە بۆ واتا و دەنگ',
                    badini: 'پەنجێ ل هەر پەیڤەکێ بنێ بۆ فەرهەنگێ',
                    ar: 'اضغط على أي كلمة لعرض معناها ونطقها',
                    en: 'Tap any word for instant dictionary lookup',
                  })}
                </span>
              </div>

              {translatingStoryId === `${activeStory.id}_${targetLang}` && (
                <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 text-xs font-bold flex items-center gap-2 text-sky-700 dark:text-sky-300">
                  <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                  <span>
                    {pickUi(uiLang, {
                      ku: `وەرگێڕانی چیرۆک بۆ ${langMeta.names.ku}...`,
                      badini: `وەرگێڕانا چیرۆکێ بۆ ${langMeta.names.badini}...`,
                      ar: `جارٍ تكييف القصة إلى ${langMeta.names.ar}...`,
                      en: `Preparing story text in ${langMeta.names.en}...`,
                    })}
                  </span>
                </div>
              )}

              <div className="space-y-4">
                {activeStory.paragraphs.map((p, idx) => {
                  const readText = getParagraphInTargetLang(p, idx);
                  const uiText = pickUi(uiLang, p);
                  const tokens = readText.split(/\s+/).filter(Boolean);
                  const isTargetRTL = ['ar', 'ku', 'badini', 'fa'].includes(targetLang);

                  return (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5"
                    >
                      <p
                        dir={isTargetRTL ? 'rtl' : 'ltr'}
                        className="text-sm sm:text-base font-bold leading-relaxed wrap-safe"
                      >
                        {tokens.map((tok, tIdx) => (
                          <React.Fragment key={tIdx}>
                            <button
                              type="button"
                              onClick={() => handleWordClick(tok)}
                              className="inline hover:bg-[#FFD100]/30 hover:text-[#009739] dark:hover:text-[#FFD100] rounded px-0.5 transition-colors cursor-pointer underline decoration-dotted decoration-slate-400/50 underline-offset-4"
                            >
                              {tok}
                            </button>
                            {tIdx < tokens.length - 1 ? ' ' : ''}
                          </React.Fragment>
                        ))}
                      </p>

                      {uiText !== readText && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 wrap-safe leading-relaxed">
                          {uiText}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => playWordOrSentence(readText, targetLang, 1.0, selectedVoice)}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-emerald-500/15 text-[#009739] dark:text-emerald-400 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>{pickUi(uiLang, { ku: 'بیستن', badini: 'گوهلێبوون', ar: 'استماع', en: 'Listen' })}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => playWordOrSentence(readText, targetLang, 0.65, selectedVoice)}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Snail className="w-3.5 h-3.5" />
                          <span>{pickUi(uiLang, { ku: 'هێواش', badini: 'هێدی', ar: 'بطيء', en: 'Slow' })}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Comprehension Questions with immediate Explanation */}
              <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black">
                    {pickUi(uiLang, { ku: 'پرسیارەکانی تێگەیشتن', badini: 'پرسیارێن تێگەهشتنێ', ar: 'أسئلة الفهم والاستيعاب', en: 'Comprehension Questions' })}
                  </h3>
                  {completedStories.includes(activeStory.id) && (
                    <span className="text-xs font-black text-[#009739] dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle className="w-4 h-4" />
                      {pickUi(uiLang, { ku: 'تەواو بوو', badini: 'تەمام بوو', ar: 'أُنجزت القصة', en: 'Completed' })}
                    </span>
                  )}
                </div>

                {activeStory.questions.map((q, qIdx) => {
                  const chosen = selectedAnswers[`${activeStory.id}_${q.id}`];
                  return (
                    <div key={q.id} className="space-y-2">
                      <p className="text-xs sm:text-sm font-bold wrap-safe">
                        {qIdx + 1}. {pickUi(uiLang, q.question)}
                      </p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, idx) => {
                          const isPicked = chosen === idx;
                          const isRight = idx === q.correctIndex;
                          let cls = 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700';
                          if (chosen !== undefined) {
                            if (isRight) cls = 'bg-emerald-50 dark:bg-emerald-950/50 border-[#009739]';
                            else if (isPicked) cls = 'bg-rose-50 dark:bg-rose-950/50 border-[#ED2024]';
                          }
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleAnswerQuestion(q.id, idx)}
                              className={`w-full min-h-[44px] p-3 rounded-xl border text-start text-xs font-bold cursor-pointer wrap-safe ${cls}`}
                            >
                              {pickUi(uiLang, opt)}
                            </button>
                          );
                        })}
                      </div>
                      {chosen !== undefined && (
                        <p className="text-[11px] font-bold text-[#009739] dark:text-emerald-300 bg-emerald-500/10 px-3 py-2 rounded-xl wrap-safe">
                          {q.explanation
                            ? pickUi(uiLang, q.explanation)
                            : (() => {
                                const ans = q.options[q.correctIndex];
                                const ansText = ans ? pickUi(uiLang, ans) : '';
                                return pickUi(uiLang, {
                                  ku: `وەڵامی ڕاست بەپێی چیرۆکەکە: «${ansText}».`,
                                  badini: `بەرسڤا راست ل دووڤ چیرۆکێ: «${ansText}».`,
                                  ar: `الإجابة الصحيحة وفقاً للقصة: «${ansText}».`,
                                  en: `Correct answer based on the story: "${ansText}".`,
                                });
                              })()}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REAL 15-LANGUAGE SEARCHABLE DICTIONARY & PHRASEBOOKS */}
      {subTab === 'dictionary' && (
        <div className="space-y-4">
          {/* Honest Dictionary Inventory Header */}
          <div className="rounded-3xl bg-gradient-to-r from-[#0F172A] to-[#14213D] text-white p-4 sm:p-5 border border-[#FFD100]/30 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base sm:text-lg font-black flex items-center gap-2 text-[#FFD100]">
                  <Globe className="w-5 h-5" />
                  <span>
                    {pickUi(uiLang, {
                      ku: 'فەرهەنگی سەرەکی ١٥ زمان + وشەسازی ئۆنڵاین',
                      badini: 'فەرهەنگا ١٥ زمانان + گەڕیانا ئۆنلاین',
                      ar: 'القاموس الأساسي لـ ١٥ لغة + التوسّع الفوري',
                      en: '15-Language Core Dictionary & Smart Lookup',
                    })}
                  </span>
                </h2>
                <p className="text-xs text-slate-300 mt-0.5 wrap-safe">
                  {pickUi(uiLang, {
                    ku: `${dictStats.coreWordsCount} وشەی سەرەکی لەناو ئەپەکەدا بە ١٥ زمان + ${dictStats.phrasesCount} دەستەواژەی دۆخەکان${
                      dictStats.expandedCachedCount > 0 ? ` + ${dictStats.expandedCachedCount} وشەی فراوانکراو` : ''
                    }.`,
                    badini: `${dictStats.coreWordsCount} پەیڤێن سەرەکی د ناڤ ئەپێ دا ب ١٥ زمانان + ${dictStats.phrasesCount} رستە${
                      dictStats.expandedCachedCount > 0 ? ` + ${dictStats.expandedCachedCount} پەیڤێن ئۆنلاین` : ''
                    }.`,
                    ar: `${dictStats.coreWordsCount} كلمة أساسية متوفرة محلياً بـ ١٥ لغة + ${dictStats.phrasesCount} عبارة موقفية${
                      dictStats.expandedCachedCount > 0 ? ` + ${dictStats.expandedCachedCount} كلمة موسّعة` : ''
                    }.`,
                    en: `${dictStats.coreWordsCount} core words across ${dictStats.totalLanguages} languages offline + ${dictStats.phrasesCount} useful phrases${
                      dictStats.expandedCachedCount > 0 ? ` + ${dictStats.expandedCachedCount} online-expanded entries` : ''
                    }.`,
                  })}
                </p>
              </div>

              <div className="flex items-center gap-1.5 bg-white/10 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setDictViewMode('words')}
                  className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                    dictViewMode === 'words' ? 'bg-[#FFD100] text-[#0B132B]' : 'text-white'
                  }`}
                >
                  {pickUi(uiLang, { ku: 'وشەکان', badini: 'پەیڤ', ar: 'المفردات', en: 'Words' })}
                </button>
                <button
                  type="button"
                  onClick={() => setDictViewMode('phrasebooks')}
                  className={`min-h-[38px] px-3 py-1 rounded-lg text-xs font-black cursor-pointer ${
                    dictViewMode === 'phrasebooks' ? 'bg-[#FFD100] text-[#0B132B]' : 'text-white'
                  }`}
                >
                  {pickUi(uiLang, { ku: 'پەرتووکی دۆخەکان', badini: 'رستێن دۆخان', ar: 'عبارات المواقف', en: 'Phrasebooks' })}
                </button>
              </div>
            </div>

            {/* Search Bar + Instant Suggestions + Online Expansion */}
            <form onSubmit={handleSubmitSearch} className="relative">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute top-3.5 start-3.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSuggestions(true);
                      setExpandError(null);
                    }}
                    placeholder={pickUi(uiLang, {
                      ku: 'بگەڕێ بە هەر ١٥ زمانەکە (نموونە: hospital, نەخۆشخانە, نەخۆش...)',
                      badini: 'بگەڕێ د ١٥ زمانان دا (وەک: airport, فڕۆکەخانە...)',
                      ar: 'ابحث بأي من اللغات الـ ١٥ (مثل: مستشفى، airport، سفر...)',
                      en: 'Search in any of the 15 languages (e.g. airport, ئاو, صحة, Arbeit)...',
                    })}
                    className="w-full min-h-[46px] rounded-2xl bg-slate-900/90 border border-white/20 ps-10 pe-10 text-sm font-bold text-white placeholder:text-slate-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setShowSuggestions(false);
                        setExpandError(null);
                      }}
                      className="absolute top-3 end-3 text-slate-400 hover:text-white cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!searchQuery.trim() || expandingWord}
                  onClick={() => handleExpandOnline()}
                  className="min-h-[46px] px-4 rounded-2xl bg-[#009739] hover:bg-emerald-700 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                >
                  {expandingWord ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  <span>
                    {pickUi(uiLang, {
                      ku: 'گەڕانی ئۆنڵاین',
                      badini: 'گەڕیانا ئۆنلاین',
                      ar: 'بحث موسّع أونلاين',
                      en: 'Expand Online',
                    })}
                  </span>
                </button>
              </div>

              {/* Instant Suggestions Dropdown */}
              {showSuggestions && instantSuggestions.length > 0 && (
                <div className="absolute z-20 mt-1.5 w-full rounded-2xl bg-white dark:bg-[#0B132B] border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden text-slate-900 dark:text-white">
                  {instantSuggestions.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setShowSuggestions(false);
                        if (onRecordDictSearch) onRecordDictSearch(s.translations[targetLang] || s.translations.en);
                        setLocalModalEntry(s);
                      }}
                      className="w-full px-4 py-2.5 text-start flex items-center justify-between gap-2 hover:bg-slate-100 dark:hover:bg-slate-800 border-b last:border-b-0 border-slate-100 dark:border-slate-800 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <span className="text-sm font-black">{s.translations[targetLang] || s.translations.en}</span>
                        <span className="text-xs text-[#009739] dark:text-[#FFD100] ms-2 font-bold">
                          {s.translations[uiLang] || s.translations.en}
                        </span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-400 shrink-0">
                        {s.cefr} · {s.partOfSpeech}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </form>

            {/* Recent Searches */}
            {recentDictSearches.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[11px] font-bold text-slate-300">
                  {pickUi(uiLang, { ku: 'گەڕانەکانی پێشوو:', badini: 'گەڕیانێن بەرێ:', ar: 'الأخيرة:', en: 'Recent:' })}
                </span>
                {recentDictSearches.slice(0, 8).map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setSearchQuery(term)}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold text-white cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            )}

            {expandError && <p className="text-xs font-bold text-rose-300">{expandError}</p>}
          </div>

          {/* Filters */}
          <div className="space-y-2 bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-3 rounded-2xl">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-black cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
                    : 'bg-slate-100 dark:bg-slate-900'
                }`}
              >
                {pickUi(uiLang, { ku: 'هەموو بەشەکان', badini: 'هەمی بەش', ar: 'كل الفئات', en: 'All Categories' })}
              </button>
              {DICTIONARY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-black cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
                      : 'bg-slate-100 dark:bg-slate-900'
                  }`}
                >
                  {CATEGORY_LABELS[cat][uiLang]}
                </button>
              ))}
            </div>

            {dictViewMode === 'words' && (
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <select
                  value={selectedCefr}
                  onChange={(e) => setSelectedCefr(e.target.value as CefrLevel | 'all')}
                  className="min-h-[38px] px-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                >
                  <option value="all">CEFR: {pickUi(uiLang, { ku: 'هەموو', badini: 'هەمی', ar: 'الكل', en: 'All' })}</option>
                  {(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as CefrLevel[]).map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedPos}
                  onChange={(e) => setSelectedPos(e.target.value as PartOfSpeech | 'all')}
                  className="min-h-[38px] px-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold capitalize"
                >
                  {POS_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p === 'all' ? pickUi(uiLang, { ku: 'جۆری وشە: هەموو', badini: 'جۆر: هەمی', ar: 'النوع: الكل', en: 'POS: All' }) : p}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => setFavouritesOnly((f) => !f)}
                  className={`min-h-[38px] px-3 rounded-xl border text-xs font-black flex items-center gap-1.5 cursor-pointer ${
                    favouritesOnly
                      ? 'bg-rose-500/15 border-rose-400 text-rose-500'
                      : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${favouritesOnly ? 'fill-current' : ''}`} />
                  <span>
                    {pickUi(uiLang, { ku: 'دڵخوازەکان', badini: 'دڵخواز', ar: 'المفضلة', en: 'Favourites' })} ({dictFavourites.length})
                  </span>
                </button>
              </div>
            )}
          </div>

          {dictViewMode === 'words' ? (
            <>
              {searchResults.length === 0 ? (
                <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-8 text-center space-y-3">
                  <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                    {pickUi(uiLang, {
                      ku: 'هیچ وشەیەک لە بانکی ناوخۆدا نەدۆزرایەوە. دوگمەی گەڕانی ئۆنڵاین دابگرە.',
                      badini: 'د بانکا ناڤخۆ دا نەهاتە دیتن. پەنجێ ل گەڕیانا ئۆنلاین بنێ.',
                      ar: 'لم يُعثر على الكلمة في البنك المحلي. استخدم البحث الموسّع أونلاين.',
                      en: 'No local entry matched your filter. Try Expand Online to generate and cache it.',
                    })}
                  </p>
                  {searchQuery.trim() && (
                    <button
                      type="button"
                      disabled={expandingWord}
                      onClick={() => handleExpandOnline()}
                      className="min-h-[44px] px-5 rounded-2xl bg-[#009739] text-white text-xs font-black inline-flex items-center gap-2 cursor-pointer"
                    >
                      {expandingWord ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                      <span>"{searchQuery.trim()}"</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
                  {searchResults.map((item) => {
                    const targetWord = item.translations[targetLang] || item.translations.en;
                    const uiMeaning = item.translations[uiLang] || item.translations.en;
                    const isFav = dictFavourites.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3 shadow-sm hover:border-[#009739] transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[11px] font-black px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 text-[#009739] dark:text-[#FFD100]">
                            {item.cefr} · {item.partOfSpeech}
                          </span>
                          {onToggleDictFavourite && (
                            <button
                              type="button"
                              onClick={() => onToggleDictFavourite(item.id)}
                              className="p-1.5 rounded-lg hover:bg-rose-500/10 cursor-pointer"
                              aria-label="Toggle dictionary favourite"
                            >
                              <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                            </button>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setLocalModalEntry(item)}
                          className="flex flex-col items-center text-center gap-2 cursor-pointer"
                        >
                          <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center">
                            <IllustrationOrWordBadge entry={item} targetWord={targetWord} size={52} />
                          </div>
                          <h3 dir={langMeta.isRTL ? 'rtl' : 'ltr'} className="text-base font-black wrap-safe">
                            {targetWord}
                          </h3>
                          <p className="text-xs font-bold text-[#009739] dark:text-[#FFD100] wrap-safe">
                            {uiMeaning}
                          </p>
                          <p dir="ltr" className="text-[11px] font-mono text-slate-400 wrap-safe">
                            {item.phonetic}
                          </p>
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => playWordOrSentence(targetWord, targetLang, 1.0, selectedVoice)}
                            className="flex-1 min-h-[38px] rounded-xl bg-[#009739] text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>{pickUi(uiLang, { ku: 'دەنگ', badini: 'دەنگ', ar: 'نطق', en: 'Audio' })}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => playWordOrSentence(targetWord, targetLang, 0.65, selectedVoice)}
                            className="flex-1 min-h-[38px] rounded-xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Snail className="w-3.5 h-3.5" />
                            <span>{pickUi(uiLang, { ku: 'هێواش', badini: 'هێدی', ar: 'بطيء', en: 'Slow' })}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {searchResults.length >= wordLimit && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setWordLimit((l) => l + 60)}
                    className="min-h-[44px] px-5 py-2 rounded-2xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 text-xs font-black cursor-pointer"
                  >
                    {pickUi(uiLang, { ku: 'وشەی زیاتر پیشان بدە', badini: 'پەیڤێن زێدەتر نیشان بدە', ar: 'عرض المزيد من المفردات', en: 'Load More Words' })}
                  </button>
                </div>
              )}
            </>
          ) : (
            /* SITUATION PHRASEBOOKS VIEW */
            <div className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {phrasebooks.map((ph) => {
                  const tgtText = ph.translations[targetLang] || ph.translations.en;
                  const uiText = ph.translations[uiLang] || ph.translations.en;
                  return (
                    <div
                      key={ph.id}
                      className="p-4 rounded-2xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <span className="text-[11px] font-black text-[#009739] dark:text-[#FFD100]">
                          {CATEGORY_LABELS[ph.category][uiLang]} · {ph.cefr}
                        </span>
                        <p dir={langMeta.isRTL ? 'rtl' : 'ltr'} className="text-sm font-black wrap-safe">
                          {tgtText}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-slate-400 wrap-safe">{uiText}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => playWordOrSentence(tgtText, targetLang, 1.0, selectedVoice)}
                          className="min-w-[40px] min-h-[40px] rounded-xl bg-emerald-500/15 text-[#009739] dark:text-emerald-400 flex items-center justify-center cursor-pointer"
                          aria-label="Listen"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => playWordOrSentence(tgtText, targetLang, 0.65, selectedVoice)}
                          className="min-w-[40px] min-h-[40px] rounded-xl bg-amber-500/15 text-amber-700 dark:text-[#FFD100] flex items-center justify-center cursor-pointer"
                          aria-label="Slow"
                        >
                          <Snail className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {phrasebooks.length >= phraseLimit && (
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => setPhraseLimit((l) => l + 40)}
                    className="min-h-[44px] px-5 py-2 rounded-2xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 text-xs font-black cursor-pointer"
                  >
                    {pickUi(uiLang, { ku: 'دەستەواژەی زیاتر', badini: 'رستێن زێدەتر', ar: 'عرض المزيد من العبارات', en: 'Show More Phrases' })}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: OFFLINE PACKS */}
      {subTab === 'offline' && (
        <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-6 space-y-4">
          <h2 className="text-lg font-black">
            {pickUi(uiLang, {
              ku: 'وانە داگیراوەکان بۆ کارکردن بەبێ ئینتەرنێت',
              badini: 'وانێن داگرتی بۆ کارکرنێ بێی ئینتەرنێت',
              ar: 'الوحدات المحفوظة للعمل بدون إنترنت',
              en: 'Downloaded Offline Lesson Packs',
            })}
          </h2>

          {offlinePacks.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {pickUi(uiLang, {
                ku: 'هیچ یەکەیەک دانەگیراوە. بڕۆ بۆ نەخشەی ١,٠٠٠ ئاست و دوگمەی "داگرتن بۆ ئۆفلاین" دابگرە.',
                badini: 'چ ئێکە نەهاتینە داگرتن. هەرە نەخشێ ١,٠٠٠ ئاستان و داگرە.',
                ar: 'لا توجد وحدات محفوظة بعد. اذهب إلى مسار ١,٠٠٠ مستوى واضغط على تنزيل بدون إنترنت.',
                en: 'No offline packs downloaded yet. Visit the 1,000 Levels Map and click Download Unit Offline.',
              })}
            </p>
          ) : (
            <div className="space-y-2.5">
              {offlinePacks.map((pack) => (
                <div
                  key={pack.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-black">{pack.title}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {pack.targetLanguage.toUpperCase()} · {pack.lessonCount} stages
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOfflinePacks(removeOfflinePack(pack.id))}
                    className="p-2 rounded-xl bg-rose-500/10 text-rose-500 cursor-pointer"
                    aria-label="Delete offline pack"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Local Dictionary Entry Modal fallback when used directly inside Dictionary/Stories */}
      <DictionaryEntryModal
        entry={localModalEntry}
        onClose={() => setLocalModalEntry(null)}
        uiLang={uiLang}
        targetLang={targetLang}
        selectedVoice={selectedVoice}
        isFavourite={localModalEntry ? dictFavourites.includes(localModalEntry.id) : false}
        onToggleFavourite={(id) => onToggleDictFavourite && onToggleDictFavourite(id)}
        bookmarks={bookmarks}
        onToggleBookmark={onToggleBookmark}
        onAddToMistakeDeck={onAddToMistakeDeck}
      />
    </div>
  );
};
