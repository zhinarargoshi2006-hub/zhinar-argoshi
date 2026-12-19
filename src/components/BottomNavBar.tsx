import React, { useState, useEffect } from 'react';
import { MainTabId, UILanguage } from '../types';
import { pickUi } from '../data/languages';
import {
  Home,
  Map as MapIcon,
  Languages,
  Gamepad2,
  LayoutGrid,
  X,
  Mic,
  BookOpenText,
  BookA,
  Flame,
  MessageSquare,
  BarChart3,
  BookMarked,
  ShoppingBag,
  Settings,
  GraduationCap,
} from 'lucide-react';

interface BottomNavBarProps {
  uiLang: UILanguage;
  activeTab: MainTabId;
  onSelectTab: (tab: MainTabId) => void;
}

const MORE_TABS: MainTabId[] = [
  'ielts',
  'pronunciation',
  'assessment',
  'stories',
  'dictionary',
  'daily',
  'conversation',
  'analytics',
  'library',
  'store',
  'settings',
];

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  uiLang,
  activeTab,
  onSelectTab,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    setMoreOpen(false);
  }, [activeTab]);

  const primaryItems: Array<{
    id: 'home' | 'roadmap' | 'translator' | 'games';
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'home',
      label: pickUi(uiLang, { ku: 'سەرەکی', badini: 'دەستپێک', ar: 'الرئيسية', en: 'Home' }),
      icon: <Home className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'roadmap',
      label: pickUi(uiLang, { ku: 'ئاستەکان', badini: 'ئاست', ar: 'المستويات', en: 'Levels' }),
      icon: <MapIcon className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'translator',
      label: pickUi(uiLang, { ku: 'وەرگێڕ', badini: 'وەرگێڕ', ar: 'المترجم', en: 'Translate' }),
      icon: <Languages className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'games',
      label: pickUi(uiLang, { ku: 'یاری', badini: 'یاری', ar: 'الألعاب', en: 'Games' }),
      icon: <Gamepad2 className="w-4 h-4 shrink-0" />,
    },
  ];

  const moreItems: Array<{
    id: MainTabId;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'ielts',
      label: pickUi(uiLang, { ku: 'ڕاهێنەری IELTS', badini: 'IELTS', ar: 'مدرب IELTS', en: 'IELTS Coach' }),
      icon: <GraduationCap className="w-4 h-4 shrink-0 text-[#FFD100]" />,
    },
    {
      id: 'pronunciation',
      label: pickUi(uiLang, { ku: 'بێژەکردن', badini: 'گۆتن', ar: 'النطق والصوت', en: 'Speech & Exam' }),
      icon: <Mic className="w-4 h-4 shrink-0 text-[#009739]" />,
    },
    {
      id: 'stories',
      label: pickUi(uiLang, { ku: 'چیرۆکەکان', badini: 'چیرۆک', ar: 'القصص', en: 'Stories' }),
      icon: <BookOpenText className="w-4 h-4 shrink-0 text-amber-500" />,
    },
    {
      id: 'dictionary',
      label: pickUi(uiLang, { ku: 'فەرهەنگ', badini: 'فەرهەنگ', ar: 'القاموس', en: 'Dictionary' }),
      icon: <BookA className="w-4 h-4 shrink-0 text-sky-500" />,
    },
    {
      id: 'daily',
      label: pickUi(uiLang, { ku: 'ڕۆژانە و پێداچوونەوە', badini: 'رۆژانە', ar: 'اليومي والمراجعة', en: 'Daily & Review' }),
      icon: <Flame className="w-4 h-4 shrink-0 text-rose-500" />,
    },
    {
      id: 'conversation',
      label: pickUi(uiLang, { ku: 'گفتوگۆ', badini: 'ئاخفتن', ar: 'محادثة ذكية', en: 'AI Chat' }),
      icon: <MessageSquare className="w-4 h-4 shrink-0 text-emerald-500" />,
    },
    {
      id: 'analytics',
      label: pickUi(uiLang, { ku: 'ئامار و پێشەنگان', badini: 'ئامار', ar: 'الإحصائيات', en: 'Progress & League' }),
      icon: <BarChart3 className="w-4 h-4 shrink-0 text-indigo-500" />,
    },
    {
      id: 'library',
      label: pickUi(uiLang, { ku: 'دەستەواژەکان', badini: 'رستە', ar: 'العبارات', en: 'Phrases' }),
      icon: <BookMarked className="w-4 h-4 shrink-0 text-teal-500" />,
    },
    {
      id: 'store',
      label: pickUi(uiLang, { ku: 'فرۆشگا', badini: 'فرۆشگەهـ', ar: 'المتجر', en: 'Store' }),
      icon: <ShoppingBag className="w-4 h-4 shrink-0 text-[#FFD100]" />,
    },
    {
      id: 'settings',
      label: pickUi(uiLang, { ku: 'ڕێکخستن و بڕوانامە', badini: 'رێکخستن', ar: 'الإعدادات', en: 'Settings' }),
      icon: <Settings className="w-4 h-4 shrink-0 text-slate-500" />,
    },
  ];

  const isMoreActive = MORE_TABS.includes(activeTab);

  return (
    <>
      {moreOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-[2px]"
          onClick={() => setMoreOpen(false)}
          aria-hidden="true"
        />
      )}

      {moreOpen && (
        <div
          role="dialog"
          aria-label={pickUi(uiLang, { ku: 'بەشەکانی تر', badini: 'بەشێن دی', ar: 'المزيد من الأقسام', en: 'More Sections' })}
          className="fixed bottom-[calc(4.1rem+env(safe-area-inset-bottom,0px))] inset-x-2 sm:inset-x-auto sm:end-6 sm:w-[440px] z-50 rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 shadow-2xl p-3.5 space-y-2.5"
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-black text-slate-500 dark:text-slate-300">
              {pickUi(uiLang, { ku: 'هەموو بەشەکانی ئەپ', badini: 'هەمی بەشێن ئەپێ', ar: 'جميع أقسام التطبيق', en: 'All Learning Sections' })}
            </span>
            <button
              type="button"
              onClick={() => setMoreOpen(false)}
              className="min-w-[34px] min-h-[34px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
              aria-label="Close menu"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {moreItems.map((item) => {
              const selected =
                activeTab === item.id ||
                (item.id === 'pronunciation' && activeTab === 'assessment');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    setMoreOpen(false);
                  }}
                  className={`min-h-[60px] p-2 rounded-2xl border flex flex-col items-center justify-center gap-1.5 text-center transition cursor-pointer ${
                    selected
                      ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B] border-transparent font-black shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-[#009739] font-bold'
                  }`}
                >
                  {item.icon}
                  <span className="text-[11px] leading-tight wrap-safe">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <nav
        aria-label="Primary bottom navigation"
        className="fixed bottom-0 inset-x-0 z-40 w-full bg-white/95 dark:bg-[#0B132B]/95 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 shadow-[0_-6px_24px_rgba(11,19,43,0.12)] pb-safe-bottom"
      >
        <div className="max-w-3xl mx-auto px-2 py-1.5 grid grid-cols-5 gap-1">
          {primaryItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  onSelectTab(item.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[46px] px-1 py-1 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-center transition-all cursor-pointer select-none ${
                  isActive
                    ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B] shadow-sm font-black'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 font-bold'
                }`}
              >
                {item.icon}
                <span className="text-[11px] leading-tight truncate max-w-full px-0.5">
                  {item.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((o) => !o)}
            aria-expanded={moreOpen}
            className={`min-h-[46px] px-1 py-1 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-center transition-all cursor-pointer select-none ${
              isMoreActive || moreOpen
                ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B] shadow-sm font-black'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 font-bold'
            }`}
          >
            {moreOpen ? <X className="w-4 h-4 shrink-0" /> : <LayoutGrid className="w-4 h-4 shrink-0" />}
            <span className="text-[11px] leading-tight truncate max-w-full px-0.5">
              {pickUi(uiLang, { ku: 'زیاتر', badini: 'زێدەتر', ar: 'المزيد', en: 'More' })}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};
