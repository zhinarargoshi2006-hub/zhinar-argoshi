import React from 'react';
import { DailyReminderConfig, TargetLanguage, ThemeMode, UILanguage } from '../types';
import { LEARNING_LANGUAGES, UI_LANGUAGES, pickUi } from '../data/languages';
import { X, Volume2, Sun, Moon, Bell, Globe, Type, HardDrive, Trash2, Award, Bookmark, LogOut, UserCheck } from 'lucide-react';
import { getOfflinePacks, removeOfflinePack } from '../utils/offline';
import { PWAInstallButton } from './PWAInstallButton';

interface AudioSettingsModalProps {
  isOpen: boolean;
  onClose?: () => void;
  embedded?: boolean;
  uiLang: UILanguage;
  onToggleUiLang: (lang: UILanguage) => void;
  targetLang: TargetLanguage;
  onSelectTargetLang: (lang: TargetLanguage) => void;
  themeMode: ThemeMode;
  onToggleTheme: () => void;
  voiceSpeed: number;
  onSetVoiceSpeed: (speed: number) => void;
  selectedVoice: string;
  onSelectVoice: (voice: string) => void;
  fontSize: 'normal' | 'large' | 'xlarge';
  onSetFontSize: (size: 'normal' | 'large' | 'xlarge') => void;
  dailyReminder: DailyReminderConfig;
  onUpdateReminder: (cfg: DailyReminderConfig) => void;
  onOpenCertificate?: () => void;
  onOpenBookmarks?: () => void;
  currentUser?: any;
  onSignOut?: () => void;
}

const VOICES = [
  { id: 'Kore', label: 'Kore' },
  { id: 'Charon', label: 'Charon' },
  { id: 'Zephyr', label: 'Zephyr' },
  { id: 'Puck', label: 'Puck' },
  { id: 'Fenrir', label: 'Fenrir' },
];

export const AudioSettingsModal: React.FC<AudioSettingsModalProps> = ({
  isOpen,
  onClose,
  embedded = false,
  uiLang,
  onToggleUiLang,
  targetLang,
  onSelectTargetLang,
  themeMode,
  onToggleTheme,
  voiceSpeed,
  onSetVoiceSpeed,
  selectedVoice,
  onSelectVoice,
  fontSize,
  onSetFontSize,
  dailyReminder,
  onUpdateReminder,
  onOpenCertificate,
  onOpenBookmarks,
  currentUser,
  onSignOut,
}) => {
  const [offlinePacks, setOfflinePacks] = React.useState(() => getOfflinePacks());

  React.useEffect(() => {
    if (isOpen || embedded) {
      setOfflinePacks(getOfflinePacks());
    }
  }, [isOpen, embedded]);

  if (!isOpen && !embedded) return null;

  const handleRequestReminderToggle = async () => {
    const nextEnabled = !dailyReminder.enabled;
    if (nextEnabled && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {}
    }
    onUpdateReminder({ ...dailyReminder, enabled: nextEnabled });
  };

  const innerContent = (
    <div
      className={
        embedded
          ? 'w-full max-w-4xl mx-auto rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 shadow-sm p-4 sm:p-6 space-y-6 text-slate-900 dark:text-slate-100'
          : 'w-full h-[100dvh] sm:h-auto sm:max-w-xl sm:max-h-[92vh] overflow-y-auto rounded-none sm:rounded-3xl bg-white dark:bg-[#14213D] border-0 sm:border border-slate-200 dark:border-slate-700 shadow-2xl p-4 sm:p-6 space-y-6 text-slate-900 dark:text-slate-100'
      }
    >
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-4">
        <h2 className="text-base sm:text-lg font-black wrap-safe">
          {pickUi(uiLang, {
            ku: 'ڕێکخستنەکانی ZIMAN SAZ — زمان ساز',
            badini: 'رێکخستنێن ZIMAN SAZ — زمان ساز',
            ar: 'إعدادات ZIMAN SAZ — زمان ساز',
            en: 'ZIMAN SAZ — زمان ساز Settings',
          })}
        </h2>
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

      {/* App Install CTA + Quick Certificate / Bookmarks */}
      <div className="flex flex-wrap items-center gap-2">
        <PWAInstallButton uiLang={uiLang} />
        {onOpenCertificate && (
          <button
            type="button"
            onClick={onOpenCertificate}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-[#FFD100] text-xs sm:text-sm font-black flex items-center gap-2 cursor-pointer"
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>{pickUi(uiLang, { ku: 'بڕوانامەی کۆرس', badini: 'باوەرناما کۆرسی', ar: 'شهادة الدورة', en: 'Course Certificate' })}</span>
          </button>
        )}
        {onOpenBookmarks && (
          <button
            type="button"
            onClick={onOpenBookmarks}
            className="min-h-[44px] px-4 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/30 text-[#009739] dark:text-emerald-300 text-xs sm:text-sm font-black flex items-center gap-2 cursor-pointer"
          >
            <Bookmark className="w-4 h-4 shrink-0" />
            <span>{pickUi(uiLang, { ku: 'دڵخوازەکان', badini: 'پەیڤێن دڵخواز', ar: 'المفضلة', en: 'Bookmarks' })}</span>
          </button>
        )}
      </div>

      {/* 1. Day & Night Mode */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-2">
          {themeMode === 'dark' ? <Moon className="w-4 h-4 text-[#FFD100]" /> : <Sun className="w-4 h-4 text-amber-500" />}
          <span>{pickUi(uiLang, { ku: 'دۆخی شاشە (شەو / ڕۆژ)', badini: 'رەوشا شاشێ (شەڤ / رۆژ)', ar: 'المظهر (ليلي / نهاري)', en: 'Theme Mode' })}</span>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => themeMode !== 'light' && onToggleTheme()}
            className={`min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer ${
              themeMode === 'light'
                ? 'bg-[#0F172A] text-[#FFD100] border-[#0F172A]'
                : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'دۆخی ڕۆژ', badini: 'رەوشا رۆژێ', ar: 'الوضع النهاري', en: 'Day Mode' })}</span>
          </button>
          <button
            type="button"
            onClick={() => themeMode !== 'dark' && onToggleTheme()}
            className={`min-h-[44px] flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs sm:text-sm font-bold cursor-pointer ${
              themeMode === 'dark'
                ? 'bg-[#FFD100] text-[#0B132B] border-[#FFD100]'
                : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'دۆخی شەو', badini: 'رەوشا شەڤێ', ar: 'الوضع الليلي', en: 'Night Mode' })}</span>
          </button>
        </div>
      </div>

      {/* 2. Interface & Learning Language */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" />
            <span>{pickUi(uiLang, { ku: 'زمانی ڕووکار (٤ زمان)', badini: 'زمانێ رووکاری (٤ زمان)', ar: 'لغة الواجهة (٤ لغات)', en: 'Interface Language' })}</span>
          </label>
          <select
            value={uiLang}
            onChange={(e) => onToggleUiLang(e.target.value as UILanguage)}
            className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-sm font-bold"
          >
            {UI_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeName}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-[#009739]" />
            <span>{pickUi(uiLang, { ku: 'زمانی فێربوون (١٥ زمان)', badini: 'زمانێ فێربوونێ (١٥ زمان)', ar: 'لغة التعلم (١٥ لغة)', en: 'Learning Language (15)' })}</span>
          </label>
          <select
            value={targetLang}
            onChange={(e) => onSelectTargetLang(e.target.value as TargetLanguage)}
            className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-sm font-bold"
          >
            {LEARNING_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeName} ({l.names[uiLang]})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3. Voice Speed & AI Tutor Voice */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5" />
            <span>{pickUi(uiLang, { ku: 'خێرایی دەنگ', badini: 'بلەزیا دەنگی', ar: 'سرعة النطق', en: 'Voice Speed' })}</span>
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { val: 0.65, label: pickUi(uiLang, { ku: 'هێواش', badini: 'هێدی', ar: 'بطيء', en: 'Slow' }) },
              { val: 1.0, label: pickUi(uiLang, { ku: 'ئاسایی', badini: 'ئاسایی', ar: 'عادي', en: 'Normal' }) },
              { val: 1.2, label: pickUi(uiLang, { ku: 'خێرا', badini: 'بلەز', ar: 'سريع', en: 'Fast' }) },
            ].map((s) => (
              <button
                key={s.val}
                type="button"
                onClick={() => onSetVoiceSpeed(s.val)}
                className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
                  Math.abs(voiceSpeed - s.val) < 0.05
                    ? 'bg-[#009739] text-white border-[#009739]'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5" />
            <span>{pickUi(uiLang, { ku: 'دەنگی مامۆستا', badini: 'دەنگێ مامۆستای', ar: 'صوت المعلم', en: 'Voice Persona' })}</span>
          </label>
          <select
            value={selectedVoice}
            onChange={(e) => onSelectVoice(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-sm font-bold"
          >
            {VOICES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4. Font Size */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Type className="w-3.5 h-3.5" />
          <span>{pickUi(uiLang, { ku: 'قەبارەی نووسین', badini: 'قەبارێ نڤیسینێ', ar: 'حجم الخط', en: 'Text Size' })}</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(['normal', 'large', 'xlarge'] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => onSetFontSize(sz)}
              className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-bold border cursor-pointer ${
                fontSize === sz
                  ? 'bg-[#0F172A] dark:bg-[#FFD100] text-white dark:text-[#0B132B] border-transparent'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
              }`}
            >
              {sz === 'normal'
                ? pickUi(uiLang, { ku: 'ئاسایی', badini: 'ئاسایی', ar: 'عادي', en: 'Normal' })
                : sz === 'large'
                ? pickUi(uiLang, { ku: 'گەورە', badini: 'مەزن', ar: 'كبير', en: 'Large' })
                : pickUi(uiLang, { ku: 'زۆر گەورە', badini: 'گەلەک مەزن', ar: 'كبير جداً', en: 'Extra Large' })}
            </button>
          ))}
        </div>
      </div>

      {/* 5. Daily Reminder */}
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Bell className="w-4 h-4 text-amber-500 shrink-0" />
          <div>
            <p className="text-xs sm:text-sm font-bold">
              {pickUi(uiLang, { ku: 'بیرخستنەوەی ڕۆژانە', badini: 'بیرا ئینانا رۆژانە', ar: 'التذكير اليومي', en: 'Daily Practice Reminder' })}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {pickUi(uiLang, { ku: 'کات هەڵبژێرە بۆ بیرخستنەوەی مەشق', badini: 'دەمێ بیرا ئینانا مەشقێ هەلبژێرە', ar: 'اختر وقت التنبيه اليومي', en: 'Choose daily study notification time' })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="time"
            value={dailyReminder.timeHHMM}
            onChange={(e) => onUpdateReminder({ ...dailyReminder, timeHHMM: e.target.value })}
            className="min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm font-bold"
          />
          <button
            type="button"
            onClick={handleRequestReminderToggle}
            className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
              dailyReminder.enabled
                ? 'bg-[#009739] text-white'
                : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {dailyReminder.enabled
              ? pickUi(uiLang, { ku: 'چالاکە', badini: 'چالاکە', ar: 'مفعل', en: 'On' })
              : pickUi(uiLang, { ku: 'ناچالاکە', badini: 'نەچالاکە', ar: 'معطل', en: 'Off' })}
          </button>
        </div>
      </div>

      {/* 6. Offline Packs Summary */}
      <div className="space-y-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
          <HardDrive className="w-3.5 h-3.5" />
          <span>{pickUi(uiLang, { ku: 'وانە داگیراوەکان بۆ ئۆفلاین', badini: 'وانێن داگرتی بۆ ئۆفلاین', ar: 'الدروس المحفوظة بدون إنترنت', en: 'Offline Downloaded Packs' })} ({offlinePacks.length})</span>
        </div>
        {offlinePacks.length > 0 ? (
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {offlinePacks.map((pack) => (
              <div
                key={pack.id}
                className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm"
              >
                <span className="font-bold truncate">{pack.title} ({pack.targetLanguage.toUpperCase()})</span>
                <button
                  type="button"
                  onClick={() => setOfflinePacks(removeOfflinePack(pack.id))}
                  className="min-w-[40px] min-h-[40px] text-rose-500 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                  aria-label="Remove pack"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {pickUi(uiLang, {
              ku: 'دەتوانیت هەر یەکەیەک لە نەخشەی ١,٠٠٠ ئاستدا دابگریت بۆ کارکردن بەبێ ئینتەرنێت.',
              badini: 'تو دکاری هەر ئێکەیەکێ د نەخشێ ١,٠٠٠ ئاستان دا داگری بێی ئینتەرنێت.',
              ar: 'يمكنك تنزيل أي وحدة من مسار ١,٠٠٠ مستوى للعمل بدون إنترنت.',
              en: 'You can download any unit from the 1,000 Levels map for offline access.',
            })}
          </p>
        )}
      </div>

      {/* 7. Account & Sign Out */}
      {onSignOut && (
        <div className="p-4 rounded-2xl bg-rose-50/60 dark:bg-rose-950/25 border border-rose-200 dark:border-rose-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#009739] dark:text-[#FFD100] shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-black truncate">
                {currentUser?.displayName || currentUser?.email?.split('@')[0] || 'ZIMAN SAZ Account'}
              </p>
              {currentUser?.email && (
                <p dir="ltr" className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {currentUser.email}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#ED2024] hover:bg-rose-700 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>
              {pickUi(uiLang, {
                ku: 'چوونەدەرەوە لە هەژمار',
                badini: 'دەرکەفتن ژ هەژمارێ',
                ar: 'تسجيل الخروج',
                en: 'Sign Out',
              })}
            </span>
          </button>
        </div>
      )}
    </div>
  );

  if (embedded) return innerContent;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4">
      {innerContent}
    </div>
  );
};
