import React, { useState } from 'react';
import { SavedBookmark, TargetLanguage, UILanguage } from '../types';
import { getAllCurriculaForLanguage } from '../data/languageCurricula15';
import { getLearningLanguageMeta, pickUi } from '../data/languages';
import { playWordOrSentence } from '../utils/audio';
import { Volume2, Snail, Bookmark, Search } from 'lucide-react';

interface PhrasesLibraryTabProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  bookmarks: SavedBookmark[];
  onToggleBookmark: (item: SavedBookmark) => void;
}

export const PhrasesLibraryTab: React.FC<PhrasesLibraryTabProps> = ({
  uiLang,
  targetLang,
  selectedVoice,
  bookmarks,
  onToggleBookmark,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [cefrFilter, setCefrFilter] = useState<'ALL' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'>('ALL');

  const items = getAllCurriculaForLanguage(targetLang);
  const langMeta = getLearningLanguageMeta(targetLang);

  const filtered = items.filter((item) => {
    if (cefrFilter !== 'ALL' && item.cefr !== cefrFilter) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.targetText.toLowerCase().includes(q) ||
      item.uiMeaning.en.toLowerCase().includes(q) ||
      item.uiMeaning.ku.toLowerCase().includes(q) ||
      item.uiMeaning.ar.toLowerCase().includes(q)
    );
  });

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-black text-[#009739] dark:text-[#FFD100]">
              {langMeta.names[uiLang]}
            </span>
            <h1 className="text-xl sm:text-2xl font-black">
              {pickUi(uiLang, {
                ku: 'بانکی دەستەواژە و ڕستەکان (A1–C2)',
                badini: 'بانکا پەیڤ و رستان (A1–C2)',
                ar: 'مكتبة العبارات الصوتية (A1–C2)',
                en: '15-Language Audio Phrasebook (A1–C2)',
              })}
            </h1>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute top-3 start-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={pickUi(uiLang, { ku: 'گەڕان...', badini: 'لێگەڕیان...', ar: 'بحث...', en: 'Search phrases...' })}
              className="w-full h-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 ps-9 pe-3 text-xs font-bold"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setCefrFilter(lvl)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black cursor-pointer ${
                cefrFilter === lvl
                  ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {filtered.map((item) => {
          const meaning =
            uiLang === 'ar'
              ? item.uiMeaning.ar
              : uiLang === 'badini'
              ? item.uiMeaning.badini
              : uiLang === 'en'
              ? item.uiMeaning.en
              : item.uiMeaning.ku;
          const isSaved = bookmarks.some(
            (b) => b.text.trim().toLowerCase() === item.targetText.trim().toLowerCase()
          );

          return (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-black text-[#009739] dark:text-[#FFD100]">
                  <span>{item.cefr} · {item.category}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onToggleBookmark({
                        id: `bm_lib_${item.id}_${targetLang}`,
                        text: item.targetText,
                        translation: meaning,
                        phonetic: item.phoneticHint,
                        language: targetLang,
                        category: item.category,
                        timestamp: Date.now(),
                      })
                    }
                    className={`p-1 rounded-lg cursor-pointer ${isSaved ? 'text-amber-500' : 'text-slate-400'}`}
                    aria-label="Save phrase"
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>

                <p dir={langMeta.isRTL ? 'rtl' : 'ltr'} className="text-sm sm:text-base font-black wrap-safe">
                  {item.targetText}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400 wrap-safe">{meaning}</p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => playWordOrSentence(item.targetText, targetLang, 1.0, selectedVoice)}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/15 text-[#009739] dark:text-emerald-400 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{pickUi(uiLang, { ku: 'ئاسایی', badini: 'ئاسایی', ar: 'عادي', en: 'Play' })}</span>
                </button>
                <button
                  type="button"
                  onClick={() => playWordOrSentence(item.targetText, targetLang, 0.65, selectedVoice)}
                  className="px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-700 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Snail className="w-3.5 h-3.5" />
                  <span>{pickUi(uiLang, { ku: 'هێواش', badini: 'هێدی', ar: 'بطيء', en: 'Slow' })}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
