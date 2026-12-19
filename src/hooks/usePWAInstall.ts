import { useEffect, useRef, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsInstalled(isStandalone);

    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const isOnlineRef = useRef(true);

  useEffect(() => {
    isOnlineRef.current = isOnline;
  }, [isOnline]);

  useEffect(() => {
    let active = true;
    let pollTimer: number | null = null;

    const pingServer = async (): Promise<boolean> => {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3000);
      try {
        const res = await fetch(`/api/health?_t=${Date.now()}`, {
          method: 'GET',
          cache: 'no-store',
          signal: controller.signal,
        });
        window.clearTimeout(timeoutId);
        return res.ok || res.status < 500;
      } catch {
        window.clearTimeout(timeoutId);
        return false;
      }
    };

    const verifyConnectivity = async () => {
      const okFirst = await pingServer();
      if (!active) return;
      if (okFirst) {
        setIsOnline(true);
        return;
      }
      // Double-check briefly before declaring offline to eliminate false positives
      await new Promise((r) => window.setTimeout(r, 700));
      if (!active) return;
      const okSecond = await pingServer();
      if (!active) return;
      setIsOnline(okSecond);
    };

    const handleOnline = () => {
      setIsOnline(true);
      void verifyConnectivity();
    };

    const handleOffline = () => {
      void verifyConnectivity();
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void verifyConnectivity();
      }
    };

    // Only probe on initial load if browser claims offline
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      void verifyConnectivity();
    }

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    pollTimer = window.setInterval(() => {
      // Re-verify automatically while offline, or if browser reports offline
      if (!isOnlineRef.current || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
        void verifyConnectivity();
      }
    }, 4500);

    return () => {
      active = false;
      if (pollTimer !== null) window.clearInterval(pollTimer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  return isOnline;
}
