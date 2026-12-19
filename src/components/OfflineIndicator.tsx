import React, { useEffect, useState } from 'react';
import { UILanguage } from '../types';
import { pickUi } from '../data/languages';
import { useOnlineStatus } from '../hooks/usePWAInstall';
import { WifiOff, X } from 'lucide-react';

export const OfflineIndicator: React.FC<{ uiLang: UILanguage }> = ({ uiLang }) => {
  const isOnline = useOnlineStatus();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (isOnline) {
      setDismissed(false);
    }
  }, [isOnline]);

  if (isOnline || dismissed) return null;

  return (
    <div className="w-full max-w-7xl mx-auto px-2.5 sm:px-6 pt-2">
      <div className="flex items-center justify-between gap-2 rounded-xl bg-amber-500/95 text-[#0B132B] px-3 py-1.5 text-xs font-bold shadow-sm">
        <div className="flex items-center gap-2 min-w-0">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span className="wrap-safe">
            {pickUi(uiLang, {
              ku: 'بێ ئینتەرنێت — وانە داگیراوەکان بەردەستن',
              badini: 'بێ ئینتەرنێت — وانێن داگرتی بەردەستن',
              ar: 'وضع عدم الاتصال — الدروس المحفوظة متاحة',
              en: 'Offline Mode — Saved lessons available',
            })}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="p-1 rounded-lg hover:bg-black/10 cursor-pointer shrink-0"
          aria-label="Dismiss offline notice"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
