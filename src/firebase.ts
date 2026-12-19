import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signOut,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  getAdditionalUserInfo,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  doc,
  setDoc,
  getDoc,
  getDocFromServer,
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  limit,
  runTransaction,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  VoiceHistoryItem,
  LeaderboardEntry,
  FriendRace,
  SpacedFlashcardItem,
  SavedBookmark,
  TargetLanguage,
  UILanguage,
  ThemeMode,
  PersonalBests,
  KidsProgressState,
  ChallengeHistoryEntry,
  TranslatorHistoryEntry,
  IeltsUserState,
  IeltsSessionRecord,
} from './types';
import { normalizeTargetLanguage } from './data/languages';

export const firebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(firebaseApp);

function initDb() {
  const databaseId = firebaseConfig.firestoreDatabaseId || undefined;
  try {
    return initializeFirestore(
      firebaseApp,
      {
        experimentalForceLongPolling: true,
        experimentalLongPollingOptions: { timeoutSeconds: 15 },
      },
      databaseId
    );
  } catch {
    return databaseId ? getFirestore(firebaseApp, databaseId) : getFirestore(firebaseApp);
  }
}

export const db = initDb();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase connection check: Client appears offline.');
    }
    return false;
  }
}

testFirestoreConnection().catch(() => {});

export function generateFriendCode(uid: string): string {
  const clean = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const suffix = clean.slice(0, 6).padEnd(6, 'Z');
  return `ZS-${suffix}`;
}

export function generateRaceInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'RC-';
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function sanitizeFirestoreId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return cleaned || `id_${Date.now()}`;
}

export function initializeUserAuth(
  onUser: (user: FirebaseUser | null) => void
): () => void {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    onUser(user);
  });
  return unsubscribe;
}

export const DEFAULT_PERSONAL_BESTS: PersonalBests = {
  quickChallengeBest: 0,
  wordRaceBest: 0,
  memoryBestMoves: 0,
  challengesCompleted: 0,
  storiesCompleted: 0,
};

export const DEFAULT_KIDS_PROGRESS: KidsProgressState = {
  stars: 0,
  completedLessons: [],
  tracedLetters: [],
  countingSolved: 0,
  sortingSolved: 0,
  matchingSolved: 0,
};

export interface CloudUserProgress {
  uid: string;
  email?: string;
  displayName?: string;
  photoURL?: string;
  friendCode?: string;
  targetLanguage: TargetLanguage;
  uiLanguage: UILanguage;
  themeMode?: ThemeMode;
  highestCefrLevel: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  placementCefr?: string;
  unlockedStage: number;
  completedStageScores: Record<number, number>;
  completedStages?: number[];
  totalAttempts: number;
  averageScore: number;
  coins: number;
  streakDays: number;
  lastActiveDate?: string;
  dailyGoalTarget?: number;
  dailyCompletedCount?: number;
  dailyCompletedDate?: string;
  leagueXp: number;
  totalXp?: number;
  crowns: number;
  streakFreezes: number;
  hintsCount: number;
  placementCompleted: boolean;
  completedStories: string[];
  unlockedScenarios: string[];
  friends: string[];
  mistakeDeck: SpacedFlashcardItem[];
  bookmarks: SavedBookmark[];
  weeklyChallengeProgress: number;
  personalBests?: PersonalBests;
  kidsProgress?: KidsProgressState;
  recentDictSearches?: string[];
  dictFavourites?: string[];
  translatorFavourites?: string[];
  seenChallengeIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export async function loadUserProgressFromCloud(
  uid: string
): Promise<CloudUserProgress | null> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return null;
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data() as CloudUserProgress;
    if (data.targetLanguage) {
      data.targetLanguage = normalizeTargetLanguage(data.targetLanguage);
    }
    return data;
  } catch (err) {
    console.warn('Could not load cloud user profile:', err, path);
    return null;
  }
}

export async function saveUserProgressToCloud(
  uid: string,
  progress: Partial<CloudUserProgress>
): Promise<boolean> {
  if (!auth.currentUser || auth.currentUser.uid !== uid) return false;
  const path = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    const existingSnap = await getDoc(userRef);
    const nowIso = new Date().toISOString();

    const existingData = existingSnap.exists() ? (existingSnap.data() as CloudUserProgress) : null;
    const existingCreatedAt = existingData?.createdAt || nowIso;

    const mergedPersonalBests: PersonalBests = {
      quickChallengeBest: Math.max(
        0,
        progress.personalBests?.quickChallengeBest ?? existingData?.personalBests?.quickChallengeBest ?? 0
      ),
      wordRaceBest: Math.max(
        0,
        progress.personalBests?.wordRaceBest ?? existingData?.personalBests?.wordRaceBest ?? 0
      ),
      memoryBestMoves: Math.max(
        0,
        progress.personalBests?.memoryBestMoves ?? existingData?.personalBests?.memoryBestMoves ?? 0
      ),
      challengesCompleted: Math.max(
        0,
        progress.personalBests?.challengesCompleted ?? existingData?.personalBests?.challengesCompleted ?? 0
      ),
      storiesCompleted: Math.max(
        0,
        progress.personalBests?.storiesCompleted ?? existingData?.personalBests?.storiesCompleted ?? 0
      ),
    };

    const mergedKids: KidsProgressState = {
      stars: Math.max(0, progress.kidsProgress?.stars ?? existingData?.kidsProgress?.stars ?? 0),
      completedLessons: (
        progress.kidsProgress?.completedLessons ??
        existingData?.kidsProgress?.completedLessons ??
        []
      ).slice(0, 100),
      tracedLetters: (
        progress.kidsProgress?.tracedLetters ??
        existingData?.kidsProgress?.tracedLetters ??
        []
      ).slice(0, 100),
      countingSolved: Math.max(
        0,
        progress.kidsProgress?.countingSolved ?? existingData?.kidsProgress?.countingSolved ?? 0
      ),
      sortingSolved: Math.max(
        0,
        progress.kidsProgress?.sortingSolved ?? existingData?.kidsProgress?.sortingSolved ?? 0
      ),
      matchingSolved: Math.max(
        0,
        progress.kidsProgress?.matchingSolved ?? existingData?.kidsProgress?.matchingSolved ?? 0
      ),
    };

    const payload: Record<string, any> = {
      uid,
      friendCode: progress.friendCode || existingData?.friendCode || generateFriendCode(uid),
      targetLanguage: normalizeTargetLanguage(progress.targetLanguage || existingData?.targetLanguage || 'en'),
      uiLanguage: progress.uiLanguage || existingData?.uiLanguage || 'ku',
      themeMode: progress.themeMode || existingData?.themeMode || 'dark',
      highestCefrLevel: progress.highestCefrLevel || 'A1',
      placementCefr: progress.placementCefr || existingData?.placementCefr || 'A1',
      unlockedStage: Math.max(1, Math.min(1000, progress.unlockedStage || 1)),
      completedStageScores: progress.completedStageScores || {},
      completedStages: (progress.completedStages || []).slice(0, 1000),
      totalAttempts: Math.max(0, progress.totalAttempts || 0),
      averageScore: Math.max(0, Math.min(100, progress.averageScore || 0)),
      coins: Math.max(0, progress.coins || 0),
      streakDays: Math.max(0, progress.streakDays || 0),
      dailyGoalTarget: Math.max(1, Math.min(100, progress.dailyGoalTarget || 3)),
      dailyCompletedCount: Math.max(0, progress.dailyCompletedCount || 0),
      leagueXp: Math.max(0, progress.leagueXp || 0),
      totalXp: Math.max(0, progress.totalXp ?? progress.leagueXp ?? 0),
      crowns: Math.max(0, progress.crowns || 0),
      streakFreezes: Math.max(0, progress.streakFreezes || 0),
      hintsCount: Math.max(0, progress.hintsCount || 0),
      placementCompleted: Boolean(progress.placementCompleted),
      completedStories: (progress.completedStories || []).slice(0, 500),
      unlockedScenarios: (progress.unlockedScenarios || []).slice(0, 100),
      friends: (progress.friends || []).slice(0, 200),
      mistakeDeck: (progress.mistakeDeck || []).slice(0, 150),
      bookmarks: (progress.bookmarks || []).slice(0, 300),
      weeklyChallengeProgress: Math.max(0, Math.min(7, progress.weeklyChallengeProgress || 0)),
      personalBests: mergedPersonalBests,
      kidsProgress: mergedKids,
      recentDictSearches: (progress.recentDictSearches || []).slice(0, 25),
      dictFavourites: (progress.dictFavourites || []).slice(0, 300),
      translatorFavourites: (progress.translatorFavourites || []).slice(0, 200),
      seenChallengeIds: (progress.seenChallengeIds || []).slice(0, 500),
      createdAt: existingCreatedAt,
      updatedAt: nowIso,
    };

    if (progress.displayName) payload.displayName = progress.displayName.slice(0, 128);
    if (progress.email) payload.email = progress.email.slice(0, 128);
    if (progress.photoURL) payload.photoURL = progress.photoURL.slice(0, 512);
    if (progress.lastActiveDate) payload.lastActiveDate = progress.lastActiveDate.slice(0, 32);
    if (progress.dailyCompletedDate) payload.dailyCompletedDate = progress.dailyCompletedDate.slice(0, 32);

    await setDoc(userRef, payload, { merge: false });
    return true;
  } catch (err) {
    console.warn('Cloud progress sync warning:', err, path);
    return false;
  }
}

/**
 * Atomic, idempotent server-database reward claim using Firestore transactions.
 * Re-submitting the same `claimId` (pressing Check twice, reloading, backing out)
 * detects the immutable doc at `users/{uid}/reward_claims/{claimId}` and grants 0 extra coins/XP.
 */
export async function claimIdempotentReward(params: {
  claimId: string;
  source: string;
  coinsAwarded: number;
  xpAwarded: number;
}): Promise<{
  awarded: boolean;
  alreadyClaimed: boolean;
  coinsAdded: number;
  xpAdded: number;
  newCoins?: number;
  newLeagueXp?: number;
  newTotalXp?: number;
}> {
  const uid = auth.currentUser?.uid;
  const safeClaimId = sanitizeFirestoreId(params.claimId);
  const safeCoins = Math.max(0, Math.min(500, Math.round(params.coinsAwarded)));
  const safeXp = Math.max(0, Math.min(1000, Math.round(params.xpAwarded)));

  if (!uid || auth.currentUser?.isAnonymous) {
    return { awarded: false, alreadyClaimed: false, coinsAdded: 0, xpAdded: 0 };
  }
  if (safeCoins === 0 && safeXp === 0) {
    return { awarded: false, alreadyClaimed: false, coinsAdded: 0, xpAdded: 0 };
  }

  const claimRef = doc(db, 'users', uid, 'reward_claims', safeClaimId);
  const userRef = doc(db, 'users', uid);

  try {
    const result = await runTransaction(db, async (tx) => {
      const claimSnap = await tx.get(claimRef);
      if (claimSnap.exists()) {
        return {
          awarded: false,
          alreadyClaimed: true,
          coinsAdded: 0,
          xpAdded: 0,
        };
      }

      const userSnap = await tx.get(userRef);
      const nowIso = new Date().toISOString();

      tx.set(claimRef, {
        claimId: safeClaimId,
        userId: uid,
        source: params.source.slice(0, 64),
        coinsAwarded: safeCoins,
        xpAwarded: safeXp,
        createdAt: nowIso,
      });

      let newCoins = safeCoins;
      let newLeagueXp = safeXp;
      let newTotalXp = safeXp;

      if (userSnap.exists()) {
        const data = userSnap.data() as CloudUserProgress;
        newCoins = Math.max(0, (data.coins || 0) + safeCoins);
        newLeagueXp = Math.max(0, (data.leagueXp || 0) + safeXp);
        newTotalXp = Math.max(0, (data.totalXp ?? data.leagueXp ?? 0) + safeXp);
        tx.update(userRef, {
          coins: newCoins,
          leagueXp: newLeagueXp,
          totalXp: newTotalXp,
          updatedAt: nowIso,
        });
      }

      return {
        awarded: true,
        alreadyClaimed: false,
        coinsAdded: safeCoins,
        xpAdded: safeXp,
        newCoins,
        newLeagueXp,
        newTotalXp,
      };
    });

    return result;
  } catch (err) {
    console.warn('Idempotent reward claim note:', err);
    return { awarded: false, alreadyClaimed: false, coinsAdded: 0, xpAdded: 0 };
  }
}

export async function loadClaimedRewardIds(): Promise<Set<string>> {
  const uid = auth.currentUser?.uid;
  if (!uid || auth.currentUser?.isAnonymous) return new Set();
  try {
    const q = query(collection(db, 'users', uid, 'reward_claims'), limit(400));
    const snap = await getDocs(q);
    const set = new Set<string>();
    snap.forEach((d) => set.add(d.id));
    return set;
  } catch {
    return new Set();
  }
}

export async function saveChallengeHistoryEntry(
  entry: Omit<ChallengeHistoryEntry, 'userId'>
): Promise<boolean> {
  const uid = auth.currentUser?.uid;
  if (!uid || auth.currentUser?.isAnonymous) return false;
  const safeId = sanitizeFirestoreId(entry.id);
  const path = `users/${uid}/challenge_history/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'challenge_history', safeId), {
      ...entry,
      id: safeId,
      userId: uid,
      mode: entry.mode.slice(0, 64),
      score: Math.max(0, Math.min(100000, Math.round(entry.score))),
      correctCount: Math.max(0, Math.round(entry.correctCount)),
      totalQuestions: Math.max(0, Math.round(entry.totalQuestions)),
      durationMs: Math.max(0, Math.min(3600000, Math.round(entry.durationMs))),
      coinsEarned: Math.max(0, Math.min(1000, Math.round(entry.coinsEarned))),
      xpEarned: Math.max(0, Math.min(2000, Math.round(entry.xpEarned))),
    });
    return true;
  } catch (err) {
    console.warn('Challenge history save note:', err, path);
    return false;
  }
}

export async function loadChallengeHistory(limitCount: number = 40): Promise<ChallengeHistoryEntry[]> {
  const uid = auth.currentUser?.uid;
  if (!uid || auth.currentUser?.isAnonymous) return [];
  try {
    const q = query(collection(db, 'users', uid, 'challenge_history'), limit(limitCount));
    const snap = await getDocs(q);
    const items: ChallengeHistoryEntry[] = [];
    snap.forEach((d) => items.push(d.data() as ChallengeHistoryEntry));
    return items.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  } catch {
    return [];
  }
}

export async function saveTranslatorHistoryEntry(
  entry: Omit<TranslatorHistoryEntry, 'userId'>
): Promise<boolean> {
  const uid = auth.currentUser?.uid;
  if (!uid || auth.currentUser?.isAnonymous) return false;
  const safeId = sanitizeFirestoreId(entry.id);
  const path = `users/${uid}/translator_history/${safeId}`;
  try {
    const payload: Record<string, any> = {
      id: safeId,
      userId: uid,
      sourceLang: String(entry.sourceLang || 'auto').slice(0, 16),
      targetLang: entry.targetLang,
      sourceText: entry.sourceText.slice(0, 2000),
      translatedText: entry.translatedText.slice(0, 2000),
      timestamp: entry.timestamp || Date.now(),
    };
    if (entry.phonetic) payload.phonetic = entry.phonetic.slice(0, 512);
    await setDoc(doc(db, 'users', uid, 'translator_history', safeId), payload);
    return true;
  } catch (err) {
    console.warn('Translator history save note:', err, path);
    return false;
  }
}

export async function loadTranslatorHistory(limitCount: number = 35): Promise<TranslatorHistoryEntry[]> {
  const uid = auth.currentUser?.uid;
  if (!uid || auth.currentUser?.isAnonymous) return [];
  try {
    const q = query(collection(db, 'users', uid, 'translator_history'), limit(limitCount));
    const snap = await getDocs(q);
    const items: TranslatorHistoryEntry[] = [];
    snap.forEach((d) => items.push(d.data() as TranslatorHistoryEntry));
    return items.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  } catch {
    return [];
  }
}

export async function deleteTranslatorHistoryEntry(entryId: string): Promise<boolean> {
  const uid = auth.currentUser?.uid;
  if (!uid || auth.currentUser?.isAnonymous) return false;
  try {
    await deleteDoc(doc(db, 'users', uid, 'translator_history', sanitizeFirestoreId(entryId)));
    return true;
  } catch {
    return false;
  }
}

export async function signInWithGoogle(
  targetLanguage: TargetLanguage = 'en',
  uiLanguage: UILanguage = 'ku'
): Promise<{ user: FirebaseUser | null; isNewUser?: boolean; error?: string }> {
  try {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    const additionalInfo = getAdditionalUserInfo(cred);
    const isNewUser = !!additionalInfo?.isNewUser;

    const existing = await loadUserProgressFromCloud(cred.user.uid);
    if (!existing) {
      await saveUserProgressToCloud(cred.user.uid, {
        email: cred.user.email || '',
        displayName: cred.user.displayName || cred.user.email?.split('@')[0] || 'Learner',
        photoURL: cred.user.photoURL || '',
        friendCode: generateFriendCode(cred.user.uid),
        targetLanguage,
        uiLanguage,
        highestCefrLevel: 'A1',
        placementCefr: 'A1',
        unlockedStage: 1,
        coins: 0,
        streakDays: 0,
        leagueXp: 0,
        totalXp: 0,
        crowns: 0,
        streakFreezes: 0,
        hintsCount: 0,
        dailyCompletedCount: 0,
        placementCompleted: false,
        personalBests: DEFAULT_PERSONAL_BESTS,
        kidsProgress: DEFAULT_KIDS_PROGRESS,
      });
    }

    return { user: cred.user, isNewUser };
  } catch (err: any) {
    return {
      user: null,
      error: err?.code || err?.message || 'auth/unknown-error',
    };
  }
}

export async function signInWithEmailPassword(
  email: string,
  password: string
): Promise<{ user: FirebaseUser | null; error?: string }> {
  const cleanEmail = email.trim();
  if (!cleanEmail) return { user: null, error: 'CUSTOM_EMPTY_EMAIL' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { user: null, error: 'auth/invalid-email' };
  }
  if (!password) return { user: null, error: 'CUSTOM_EMPTY_PASSWORD' };

  try {
    const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
    return { user: cred.user };
  } catch (err: any) {
    return {
      user: null,
      error: err?.code || 'auth/unknown-error',
    };
  }
}

export async function registerWithEmailPassword(
  displayName: string,
  email: string,
  password: string,
  targetLanguage: TargetLanguage = 'en',
  uiLanguage: UILanguage = 'ku'
): Promise<{ user: FirebaseUser | null; error?: string }> {
  const cleanName = displayName.trim();
  const cleanEmail = email.trim();
  if (!cleanName || cleanName.length < 2) return { user: null, error: 'CUSTOM_EMPTY_NAME' };
  if (!cleanEmail) return { user: null, error: 'CUSTOM_EMPTY_EMAIL' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { user: null, error: 'auth/invalid-email' };
  }
  if (!password || password.length < 6) return { user: null, error: 'auth/weak-password' };

  try {
    const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    await updateProfile(cred.user, { displayName: cleanName.slice(0, 64) });
    await saveUserProgressToCloud(cred.user.uid, {
      email: cleanEmail,
      displayName: cleanName.slice(0, 64),
      photoURL: '',
      friendCode: generateFriendCode(cred.user.uid),
      targetLanguage,
      uiLanguage,
      highestCefrLevel: 'A1',
      placementCefr: 'A1',
      unlockedStage: 1,
      coins: 0,
      streakDays: 0,
      leagueXp: 0,
      totalXp: 0,
      crowns: 0,
      streakFreezes: 0,
      hintsCount: 0,
      dailyCompletedCount: 0,
      placementCompleted: false,
      personalBests: DEFAULT_PERSONAL_BESTS,
      kidsProgress: DEFAULT_KIDS_PROGRESS,
    });
    return { user: cred.user };
  } catch (err: any) {
    return {
      user: null,
      error: err?.code || 'auth/unknown-error',
    };
  }
}

export async function resetPasswordWithEmail(
  email: string
): Promise<{ ok: boolean; error?: string }> {
  const cleanEmail = email.trim();
  if (!cleanEmail) return { ok: false, error: 'CUSTOM_EMPTY_EMAIL' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'auth/invalid-email' };
  }
  try {
    await sendPasswordResetEmail(auth, cleanEmail);
    return { ok: true };
  } catch (err: any) {
    return { ok: false, error: err?.code || 'auth/unknown-error' };
  }
}

export async function updateUserDisplayName(displayName: string): Promise<boolean> {
  try {
    if (!auth.currentUser || !displayName.trim()) return false;
    await updateProfile(auth.currentUser, { displayName: displayName.trim().slice(0, 64) });
    return true;
  } catch {
    return false;
  }
}

export async function logoutAppUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (err) {
    console.warn('Sign out warning:', err);
  }
}

export function translateFirebaseAuthError(code: string, uiLang: UILanguage): string {
  const isAr = uiLang === 'ar';
  const isBadini = uiLang === 'badini';
  const isKu = uiLang === 'ku';

  switch (code) {
    case 'CUSTOM_EMPTY_NAME':
      return isAr
        ? 'يرجى إدخال اسمك الكامل (حرفان على الأقل).'
        : isBadini
        ? 'هیڤیە ناڤێ خۆ بنڤیسە (هەرە کێم دوو پیت).'
        : isKu
        ? 'تکایە ناوی خۆت بنووسە (لانیکەم دوو پیت).'
        : 'Please enter your name (at least 2 characters).';
    case 'CUSTOM_EMPTY_EMAIL':
      return isAr
        ? 'يرجى إدخال البريد الإلكتروني.'
        : isBadini
        ? 'هیڤیە ئیمێلێ خۆ بنڤیسە.'
        : isKu
        ? 'تکایە ئیمەیڵەکەت بنووسە.'
        : 'Please enter your email address.';
    case 'CUSTOM_EMPTY_PASSWORD':
      return isAr
        ? 'يرجى إدخال كلمة المرور.'
        : isBadini
        ? 'هیڤیە پەیڤا نهێنی بنڤیسە.'
        : isKu
        ? 'تکایە وشەی نهێنی بنووسە.'
        : 'Please enter your password.';
    case 'auth/invalid-email':
      return isAr
        ? 'صيغة البريد الإلكتروني غير صحيحة.'
        : isBadini
        ? 'شێوازێ ئیمێلی دروست نینە.'
        : isKu
        ? 'شێوازی ئیمەیڵەکە دروست نییە.'
        : 'Please enter a valid email address.';
    case 'auth/weak-password':
      return isAr
        ? 'يجب أن تتكون كلمة المرور من ٦ أحرف على الأقل.'
        : isBadini
        ? 'پێدڤیە پەیڤا نهێنی هەرە کێم ٦ پیت بن.'
        : isKu
        ? 'وشەی نهێنی دەبێت لانیکەم ٦ پیت بێت.'
        : 'Password must be at least 6 characters long.';
    case 'auth/email-already-in-use':
      return isAr
        ? 'هذا البريد الإلكتروني مسجل مسبقاً. يرجى تسجيل الدخول بدلاً من ذلك.'
        : isBadini
        ? 'ئەڤ ئیمێلە بەرێ هاتیە تۆمارکرن. بچۆ ژۆر.'
        : isKu
        ? 'ئەم ئیمەیڵە پێشتر تۆمار کراوە. تکایە بچۆ ژوورەوە.'
        : 'This email is already registered. Please sign in instead.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return isAr
        ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
        : isBadini
        ? 'ئیمێل یان پەیڤا نهێنی خەلەتە.'
        : isKu
        ? 'ئیمەیڵ یان وشەی نهێنی هەڵەیە.'
        : 'Incorrect email or password. Please check and try again.';
    case 'auth/too-many-requests':
      return isAr
        ? 'تمت محاولة الدخول عدة مرات. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.'
        : isBadini
        ? 'گەلەک جاران هاتیە تاقیکرن. کەمەکێ چاڤەڕێ بکە و دووبارە هەول بدە.'
        : isKu
        ? 'زۆر هەوڵدرا. تکایە کەمێک چاوەڕێ بکە و دووبارە هەوڵ بدەرەوە.'
        : 'Too many attempts. Please wait a moment and try again.';
    case 'auth/user-disabled':
      return isAr
        ? 'تم تعطيل هذا الحساب حالياً.'
        : isBadini
        ? 'ئەڤ هەژمارە نوکە هاتیە ڕاگرتن.'
        : isKu
        ? 'ئەم هەژمارە لە ئێستادا ناچالاک کراوە.'
        : 'This account has been disabled.';
    case 'auth/operation-not-allowed':
    case 'auth/admin-restricted-operation':
      return isAr
        ? 'تسجيل الدخول بالبريد غير مفعل حالياً، يرجى استخدام Google أو تفعيل مزود البريد في إعدادات المشروع.'
        : isBadini
        ? 'چوونا ژۆر ب ئیمێلی نوکە چالاک نینە، هیڤیە ب گووگڵی بچۆ ژۆر.'
        : isKu
        ? 'چوونەژوورەوە بە ئیمەیڵ لە ئێستادا چالاک نییە، تکایە هەژماری Google بەکاربهێنە.'
        : 'Email sign-in is not enabled yet. Please use Continue with Google.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return isAr
        ? 'تم إغلاق نافذة تسجيل الدخول عبر Google قبل إكمال العملية.'
        : isBadini
        ? 'پەنجەرا چوونا ژۆر یا گووگڵی هاتە گرتن بەری پڕۆسە ب دوماهی بهێت.'
        : isKu
        ? 'پەنجەرەی چوونە ژوورەوەی گووگڵ داخرا پێش تەواوبوونی پڕۆسەکە.'
        : 'Google sign-in window was closed before finishing.';
    case 'auth/popup-blocked':
      return isAr
        ? 'قام المتصفح بحظر نافذة Google المنبثقة. يرجى السماح بالنوافذ المنبثقة ثم المحاولة.'
        : isBadini
        ? 'بڕاوزەرێ تە پەنجەرا گووگڵی بلۆک کر. هیڤیە رێکێ بدە پۆپ-ئەپان و دووبارە تاقی بکە.'
        : isKu
        ? 'وێبگەڕەکەت پەنجەرەی گووگڵی بلۆک کرد. تکایە ڕێگە بە Pop-ups بدە و هەوڵ بدەرەوە.'
        : 'Your browser blocked the sign-in window. Please allow popups and try again.';
    case 'auth/network-request-failed':
      return isAr
        ? 'تعذر الاتصال بالإنترنت. يرجى التحقق من الشبكة والمحاولة مجدداً.'
        : isBadini
        ? 'پەیوەندیا ئینتەرنێتێ نینە. هیڤیە پەیوەندیا خۆ بپشکنە و دووبارە هەول بدە.'
        : isKu
        ? 'پەیوەندی ئینتەرنێت نییە. تکایە ئینتەرنێتەکەت بپشکنە و دووبارە هەوڵ بدەرەوە.'
        : 'No internet connection. Please check your network and try again.';
    default:
      return isAr
        ? 'تعذر إتمام تسجيل الدخول حالياً. يرجى المحاولة مرة أخرى.'
        : isBadini
        ? 'نەشیا بچیتە ژۆر. هیڤیە دووبارە هەول بدە.'
        : isKu
        ? 'نەتوانرا بچیتە ژوورەوە. تکایە دووبارە هەوڵ بدەرەوە.'
        : 'Could not complete sign-in right now. Please try again.';
  }
}

// Immutable speaking attempt persistence (requires signed-in user)
export async function saveAttemptToFirestore(attempt: VoiceHistoryItem): Promise<boolean> {
  const uid = auth.currentUser?.uid;
  if (!uid) return false;
  const path = `speaking_attempts/${attempt.id}`;
  try {
    const docRef = doc(db, 'speaking_attempts', attempt.id);
    const payload = {
      id: attempt.id,
      userId: uid,
      stageId: typeof attempt.stageId === 'number' ? attempt.stageId : 1,
      stageLevel: attempt.stageLevel || 'A1',
      stageTitle: (attempt.stageTitle || '').slice(0, 200),
      language: attempt.language,
      overallScore: Math.max(0, Math.min(100, attempt.overallScore || 0)),
      cefrLevel: attempt.cefrLevel || 'A1',
      scores: attempt.scores || {},
      recognizedText: (attempt.recognizedText || '').slice(0, 3000),
      audioBase64:
        attempt.audioBase64 && attempt.audioBase64.length < 700000 ? attempt.audioBase64 : '',
      mimeType: attempt.mimeType || 'audio/webm',
      durationSeconds: Math.max(0, attempt.durationSeconds || 0),
      timestamp: attempt.timestamp || Date.now(),
      createdAt: new Date(attempt.timestamp || Date.now()).toISOString(),
    };
    await setDoc(docRef, payload);
    return true;
  } catch (err) {
    console.warn('Could not save attempt to Firestore:', err, path);
    return false;
  }
}

export async function loadAttemptsFromFirestore(limitCount: number = 30): Promise<VoiceHistoryItem[]> {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  const path = 'speaking_attempts';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      limit(limitCount)
    );
    const snapshot = await getDocs(q);
    const results: VoiceHistoryItem[] = [];
    snapshot.forEach((d) => {
      const data = d.data();
      results.push({
        id: data.id || d.id,
        stageId: data.stageId,
        stageLevel: data.stageLevel,
        stageTitle: data.stageTitle,
        language: data.language,
        overallScore: data.overallScore,
        cefrLevel: data.cefrLevel,
        scores: data.scores,
        recognizedText: data.recognizedText,
        audioBase64: data.audioBase64,
        mimeType: data.mimeType,
        durationSeconds: data.durationSeconds,
        timestamp: data.timestamp || Date.now(),
      });
    });
    return results.sort((a, b) => b.timestamp - a.timestamp);
  } catch (err) {
    console.warn('Could not load attempts from Firestore:', err);
    return [];
  }
}

export async function deleteAttemptFromFirestore(attemptId: string): Promise<boolean> {
  if (!auth.currentUser) return false;
  try {
    await deleteDoc(doc(db, 'speaking_attempts', attemptId));
    return true;
  } catch {
    return false;
  }
}

// Public Leaderboard & Real Friends League
export async function syncLeaderboardEntry(entry: {
  userId: string;
  displayName: string;
  weeklyXp: number;
  totalXp?: number;
  quickChallengeBest?: number;
  cefrLevel: string;
  avatar?: string;
  streakDays?: number;
  language?: TargetLanguage;
}): Promise<boolean> {
  if (!auth.currentUser || auth.currentUser.uid !== entry.userId) return false;
  try {
    const leaderDocRef = doc(db, 'leaderboard', entry.userId);
    await setDoc(
      leaderDocRef,
      {
        userId: entry.userId,
        displayName: (entry.displayName || 'Learner').slice(0, 60),
        weeklyXp: Math.max(0, entry.weeklyXp || 0),
        totalXp: Math.max(0, entry.totalXp ?? entry.weeklyXp ?? 0),
        quickChallengeBest: Math.max(0, entry.quickChallengeBest || 0),
        cefrLevel: entry.cefrLevel || 'A1',
        avatar: entry.avatar || 'ZS',
        streakDays: Math.max(0, entry.streakDays || 0),
        language: normalizeTargetLanguage(entry.language || 'en'),
        friendCode: generateFriendCode(entry.userId),
        updatedAt: new Date().toISOString(),
      },
      { merge: false }
    );
    return true;
  } catch (err) {
    console.warn('Leaderboard sync note:', err);
    return false;
  }
}

export async function fetchWeeklyLeaderboard(limitCount: number = 30): Promise<LeaderboardEntry[]> {
  if (!auth.currentUser) return [];
  try {
    const q = query(collection(db, 'leaderboard'), limit(limitCount));
    const snapshot = await getDocs(q);
    const entries: LeaderboardEntry[] = [];
    snapshot.forEach((d) => {
      entries.push(d.data() as LeaderboardEntry);
    });
    return entries.sort((a, b) => (b.weeklyXp || 0) - (a.weeklyXp || 0));
  } catch (err) {
    console.warn('Fetch leaderboard note:', err);
    return [];
  }
}

export async function findLearnerByFriendCode(friendCode: string): Promise<LeaderboardEntry | null> {
  if (!auth.currentUser) return null;
  const clean = friendCode.trim().toUpperCase();
  if (!clean) return null;
  try {
    const q = query(collection(db, 'leaderboard'), where('friendCode', '==', clean), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return snap.docs[0].data() as LeaderboardEntry;
  } catch {
    return null;
  }
}

// Real Friend Races (Seeded + Invite Code + Async Play + Rematch)
export async function createFriendRace(params: {
  creatorName: string;
  creatorScore: number;
  creatorTimeMs: number;
  targetLanguage: TargetLanguage;
  seed?: number;
  questionCount?: number;
  cefrLevel?: string;
  rematchOfId?: string;
}): Promise<FriendRace | null> {
  const uid = auth.currentUser?.uid;
  if (!uid) return null;
  const id = `race_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const inviteCode = generateRaceInviteCode();
  const seed = params.seed ?? Math.floor(100000 + Math.random() * 899999);
  const nowIso = new Date().toISOString();
  const race: FriendRace = {
    id,
    inviteCode,
    seed,
    questionCount: Math.max(3, Math.min(20, params.questionCount ?? 6)),
    cefrLevel: params.cefrLevel || 'ALL',
    creatorUid: uid,
    creatorFriendCode: generateFriendCode(uid),
    creatorName: params.creatorName.slice(0, 60) || 'Learner',
    creatorScore: Math.max(0, Math.min(1000, params.creatorScore)),
    creatorTimeMs: Math.max(100, Math.min(3600000, params.creatorTimeMs)),
    targetLanguage: params.targetLanguage,
    status: 'open',
    ...(params.rematchOfId ? { rematchOfId: params.rematchOfId.slice(0, 128) } : {}),
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  try {
    await setDoc(doc(db, 'friend_races', id), race);
    return race;
  } catch (err) {
    console.warn('Create race error:', err);
    return null;
  }
}

export async function findFriendRaceByInviteCode(code: string): Promise<FriendRace | null> {
  if (!auth.currentUser) return null;
  const clean = code.trim().toUpperCase();
  if (!clean) return null;
  try {
    const q = query(collection(db, 'friend_races'), where('inviteCode', '==', clean), limit(1));
    const snap = await getDocs(q);
    if (!snap.empty) {
      return snap.docs[0].data() as FriendRace;
    }
    // Fallback by direct race document id
    const byId = await getDoc(doc(db, 'friend_races', code.trim()));
    if (byId.exists()) return byId.data() as FriendRace;
    return null;
  } catch {
    return null;
  }
}

export async function fetchFriendRaces(limitCount: number = 30): Promise<FriendRace[]> {
  if (!auth.currentUser) return [];
  try {
    const q = query(collection(db, 'friend_races'), limit(limitCount));
    const snap = await getDocs(q);
    const list: FriendRace[] = [];
    snap.forEach((d) => list.push(d.data() as FriendRace));
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export async function completeFriendRace(
  race: FriendRace,
  challengerName: string,
  challengerScore: number,
  challengerTimeMs: number
): Promise<FriendRace | null> {
  const uid = auth.currentUser?.uid;
  if (!uid || race.status !== 'open' || race.creatorUid === uid) return null;
  const safeScore = Math.max(0, Math.min(1000, challengerScore));
  const safeTime = Math.max(100, Math.min(3600000, challengerTimeMs));
  const winnerUid =
    safeScore > race.creatorScore
      ? uid
      : safeScore < race.creatorScore
      ? race.creatorUid
      : safeTime <= race.creatorTimeMs
      ? uid
      : race.creatorUid;
  const updated: FriendRace = {
    ...race,
    challengerUid: uid,
    challengerName: challengerName.slice(0, 60) || 'Challenger',
    challengerScore: safeScore,
    challengerTimeMs: safeTime,
    status: 'finished',
    winnerUid,
    updatedAt: new Date().toISOString(),
  };
  try {
    await setDoc(doc(db, 'friend_races', race.id), updated);
    return updated;
  } catch (err) {
    console.warn('Complete race error:', err);
    return null;
  }
}

// ---------- IELTS COACH FIRESTORE PERSISTENCE (Starts at zero on fresh accounts) ----------

export function createDefaultIeltsState(uid: string): IeltsUserState {
  const nowIso = new Date().toISOString();
  return {
    uid,
    track: 'academic',
    targetBand: 7.0,
    testDate: '',
    dailyMinutes: 45,
    completedPlanDays: [],
    vocabProgress: [],
    estimatedBands: { listening: 0, reading: 0, writing: 0, speaking: 0, overall: 0 },
    mockCounts: { listening: 0, reading: 0, writing: 0, speaking: 0 },
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export async function loadIeltsStateFromCloud(uid: string): Promise<IeltsUserState | null> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || auth.currentUser.isAnonymous) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'ielts', 'state'));
    if (!snap.exists()) return null;
    return snap.data() as IeltsUserState;
  } catch (err) {
    console.warn('IELTS state load note:', err);
    return null;
  }
}

export async function saveIeltsStateToCloud(
  uid: string,
  state: Partial<IeltsUserState>
): Promise<boolean> {
  if (!auth.currentUser || auth.currentUser.uid !== uid || auth.currentUser.isAnonymous) return false;
  try {
    const ref = doc(db, 'users', uid, 'ielts', 'state');
    const existingSnap = await getDoc(ref);
    const nowIso = new Date().toISOString();
    const existingData = existingSnap.exists() ? (existingSnap.data() as IeltsUserState) : null;
    const base = existingData || createDefaultIeltsState(uid);

    const payload: IeltsUserState = {
      uid,
      track: state.track === 'general' ? 'general' : state.track === 'academic' ? 'academic' : base.track,
      targetBand: Math.max(4, Math.min(9, Number(state.targetBand ?? base.targetBand) || 7)),
      testDate: String(state.testDate ?? base.testDate ?? '').slice(0, 32),
      dailyMinutes: Math.max(15, Math.min(360, Math.round(Number(state.dailyMinutes ?? base.dailyMinutes) || 45))),
      completedPlanDays: (state.completedPlanDays ?? base.completedPlanDays ?? []).slice(0, 365),
      vocabProgress: (state.vocabProgress ?? base.vocabProgress ?? []).slice(0, 300),
      estimatedBands: state.estimatedBands ?? base.estimatedBands,
      mockCounts: state.mockCounts ?? base.mockCounts,
      createdAt: existingData?.createdAt || nowIso,
      updatedAt: nowIso,
    };

    await setDoc(ref, payload, { merge: false });
    return true;
  } catch (err) {
    console.warn('IELTS state save note:', err);
    return false;
  }
}

export async function loadIeltsSessionsFromCloud(limitCount: number = 40): Promise<IeltsSessionRecord[]> {
  const uid = auth.currentUser?.uid;
  if (!uid || auth.currentUser?.isAnonymous) return [];
  try {
    const q = query(collection(db, 'users', uid, 'ielts_sessions'), limit(limitCount));
    const snap = await getDocs(q);
    const items: IeltsSessionRecord[] = [];
    snap.forEach((d) => items.push(d.data() as IeltsSessionRecord));
    return items.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
  } catch (err) {
    console.warn('IELTS sessions load note:', err);
    return [];
  }
}

export async function saveIeltsSessionToCloud(
  session: Omit<IeltsSessionRecord, 'userId'>
): Promise<boolean> {
  const uid = auth.currentUser?.uid;
  if (!uid || auth.currentUser?.isAnonymous) return false;
  const safeId = sanitizeFirestoreId(session.id);
  try {
    const payload: Record<string, any> = {
      id: safeId,
      userId: uid,
      skill: session.skill,
      track: session.track,
      mockId: String(session.mockId || 'mock').slice(0, 128),
      title: String(session.title || 'IELTS Practice').slice(0, 200),
      bandEstimate: Math.max(0, Math.min(9, Number(session.bandEstimate) || 0)),
      durationSeconds: Math.max(0, Math.min(14400, Math.round(session.durationSeconds || 0))),
      timestamp: session.timestamp || Date.now(),
    };
    if (typeof session.rawScore === 'number') payload.rawScore = Math.max(0, Math.min(100, Math.round(session.rawScore)));
    if (typeof session.maxScore === 'number') payload.maxScore = Math.max(0, Math.min(100, Math.round(session.maxScore)));
    if (session.criteria) payload.criteria = session.criteria;
    if (session.promptText) payload.promptText = session.promptText.slice(0, 3000);
    if (session.userResponse) payload.userResponse = session.userResponse.slice(0, 8000);
    if (session.feedbackSummary) payload.feedbackSummary = session.feedbackSummary.slice(0, 2500);
    await setDoc(doc(db, 'users', uid, 'ielts_sessions', safeId), payload);
    return true;
  } catch (err) {
    console.warn('IELTS session save note:', err);
    return false;
  }
}

