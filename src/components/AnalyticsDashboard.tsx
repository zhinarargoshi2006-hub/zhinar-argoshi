import React, { useState, useEffect } from 'react';
import {
  ChallengeHistoryEntry,
  LeaderboardEntry,
  PersonalBests,
  SavedBookmark,
  TargetLanguage,
  UILanguage,
  VoiceHistoryItem,
} from '../types';
import { ACHIEVEMENT_BADGES } from '../data/learningHubData';
import { pickUi } from '../data/languages';
import {
  fetchWeeklyLeaderboard,
  findLearnerByFriendCode,
  generateFriendCode,
} from '../firebase';
import { Award, BarChart2, Users, Search, UserPlus, Check, Copy, Trophy, History } from 'lucide-react';

interface AnalyticsDashboardProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  voiceHistory: VoiceHistoryItem[];
  currentCefr: string;
  streakDays: number;
  leagueXp: number;
  totalXp?: number;
  bookmarks: SavedBookmark[];
  currentUser: any;
  friends: string[];
  personalBests?: PersonalBests;
  challengeHistory?: ChallengeHistoryEntry[];
  onAddFriendUid: (uid: string) => void;
  onClearHistory: () => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  uiLang,
  voiceHistory,
  currentCefr,
  streakDays,
  leagueXp,
  totalXp,
  bookmarks,
  currentUser,
  friends,
  personalBests,
  challengeHistory = [],
  onAddFriendUid,
  onClearHistory,
}) => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leagueFilter, setLeagueFilter] = useState<'all' | 'friends'>('friends');
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [searchStatus, setSearchStatus] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const myUid = currentUser?.uid || '';
  const myFriendCode = myUid ? generateFriendCode(myUid) : '';

  useEffect(() => {
    if (myUid) {
      fetchWeeklyLeaderboard(50).then(setLeaderboard).catch(() => {});
    } else {
      setLeaderboard([]);
    }
  }, [myUid, leagueXp]);

  const totalAttempts = voiceHistory.length;
  const averageScore =
    totalAttempts > 0
      ? Math.round(voiceHistory.reduce((s, item) => s + (item.overallScore || 0), 0) / totalAttempts)
      : 0;
  const totalMinutes = Math.round(
    voiceHistory.reduce((s, item) => s + (item.durationSeconds || 0), 0) / 60
  );

  // Compute genuine achievement progress starting from 0
  const computedBadges = ACHIEVEMENT_BADGES.map((b) => {
    let progress = 0;
    if (b.id === 'first_word') progress = Math.min(1, totalAttempts);
    else if (b.id === 'streak_3') progress = Math.min(3, streakDays);
    else if (b.id === 'streak_7') progress = Math.min(7, streakDays);
    else if (b.id === 'pronunciation_pro')
      progress = Math.min(3, voiceHistory.filter((h) => h.overallScore >= 90).length);
    else if (b.id === 'phrase_collector') progress = Math.min(10, bookmarks.length);
    else if (b.id === 'c2_mastery')
      progress = voiceHistory.some((h) => h.cefrLevel === 'C2') ? 1 : 0;

    return {
      ...b,
      progress,
      unlocked: progress >= b.max,
    };
  });

  const handleFindFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendCodeInput.trim()) return;
    setSearchStatus(null);
    const found = await findLearnerByFriendCode(friendCodeInput);
    if (!found) {
      setSearchStatus(
        pickUi(uiLang, {
          ku: 'هیچ هاوڕێیەک بەم کۆدە نەدۆزرایەوە.',
          badini: 'چ هەڤالەک ب ئەڤی کۆدی نەهاتە دیتن.',
          ar: 'لم يتم العثور على متعلم بهذا الرمز.',
          en: 'No learner found with that Friend Code.',
        })
      );
      return;
    }
    onAddFriendUid(found.userId);
    setFriendCodeInput('');
    setSearchStatus(
      pickUi(uiLang, {
        ku: `${found.displayName} زیادکرا بۆ لیستی هاوڕێیان!`,
        badini: `${found.displayName} هاتە زێدەکرن بۆ لیستا هەڤالان!`,
        ar: `تمت إضافة ${found.displayName} إلى قائمة أصدقائك!`,
        en: `Added ${found.displayName} to your Friends League!`,
      })
    );
  };

  const visibleLeaderboard =
    leagueFilter === 'friends'
      ? leaderboard.filter((entry) => entry.userId === myUid || friends.includes(entry.userId))
      : leaderboard;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Real Zero-Start Stats Cards */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-[#009739]" />
            <h1 className="text-lg sm:text-xl font-black">
              {pickUi(uiLang, {
                ku: 'ئاماری ڕاستەقینە و مەدالیاکان',
                badini: 'ئامارا راستەقینە و خەلات',
                ar: 'الإحصائيات الفعلية والأوسمة',
                en: 'Real Progress & Badges',
              })}
            </h1>
          </div>
          {totalAttempts > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="text-xs font-bold text-rose-500 cursor-pointer"
            >
              {pickUi(uiLang, { ku: 'پاککردنەوەی تۆمار', badini: 'پاقژکرنا تۆمارێ', ar: 'مسح السجل', en: 'Clear History' })}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
              {pickUi(uiLang, { ku: 'تاقیکردنەوەی دەنگ', badini: 'ئەزموونێن دەنگی', ar: 'التقييمات الصوتية', en: 'Voice Checks' })}
            </span>
            <span className="text-2xl font-black tabular-nums">{totalAttempts}</span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
              {pickUi(uiLang, { ku: 'تێکڕای نمرە', badini: 'تێکڕا نمرەیێ', ar: 'متوسط الأداء', en: 'Avg Score' })}
            </span>
            <span className="text-2xl font-black text-[#009739] dark:text-emerald-400 tabular-nums">
              {averageScore}%
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
              {pickUi(uiLang, { ku: 'خاڵی خول (XP)', badini: 'خاڵێن خولێ (XP)', ar: 'نقاط الخبرة (XP)', en: 'Total / League XP' })}
            </span>
            <span className="text-2xl font-black text-amber-600 dark:text-[#FFD100] tabular-nums">
              {totalXp ?? leagueXp}
            </span>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
            <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
              {pickUi(uiLang, { ku: 'کات و ئاست', badini: 'دەم و ئاست', ar: 'الوقت والمستوى', en: 'Minutes · Level' })}
            </span>
            <span className="text-xl font-black tabular-nums">
              {totalMinutes}m · {currentCefr}
            </span>
          </div>
        </div>
      </div>

      {/* Personal Bests & Recent Challenge History */}
      {personalBests && (
        <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#FFD100]" />
            <h2 className="text-base sm:text-lg font-black">
              {pickUi(uiLang, {
                ku: 'باشترین ئەنجامەکانی تۆ (Personal Bests)',
                badini: 'باشترین ئەنجامێن تە',
                ar: 'أفضل الأرقام الشخصية',
                en: 'Personal Bests & Challenge History',
              })}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                {pickUi(uiLang, { ku: 'پێشبڕکێی خێرا', badini: 'پێشبڕکێیا بلەز', ar: 'التحدي السريع', en: 'Quick Sprint' })}
              </span>
              <span className="text-xl font-black text-[#009739] dark:text-[#FFD100] tabular-nums">
                {personalBests.quickChallengeBest}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                {pickUi(uiLang, { ku: 'پێشبڕکێی وشە', badini: 'پێشبڕکێیا پەیڤان', ar: 'سباق الكلمات', en: 'Word Race' })}
              </span>
              <span className="text-xl font-black tabular-nums">{personalBests.wordRaceBest}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                {pickUi(uiLang, { ku: 'کەمترین هەنگاوی یادگە', badini: 'کێمترین پێنگاڤێن بیرێ', ar: 'أقل حركات ذاكرة', en: 'Memory Best Moves' })}
              </span>
              <span className="text-xl font-black tabular-nums">
                {personalBests.memoryBestMoves > 0 ? personalBests.memoryBestMoves : '—'}
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                {pickUi(uiLang, { ku: 'چالاکی تەواوکراو', badini: 'چالاکێن تەمامکری', ar: 'التحديات المكتملة', en: 'Challenges' })}
              </span>
              <span className="text-xl font-black tabular-nums">{personalBests.challengesCompleted}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                {pickUi(uiLang, { ku: 'چیرۆکی تەواوکراو', badini: 'چیرۆکێن تەمامکری', ar: 'القصص المكتملة', en: 'Stories' })}
              </span>
              <span className="text-xl font-black tabular-nums">{personalBests.storiesCompleted}</span>
            </div>
          </div>

          {challengeHistory.length > 0 && (
            <div className="space-y-2 pt-2">
              <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" />
                <span>{pickUi(uiLang, { ku: 'دوایین چالاکییەکان', badini: 'چالاکێن داویێ', ar: 'أحدث التحديات', en: 'Recent Runs' })}</span>
              </h3>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {challengeHistory.slice(0, 12).map((ch) => (
                  <div
                    key={ch.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="font-bold">
                      <span className="capitalize">{ch.mode.replace(/_/g, ' ')}</span>
                      <span className="text-slate-400 ms-2">
                        ({ch.targetLanguage.toUpperCase()} · {ch.correctCount}/{ch.totalQuestions})
                      </span>
                    </div>
                    <span className="font-black text-[#009739] dark:text-[#FFD100] tabular-nums">
                      {ch.score} pts · +{ch.xpEarned} XP
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Real Friends League (Zero Bots) */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#FFD100]" />
            <div>
              <h2 className="text-base sm:text-lg font-black">
                {pickUi(uiLang, {
                  ku: 'خولی ڕاستەقینەی هاوڕێیان',
                  badini: 'خولا راستەقینە یا هەڤالان',
                  ar: 'دوري الأصدقاء الحقيقي',
                  en: 'Real Friends League',
                })}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pickUi(uiLang, {
                  ku: 'تەنها فێرخوازە ڕاستەقینەکان بە هەژماری گووگڵ (بێ هیچ بۆتێک)',
                  badini: 'ب تنێ فێرخوازێن راستەقینە ب هەژمارا گووگڵی',
                  ar: 'متعلمون حقيقيون فقط عبر حسابات Google (بدون أي حسابات وهمية)',
                  en: 'Real Google-signed learners only — zero bots',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setLeagueFilter('friends')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                leagueFilter === 'friends'
                  ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {pickUi(uiLang, { ku: 'هاوڕێیانم', badini: 'هەڤالێن من', ar: 'أصدقائي', en: 'Friends' })}
            </button>
            <button
              type="button"
              onClick={() => setLeagueFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                leagueFilter === 'all'
                  ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B]'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {pickUi(uiLang, { ku: 'گشت فێرخوازان', badini: 'هەمی فێرخواز', ar: 'الجميع', en: 'Global' })}
            </button>
          </div>
        </div>

        {!myUid ? (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
            {pickUi(uiLang, {
              ku: 'بۆ بینین و بەشداریکردن لە خولی هاوڕێیان، لە سەرەوە بە هەژماری گووگڵ بچۆ ژوورەوە.',
              badini: 'بۆ دیتن و بەشداریکرنێ د خولا هەڤالان دا، ب هەژمارا گووگڵی بچە ژۆر.',
              ar: 'سجّل الدخول بحساب Google لمشاركة رمز صداقتك والمنافسة في دوري الأصدقاء.',
              en: 'Sign in with Google from the top bar to share your Friend Code and compete with real friends.',
            })}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
              <div className="text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  {pickUi(uiLang, { ku: 'کۆدی هاوڕێیەتی تۆ:', badini: 'کۆدێ هەڤالینیا تە:', ar: 'رمز صداقتك:', en: 'Your Friend Code:' })}{' '}
                </span>
                <span className="font-mono font-black text-[#009739] dark:text-[#FFD100]">{myFriendCode}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(myFriendCode).catch(() => {});
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 1800);
                }}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
              </button>
            </div>

            <form onSubmit={handleFindFriend} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute top-3 start-3" />
                <input
                  type="text"
                  value={friendCodeInput}
                  onChange={(e) => setFriendCodeInput(e.target.value)}
                  placeholder="ZS-XXXXXX"
                  className="w-full h-10 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 ps-9 pe-3 text-xs font-bold"
                />
              </div>
              <button
                type="submit"
                className="h-10 px-4 rounded-xl bg-[#009739] text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{pickUi(uiLang, { ku: 'زیادکردن', badini: 'زێدەکرن', ar: 'إضافة صديق', en: 'Add Friend' })}</span>
              </button>
            </form>

            {searchStatus && <p className="text-xs font-bold text-amber-600 dark:text-[#FFD100]">{searchStatus}</p>}

            {visibleLeaderboard.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pickUi(uiLang, {
                  ku: 'هێشتا هیچ هاوڕێیەک لەم خولەدا نییە.',
                  badini: 'هێشتا چ هەڤال د ئەڤێ خولێ دا نینن.',
                  ar: 'لا يوجد متنافسون في هذه القائمة بعد.',
                  en: 'No learners in this list yet.',
                })}
              </p>
            ) : (
              <div className="space-y-2">
                {visibleLeaderboard.map((entry, idx) => (
                  <div
                    key={entry.userId}
                    className={`p-3 rounded-2xl border flex items-center justify-between text-xs ${
                      entry.userId === myUid
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-[#009739]'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 font-bold">
                      <span className="w-6 h-6 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-black">
                        {idx + 1}
                      </span>
                      <span>{entry.displayName}</span>
                      <span className="text-[11px] opacity-70">{entry.cefrLevel}</span>
                    </div>
                    <span className="font-black text-[#009739] dark:text-[#FFD100] tabular-nums">
                      {entry.weeklyXp} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Achievement Badges (Zero pre-unlocked) */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-5 h-5 text-amber-500" />
          <h2 className="text-base sm:text-lg font-black">
            {pickUi(uiLang, { ku: 'مەدالیاکانی دەستکەوت', badini: 'خەلاتێن دەستکەفتی', ar: 'أوسمة الإنجاز', en: 'Achievement Badges' })}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {computedBadges.map((badge) => (
            <div
              key={badge.id}
              className={`p-4 rounded-2xl border space-y-2 ${
                badge.unlocked
                  ? 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-400'
                  : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-black">
                <span>
                  {pickUi(uiLang, {
                    ku: badge.titleKu,
                    badini: badge.titleBadini || badge.titleKu,
                    ar: badge.titleAr,
                    en: badge.titleEn,
                  })}
                </span>
                <span className="tabular-nums">
                  {badge.progress}/{badge.max}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                {pickUi(uiLang, {
                  ku: badge.descriptionKu,
                  badini: badge.descriptionKu,
                  ar: badge.descriptionAr || badge.descriptionEn,
                  en: badge.descriptionEn,
                })}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
