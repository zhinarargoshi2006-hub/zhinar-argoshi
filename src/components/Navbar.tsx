import React from 'react';
import { MainTabId, TargetLanguage, ThemeMode, UILanguage } from '../types';
import { KuVoiceLogo } from './KuVoiceLogo';
import { LEARNING_LANGUAGES, UI_LANGUAGES, getLearningLanguageMeta, pickUi } from '../data/languages';
import {
  Flame,
  Sun,
  Moon,
  Settings,
  Coins,
  LogIn,
  LogOut,
} from 'lucide-react';

interface NavbarProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  themeMode: ThemeMode;
  activeTab: MainTabId;
  onSelectTab: (tab: MainTabId) => void;
  onToggleTheme: () => void;
  onToggleUiLang: (lang: UILanguage) => void;
  onSelectTargetLang: (lang: TargetLanguage) => void;
  streakDays: number;
  coins: number;
  currentUser: any;
  onOpenStore: () => void;
  onOpenSettings: () => void;
  onOpenAuthModal: () => void;
  onSignOut: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  uiLang,
  targetLang,
  themeMode,
  activeTab,
  onSelectTab,
  onToggleTheme,
  onToggleUiLang,
  onSelectTargetLang,
  streakDays,
  coins,
  currentUser,
  onOpenStore,
  onOpenSettings,
  onOpenAuthModal,
  onSignOut,
}) => {
  const targetMeta = getLearningLanguageMeta(targetLang);
  const isGoogleUser = !!(currentUser && !currentUser.isAnonymous);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 dark:bg-[#0B132B]/95 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 shadow-sm transition-colors pt-safe-top">
      <div className="max-w-7xl mx-auto px-2 sm:px-5 min-h-[60px] py-1.5 flex items-center justify-between gap-1.5 sm:gap-3">
        {/* Brand Logo + App Name (Always visible on phone & desktop) */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink cursor-pointer text-start"
          aria-label="ZIMAN SAZ — زمان ساز"
        >
          <KuVoiceLogo size="xs" showText={false} glow={false} theme={themeMode} />
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1.5 leading-tight min-w-0">
            <span className="text-[11px] sm:text-sm font-black tracking-tight text-[#0B132B] dark:text-white whitespace-nowrap">
              ZIMAN SAZ
            </span>
            <span className="hidden sm:inline text-slate-400 dark:text-slate-500 font-light">—</span>
            <span
              dir="rtl"
              className="text-[11px] sm:text-sm font-black text-[#B45309] dark:text-[#FFD100] whitespace-nowrap"
            >
              زمان ساز
            </span>
          </div>
        </button>

        {/* Right Cluster: Language quick picks (tablet+), Coins & Streak, Day/Night, Settings, Google Sign-In */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Tablet/Desktop Language Quick Pickers */}
          <div className="hidden lg:flex items-center gap-1.5">
            <label className="sr-only" htmlFor="nav-target-lang">Learning language</label>
            <select
              id="nav-target-lang"
              value={targetLang}
              onChange={(e) => onSelectTargetLang(e.target.value as TargetLanguage)}
              title={targetMeta.names[uiLang]}
              className="h-10 max-w-[135px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {LEARNING_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.flagText} · {l.names[uiLang]}
                </option>
              ))}
            </select>

            <select
              aria-label="Interface language"
              value={uiLang}
              onChange={(e) => onToggleUiLang(e.target.value as UILanguage)}
              className="h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
            >
              {UI_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.shortLabel}
                </option>
              ))}
            </select>
          </div>

          {/* Coins & Streak Badge (Visible on phone at all times) */}
          <button
            type="button"
            onClick={onOpenStore}
            className="min-h-[40px] sm:min-h-[42px] px-2 sm:px-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300/70 dark:border-amber-500/30 text-amber-800 dark:text-[#FFD100] text-[11px] sm:text-xs font-black flex items-center gap-1.5 cursor-pointer hover:bg-amber-100 dark:hover:bg-amber-500/20"
            title={pickUi(uiLang, { ku: 'فرۆشگای سکە', badini: 'فرۆشگەها سکەیان', ar: 'متجر العملات', en: 'Coin Store' })}
            aria-label={`Coins ${coins}, Streak ${streakDays}`}
          >
            <span className="flex items-center gap-0.5 tabular-nums">
              <Coins className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              {coins}
            </span>
            <span className="text-slate-300 dark:text-slate-600">|</span>
            <span className="flex items-center gap-0.5 tabular-nums text-[#ED2024] dark:text-rose-400">
              <Flame className="w-3.5 h-3.5 shrink-0" />
              {streakDays}
            </span>
          </button>

          {/* Day / Night Mode Button (Always visible on phone) */}
          <button
            type="button"
            onClick={onToggleTheme}
            className="min-w-[38px] min-h-[40px] sm:min-w-[42px] sm:min-h-[42px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-700 dark:text-[#FFD100] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            aria-label={themeMode === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            title={
              themeMode === 'dark'
                ? pickUi(uiLang, { ku: 'دۆخی ڕۆژ', badini: 'رەوشا رۆژێ', ar: 'الوضع النهاري', en: 'Day Mode' })
                : pickUi(uiLang, { ku: 'دۆخی شەو', badini: 'رەوشا شەڤێ', ar: 'الوضع الليلي', en: 'Night Mode' })
            }
          >
            {themeMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Settings Button (Always visible on phone) */}
          <button
            type="button"
            onClick={onOpenSettings}
            className={`min-w-[38px] min-h-[40px] sm:min-w-[42px] sm:min-h-[42px] rounded-xl border flex items-center justify-center cursor-pointer transition-colors ${
              activeTab === 'settings'
                ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B] border-transparent'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
            aria-label={pickUi(uiLang, { ku: 'ڕێکخستن', badini: 'رێکخستن', ar: 'الإعدادات', en: 'Settings' })}
            title={pickUi(uiLang, { ku: 'ڕێکخستن', badini: 'رێکخستن', ar: 'الإعدادات', en: 'Settings' })}
          >
            <Settings className="w-4 h-4" />
          </button>

          {/* Google Sign-In / Account Button (Always visible on phone) */}
          {isGoogleUser ? (
            <button
              type="button"
              onClick={onSignOut}
              className="min-h-[40px] sm:min-h-[42px] px-2 sm:px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-[11px] sm:text-xs font-bold text-slate-800 dark:text-slate-200 hover:border-rose-400 flex items-center gap-1 cursor-pointer"
              title={pickUi(uiLang, { ku: 'چوونەدەرەوە', badini: 'دەرکەفتن', ar: 'تسجيل الخروج', en: 'Sign Out' })}
              aria-label="Sign out Google account"
            >
              <span className="max-w-[56px] sm:max-w-[90px] truncate">
                {currentUser.displayName?.split(' ')[0] || currentUser.email?.split('@')[0] || 'User'}
              </span>
              <LogOut className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="min-h-[40px] sm:min-h-[42px] px-2 sm:px-3 rounded-xl bg-[#0F172A] dark:bg-white text-white dark:text-[#0B132B] text-[11px] sm:text-xs font-black flex items-center gap-1 cursor-pointer hover:opacity-90"
              aria-label="Sign in with Google"
              title={pickUi(uiLang, { ku: 'چوونەژوورەوەی گووگڵ', badini: 'چوونا ژۆر یا گووگڵی', ar: 'تسجيل الدخول بحساب Google', en: 'Google Sign-In' })}
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>Google</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
