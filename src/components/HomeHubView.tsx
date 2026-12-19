import React from 'react';
import { MainTabId, TargetLanguage, UILanguage } from '../types';
import {
  LEARNING_LANGUAGES,
  UI_LANGUAGES,
  getLearningLanguageMeta,
  pickUi,
} from '../data/languages';
import { getWordOfTheDay } from '../data/speakingStages1000';
import { playWordOrSentence } from '../utils/audio';
import { PWAInstallButton } from './PWAInstallButton';
import {
  Award,
  BarChart2,
  Bookmark,
  BookMarked,
  BookOpen,
  Compass,
  Flame,
  Globe,
  GraduationCap,
  MessageSquare,
  Mic,
  Snail,
  Sparkles,
  Store,
  Trophy,
  Volume2,
} from 'lucide-react';

interface HomeHubViewProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  currentCefr: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  unlockedStage: number;
  dailyCompletedCount: number;
  dailyGoalTarget: number;
  weeklyChallengeProgress: number;
  streakDays: number;
  coins: number;
  onSelectTab: (tab: MainTabId) => void;
  onToggleUiLang: (lang: UILanguage) => void;
  onSelectTargetLang: (lang: TargetLanguage) => void;
  onOpenPlacementTest: () => void;
  onOpenCertificate: () => void;
  onOpenBookmarks: () => void;
  onInspectWord?: (word: string, sourceLang?: TargetLanguage) => void;
}

export const HomeHubView: React.FC<HomeHubViewProps> = ({
  uiLang,
  targetLang,
  selectedVoice,
  currentCefr,
  unlockedStage,
  dailyCompletedCount,
  dailyGoalTarget,
  weeklyChallengeProgress,
  streakDays,
  coins,
  onSelectTab,
  onToggleUiLang,
  onSelectTargetLang,
  onOpenPlacementTest,
  onOpenCertificate,
  onOpenBookmarks,
  onInspectWord,
}) => {
  const targetMeta = getLearningLanguageMeta(targetLang);
  const wotd = getWordOfTheDay(targetLang);
  const dailyPct = Math.min(100, Math.round((dailyCompletedCount / dailyGoalTarget) * 100));
  const cappedWeekly = Math.min(7, weeklyChallengeProgress);

  const quickSections: Array<{
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accent: string;
    onClick: () => void;
  }> = [
    {
      title: pickUi(uiLang, {
        ku: 'نەخشەی ١,٠٠٠ ئاست',
        badini: 'نەخشێ ١,٠٠٠ ئاستان',
        ar: 'مسار ١,٠٠٠ مستوى',
        en: '1,000 Levels Map',
      }),
      subtitle: `${pickUi(uiLang, { ku: 'قۆناغی ئێستا', badini: 'قۆناغا نوکە', ar: 'المرحلة الحالية', en: 'Stage' })} ${unlockedStage} · ${currentCefr}`,
      icon: <Compass className="w-5 h-5" />,
      accent: 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]',
      onClick: () => onSelectTab('roadmap'),
    },
    {
      title: pickUi(uiLang, {
        ku: 'ڕاهێنەری زیرەکی IELTS',
        badini: 'راهێنەرێ زیرەک یێ IELTS',
        ar: 'مدرب IELTS الذكي',
        en: 'IELTS Coach (Free)',
      }),
      subtitle: pickUi(uiLang, {
        ku: 'ئەکادیمی و گشتی · ٨٠ مۆک و AI',
        badini: 'ئەکادیمی و گشتی · ٨٠ مۆک و AI',
        ar: 'أكاديمي وعام · ٨٠ اختباراً وتقييم AI',
        en: 'Academic & General · 80 mocks + AI',
      }),
      icon: <GraduationCap className="w-5 h-5" />,
      accent: 'bg-[#FFD100]/20 text-amber-700 dark:text-[#FFD100]',
      onClick: () => onSelectTab('ielts'),
    },
    {
      title: pickUi(uiLang, {
        ku: 'فەرهەنگی گەورە',
        badini: 'فەرهەنگا مەزن',
        ar: 'القاموس الشامل',
        en: 'Full Dictionary',
      }),
      subtitle: pickUi(uiLang, {
        ku: '١,١٥٦+ وشە و ٥ نموونەی ڕاستەقینە',
        badini: '١,١٥٦+ پەیڤ و ٥ نموونێن راستی',
        ar: '١,١٥٦+ كلمة مع ٥ أمثلة حقيقية',
        en: '1,156+ words · 5 real examples each',
      }),
      icon: <BookOpen className="w-5 h-5" />,
      accent: 'bg-[#009739]/15 text-[#009739] dark:text-emerald-400',
      onClick: () => onSelectTab('dictionary'),
    },
    {
      title: pickUi(uiLang, {
        ku: 'تاقیکردنەوەی دەنگ',
        badini: 'ئەزموونا دەنگی',
        ar: 'اختبار النطق الصوتي',
        en: 'Voice Exam & Coach',
      }),
      subtitle: pickUi(uiLang, {
        ku: 'هەڵسەنگاندنی مایکرۆفۆنی ڕاستەقینە',
        badini: 'هەلسەنگاندنا مایکرۆفۆنێ راستی',
        ar: 'تقييم حقيقي بالميكروفون',
        en: 'Real microphone scoring',
      }),
      icon: <Mic className="w-5 h-5" />,
      accent: 'bg-[#009739]/15 text-[#009739] dark:text-emerald-400',
      onClick: () => onSelectTab('pronunciation'),
    },
    {
      title: pickUi(uiLang, {
        ku: 'هاوڕێی زیرەکی دەنگی',
        badini: 'هەڤالێ زیرەک یێ دەنگی',
        ar: 'المحادثة الصوتية الذكية',
        en: 'AI Voice Friend',
      }),
      subtitle: pickUi(uiLang, {
        ku: 'گفتوگۆ و ڕاستکردنەوەی ڕێزمان',
        badini: 'ئاخفتن و راستڤەکرنا رێزمانێ',
        ar: 'حوار وتصحيح القواعد والنطق',
        en: 'Live chat with grammar tips',
      }),
      icon: <MessageSquare className="w-5 h-5" />,
      accent: 'bg-sky-500/15 text-sky-600 dark:text-sky-300',
      onClick: () => onSelectTab('conversation'),
    },
    {
      title: pickUi(uiLang, {
        ku: 'مەشقی ڕۆژانە و پێداچوونەوە',
        badini: 'مەشقا رۆژانە و پێداچوون',
        ar: 'التحدي اليومي والمراجعة',
        en: 'Daily Goal & Review',
      }),
      subtitle: pickUi(uiLang, {
        ku: 'پێداچوونەوەی هەڵەکان بە کاتی زیرەک',
        badini: 'پێداچوونا شاشیان ب دەمێ زیرەک',
        ar: 'مراجعة ذكية للأخطاء',
        en: 'Smart spaced repetition',
      }),
      icon: <Flame className="w-5 h-5" />,
      accent: 'bg-rose-500/15 text-[#ED2024] dark:text-rose-400',
      onClick: () => onSelectTab('daily'),
    },
    {
      title: pickUi(uiLang, {
        ku: 'ئامار و خولی هاوڕێیان',
        badini: 'ئامار و خولا هەڤالان',
        ar: 'الإحصائيات ودوري الأصدقاء',
        en: 'Stats & Friends League',
      }),
      subtitle: pickUi(uiLang, {
        ku: 'ئاست، مەدالیا و پێشبڕکێ',
        badini: 'ئاست، خەلات و پێشبڕکێ',
        ar: 'الإنجازات والترتيب الحقيقي',
        en: 'Real XP, badges & leaderboard',
      }),
      icon: <BarChart2 className="w-5 h-5" />,
      accent: 'bg-amber-500/15 text-amber-600 dark:text-[#FFD100]',
      onClick: () => onSelectTab('analytics'),
    },
    {
      title: pickUi(uiLang, {
        ku: 'فرۆشگای سکە',
        badini: 'فرۆشگەها سکەیان',
        ar: 'متجر العملات',
        en: 'Coin Shop',
      }),
      subtitle: `${coins} ${pickUi(uiLang, { ku: 'سکە', badini: 'سکە', ar: 'عملة', en: 'Coins' })}`,
      icon: <Store className="w-5 h-5" />,
      accent: 'bg-amber-500/15 text-amber-700 dark:text-[#FFD100]',
      onClick: () => onSelectTab('store'),
    },
    {
      title: pickUi(uiLang, {
        ku: 'بانکی دەستەواژەکان',
        badini: 'بانکا پەیڤان',
        ar: 'بنك العبارات',
        en: 'Phrasebook',
      }),
      subtitle: pickUi(uiLang, {
        ku: 'دەستەواژە گرنگەکان بە دەنگی هێواش',
        badini: 'پەیڤێن گرنگ ب دەنگێ هێدی',
        ar: 'عبارات أساسية بنطق بطيء',
        en: 'Essential phrases with slow audio',
      }),
      icon: <BookMarked className="w-5 h-5" />,
      accent: 'bg-emerald-500/15 text-[#009739] dark:text-emerald-400',
      onClick: () => onSelectTab('library'),
    },
    {
      title: pickUi(uiLang, {
        ku: 'بڕوانامەی ZIMAN SAZ',
        badini: 'باوەرناما ZIMAN SAZ',
        ar: 'شهادة إتمام دورة ZIMAN SAZ',
        en: 'Course Certificate',
      }),
      subtitle: pickUi(uiLang, {
        ku: 'بڕوانامەی تەواوکردنی قۆناغی کۆرس',
        badini: 'باوەرناما تەمامکرنا کۆرسی',
        ar: 'شهادة إتمام المرحلة التدريبية',
        en: 'ZIMAN SAZ practice completion',
      }),
      icon: <Award className="w-5 h-5" />,
      accent: 'bg-amber-500/15 text-amber-700 dark:text-[#FFD100]',
      onClick: onOpenCertificate,
    },
  ];

  return (
    <div className="w-full space-y-4">
      {/* Hero Banner with Language Quick Pickers & PWA Install */}
      <section className="rounded-3xl bg-gradient-to-br from-[#0B132B] via-[#14213D] to-[#0B132B] text-white p-4 sm:p-6 border border-[#FFD100]/35 shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 text-xs font-black text-[#FFD100]">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>ZIMAN SAZ — زمان ساز</span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black wrap-safe">
              {pickUi(uiLang, {
                ku: `فێربوونی زمانی ${targetMeta.names.ku}`,
                badini: `فێربوونا زمانێ ${targetMeta.names.badini}`,
                ar: `تعلّم لغة ${targetMeta.names.ar}`,
                en: `Learn ${targetMeta.names.en}`,
              })}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 wrap-safe">
              {pickUi(uiLang, {
                ku: '١,٠٠٠ قۆناغی زانستی CEFR لە A1 بۆ C2، دەنگی هێواش، وەرگێڕی خێرا و تاقیکردنەوەی مایکرۆفۆنی ڕاستەقینە.',
                badini: '١,٠٠٠ قۆناغێن CEFR ژ A1 بۆ C2، دەنگێ هێدی، وەرگێڕێ ب لەز و ئەزموونا مایکرۆفۆنێ راستی.',
                ar: '١,٠٠٠ مرحلة متدرجة من A1 إلى C2، نطق بطيء واضح، مترجم فوري، واختبار ميكروفون حقيقي.',
                en: '1,000 CEFR stages from A1 to C2, clear slow speech, instant translator, and real microphone grading.',
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenPlacementTest}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FFD100] text-[#0B132B] text-xs sm:text-sm font-black cursor-pointer hover:bg-amber-400"
            >
              {pickUi(uiLang, {
                ku: 'تاقیکردنەوەی دیاریکردنی ئاست',
                badini: 'ئەزموونا دیارکرنا ئاستی',
                ar: 'اختبار تحديد المستوى',
                en: 'Placement Test',
              })}
            </button>
            <PWAInstallButton uiLang={uiLang} />
          </div>
        </div>

        {/* Language Pair Selectors (Always visible on mobile & desktop) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/10">
          <div className="space-y-1">
            <label
              htmlFor="home-target-lang"
              className="text-xs font-bold text-slate-300 flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-[#009739]" />
              <span>
                {pickUi(uiLang, {
                  ku: 'زمانی فێربوون (١٥ زمان)',
                  badini: 'زمانێ فێربوونێ (١٥ زمان)',
                  ar: 'لغة التعلم (١٥ لغة)',
                  en: 'Learning Language (15)',
                })}
              </span>
            </label>
            <select
              id="home-target-lang"
              value={targetLang}
              onChange={(e) => onSelectTargetLang(e.target.value as TargetLanguage)}
              className="w-full min-h-[44px] rounded-2xl bg-slate-900/90 border border-white/20 px-3 text-sm font-bold text-white cursor-pointer"
            >
              {LEARNING_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flagText} · {l.nativeName} ({l.names[uiLang]})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="home-ui-lang"
              className="text-xs font-bold text-slate-300 flex items-center gap-1.5"
            >
              <Globe className="w-3.5 h-3.5 text-[#FFD100]" />
              <span>
                {pickUi(uiLang, {
                  ku: 'زمانی ڕووکار (٤ زمان)',
                  badini: 'زمانێ رووکاری (٤ زمان)',
                  ar: 'لغة التطبيق (٤ لغات)',
                  en: 'App Language (4)',
                })}
              </span>
            </label>
            <select
              id="home-ui-lang"
              value={uiLang}
              onChange={(e) => onToggleUiLang(e.target.value as UILanguage)}
              className="w-full min-h-[44px] rounded-2xl bg-slate-900/90 border border-white/20 px-3 text-sm font-bold text-white cursor-pointer"
            >
              {UI_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Real Progress Strip (Starts at 0) + Word of the Day */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-black flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#FFD100]" />
              <span>
                {pickUi(uiLang, {
                  ku: 'ئامانجی ڕۆژانە و پێشبڕکێی هەفتانە',
                  badini: 'ئارمانجا رۆژانە و پێشبڕکێیا حەفتیانە',
                  ar: 'الهدف اليومي والتحدي الأسبوعي',
                  en: 'Daily Goal & Weekly Challenge',
                })}
              </span>
            </h2>
            <span className="text-xs font-black text-[#009739] dark:text-[#FFD100] tabular-nums">
              {dailyCompletedCount}/{dailyGoalTarget}
            </span>
          </div>

          <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-900 overflow-hidden">
            <div
              className="h-full bg-[#009739] transition-all duration-300"
              style={{ width: `${dailyPct}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                {pickUi(uiLang, { ku: 'زنجیرە', badini: 'زنجیرە', ar: 'السلسلة', en: 'Streak' })}
              </span>
              <span className="text-base font-black text-[#ED2024] dark:text-rose-400 tabular-nums">
                {streakDays}
              </span>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                {pickUi(uiLang, { ku: 'ئاست', badini: 'ئاست', ar: 'المستوى', en: 'CEFR' })}
              </span>
              <span className="text-base font-black text-[#009739] dark:text-emerald-400">
                {currentCefr}
              </span>
            </div>
            <div className="p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                {pickUi(uiLang, { ku: 'هەفتە', badini: 'حەفتی', ar: 'الأسبوع', en: 'Weekly' })}
              </span>
              <span className="text-base font-black text-amber-600 dark:text-[#FFD100] tabular-nums">
                {cappedWeekly}/7
              </span>
            </div>
          </div>
        </div>

        {/* Word of the Day */}
        <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1 min-w-0">
              <span className="text-xs font-black text-[#009739] dark:text-[#FFD100]">
                {pickUi(uiLang, {
                  ku: 'وشەی ئەمڕۆ',
                  badini: 'پەیڤا ئەڤرۆ',
                  ar: 'كلمة اليوم',
                  en: 'Word of the Day',
                })}
              </span>
              <h2
                dir={targetMeta.isRTL ? 'rtl' : 'ltr'}
                className="text-xl sm:text-2xl font-black wrap-safe"
              >
                {wotd.sentence}
              </h2>
              <p className="text-xs sm:text-sm font-bold text-slate-600 dark:text-slate-300 wrap-safe">
                {wotd.meaning[uiLang]}
              </p>
              <p dir="ltr" className="text-xs font-mono text-slate-400">
                {wotd.phoneticHint}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenBookmarks}
              className="min-w-[44px] min-h-[44px] rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#009739] cursor-pointer shrink-0"
              aria-label="Bookmarks"
            >
              <Bookmark className="w-5 h-5" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => playWordOrSentence(wotd.sentence, targetLang, 1.0, selectedVoice)}
              className="flex-1 min-h-[44px] px-3 rounded-2xl bg-[#009739] text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>{pickUi(uiLang, { ku: 'بیستن', badini: 'گوهلێبوون', ar: 'نطق', en: 'Listen' })}</span>
            </button>
            <button
              type="button"
              onClick={() => playWordOrSentence(wotd.sentence, targetLang, 0.65, selectedVoice)}
              className="flex-1 min-h-[44px] px-3 rounded-2xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Snail className="w-4 h-4 shrink-0" />
              <span>{pickUi(uiLang, { ku: 'هێواش و ڕوون', badini: 'هێدی و روون', ar: 'بطيء وواضح', en: 'Slow Clear' })}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('dictionary')}
              className="min-w-[44px] min-h-[44px] px-3 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              title={pickUi(uiLang, {
                ku: 'کردنەوەی فەرهەنگی تەواو',
                badini: 'ڤەکرنا فەرهەنگا تەمام',
                ar: 'فتح القاموس الكامل',
                en: 'Open Full Dictionary',
              })}
              aria-label={pickUi(uiLang, {
                ku: 'کردنەوەی فەرهەنگی تەواو',
                badini: 'ڤەکرنا فەرهەنگا تەمام',
                ar: 'فتح القاموس الكامل',
                en: 'Open Full Dictionary',
              })}
            >
              <BookOpen className="w-4 h-4 text-[#009739]" />
            </button>
          </div>
        </div>
      </div>

      {/* All Features Full-Screen Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {quickSections.map((sec, idx) => (
          <button
            key={idx}
            type="button"
            onClick={sec.onClick}
            className="min-h-[82px] p-4 rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 hover:border-[#FFD100] text-start flex items-center gap-3.5 shadow-sm transition cursor-pointer"
          >
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${sec.accent}`}>
              {sec.icon}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-black wrap-safe">{sec.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 wrap-safe mt-0.5">{sec.subtitle}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
