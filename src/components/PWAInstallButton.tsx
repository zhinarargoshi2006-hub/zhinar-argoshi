import React, { useState } from 'react';
import { UILanguage } from '../types';
import { pickUi } from '../data/languages';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Download, Smartphone, X } from 'lucide-react';

interface PWAInstallButtonProps {
  uiLang: UILanguage;
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ uiLang, compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`flex items-center justify-center gap-2 rounded-2xl bg-[#FFD100] text-[#0B132B] font-black shadow-sm hover:bg-amber-400 transition cursor-pointer ${
          compact ? 'min-h-[40px] px-3 text-xs' : 'min-h-[44px] px-4 py-2.5 text-sm'
        }`}
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>
          {pickUi(uiLang, {
            ku: 'دامەزراندنی ئەپ',
            badini: 'دامەزراندنا ئەپی',
            ar: 'تثبيت التطبيق',
            en: 'Install App',
          })}
        </span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`flex items-center justify-center gap-2 rounded-2xl border border-amber-400/60 bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-[#FFD100] font-black transition cursor-pointer ${
            compact ? 'min-h-[40px] px-3 text-xs' : 'min-h-[44px] px-4 py-2.5 text-sm'
          }`}
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>
            {pickUi(uiLang, {
              ku: 'زیادکردن بۆ شاشە',
              badini: 'زێدەکرن بۆ شاشێ',
              ar: 'إضافة للشاشة',
              en: 'Add to Home Screen',
            })}
          </span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-2xl text-slate-900 dark:text-slate-100">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black">
                  {pickUi(uiLang, {
                    ku: 'دامەزراندن لەسەر iPhone / iPad',
                    badini: 'دامەزراندن ل سەر iPhone / iPad',
                    ar: 'تثبيت التطبيق على iPhone / iPad',
                    en: 'Install on iPhone / iPad',
                  })}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {pickUi(uiLang, {
                  ku: '١. دوگمەی Share لە خوارەوەی Safari دابگرە.\n٢. بڕۆ خوارەوە و Add to Home Screen هەڵبژێرە.',
                  badini: '١. پەنجێ ل Share بدە د Safari دا.\n٢. Add to Home Screen هەلبژێرە.',
                  ar: '١. اضغط على زر المشاركة (Share) في متصفح Safari.\n٢. اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).',
                  en: '1. Tap the Share button in Safari toolbar.\n2. Scroll down and tap Add to Home Screen.',
                })}
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-2xl bg-[#009739] text-white text-sm font-black cursor-pointer"
              >
                {pickUi(uiLang, { ku: 'تێگەیشتم', badini: 'تێگەهشتم', ar: 'حسناً', en: 'Got it' })}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
