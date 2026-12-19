import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  AssessmentResult,
  ChallengeHistoryEntry,
  DailyReminderConfig,
  DictionaryEntry,
  IeltsSessionRecord,
  IeltsUserState,
  KidsProgressState,
  MainTabId,
  PersonalBests,
  SavedBookmark,
  SpacedFlashcardItem,
  TargetLanguage,
  ThemeMode,
  TranslatorHistoryEntry,
  UILanguage,
  VoiceHistoryItem,
} from './types';
import { isUiRTL, normalizeTargetLanguage, pickUi } from './data/languages';
import { getEarnedCefrLevel, inferPlacementCefrFromStage, type CefrLevel } from './data/speakingStages1000';
import { computeOverallBand } from './data/ieltsBank';
import { lookupWordInDictionary, saveExpandedAiEntryToCache } from './data/dictionaryDatabase';
import { expandDictionaryWord } from './services/api';
import { Navbar } from './components/Navbar';
import { BottomNavBar } from './components/BottomNavBar';
import { HomeHubView } from './components/HomeHubView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { WelcomeAuthScreen } from './components/WelcomeAuthScreen';
import { KuVoiceLogo } from './components/KuVoiceLogo';
import { DuolingoPathwayHub } from './components/DuolingoPathwayHub';
import { VoiceAssessmentTab } from './components/VoiceAssessmentTab';
import { ConversationTab } from './components/ConversationTab';
import { StoriesAndDictionaryHub } from './components/StoriesAndDictionaryHub';
import { GamesAndKidsHub } from './components/GamesAndKidsHub';
import { DailyChallengeTab } from './components/DailyChallengeTab';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { PronunciationTab } from './components/PronunciationTab';
import { PhrasesLibraryTab } from './components/PhrasesLibraryTab';
import { RealtimeTranslatorModal } from './components/RealtimeTranslatorModal';
import { AudioSettingsModal } from './components/AudioSettingsModal';
import { InAppStoreModal } from './components/InAppStoreModal';
import { CertificateModal } from './components/CertificateModal';
import { BookmarksModal } from './components/BookmarksModal';
import { DictionaryEntryModal } from './components/DictionaryEntryModal';
import { AuthModal } from './components/AuthModal';
import { PlacementTestModal } from './components/PlacementTestModal';
import { IeltsCoachHub } from './components/ielts/IeltsCoachHub';
import {
  DEFAULT_KIDS_PROGRESS,
  DEFAULT_PERSONAL_BESTS,
  initializeUserAuth,
  loadUserProgressFromCloud,
  saveUserProgressToCloud,
  syncLeaderboardEntry,
  saveAttemptToFirestore,
  loadAttemptsFromFirestore,
  claimIdempotentReward,
  loadClaimedRewardIds,
  saveChallengeHistoryEntry,
  loadChallengeHistory,
  saveTranslatorHistoryEntry,
  loadTranslatorHistory,
  deleteTranslatorHistoryEntry,
  createDefaultIeltsState,
  loadIeltsStateFromCloud,
  saveIeltsStateToCloud,
  loadIeltsSessionsFromCloud,
  saveIeltsSessionToCloud,
  logoutAppUser,
} from './firebase';
import { playCoinChime, playPurchaseSuccessSound } from './utils/audio';
import { Compass, Bell, X, Mic, Sparkles, Loader2 } from 'lucide-react';

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, val: any) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

interface AppErrorBoundaryProps {
  uiLang: UILanguage;
  resetKey: string;
  onBackHome: () => void;
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

class AppErrorBoundary extends React.Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('AppErrorBoundary caught error:', error);
  }

  componentDidUpdate(prevProps: AppErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      const { uiLang, onBackHome } = this.props;
      return (
        <div className="w-full max-w-lg mx-auto my-8 p-6 rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 text-center space-y-4 shadow-sm">
          <p className="text-base font-black text-[#ED2024]">
            {pickUi(uiLang, {
              ku: 'هەڵەیەک لە کردنەوەی ئەم بەشە ڕوویدا',
              badini: 'شاشیەک د ڤەکرنا ڤێ پشکێ دا روویدا',
              ar: 'حدث خطأ أثناء عرض هذا القسم',
              en: 'Something went wrong loading this section',
            })}
          </p>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {pickUi(uiLang, {
              ku: 'داتاکانت پارێزراون. دەتوانیت بگەڕێیتەوە سەر سەرەکی و دووبارە هەوڵبدەیتەوە.',
              badini: 'داتایێن تە پاراستینە. دشی بزڤڕییە سەرەکی و دووبارە هەول بدەی.',
              ar: 'بياناتك محفوظة بأمان. يمكنك العودة إلى الصفحة الرئيسية والمحاولة مجدداً.',
              en: 'Your saved progress is safe. Return home and try again.',
            })}
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              onBackHome();
            }}
            className="min-h-[44px] px-5 py-2.5 rounded-2xl bg-[#009739] text-white text-sm font-black cursor-pointer"
          >
            {pickUi(uiLang, {
              ku: 'گەڕانەوە بۆ سەرەکی',
              badini: 'زڤڕین بۆ سەرەکی',
              ar: 'العودة للرئيسية',
              en: 'Back to Home',
            })}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [uiLang, setUiLang] = useState<UILanguage>(() => {
    const saved = readLS<string>('ziman_saz_ui_lang', 'ku');
    return ['ku', 'badini', 'ar', 'en'].includes(saved) ? (saved as UILanguage) : 'ku';
  });

  const [targetLang, setTargetLang] = useState<TargetLanguage>(() =>
    normalizeTargetLanguage(readLS<string>('ziman_saz_target_lang', 'en'))
  );

  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = readLS<string>('ziman_saz_theme_mode', 'dark');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [activeTab, setActiveTab] = useState<MainTabId>('home');
  const [speechSubView, setSpeechSubView] = useState<'exam' | 'coach'>('exam');
  const [selectedVoice, setSelectedVoice] = useState<string>(() =>
    readLS<string>('ziman_saz_voice', 'Kore')
  );
  const [voiceSpeed, setVoiceSpeed] = useState<number>(() =>
    readLS<number>('ziman_saz_speed', 1.0)
  );
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'xlarge'>(() =>
    readLS<'normal' | 'large' | 'xlarge'>('ziman_saz_font_size', 'normal')
  );

  // Zero-start learner state
  const [currentCefr, setCurrentCefr] = useState<'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'>(() =>
    readLS('ziman_saz_cefr', 'A1')
  );
  const [unlockedStage, setUnlockedStage] = useState<number>(() =>
    Math.max(1, Math.min(1000, readLS<number>('ziman_saz_unlocked_stage', 1)))
  );
  const [completedStageScores, setCompletedStageScores] = useState<Record<number, number>>(() =>
    readLS<Record<number, number>>('ziman_saz_stage_scores', {})
  );
  const [coins, setCoins] = useState<number>(() =>
    Math.max(0, readLS<number>('ziman_saz_coins', 0))
  );
  const [streakDays, setStreakDays] = useState<number>(() =>
    Math.max(0, readLS<number>('ziman_saz_streak_days', 0))
  );
  const [lastActiveDate, setLastActiveDate] = useState<string>(() =>
    readLS<string>('ziman_saz_last_active', '')
  );
  const [dailyGoalTarget] = useState<number>(3);
  const [dailyCompletedCount, setDailyCompletedCount] = useState<number>(() => {
    const savedDate = readLS<string>('ziman_saz_daily_date', '');
    if (savedDate !== todayKey()) return 0;
    return Math.max(0, readLS<number>('ziman_saz_daily_count', 0));
  });
  const [weeklyChallengeProgress, setWeeklyChallengeProgress] = useState<number>(() =>
    Math.max(0, readLS<number>('ziman_saz_weekly_progress', 0))
  );
  const [leagueXp, setLeagueXp] = useState<number>(() =>
    Math.max(0, readLS<number>('ziman_saz_league_xp', 0))
  );
  const [totalXp, setTotalXp] = useState<number>(() =>
    Math.max(0, readLS<number>('ziman_saz_total_xp', 0))
  );
  const [crowns, setCrowns] = useState<number>(() =>
    Math.max(0, readLS<number>('ziman_saz_crowns', 0))
  );
  const [streakFreezes, setStreakFreezes] = useState<number>(() =>
    Math.max(0, readLS<number>('ziman_saz_streak_freezes', 0))
  );
  const [placementCompleted, setPlacementCompleted] = useState<boolean>(() =>
    readLS<boolean>('ziman_saz_placement_done', false)
  );
  const [placementCefr, setPlacementCefr] = useState<CefrLevel>(() =>
    readLS<CefrLevel>('ziman_saz_placement_cefr', 'A1')
  );
  const [placementBannerDismissed, setPlacementBannerDismissed] = useState<boolean>(false);
  const [unlockedScenarios, setUnlockedScenarios] = useState<string[]>(() =>
    readLS<string[]>('ziman_saz_unlocked_scenarios', [])
  );
  const [completedStories, setCompletedStories] = useState<string[]>(() =>
    readLS<string[]>('ziman_saz_completed_stories', [])
  );
  const [friends, setFriends] = useState<string[]>(() =>
    readLS<string[]>('ziman_saz_friends', [])
  );
  const [bookmarks, setBookmarks] = useState<SavedBookmark[]>(() =>
    readLS<SavedBookmark[]>('ziman_saz_bookmarks', [])
  );
  const [mistakeDeck, setMistakeDeck] = useState<SpacedFlashcardItem[]>(() =>
    readLS<SpacedFlashcardItem[]>('ziman_saz_mistake_deck', [])
  );
  const [voiceHistory, setVoiceHistory] = useState<VoiceHistoryItem[]>(() =>
    readLS<VoiceHistoryItem[]>('ziman_saz_voice_history', [])
  );
  const [personalBests, setPersonalBests] = useState<PersonalBests>(() =>
    readLS<PersonalBests>('ziman_saz_personal_bests', DEFAULT_PERSONAL_BESTS)
  );
  const [kidsProgress, setKidsProgress] = useState<KidsProgressState>(() =>
    readLS<KidsProgressState>('ziman_saz_kids_progress', DEFAULT_KIDS_PROGRESS)
  );
  const [recentDictSearches, setRecentDictSearches] = useState<string[]>(() =>
    readLS<string[]>('ziman_saz_recent_dict_searches', [])
  );
  const [dictFavourites, setDictFavourites] = useState<string[]>(() =>
    readLS<string[]>('ziman_saz_dict_favs', [])
  );
  const [translatorFavourites, setTranslatorFavourites] = useState<string[]>(() =>
    readLS<string[]>('ziman_saz_translator_favs', [])
  );
  const [seenChallengeIds, setSeenChallengeIds] = useState<string[]>(() =>
    readLS<string[]>('ziman_saz_seen_challenges', [])
  );
  const [challengeHistory, setChallengeHistory] = useState<ChallengeHistoryEntry[]>([]);
  const [translatorHistory, setTranslatorHistory] = useState<TranslatorHistoryEntry[]>([]);
  const [ieltsState, setIeltsState] = useState<IeltsUserState>(() => createDefaultIeltsState(''));
  const [ieltsSessions, setIeltsSessions] = useState<IeltsSessionRecord[]>([]);
  const [initialRaceInviteCode, setInitialRaceInviteCode] = useState<string | null>(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const race = params.get('race');
      return race ? race.trim().toUpperCase() : null;
    } catch {
      return null;
    }
  });
  const [inspectedDictEntry, setInspectedDictEntry] = useState<DictionaryEntry | null>(null);

  const [dailyReminder, setDailyReminder] = useState<DailyReminderConfig>(() =>
    readLS<DailyReminderConfig>('ziman_saz_reminder', {
      enabled: false,
      timeHHMM: '19:00',
    })
  );
  const [reminderBannerOpen, setReminderBannerOpen] = useState(false);

  // Modals (for quick overlays where needed)
  const [isTranslatorOpen, setIsTranslatorOpen] = useState(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [isBookmarksOpen, setIsBookmarksOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isPlacementOpen, setIsPlacementOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSyncedUid, setCloudSyncedUid] = useState<string | null>(null);
  const cloudLoadedRef = useRef<string | null>(null);
  const claimedIdsRef = useRef<Set<string>>(new Set());

  // Deep link to Friend Race if URL carries ?race=RC-XXXXXX
  useEffect(() => {
    if (initialRaceInviteCode && currentUser && !currentUser.isAnonymous) {
      setActiveTab('games');
    }
  }, [initialRaceInviteCode, currentUser]);

  // Sync HTML dir/lang & dark mode class
  useEffect(() => {
    document.documentElement.dir = isUiRTL(uiLang) ? 'rtl' : 'ltr';
    document.documentElement.lang = uiLang === 'badini' ? 'ku' : uiLang;
    writeLS('ziman_saz_ui_lang', uiLang);
  }, [uiLang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', themeMode === 'dark');
    writeLS('ziman_saz_theme_mode', themeMode);
  }, [themeMode]);

  useEffect(() => {
    writeLS('ziman_saz_target_lang', targetLang);
  }, [targetLang]);

  const resetUserProgressToZero = useCallback(() => {
    setCurrentCefr('A1');
    setUnlockedStage(1);
    setCompletedStageScores({});
    setCoins(0);
    setStreakDays(0);
    setLastActiveDate('');
    setDailyCompletedCount(0);
    setWeeklyChallengeProgress(0);
    setLeagueXp(0);
    setTotalXp(0);
    setCrowns(0);
    setStreakFreezes(0);
    setPlacementCompleted(false);
    setPlacementCefr('A1');
    setPlacementBannerDismissed(false);
    setUnlockedScenarios([]);
    setCompletedStories([]);
    setFriends([]);
    setMistakeDeck([]);
    setBookmarks([]);
    setVoiceHistory([]);
    setPersonalBests(DEFAULT_PERSONAL_BESTS);
    setKidsProgress(DEFAULT_KIDS_PROGRESS);
    setRecentDictSearches([]);
    setDictFavourites([]);
    setTranslatorFavourites([]);
    setSeenChallengeIds([]);
    setChallengeHistory([]);
    setTranslatorHistory([]);
    setIeltsState(createDefaultIeltsState(''));
    setIeltsSessions([]);
    claimedIdsRef.current.clear();
    [
      'ziman_saz_cefr',
      'ziman_saz_unlocked_stage',
      'ziman_saz_stage_scores',
      'ziman_saz_coins',
      'ziman_saz_streak_days',
      'ziman_saz_last_active',
      'ziman_saz_daily_count',
      'ziman_saz_weekly_progress',
      'ziman_saz_league_xp',
      'ziman_saz_total_xp',
      'ziman_saz_crowns',
      'ziman_saz_streak_freezes',
      'ziman_saz_placement_done',
      'ziman_saz_placement_cefr',
      'ziman_saz_unlocked_scenarios',
      'ziman_saz_completed_stories',
      'ziman_saz_friends',
      'ziman_saz_mistake_deck',
      'ziman_saz_bookmarks',
      'ziman_saz_voice_history',
      'ziman_saz_personal_bests',
      'ziman_saz_kids_progress',
      'ziman_saz_recent_dict_searches',
      'ziman_saz_dict_favs',
      'ziman_saz_translator_favs',
      'ziman_saz_seen_challenges',
    ].forEach((k) => {
      try {
        localStorage.removeItem(k);
      } catch {}
    });
  }, []);

  const latestCloudPayloadRef = useRef<{
    uid: string;
    payload: Parameters<typeof saveUserProgressToCloud>[1];
    leader: Parameters<typeof syncLeaderboardEntry>[0];
  } | null>(null);

  const syncCloudSnapshotNow = useCallback(
    async (overrides?: {
      payload?: Partial<Parameters<typeof saveUserProgressToCloud>[1]>;
      leader?: Partial<Parameters<typeof syncLeaderboardEntry>[0]>;
    }) => {
      const snap = latestCloudPayloadRef.current;
      if (!snap || !snap.uid || cloudLoadedRef.current !== snap.uid) return;
      const mergedPayload = overrides?.payload ? { ...snap.payload, ...overrides.payload } : snap.payload;
      const mergedLeader = overrides?.leader ? { ...snap.leader, ...overrides.leader } : snap.leader;
      latestCloudPayloadRef.current = {
        uid: snap.uid,
        payload: mergedPayload,
        leader: mergedLeader,
      };
      await Promise.all([
        saveUserProgressToCloud(snap.uid, mergedPayload).catch(() => false),
        syncLeaderboardEntry(mergedLeader).catch(() => false),
      ]);
    },
    []
  );

  const handleSignOut = useCallback(async () => {
    await syncCloudSnapshotNow().catch(() => {});
    latestCloudPayloadRef.current = null;
    cloudLoadedRef.current = null;
    setCloudSyncedUid(null);
    await logoutAppUser();
    resetUserProgressToZero();
    setActiveTab('home');
    setCurrentUser(null);
  }, [resetUserProgressToZero, syncCloudSnapshotNow]);

  // Strict Auth Gate + Cross-Device Cloud Sync (No guest entry allowed)
  useEffect(() => {
    const unsub = initializeUserAuth(async (user) => {
      if (user && user.isAnonymous) {
        await logoutAppUser();
        setCurrentUser(null);
        setCloudSyncedUid(null);
        setAuthReady(true);
        return;
      }

      setCurrentUser(user);
      setAuthReady(true);

      if (user && cloudLoadedRef.current !== user.uid) {
        cloudLoadedRef.current = user.uid;
        setCloudSyncedUid(null);
        const cloud = await loadUserProgressFromCloud(user.uid);
        if (cloud) {
          if (cloud.targetLanguage) setTargetLang(normalizeTargetLanguage(cloud.targetLanguage));
          if (cloud.uiLanguage) setUiLang(cloud.uiLanguage);
          if (cloud.themeMode) setThemeMode(cloud.themeMode);
          const loadedScores = cloud.completedStageScores || {};
          const loadedStage = typeof cloud.unlockedStage === 'number' ? cloud.unlockedStage : 1;
          const loadedPlacementDone = Boolean(cloud.placementCompleted);
          const loadedPlacementCefr: CefrLevel =
            (cloud.placementCefr as CefrLevel) ||
            (loadedPlacementDone ? inferPlacementCefrFromStage(loadedStage) : 'A1');

          setUnlockedStage(loadedStage);
          setCompletedStageScores(loadedScores);
          setPlacementCompleted(loadedPlacementDone);
          setPlacementCefr(loadedPlacementCefr);
          setCurrentCefr(
            getEarnedCefrLevel(loadedScores, loadedPlacementDone, loadedPlacementCefr, loadedStage)
          );
          setCoins(typeof cloud.coins === 'number' ? cloud.coins : 0);
          setStreakDays(typeof cloud.streakDays === 'number' ? cloud.streakDays : 0);
          setLastActiveDate(cloud.lastActiveDate || '');
          setLeagueXp(typeof cloud.leagueXp === 'number' ? cloud.leagueXp : 0);
          setTotalXp(typeof cloud.totalXp === 'number' ? cloud.totalXp : (cloud.leagueXp || 0));
          setCrowns(typeof cloud.crowns === 'number' ? cloud.crowns : 0);
          setStreakFreezes(typeof cloud.streakFreezes === 'number' ? cloud.streakFreezes : 0);
          setCompletedStories(Array.isArray(cloud.completedStories) ? cloud.completedStories : []);
          setUnlockedScenarios(Array.isArray(cloud.unlockedScenarios) ? cloud.unlockedScenarios : []);
          setFriends(Array.isArray(cloud.friends) ? cloud.friends : []);
          setMistakeDeck(Array.isArray(cloud.mistakeDeck) ? cloud.mistakeDeck : []);
          setBookmarks(Array.isArray(cloud.bookmarks) ? cloud.bookmarks : []);
          setWeeklyChallengeProgress(
            typeof cloud.weeklyChallengeProgress === 'number'
              ? Math.min(7, cloud.weeklyChallengeProgress)
              : 0
          );
          if (cloud.dailyCompletedDate === todayKey() && typeof cloud.dailyCompletedCount === 'number') {
            setDailyCompletedCount(cloud.dailyCompletedCount);
          } else {
            setDailyCompletedCount(0);
          }
          setPersonalBests(cloud.personalBests || DEFAULT_PERSONAL_BESTS);
          setKidsProgress(cloud.kidsProgress || DEFAULT_KIDS_PROGRESS);
          setRecentDictSearches(Array.isArray(cloud.recentDictSearches) ? cloud.recentDictSearches : []);
          setDictFavourites(Array.isArray(cloud.dictFavourites) ? cloud.dictFavourites : []);
          setTranslatorFavourites(Array.isArray(cloud.translatorFavourites) ? cloud.translatorFavourites : []);
          setSeenChallengeIds(Array.isArray(cloud.seenChallengeIds) ? cloud.seenChallengeIds : []);
        } else {
          resetUserProgressToZero();
        }
        const [cloudHistory, claimedSet, chHistory, thHistory, loadedIelts, loadedIeltsSessions] = await Promise.all([
          loadAttemptsFromFirestore(25),
          loadClaimedRewardIds(),
          loadChallengeHistory(40),
          loadTranslatorHistory(35),
          loadIeltsStateFromCloud(user.uid),
          loadIeltsSessionsFromCloud(40),
        ]);
        claimedIdsRef.current = claimedSet;
        if (cloudHistory.length > 0) {
          setVoiceHistory(cloudHistory);
          writeLS('ziman_saz_voice_history', cloudHistory);
        }
        setChallengeHistory(chHistory);
        setTranslatorHistory(thHistory);
        setIeltsState(loadedIelts || createDefaultIeltsState(user.uid));
        setIeltsSessions(loadedIeltsSessions || []);
        setCloudSyncedUid(user.uid);
      } else if (!user) {
        cloudLoadedRef.current = null;
        setCloudSyncedUid(null);
      }
    });
    return () => unsub();
  }, [resetUserProgressToZero]);

  // Persist local storage & debounced cloud sync (only after cloud hydration completes)
  useEffect(() => {
    const uid = currentUser?.uid;
    if (!uid || currentUser?.isAnonymous || cloudSyncedUid !== uid) return;

    writeLS('ziman_saz_cefr', currentCefr);
    writeLS('ziman_saz_unlocked_stage', unlockedStage);
    writeLS('ziman_saz_stage_scores', completedStageScores);
    writeLS('ziman_saz_coins', coins);
    writeLS('ziman_saz_streak_days', streakDays);
    writeLS('ziman_saz_last_active', lastActiveDate);
    writeLS('ziman_saz_daily_count', dailyCompletedCount);
    writeLS('ziman_saz_daily_date', todayKey());
    writeLS('ziman_saz_weekly_progress', weeklyChallengeProgress);
    writeLS('ziman_saz_league_xp', leagueXp);
    writeLS('ziman_saz_total_xp', totalXp);
    writeLS('ziman_saz_crowns', crowns);
    writeLS('ziman_saz_streak_freezes', streakFreezes);
    writeLS('ziman_saz_placement_done', placementCompleted);
    writeLS('ziman_saz_placement_cefr', placementCefr);
    writeLS('ziman_saz_unlocked_scenarios', unlockedScenarios);
    writeLS('ziman_saz_completed_stories', completedStories);
    writeLS('ziman_saz_friends', friends);
    writeLS('ziman_saz_bookmarks', bookmarks);
    writeLS('ziman_saz_mistake_deck', mistakeDeck);
    writeLS('ziman_saz_voice_history', voiceHistory);
    writeLS('ziman_saz_personal_bests', personalBests);
    writeLS('ziman_saz_kids_progress', kidsProgress);
    writeLS('ziman_saz_recent_dict_searches', recentDictSearches);
    writeLS('ziman_saz_dict_favs', dictFavourites);
    writeLS('ziman_saz_translator_favs', translatorFavourites);
    writeLS('ziman_saz_seen_challenges', seenChallengeIds);

    const avg =
      voiceHistory.length > 0
        ? Math.round(
            voiceHistory.reduce((s, h) => s + (h.overallScore || 0), 0) / voiceHistory.length
          )
        : 0;

    const payload: Parameters<typeof saveUserProgressToCloud>[1] = {
      email: currentUser.email || '',
      displayName: currentUser.displayName || 'Learner',
      photoURL: currentUser.photoURL || '',
      targetLanguage: normalizeTargetLanguage(targetLang),
      uiLanguage: uiLang,
      themeMode,
      highestCefrLevel: currentCefr,
      unlockedStage,
      completedStageScores,
      completedStages: Object.keys(completedStageScores).map(Number),
      totalAttempts: voiceHistory.length,
      averageScore: avg,
      coins,
      streakDays,
      lastActiveDate,
      dailyGoalTarget,
      dailyCompletedCount,
      dailyCompletedDate: todayKey(),
      leagueXp,
      totalXp,
      crowns,
      streakFreezes,
      placementCompleted,
      placementCefr,
      completedStories,
      unlockedScenarios,
      friends,
      mistakeDeck,
      bookmarks,
      weeklyChallengeProgress: Math.min(7, weeklyChallengeProgress),
      personalBests,
      kidsProgress,
      recentDictSearches,
      dictFavourites,
      translatorFavourites,
      seenChallengeIds,
    };

    const leader: Parameters<typeof syncLeaderboardEntry>[0] = {
      userId: uid,
      displayName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Learner',
      weeklyXp: leagueXp,
      totalXp,
      quickChallengeBest: personalBests.quickChallengeBest,
      cefrLevel: currentCefr,
      streakDays,
      language: normalizeTargetLanguage(targetLang),
    };

    latestCloudPayloadRef.current = { uid, payload, leader };

    const timer = setTimeout(() => {
      saveUserProgressToCloud(uid, payload).catch(() => {});
      syncLeaderboardEntry(leader).catch(() => {});
    }, 1200);

    return () => clearTimeout(timer);
  }, [
    currentUser,
    cloudSyncedUid,
    targetLang,
    uiLang,
    themeMode,
    currentCefr,
    unlockedStage,
    completedStageScores,
    coins,
    streakDays,
    lastActiveDate,
    dailyCompletedCount,
    weeklyChallengeProgress,
    leagueXp,
    totalXp,
    crowns,
    streakFreezes,
    placementCompleted,
    completedStories,
    unlockedScenarios,
    friends,
    mistakeDeck,
    bookmarks,
    voiceHistory,
    personalBests,
    kidsProgress,
    recentDictSearches,
    dictFavourites,
    translatorFavourites,
    seenChallengeIds,
  ]);

  // Daily Reminder Timer
  useEffect(() => {
    writeLS('ziman_saz_reminder', dailyReminder);
    if (!dailyReminder.enabled) return;

    const checkReminder = () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const today = todayKey();
      if (hhmm >= dailyReminder.timeHHMM && dailyReminder.lastRemindedDate !== today) {
        setDailyReminder((prev) => ({ ...prev, lastRemindedDate: today }));
        setReminderBannerOpen(true);
        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
          try {
            new Notification('ZIMAN SAZ — زمان ساز', {
              body: pickUi(uiLang, {
                ku: 'کاتی مەشقی زمانی ڕۆژانەتە!',
                badini: 'دەمێ مەشقا تە یا زمانانە!',
                ar: 'حان وقت تدريبك اللغوي اليومي!',
                en: 'Time for your daily ZIMAN SAZ practice!',
              }),
            });
          } catch {}
        }
      }
    };

    checkReminder();
    const id = setInterval(checkReminder, 30000);
    return () => clearInterval(id);
  }, [dailyReminder, uiLang]);

  const recordRealPracticeActivity = useCallback(
    (earnedCoins: number, earnedXp: number) => {
      const today = todayKey();
      if (lastActiveDate !== today) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
        setStreakDays((prev) => (lastActiveDate === yesterday ? prev + 1 : Math.max(1, prev === 0 ? 1 : prev)));
        setLastActiveDate(today);
        setDailyCompletedCount(1);
      } else {
        setDailyCompletedCount((c) => c + 1);
      }

      setWeeklyChallengeProgress((w) => Math.min(7, w + 1));
      if (earnedCoins > 0) {
        setCoins((c) => c + earnedCoins);
        playCoinChime();
      }
      if (earnedXp > 0) {
        setLeagueXp((xp) => xp + earnedXp);
        setTotalXp((xp) => xp + earnedXp);
        if (earnedXp >= 45) setCrowns((cr) => cr + 1);
      }
    },
    [lastActiveDate]
  );

  // Server-verified atomic idempotent reward claimer — guarantees Check/Back/Refresh never double-awards
  const awardIdempotentReward = useCallback(
    async (
      claimId: string,
      earnedCoins: number,
      earnedXp: number,
      source: string = 'activity'
    ): Promise<{ awarded: boolean; alreadyClaimed: boolean }> => {
      if (!currentUser?.uid || currentUser?.isAnonymous) {
        return { awarded: false, alreadyClaimed: false };
      }
      if (claimedIdsRef.current.has(claimId)) {
        return { awarded: false, alreadyClaimed: true };
      }
      claimedIdsRef.current.add(claimId);

      const res = await claimIdempotentReward({
        claimId,
        source,
        coinsAwarded: earnedCoins,
        xpAwarded: earnedXp,
      });

      if (res.alreadyClaimed || !res.awarded) {
        return { awarded: false, alreadyClaimed: res.alreadyClaimed };
      }

      recordRealPracticeActivity(res.coinsAdded, res.xpAdded);
      return { awarded: true, alreadyClaimed: false };
    },
    [currentUser, recordRealPracticeActivity]
  );

  const handleSaveChallengeHistory = useCallback(
    (entry: Omit<ChallengeHistoryEntry, 'userId'>) => {
      const uid = currentUser?.uid || '';
      if (!uid) return;
      const full: ChallengeHistoryEntry = { ...entry, userId: uid };
      setChallengeHistory((prev) => [full, ...prev].slice(0, 40));
      saveChallengeHistoryEntry(entry).catch(() => {});
    },
    [currentUser]
  );

  // Flush pending progress snapshot if user closes tab / refreshes / switches away
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        syncCloudSnapshotNow().catch(() => {});
      }
    };
    const onPageHide = () => {
      syncCloudSnapshotNow().catch(() => {});
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [syncCloudSnapshotNow]);

  const handleUpdatePersonalBests = useCallback((patch: Partial<PersonalBests>) => {
    setPersonalBests((prev) => {
      const next: PersonalBests = {
        quickChallengeBest: Math.max(prev.quickChallengeBest, patch.quickChallengeBest || 0),
        wordRaceBest: Math.max(prev.wordRaceBest, patch.wordRaceBest || 0),
        memoryBestMoves:
          patch.memoryBestMoves && patch.memoryBestMoves > 0
            ? prev.memoryBestMoves > 0
              ? Math.min(prev.memoryBestMoves, patch.memoryBestMoves)
              : patch.memoryBestMoves
            : prev.memoryBestMoves,
        challengesCompleted: Math.max(prev.challengesCompleted, patch.challengesCompleted || 0),
        storiesCompleted: Math.max(prev.storiesCompleted, patch.storiesCompleted || 0),
      };
      syncCloudSnapshotNow({
        payload: { personalBests: next },
        leader: { quickChallengeBest: next.quickChallengeBest },
      }).catch(() => {});
      return next;
    });
  }, [syncCloudSnapshotNow]);

  const handleUpdateKidsProgress = useCallback(
    (nextOrUpdater: KidsProgressState | ((prev: KidsProgressState) => KidsProgressState)) => {
      setKidsProgress((prev) =>
        typeof nextOrUpdater === 'function' ? nextOrUpdater(prev) : nextOrUpdater
      );
    },
    []
  );

  const handleAddToMistakeDeck = useCallback(
    (card: Omit<SpacedFlashcardItem, 'id' | 'masteryLevel' | 'nextReviewTime' | 'mistakeCount'>) => {
      setMistakeDeck((prev) => {
        const clean = card.word.trim();
        if (!clean) return prev;
        const existingIdx = prev.findIndex(
          (item) => item.word.trim().toLowerCase() === clean.toLowerCase() && item.language === card.language
        );
        if (existingIdx >= 0) {
          const copy = [...prev];
          copy[existingIdx] = {
            ...copy[existingIdx],
            mistakeCount: copy[existingIdx].mistakeCount + 1,
            nextReviewTime: Date.now(),
          };
          return copy;
        }
        const created: SpacedFlashcardItem = {
          ...card,
          id: `fc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          masteryLevel: 0,
          nextReviewTime: Date.now(),
          mistakeCount: 1,
        };
        return [created, ...prev].slice(0, 120);
      });
    },
    []
  );

  const handleMarkSeenChallengeIds = useCallback((ids: string[]) => {
    if (!ids.length) return;
    setSeenChallengeIds((prev) => {
      const merged = Array.from(new Set([...ids, ...prev])).slice(0, 450);
      return merged;
    });
  }, []);

  const handleToggleDictFavourite = useCallback((entryId: string) => {
    setDictFavourites((prev) =>
      prev.includes(entryId) ? prev.filter((id) => id !== entryId) : [entryId, ...prev].slice(0, 250)
    );
  }, []);

  const handleRecordDictSearch = useCallback((term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentDictSearches((prev) => [clean, ...prev.filter((t) => t !== clean)].slice(0, 20));
  }, []);

  const handleToggleTranslatorFavourite = useCallback((normText: string) => {
    setTranslatorFavourites((prev) =>
      prev.includes(normText) ? prev.filter((t) => t !== normText) : [normText, ...prev].slice(0, 150)
    );
  }, []);

  const handleSaveTranslatorHistory = useCallback(
    (entry: Omit<TranslatorHistoryEntry, 'userId'>) => {
      const uid = currentUser?.uid || '';
      if (!uid) return;
      const full: TranslatorHistoryEntry = { ...entry, userId: uid };
      setTranslatorHistory((prev) => [full, ...prev].slice(0, 35));
      saveTranslatorHistoryEntry(entry).catch(() => {});
    },
    [currentUser]
  );

  const handleDeleteTranslatorHistory = useCallback((entryId: string) => {
    setTranslatorHistory((prev) => prev.filter((item) => item.id !== entryId));
    deleteTranslatorHistoryEntry(entryId).catch(() => {});
  }, []);

  const handleInspectWord = useCallback(
    async (rawWord: string, srcLang?: TargetLanguage) => {
      const lang = srcLang || targetLang;
      const clean = rawWord.replace(/[.,!?;:«»"'()؟،؛。、「」！？—–-]/g, '').trim();
      if (!clean) return;
      const found = lookupWordInDictionary(clean, lang);
      if (found) {
        setInspectedDictEntry(found);
        return;
      }
      const expanded = await expandDictionaryWord(clean, lang);
      if (expanded) {
        saveExpandedAiEntryToCache(expanded);
        setInspectedDictEntry(expanded);
      }
    },
    [targetLang]
  );

  const captureWeakWordsFromResult = useCallback(
    (res: AssessmentResult) => {
      if (!res.wordsAnalysis || res.wordsAnalysis.length === 0) return;
      const weak = res.wordsAnalysis.filter((w) => w.status === 'needs_work');
      if (weak.length === 0) return;

      setMistakeDeck((prev) => {
        const next = [...prev];
        for (const w of weak.slice(0, 3)) {
          const clean = w.word.replace(/[.,!?;:"'()]/g, '').trim();
          if (clean.length < 2) continue;
          const existingIdx = next.findIndex((item) => item.word.toLowerCase() === clean.toLowerCase());
          if (existingIdx >= 0) {
            next[existingIdx] = {
              ...next[existingIdx],
              mistakeCount: next[existingIdx].mistakeCount + 1,
              nextReviewTime: Date.now(),
              lastScore: res.overallScore,
            };
          } else {
            next.unshift({
              id: `fc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              word: clean,
              phonetic: w.phonetic || '',
              translationKu: w.tip || clean,
              translationBadini: w.tip || clean,
              translationAr: w.tip || clean,
              translationEn: w.tip || clean,
              sampleSentence: res.recognizedText || clean,
              language: targetLang,
              masteryLevel: 0,
              lastScore: res.overallScore,
              nextReviewTime: Date.now(),
              mistakeCount: 1,
            });
          }
        }
        return next.slice(0, 60);
      });
    },
    [targetLang]
  );

  // Keep currentCefr strictly aligned with real completed stages and placement test results
  useEffect(() => {
    const computed = getEarnedCefrLevel(
      completedStageScores,
      placementCompleted,
      placementCefr,
      unlockedStage
    );
    if (computed !== currentCefr) {
      setCurrentCefr(computed);
    }
  }, [completedStageScores, placementCompleted, placementCefr, unlockedStage, currentCefr]);

  const handleStageComplete = (
    stageId: number,
    score: number,
    earnedCoins: number,
    earnedXp: number,
    voiceRes?: AssessmentResult
  ) => {
    const nextScores = {
      ...completedStageScores,
      [stageId]: Math.max(completedStageScores[stageId] || 0, score),
    };
    const nextStage = Math.min(1000, Math.max(unlockedStage, stageId + 1));
    setCompletedStageScores(nextScores);
    setUnlockedStage(nextStage);
    awardIdempotentReward(`stage_pass_${stageId}`, earnedCoins, earnedXp, 'stage_pass').catch(() => {});
    syncCloudSnapshotNow({
      payload: {
        completedStageScores: nextScores,
        completedStages: Object.keys(nextScores).map(Number),
        unlockedStage: nextStage,
      },
    }).catch(() => {});
    if (voiceRes) {
      captureWeakWordsFromResult(voiceRes);
    }
  };

  const handleVoiceExamCompleted = (
    result: AssessmentResult,
    stageId: number,
    item: VoiceHistoryItem
  ) => {
    setVoiceHistory((prev) => [item, ...prev].slice(0, 30));
    if (currentUser?.uid && !currentUser?.isAnonymous) {
      saveAttemptToFirestore(item).catch(() => {});
    }
    captureWeakWordsFromResult(result);

    if (result.overallScore >= 60) {
      const nextScores = {
        ...completedStageScores,
        [stageId]: Math.max(completedStageScores[stageId] || 0, result.overallScore),
      };
      const nextStage = Math.min(1000, Math.max(unlockedStage, stageId + 1));
      setCompletedStageScores(nextScores);
      setUnlockedStage(nextStage);
      awardIdempotentReward(`voice_pass_${stageId}`, 15, 35, 'voice_exam').catch(() => {});
      syncCloudSnapshotNow({
        payload: {
          completedStageScores: nextScores,
          completedStages: Object.keys(nextScores).map(Number),
          unlockedStage: nextStage,
        },
      }).catch(() => {});
    } else {
      awardIdempotentReward(`voice_try_${stageId}_${todayKey()}`, 0, 10, 'voice_practice').catch(() => {});
    }
  };

  const handleCompleteStory = (storyId: string, earnedCoins: number, earnedXp: number) => {
    setCompletedStories((prev) => {
      if (prev.includes(storyId)) return prev;
      const next = [...prev, storyId];
      handleUpdatePersonalBests({ storiesCompleted: next.length });
      syncCloudSnapshotNow({ payload: { completedStories: next } }).catch(() => {});
      return next;
    });
    awardIdempotentReward(`story_${storyId}`, earnedCoins, earnedXp, 'story').catch(() => {});
  };

  const handleBuyStoreItem = (_itemId: string, cost: number, itemType: string): boolean => {
    if (coins < cost) return false;
    setCoins((prev) => prev - cost);
    if (itemType === 'freeze') {
      setStreakFreezes((p) => p + 1);
    } else if (itemType.startsWith('cosmetic_')) {
      setUnlockedScenarios((prev) => Array.from(new Set([...prev, itemType])));
    } else if (itemType.startsWith('scenario_')) {
      const key = itemType.replace('scenario_', '');
      setUnlockedScenarios((prev) => Array.from(new Set([...prev, key])));
    }
    playPurchaseSuccessSound();
    return true;
  };

  const handleToggleBookmark = (item: SavedBookmark) => {
    setBookmarks((prev) => {
      const norm = item.text.trim().toLowerCase();
      const exists = prev.some((b) => b.id === item.id || b.text.trim().toLowerCase() === norm);
      if (exists) {
        return prev.filter((b) => b.id !== item.id && b.text.trim().toLowerCase() !== norm);
      }
      return [item, ...prev];
    });
  };

  const handleReviewFlashcard = (id: string, score: number) => {
    setMistakeDeck((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const nextLevel = (score >= 80 ? Math.min(4, c.masteryLevel + 1) : 0) as 0 | 1 | 2 | 3 | 4;
        const delayDays = nextLevel === 0 ? 0.05 : nextLevel * 2;
        return {
          ...c,
          lastScore: score,
          masteryLevel: nextLevel,
          nextReviewTime: Date.now() + delayDays * 86400000,
        };
      })
    );
  };

  if (!authReady) {
    return (
      <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center gap-4 bg-[#F8FAFC] dark:bg-[#0B132B] text-[#0F172A] dark:text-white p-6">
        <KuVoiceLogo size="md" showText={true} glow={true} theme={themeMode} />
        <Loader2 className="w-6 h-6 animate-spin text-[#009739] dark:text-[#FFD100]" />
      </div>
    );
  }

  if (!currentUser || currentUser.isAnonymous) {
    return (
      <WelcomeAuthScreen
        uiLang={uiLang}
        targetLang={targetLang}
        themeMode={themeMode}
        onToggleUiLang={setUiLang}
        onToggleTheme={() => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'))}
        onAuthenticated={(user) => {
          setCurrentUser(user);
        }}
      />
    );
  }

  return (
    <div
      className={`min-h-[100dvh] w-full max-w-full overflow-x-hidden flex flex-col bg-[#F8FAFC] dark:bg-[#0B132B] text-[#0F172A] dark:text-slate-100 transition-colors ${
        fontSize === 'large' ? 'text-base' : fontSize === 'xlarge' ? 'text-lg' : 'text-[15px]'
      }`}
    >
      {/* ONE Clean Top Navigation Bar */}
      <Navbar
        uiLang={uiLang}
        targetLang={targetLang}
        themeMode={themeMode}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onToggleTheme={() => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'))}
        onToggleUiLang={setUiLang}
        onSelectTargetLang={setTargetLang}
        streakDays={streakDays}
        coins={coins}
        currentUser={currentUser}
        onOpenStore={() => setActiveTab('store')}
        onOpenSettings={() => setActiveTab('settings')}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      {/* Offline Connection Indicator */}
      <OfflineIndicator uiLang={uiLang} />

      {/* Main Content with clearance above Fixed Compact Bottom Navigation */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-2.5 sm:px-6 pt-4 pb-24 sm:pb-20 space-y-4">
        <AppErrorBoundary
          uiLang={uiLang}
          resetKey={activeTab}
          onBackHome={() => setActiveTab('home')}
        >
        {/* Daily Reminder Banner */}
        {reminderBannerOpen && (
          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-500/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900 dark:text-[#FFD100] min-w-0">
              <Bell className="w-4 h-4 shrink-0" />
              <span className="wrap-safe">
                {pickUi(uiLang, {
                  ku: 'بیرخستنەوەی ڕۆژانە: کاتی مەشقی زمانی ئەمڕۆتە لە ZIMAN SAZ!',
                  badini: 'بیرا ئینانا رۆژانە: دەمێ مەشقا تە یە ل ZIMAN SAZ!',
                  ar: 'تذكير يومي: حان وقت جلسة التدريب اليومية في ZIMAN SAZ!',
                  en: 'Daily Reminder: Time for your ZIMAN SAZ practice session!',
                })}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setReminderBannerOpen(false)}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl cursor-pointer shrink-0"
              aria-label="Dismiss reminder"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Initial Placement Test Prompt for brand-new users */}
        {!placementCompleted && unlockedStage === 1 && !placementBannerDismissed && activeTab === 'roadmap' && (
          <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#0F172A] to-[#14213D] text-white border border-[#FFD100]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#FFD100]/15 text-[#FFD100] flex items-center justify-center shrink-0">
                <Compass className="w-5 h-5" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <h2 className="text-sm sm:text-base font-black text-[#FFD100] wrap-safe">
                  {pickUi(uiLang, {
                    ku: 'بەخێربێیت بۆ ZIMAN SAZ — زمان ساز!',
                    badini: 'ب خێرهاتی بۆ ZIMAN SAZ — زمان ساز!',
                    ar: 'أهلاً بك في ZIMAN SAZ — زمان ساز!',
                    en: 'Welcome to ZIMAN SAZ — زمان ساز!',
                  })}
                </h2>
                <p className="text-xs text-slate-300 wrap-safe">
                  {pickUi(uiLang, {
                    ku: 'تاقیکردنەوەی دیاریکردنی ئاستی سەرەتا بکە بۆ دۆزینەوەی ئاستی ڕاستەقینەت یان لە قۆناغی ١ دەست پێ بکە.',
                    badini: 'ئەزموونا دیارکرنا ئاستی ئەنجام بدە یان ژ قۆناغا ١ دەستپێبکە.',
                    ar: 'أجرِ اختبار تحديد المستوى الأولي عبر الميكروفون أو ابدأ مباشرة من المرحلة ١.',
                    en: 'Take our microphone Placement Test to find your starting CEFR level or start from Stage 1.',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsPlacementOpen(true)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFD100] text-[#0B132B] text-xs font-black cursor-pointer"
              >
                {pickUi(uiLang, { ku: 'تاقیکردنەوەی ئاست', badini: 'ئەزموونا ئاستی', ar: 'ابدأ اختبار المستوى', en: 'Take Placement Test' })}
              </button>
              <button
                type="button"
                onClick={() => setPlacementBannerDismissed(true)}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-white/10 text-xs font-bold cursor-pointer"
              >
                {pickUi(uiLang, { ku: 'سەرەتا A1', badini: 'دەستپێک A1', ar: 'البدء من A1', en: 'Start A1' })}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'home' && (
          <HomeHubView
            uiLang={uiLang}
            targetLang={targetLang}
            selectedVoice={selectedVoice}
            currentCefr={currentCefr}
            unlockedStage={unlockedStage}
            dailyCompletedCount={dailyCompletedCount}
            dailyGoalTarget={dailyGoalTarget}
            weeklyChallengeProgress={weeklyChallengeProgress}
            streakDays={streakDays}
            coins={coins}
            onSelectTab={setActiveTab}
            onToggleUiLang={setUiLang}
            onSelectTargetLang={setTargetLang}
            onOpenPlacementTest={() => setIsPlacementOpen(true)}
            onOpenCertificate={() => setIsCertificateOpen(true)}
            onOpenBookmarks={() => setIsBookmarksOpen(true)}
            onInspectWord={handleInspectWord}
          />
        )}

        {activeTab === 'roadmap' && (
          <DuolingoPathwayHub
            uiLang={uiLang}
            targetLang={targetLang}
            selectedVoice={selectedVoice}
            voiceSpeed={voiceSpeed}
            unlockedStage={unlockedStage}
            completedScores={completedStageScores}
            onCompleteStage={handleStageComplete}
            onOpenPlacementTest={() => setIsPlacementOpen(true)}
          />
        )}

        {activeTab === 'pronunciation' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 max-w-xl mx-auto p-1.5 rounded-2xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setSpeechSubView('exam')}
                className={`min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer ${
                  speechSubView === 'exam'
                    ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Mic className="w-4 h-4 shrink-0" />
                <span>{pickUi(uiLang, { ku: 'تاقیکردنەوەی دەنگ', badini: 'ئەزموونا دەنگی', ar: 'اختبار النطق', en: 'Voice Exam' })}</span>
              </button>
              <button
                type="button"
                onClick={() => setSpeechSubView('coach')}
                className={`min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer ${
                  speechSubView === 'coach'
                    ? 'bg-[#009739] text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>{pickUi(uiLang, { ku: 'ڕاهێنەری بێژەکردن', badini: 'راهێنەرێ گۆتنێ', ar: 'مخارج الحروف', en: 'Speech Coach' })}</span>
              </button>
            </div>

            {speechSubView === 'exam' ? (
              <VoiceAssessmentTab
                uiLang={uiLang}
                targetLang={targetLang}
                selectedVoice={selectedVoice}
                voiceSpeed={voiceSpeed}
                unlockedStage={unlockedStage}
                voiceHistory={voiceHistory}
                onAssessmentCompleted={handleVoiceExamCompleted}
                onToggleBookmark={handleToggleBookmark}
                bookmarks={bookmarks}
                onOpenPlacementTest={() => setIsPlacementOpen(true)}
              />
            ) : (
              <PronunciationTab
                uiLang={uiLang}
                targetLang={targetLang}
                selectedVoice={selectedVoice}
              />
            )}
          </div>
        )}

        {activeTab === 'assessment' && (
          <VoiceAssessmentTab
            uiLang={uiLang}
            targetLang={targetLang}
            selectedVoice={selectedVoice}
            voiceSpeed={voiceSpeed}
            unlockedStage={unlockedStage}
            voiceHistory={voiceHistory}
            onAssessmentCompleted={handleVoiceExamCompleted}
            onToggleBookmark={handleToggleBookmark}
            bookmarks={bookmarks}
            onOpenPlacementTest={() => setIsPlacementOpen(true)}
          />
        )}

        {activeTab === 'conversation' && (
          <ConversationTab
            uiLang={uiLang}
            targetLang={targetLang}
            selectedVoice={selectedVoice}
            currentCefr={currentCefr}
            unlockedScenarios={unlockedScenarios}
          />
        )}

        {activeTab === 'stories' && (
          <StoriesAndDictionaryHub
            uiLang={uiLang}
            targetLang={targetLang}
            selectedVoice={selectedVoice}
            completedStories={completedStories}
            initialSubTab="stories"
            onCompleteStory={handleCompleteStory}
            dictFavourites={dictFavourites}
            onToggleDictFavourite={handleToggleDictFavourite}
            recentDictSearches={recentDictSearches}
            onRecordDictSearch={handleRecordDictSearch}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onAddToMistakeDeck={handleAddToMistakeDeck}
            onInspectWord={handleInspectWord}
          />
        )}

        {activeTab === 'dictionary' && (
          <StoriesAndDictionaryHub
            uiLang={uiLang}
            targetLang={targetLang}
            selectedVoice={selectedVoice}
            completedStories={completedStories}
            initialSubTab="dictionary"
            onCompleteStory={handleCompleteStory}
            dictFavourites={dictFavourites}
            onToggleDictFavourite={handleToggleDictFavourite}
            recentDictSearches={recentDictSearches}
            onRecordDictSearch={handleRecordDictSearch}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onAddToMistakeDeck={handleAddToMistakeDeck}
            onInspectWord={handleInspectWord}
          />
        )}

        {activeTab === 'translator' && (
          <RealtimeTranslatorModal
            isOpen={true}
            embedded={true}
            uiLang={uiLang}
            defaultTargetLang={targetLang}
            selectedVoice={selectedVoice}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            translatorFavourites={translatorFavourites}
            onToggleTranslatorFavourite={handleToggleTranslatorFavourite}
            translatorHistory={translatorHistory}
            onSaveTranslatorHistory={handleSaveTranslatorHistory}
            onDeleteTranslatorHistory={handleDeleteTranslatorHistory}
            onInspectWord={handleInspectWord}
          />
        )}

        {activeTab === 'games' && (
          <GamesAndKidsHub
            uiLang={uiLang}
            targetLang={targetLang}
            selectedVoice={selectedVoice}
            currentUser={currentUser}
            personalBests={personalBests}
            kidsProgress={kidsProgress}
            seenChallengeIds={seenChallengeIds}
            initialRaceInviteCode={initialRaceInviteCode}
            onClearInitialRaceInvite={() => {
              setInitialRaceInviteCode(null);
              try {
                const url = new URL(window.location.href);
                url.searchParams.delete('race');
                window.history.replaceState({}, '', url.toString());
              } catch {}
            }}
            onAwardIdempotent={async (claimId, coinsAmount, xpAmount, source) => {
              const res = await awardIdempotentReward(claimId, coinsAmount, xpAmount, source);
              return res.awarded;
            }}
            onSaveChallengeHistory={handleSaveChallengeHistory}
            onUpdatePersonalBests={handleUpdatePersonalBests}
            onUpdateKidsProgress={handleUpdateKidsProgress}
            onAddToMistakeDeck={handleAddToMistakeDeck}
            onMarkSeenChallengeIds={handleMarkSeenChallengeIds}
          />
        )}

        {activeTab === 'ielts' && (
          <IeltsCoachHub
            uiLang={uiLang}
            selectedVoice={selectedVoice}
            ieltsState={ieltsState}
            sessions={ieltsSessions}
            onUpdateState={async (patch) => {
              const uid = currentUser?.uid;
              const nextState: IeltsUserState = {
                ...ieltsState,
                ...patch,
                uid: uid || ieltsState.uid,
                updatedAt: new Date().toISOString(),
              };
              setIeltsState(nextState);
              if (uid && !currentUser?.isAnonymous) {
                await saveIeltsStateToCloud(uid, patch);
              }
            }}
            onSaveSession={async (session) => {
              const uid = currentUser?.uid;
              const full: IeltsSessionRecord = { ...session, userId: uid || '' };
              setIeltsSessions((prev) => [full, ...prev].slice(0, 40));

              const nextCounts = {
                ...ieltsState.mockCounts,
                [session.skill]: (ieltsState.mockCounts[session.skill] || 0) + 1,
              };
              const nextBandsBase = {
                ...ieltsState.estimatedBands,
                [session.skill]: session.bandEstimate,
              };
              const nextOverall = computeOverallBand(
                nextBandsBase.listening,
                nextBandsBase.reading,
                nextBandsBase.writing,
                nextBandsBase.speaking
              );
              const nextBands = { ...nextBandsBase, overall: nextOverall };
              const nextState: IeltsUserState = {
                ...ieltsState,
                uid: uid || ieltsState.uid,
                mockCounts: nextCounts,
                estimatedBands: nextBands,
                updatedAt: new Date().toISOString(),
              };
              setIeltsState(nextState);

              if (uid && !currentUser?.isAnonymous) {
                await Promise.all([
                  saveIeltsSessionToCloud(session),
                  saveIeltsStateToCloud(uid, {
                    mockCounts: nextCounts,
                    estimatedBands: nextBands,
                  }),
                ]);
              }
            }}
          />
        )}

        {activeTab === 'daily' && (
          <DailyChallengeTab
            uiLang={uiLang}
            targetLang={targetLang}
            selectedVoice={selectedVoice}
            streakDays={streakDays}
            dailyGoalTarget={dailyGoalTarget}
            dailyCompletedCount={dailyCompletedCount}
            weeklyChallengeProgress={weeklyChallengeProgress}
            dailyReminder={dailyReminder}
            onUpdateReminder={setDailyReminder}
            mistakeDeck={mistakeDeck}
            onReviewFlashcard={handleReviewFlashcard}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onAwardIdempotent={async (claimId, coinsAmount, xpAmount, source) => {
              const res = await awardIdempotentReward(claimId, coinsAmount, xpAmount, source);
              return res.awarded;
            }}
            onInspectWord={handleInspectWord}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsDashboard
            uiLang={uiLang}
            targetLang={targetLang}
            voiceHistory={voiceHistory}
            currentCefr={currentCefr}
            streakDays={streakDays}
            leagueXp={leagueXp}
            totalXp={totalXp}
            bookmarks={bookmarks}
            currentUser={currentUser}
            friends={friends}
            personalBests={personalBests}
            challengeHistory={challengeHistory}
            onAddFriendUid={(uid) => setFriends((prev) => Array.from(new Set([...prev, uid])))}
            onClearHistory={() => setVoiceHistory([])}
          />
        )}

        {activeTab === 'library' && (
          <PhrasesLibraryTab
            uiLang={uiLang}
            targetLang={targetLang}
            selectedVoice={selectedVoice}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {activeTab === 'store' && (
          <InAppStoreModal
            isOpen={true}
            embedded={true}
            uiLang={uiLang}
            coins={coins}
            streakFreezes={streakFreezes}
            unlockedScenarios={unlockedScenarios}
            onBuyItem={handleBuyStoreItem}
          />
        )}

        {activeTab === 'settings' && (
          <AudioSettingsModal
            isOpen={true}
            embedded={true}
            uiLang={uiLang}
            onToggleUiLang={setUiLang}
            targetLang={targetLang}
            onSelectTargetLang={setTargetLang}
            themeMode={themeMode}
            onToggleTheme={() => setThemeMode((m) => (m === 'dark' ? 'light' : 'dark'))}
            voiceSpeed={voiceSpeed}
            onSetVoiceSpeed={(s) => {
              setVoiceSpeed(s);
              writeLS('ziman_saz_speed', s);
            }}
            selectedVoice={selectedVoice}
            onSelectVoice={(v) => {
              setSelectedVoice(v);
              writeLS('ziman_saz_voice', v);
            }}
            fontSize={fontSize}
            onSetFontSize={(sz) => {
              setFontSize(sz);
              writeLS('ziman_saz_font_size', sz);
            }}
            dailyReminder={dailyReminder}
            onUpdateReminder={setDailyReminder}
            onOpenCertificate={() => setIsCertificateOpen(true)}
            onOpenBookmarks={() => setIsBookmarksOpen(true)}
            currentUser={currentUser}
            onSignOut={handleSignOut}
          />
        )}
        </AppErrorBoundary>
      </main>

      {/* Clean Branded Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B132B] pt-5 pb-24 sm:pb-20 text-xs text-slate-600 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <KuVoiceLogo size="xs" showText={true} glow={false} theme={themeMode} />
          </div>
          <p className="text-center wrap-safe">
            {pickUi(uiLang, {
              ku: 'تاقیگەی فێربوونی ١٥ زمان و دەنگی هێواش — ئەنجامەکان تەنها نمرەی مەشقن.',
              badini: 'تاقیگەها فێربوونا ١٥ زمانان و دەنگێ هێدی — ئەنجام تەنها بۆ مەشقێ نە.',
              ar: 'منصة تعلم ١٥ لغة والنطق البطيء — النتائج للتدريب والممارسة فقط.',
              en: '15-Language Voice & Practice Platform — Practice scores only.',
            })}
          </p>
        </div>
      </footer>

      {/* Fixed Bottom Navigation Bar */}
      <BottomNavBar
        uiLang={uiLang}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
      />

      {/* Full-Screen Overlays / Modals */}
      <RealtimeTranslatorModal
        isOpen={isTranslatorOpen}
        onClose={() => setIsTranslatorOpen(false)}
        uiLang={uiLang}
        defaultTargetLang={targetLang}
        selectedVoice={selectedVoice}
        bookmarks={bookmarks}
        onToggleBookmark={handleToggleBookmark}
        translatorFavourites={translatorFavourites}
        onToggleTranslatorFavourite={handleToggleTranslatorFavourite}
        translatorHistory={translatorHistory}
        onSaveTranslatorHistory={handleSaveTranslatorHistory}
        onDeleteTranslatorHistory={handleDeleteTranslatorHistory}
        onInspectWord={handleInspectWord}
      />

      <DictionaryEntryModal
        entry={inspectedDictEntry}
        onClose={() => setInspectedDictEntry(null)}
        uiLang={uiLang}
        targetLang={targetLang}
        selectedVoice={selectedVoice}
        isFavourite={inspectedDictEntry ? dictFavourites.includes(inspectedDictEntry.id) : false}
        onToggleFavourite={handleToggleDictFavourite}
        bookmarks={bookmarks}
        onToggleBookmark={handleToggleBookmark}
        onAddToMistakeDeck={handleAddToMistakeDeck}
      />

      <CertificateModal
        isOpen={isCertificateOpen}
        onClose={() => setIsCertificateOpen(false)}
        uiLang={uiLang}
        targetLang={targetLang}
        unlockedStage={unlockedStage}
        completedStageScores={completedStageScores}
        currentCefr={currentCefr}
        placementCompleted={placementCompleted}
        placementCefr={placementCefr}
        studentName={currentUser?.displayName || ''}
      />

      <BookmarksModal
        isOpen={isBookmarksOpen}
        onClose={() => setIsBookmarksOpen(false)}
        uiLang={uiLang}
        bookmarks={bookmarks}
        selectedVoice={selectedVoice}
        onRemoveBookmark={(id) =>
          setBookmarks((prev) => prev.filter((b) => b.id !== id))
        }
        onClearAll={() => setBookmarks([])}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        uiLang={uiLang}
        targetLang={targetLang}
        onUserAuthenticated={(user) => {
          setCurrentUser(user);
        }}
      />

      <PlacementTestModal
        isOpen={isPlacementOpen}
        onClose={() => setIsPlacementOpen(false)}
        uiLang={uiLang}
        targetLang={targetLang}
        selectedVoice={selectedVoice}
        onCompletePlacement={(cefr, stage) => {
          setPlacementCefr(cefr);
          setCurrentCefr(cefr);
          setUnlockedStage((prev) => Math.max(prev, stage));
          setPlacementCompleted(true);
          setPlacementBannerDismissed(true);
        }}
      />
    </div>
  );
}
