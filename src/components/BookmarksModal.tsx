import React from 'react';
import { SavedBookmark, UILanguage } from '../types';
import { pickUi, getLearningLanguageMeta } from '../data/languages';
import { playWordOrSentence } from '../utils/audio';
import { X, Volume2, Trash2, Bookmark, Snail } from 'lucide-react';

interface BookmarksModalProps {
  isOpen: boolean;
  onClose: () => void;
  uiLang: UILanguage;
  bookmarks: SavedBookmark[];
  selectedVoice: string;
  onRemoveBookmark: (id: string) => void;
  onClearAll: () => void;
}

export const BookmarksModal: React.FC<BookmarksModalProps> = ({
  isOpen,
  onClose,
  uiLang,
  bookmarks,
  selectedVoice,
  onRemoveBookmark,
  onClearAll,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4">
      <div className="w-full h-[100dvh] sm:h-auto sm:max-w-xl sm:max-h-[88vh] flex flex-col rounded-none sm:rounded-3xl bg-white dark:bg-[#14213D] border-0 sm:border border-slate-200 dark:border-slate-700 shadow-2xl p-4 sm:p-6 text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-4">
          <div className="flex items-center gap-2 min-w-0">
            <Bookmark className="w-5 h-5 text-[#009739] shrink-0" />
            <h2 className="text-base sm:text-lg font-black wrap-safe">
              {pickUi(uiLang, { ku: 'دڵخوازە پاشەکەوتکراوەکان', badini: 'پەیڤێن دڵخواز', ar: 'العبارات المحفوظة', en: 'Saved Bookmarks' })} ({bookmarks.length})
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {bookmarks.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="min-h-[44px] text-xs font-bold text-rose-500 hover:text-rose-600 px-3 py-1 cursor-pointer"
              >
                {pickUi(uiLang, { ku: 'سڕینەوەی گشتی', badini: 'ژێبرنا هەمیان', ar: 'مسح الكل', en: 'Clear All' })}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-4 space-y-3">
          {bookmarks.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                {pickUi(uiLang, {
                  ku: 'هێشتا هیچ دەستەواژەیەکت پاشەکەوت نەکردووە.',
                  badini: 'هێشتا تە چ پەیڤ پاشەکەوت نەکرینە.',
                  ar: 'لم تحفظ أي عبارات بعد.',
                  en: 'You have no saved bookmarks yet.',
                })}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pickUi(uiLang, {
                  ku: 'لە بانکی دەستەواژەکان یان مەشقەکاندا نیشانەی پاشەکەوت دابگرە.',
                  badini: 'د بانکا پەیڤان دا نیشانا پاشەکەوتێ دابگرە.',
                  ar: 'اضغط على أيقونة الحفظ بجانب أي عبارة لإضافتها هنا.',
                  en: 'Tap the bookmark icon on any phrase in lessons or phrasebook to save it.',
                })}
              </p>
            </div>
          ) : (
            bookmarks.map((bm) => {
              const langMeta = getLearningLanguageMeta(bm.language);
              return (
                <div
                  key={bm.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <span className="text-[11px] font-bold text-[#009739] dark:text-emerald-400">
                      {langMeta.names[uiLang]} · {bm.category}
                    </span>
                    <p
                      dir={langMeta.isRTL ? 'rtl' : 'ltr'}
                      className="text-sm font-black wrap-safe"
                    >
                      {bm.text}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400 wrap-safe">{bm.translation}</p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => playWordOrSentence(bm.text, bm.language, 1.0, selectedVoice)}
                      className="w-8 h-8 rounded-xl bg-emerald-500/15 text-[#009739] dark:text-emerald-400 flex items-center justify-center cursor-pointer"
                      title="Play normal"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => playWordOrSentence(bm.text, bm.language, 0.65, selectedVoice)}
                      className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-700 dark:text-[#FFD100] flex items-center justify-center cursor-pointer"
                      title="Play slow"
                    >
                      <Snail className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmark(bm.id)}
                      className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 flex items-center justify-center cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
