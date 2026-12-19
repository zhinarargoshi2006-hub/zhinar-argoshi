import React, { useState } from 'react';
import { TargetLanguage, UILanguage } from '../types';
import { signInWithGoogle, translateFirebaseAuthError } from '../firebase';
import { pickUi } from '../data/languages';
import { KuVoiceLogo } from './KuVoiceLogo';
import { X, LogIn, Cloud, ShieldCheck, AlertCircle, Loader2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  onUserAuthenticated: (user: any, isNewUser?: boolean) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  uiLang,
  targetLang,
  onUserAuthenticated,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMsg(null);
    const { user, isNewUser, error } = await signInWithGoogle(targetLang, uiLang);
    setLoading(false);
    if (error || !user) {
      setErrorMsg(translateFirebaseAuthError(error || 'auth/unknown-error', uiLang));
      return;
    }
    onUserAuthenticated(user, isNewUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4">
      <div className="w-full h-[100dvh] sm:h-auto sm:max-w-md overflow-y-auto rounded-none sm:rounded-3xl bg-white dark:bg-[#14213D] border-0 sm:border border-slate-200 dark:border-slate-700 shadow-2xl p-5 sm:p-6 space-y-5 text-slate-900 dark:text-slate-100 flex flex-col justify-center sm:block">
        <div className="flex items-center justify-between">
          <KuVoiceLogo size="sm" showText={true} glow={false} />
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl font-black">
            {pickUi(uiLang, {
              ku: 'چوونەژوورەوە بە هەژماری گووگڵ',
              badini: 'چوونا ژۆر ب هەژمارا گووگڵی',
              ar: 'تسجيل الدخول بحساب Google',
              en: 'Sign in with Google',
            })}
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {pickUi(uiLang, {
              ku: 'هەموو ئاستەکان، سکەکان، زنجیرەی ڕۆژانە و پێداچوونەوەکانت لەسەر هەموو ئامێرەکانت پاشەکەوت دەبن.',
              badini: 'هەمی ئاست، سکە و پێداچوونێن تە ل سەر هەمی ئامیرێن تە دهێنە پاراستن.',
              ar: 'احفظ تقدمك والعملات وسلسلة أيامك ومراجعاتك عبر جميع أجهزتك.',
              en: 'Save your unlocked levels, coins, streaks, and reviews across all your devices.',
            })}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#009739] dark:text-emerald-400">
            <Cloud className="w-4 h-4 shrink-0" />
            <span>
              {pickUi(uiLang, {
                ku: 'هاوکاتکردنی خۆکار لەسەر مۆبایل و کۆمپیوتەر',
                badini: 'هەڤگرتنا خۆکار ل سەر مۆبایل و کۆمپیوتەری',
                ar: 'مزامنة سحابية تلقائية بين الهاتف والحاسوب',
                en: 'Automatic cloud sync across phone & desktop',
              })}
            </span>
          </div>
          <div className="flex items-center gap-2 font-bold text-amber-600 dark:text-[#FFD100]">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              {pickUi(uiLang, {
                ku: 'خولی هاوڕێیان و پێشبڕکێی ڕاستەوخۆ بە کۆدی تایبەت',
                badini: 'خولا هەڤالان و پێشبڕکێ ب کۆدێ تایبەت',
                ar: 'دوري الأصدقاء وسباقات التحدي الحقيقية',
                en: 'Real Friends League & Live Friend Races',
              })}
            </span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleLogin}
          className="w-full py-3 rounded-2xl bg-[#0F172A] dark:bg-[#FFD100] text-white dark:text-[#0B132B] font-black text-sm flex items-center justify-center gap-2 cursor-pointer hover:opacity-95 disabled:opacity-60"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
          <span>
            {pickUi(uiLang, {
              ku: 'بەردەوامبوون بە هەژماری Google',
              badini: 'بەردەوامبوون ب هەژمارا Google',
              ar: 'المتابعة باستخدام Google',
              en: 'Continue with Google Account',
            })}
          </span>
        </button>
      </div>
    </div>
  );
};
