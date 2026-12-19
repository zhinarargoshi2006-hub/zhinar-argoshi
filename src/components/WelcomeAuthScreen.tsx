import React, { useState } from 'react';
import { TargetLanguage, ThemeMode, UILanguage } from '../types';
import {
  registerWithEmailPassword,
  resetPasswordWithEmail,
  signInWithEmailPassword,
  signInWithGoogle,
  translateFirebaseAuthError,
} from '../firebase';
import { UI_LANGUAGES, pickUi } from '../data/languages';
import { KuVoiceLogo } from './KuVoiceLogo';
import {
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff,
  Globe,
  Loader2,
  Lock,
  Mail,
  Moon,
  Sun,
  User,
} from 'lucide-react';

interface WelcomeAuthScreenProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  themeMode: ThemeMode;
  onToggleUiLang: (lang: UILanguage) => void;
  onToggleTheme: () => void;
  onAuthenticated: (user: any, isNewUser?: boolean) => void;
}

export const WelcomeAuthScreen: React.FC<WelcomeAuthScreenProps> = ({
  uiLang,
  targetLang,
  themeMode,
  onToggleUiLang,
  onToggleTheme,
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);
    const { user, isNewUser, error } = await signInWithGoogle(targetLang, uiLang);
    setLoading(false);
    if (error || !user) {
      setErrorMsg(translateFirebaseAuthError(error || 'auth/unknown-error', uiLang));
      return;
    }
    onAuthenticated(user, isNewUser);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);

    if (mode === 'signup') {
      const { user, error } = await registerWithEmailPassword(
        displayName,
        email,
        password,
        targetLang,
        uiLang
      );
      setLoading(false);
      if (error || !user) {
        setErrorMsg(translateFirebaseAuthError(error || 'auth/unknown-error', uiLang));
        return;
      }
      onAuthenticated(user, true);
    } else {
      const { user, error } = await signInWithEmailPassword(email, password);
      setLoading(false);
      if (error || !user) {
        setErrorMsg(translateFirebaseAuthError(error || 'auth/unknown-error', uiLang));
        return;
      }
      onAuthenticated(user, false);
    }
  };

  const handlePasswordReset = async () => {
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);
    const { ok, error } = await resetPasswordWithEmail(email);
    setLoading(false);
    if (!ok) {
      setErrorMsg(translateFirebaseAuthError(error || 'auth/unknown-error', uiLang));
      return;
    }
    setInfoMsg(
      pickUi(uiLang, {
        ku: 'ئەگەر ئەم ئیمەیڵە تۆمارکرابێت، بەستەری گۆڕینی وشەی نهێنی نێردرا بۆ سندووقەکەت.',
        badini: 'ئەگەر ئەڤ ئیمێلە تۆمارکربیت، لینکێ گوهۆڕینا پەیڤا نهێنی هاتە هنارتن.',
        ar: 'إذا كان البريد مسجلاً، فقد أُرسل رابط إعادة تعيين كلمة المرور إلى بريدك.',
        en: 'If an account exists for this email, a password reset link has been sent.',
      })
    );
  };

  return (
    <div className="min-h-[100dvh] w-full max-w-full overflow-x-hidden flex flex-col bg-[#F8FAFC] dark:bg-[#0B132B] text-[#0F172A] dark:text-slate-100 transition-colors">
      {/* Top Language & Theme Strip */}
      <header className="w-full border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-[#0B132B]/90 backdrop-blur-md pt-safe-top">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 min-h-[58px] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <KuVoiceLogo size="xs" showText={false} glow={false} theme={themeMode} />
            <span className="text-xs sm:text-sm font-black tracking-tight whitespace-nowrap truncate">
              ZIMAN SAZ — زمان ساز
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-[#009739] dark:text-[#FFD100] hidden sm:block" />
              <select
                aria-label="Interface language"
                value={uiLang}
                onChange={(e) => onToggleUiLang(e.target.value as UILanguage)}
                className="min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 cursor-pointer"
              >
                {UI_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="min-w-[40px] min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center justify-center text-slate-700 dark:text-[#FFD100] cursor-pointer"
              aria-label={themeMode === 'dark' ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            >
              {themeMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Welcome & Auth Split */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-10 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-10 items-center">
          {/* Left Hero Brand Column (Duolingo-inspired bold welcome) */}
          <div className="flex flex-col items-center lg:items-start text-center lg:text-start space-y-4">
            <KuVoiceLogo size="lg" showText={false} glow={true} theme={themeMode} />

            <div className="space-y-2 max-w-md">
              <div className="flex h-1.5 w-28 mx-auto lg:mx-0 rounded-full overflow-hidden">
                <div className="flex-1 bg-[#ED2024]" />
                <div className="flex-1 bg-white dark:bg-slate-200" />
                <div className="flex-1 bg-[#009739]" />
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[#0B132B] dark:text-white wrap-safe">
                ZIMAN SAZ —{' '}
                <span className="text-[#B45309] dark:text-[#FFD100]" dir="rtl">
                  زمان ساز
                </span>
              </h1>

              <p className="text-base sm:text-xl font-black text-[#009739] dark:text-[#FFD100] wrap-safe">
                {pickUi(uiLang, {
                  ku: 'بۆ چوونە ناو ئەپەکە بچۆ ژوورەوە.',
                  badini: 'بۆ چوونا ناڤ ئەپی بچۆ ژۆر.',
                  ar: 'سجّل الدخول للدخول إلى التطبيق.',
                  en: 'Sign in to enter the app.',
                })}
              </p>

              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed wrap-safe">
                {pickUi(uiLang, {
                  ku: 'فێربوونی ١٥ زمان، ١,٠٠٠ قۆناغی A1 تا C2، تاقیکردنەوەی مایکرۆفۆن و پاشەکەوتکردنی هەموو پێشکەوتنەکانت لە هەژمارەکەتدا.',
                  badini: 'فێربوونا ١٥ زمانان، ١,٠٠٠ قۆناغێن A1 هەتا C2 و پاراستنا پێشکەفتنا تە ل سەر هەمی ئامیران.',
                  ar: 'تعلّم ١٥ لغة عبر ١,٠٠٠ مرحلة من A1 إلى C2 مع حفظ تقدمك وعملاتك وسلسلة أيامك عبر جميع أجهزتك.',
                  en: 'Master 15 languages across 1,000 CEFR stages from A1 to C2 with cloud sync across all your devices.',
                })}
              </p>
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="w-full rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 shadow-lg p-5 sm:p-7 space-y-5">
            {/* Mode Switch: Sign In / Create Account */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-black cursor-pointer transition-colors ${
                  mode === 'signin'
                    ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B] shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {pickUi(uiLang, {
                  ku: 'چوونەژوورەوە',
                  badini: 'چوونا ژۆر',
                  ar: 'تسجيل الدخول',
                  en: 'Sign In',
                })}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-black cursor-pointer transition-colors ${
                  mode === 'signup'
                    ? 'bg-[#009739] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {pickUi(uiLang, {
                  ku: 'دروستکردنی هەژمار',
                  badini: 'چێکرنا هەژمارێ',
                  ar: 'إنشاء حساب جديد',
                  en: 'Create Account',
                })}
              </button>
            </div>

            {/* Alerts */}
            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-300 text-xs sm:text-sm font-bold flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="wrap-safe">{errorMsg}</span>
              </div>
            )}

            {infoMsg && (
              <div
                role="status"
                className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 text-xs sm:text-sm font-bold flex items-start gap-2"
              >
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="wrap-safe">{infoMsg}</span>
              </div>
            )}

            {/* Google Sign-In Button */}
            <button
              type="button"
              disabled={loading}
              onClick={handleGoogleLogin}
              className="w-full min-h-[48px] px-4 rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-600 hover:border-[#FFD100] text-[#0F172A] dark:text-white font-black text-sm flex items-center justify-center gap-2.5 cursor-pointer transition disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#EA4335"
                    d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.31 0 3.26 2.69 1.29 6.61l3.67 2.84C5.83 6.87 8.66 5 12 5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.7 2.87c2.16-1.99 3.72-4.93 3.72-8.69z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M4.96 14.55A7.18 7.18 0 0 1 4.58 12c0-.89.15-1.75.38-2.55L1.29 6.61A11.97 11.97 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l3.67-2.84z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.7-2.87c-1.08.72-2.45 1.16-4.23 1.16-3.34 0-6.17-1.87-7.04-4.83l-3.67 2.84C3.26 21.31 7.31 24 12 24z"
                  />
                </svg>
              )}
              <span>
                {pickUi(uiLang, {
                  ku: 'بەردەوامبوون بە گووگڵ',
                  badini: 'بەردەوامبوون ب گووگڵی',
                  ar: 'المتابعة باستخدام Google',
                  en: 'Continue with Google',
                })}
              </span>
            </button>

            <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
              <span>{pickUi(uiLang, { ku: 'یان', badini: 'یان', ar: 'أو', en: 'or' })}</span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
            </div>

            {/* Email + Password Form */}
            <form onSubmit={handleEmailSubmit} className="space-y-3.5" noValidate>
              {mode === 'signup' && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block">
                    {pickUi(uiLang, {
                      ku: 'ناوی تەواو',
                      badini: 'ناڤێ تەمام',
                      ar: 'الاسم الكامل',
                      en: 'Full Name',
                    })}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      autoComplete="name"
                      placeholder={pickUi(uiLang, {
                        ku: 'نموونە: ئازاد کەریم',
                        badini: 'نموونە: ئازاد کەریم',
                        ar: 'مثال: أحمد كريم',
                        en: 'Your name',
                      })}
                      className="w-full min-h-[46px] rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 ps-10 pe-3.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#FFD100]"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block">
                  {pickUi(uiLang, {
                    ku: 'ئیمەیڵ',
                    badini: 'ئیمێل',
                    ar: 'البريد الإلكتروني',
                    en: 'Email',
                  })}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                  <input
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    placeholder="name@example.com"
                    className="w-full min-h-[46px] rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 ps-10 pe-3.5 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#FFD100]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-300 block">
                    {pickUi(uiLang, {
                      ku: 'وشەی نهێنی',
                      badini: 'پەیڤا نهێنی',
                      ar: 'كلمة المرور',
                      en: 'Password',
                    })}
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={handlePasswordReset}
                      className="text-xs font-bold text-[#009739] dark:text-[#FFD100] hover:underline cursor-pointer"
                    >
                      {pickUi(uiLang, {
                        ku: 'وشەی نهێنیت لەبیرکردووە؟',
                        badini: 'پەیڤا نهێنی ژ بیرا تە چوو؟',
                        ar: 'نسيت كلمة المرور؟',
                        en: 'Forgot password?',
                      })}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    placeholder="••••••"
                    className="w-full min-h-[46px] rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 ps-10 pe-12 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#FFD100]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute top-1/2 -translate-y-1/2 end-1 cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[48px] rounded-2xl bg-[#FFD100] hover:bg-amber-400 text-[#0B132B] font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-60 shadow-sm"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>
                  {mode === 'signup'
                    ? pickUi(uiLang, {
                        ku: 'دروستکردنی هەژمار و چوونەژوورەوە',
                        badini: 'چێکرنا هەژمارێ و چوونا ژۆر',
                        ar: 'إنشاء الحساب والدخول',
                        en: 'Create Account & Enter',
                      })
                    : pickUi(uiLang, {
                        ku: 'چوونەژوورەوە',
                        badini: 'چوونا ژۆر',
                        ar: 'تسجيل الدخول',
                        en: 'Sign In',
                      })}
                </span>
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
