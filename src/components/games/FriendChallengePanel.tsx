import React, { useState, useEffect } from 'react';
import {
  CefrLevel,
  ChallengeHistoryEntry,
  FriendRace,
  TargetLanguage,
  UILanguage,
} from '../../types';
import { LEARNING_LANGUAGES, pickUi } from '../../data/languages';
import {
  completeFriendRace,
  createFriendRace,
  fetchFriendRaces,
  findFriendRaceByInviteCode,
} from '../../firebase';
import { GeneratedChallengeQuestion, generateChallengeSet } from '../../utils/challengeEngine';
import { playWordOrSentence } from '../../utils/audio';
import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  Play,
  RefreshCw,
  Search,
  Snail,
  Timer,
  Trophy,
  Users,
  Volume2,
} from 'lucide-react';

interface FriendChallengePanelProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  currentUser: any;
  initialInviteCode?: string | null;
  onClearInitialInvite?: () => void;
  onAwardIdempotent: (claimId: string, coins: number, xp: number, source: string) => Promise<boolean>;
  onSaveChallengeHistory: (entry: Omit<ChallengeHistoryEntry, 'userId'>) => void;
}

export const FriendChallengePanel: React.FC<FriendChallengePanelProps> = ({
  uiLang,
  targetLang: defaultLang,
  selectedVoice,
  currentUser,
  initialInviteCode,
  onClearInitialInvite,
  onAwardIdempotent,
  onSaveChallengeHistory,
}) => {
  const [races, setRaces] = useState<FriendRace[]>([]);
  const [loadingRaces, setLoadingRaces] = useState(false);

  // Create settings
  const [raceLang, setRaceLang] = useState<TargetLanguage>(defaultLang);
  const [cefr, setCefr] = useState<'ALL' | CefrLevel>('ALL');
  const [qCount, setQCount] = useState<6 | 8 | 10>(6);

  // Join by Invite Code
  const [inviteInput, setInviteInput] = useState(initialInviteCode || '');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookedUpRace, setLookedUpRace] = useState<FriendRace | null>(null);

  // Active Match State
  const [mode, setMode] = useState<'lobby' | 'playing_create' | 'playing_join' | 'saving' | 'result'>('lobby');
  const [targetRace, setTargetRace] = useState<FriendRace | null>(null);
  const [rematchFromId, setRematchFromId] = useState<string | undefined>(undefined);
  const [activeSeed, setActiveSeed] = useState<number>(0);
  const [questions, setQuestions] = useState<GeneratedChallengeQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [startMs, setStartMs] = useState(0);
  const [selectedAns, setSelectedAns] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [finishedRace, setFinishedRace] = useState<FriendRace | null>(null);
  const [raceError, setRaceError] = useState<string | null>(null);

  const myUid = currentUser?.uid || '';
  const myName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Learner';

  const refreshRaces = () => {
    if (!myUid) return;
    setLoadingRaces(true);
    fetchFriendRaces(25)
      .then(setRaces)
      .catch(() => {})
      .finally(() => setLoadingRaces(false));
  };

  useEffect(() => {
    refreshRaces();
  }, [myUid]);

  // Handle ?race=RC-XXXXXX deep link automatically
  useEffect(() => {
    if (!initialInviteCode || !myUid) return;
    setInviteInput(initialInviteCode);
    findFriendRaceByInviteCode(initialInviteCode).then((found) => {
      if (found) {
        setLookedUpRace(found);
        setLookupError(null);
      } else {
        setLookupError(
          pickUi(uiLang, {
            ku: 'هیچ پێشبڕکێیەک بەم کۆدە نەدۆزرایەوە.',
            badini: 'چ پێشبڕکێیەک ب ئەڤی کۆدی نەهاتە دیتن.',
            ar: 'لم يتم العثور على تحدٍ بهذا الرمز.',
            en: 'No contest found with that invite code.',
          })
        );
      }
      onClearInitialInvite?.();
    });
  }, [initialInviteCode, myUid]);

  const startCreatingContest = (opts?: { lang?: TargetLanguage; cefrLvl?: 'ALL' | CefrLevel; count?: 6 | 8 | 10; rematchOf?: string }) => {
    const langToUse = opts?.lang || raceLang;
    const cefrToUse = opts?.cefrLvl || cefr;
    const countToUse = opts?.count || qCount;
    const seed = Math.floor(100000 + Math.random() * 899999);
    const qSet = generateChallengeSet({
      seed,
      targetLang: langToUse,
      uiLang,
      cefr: cefrToUse === 'ALL' ? 'all' : cefrToUse,
      count: countToUse,
      allowedTypes: ['meaning_choice', 'reverse_meaning', 'listening_choice', 'fill_gap', 'picture_matching', 'true_false'],
    });
    setRaceLang(langToUse);
    setCefr(cefrToUse);
    setQCount(countToUse);
    setRematchFromId(opts?.rematchOf);
    setActiveSeed(seed);
    setQuestions(qSet);
    setQIndex(0);
    setCorrectCount(0);
    setSelectedAns('');
    setStartMs(Date.now());
    setRaceError(null);
    setMode('playing_create');
    if (qSet[0]?.type === 'listening_choice') {
      playWordOrSentence(qSet[0].audioText || qSet[0].targetWord, langToUse, 1.0, selectedVoice);
    }
  };

  const startJoiningContest = (race: FriendRace) => {
    const seed = race.seed || 424242;
    const qSet = generateChallengeSet({
      seed,
      targetLang: race.targetLanguage,
      uiLang,
      cefr: !race.cefrLevel || race.cefrLevel === 'ALL' ? 'all' : (race.cefrLevel as CefrLevel),
      count: race.questionCount || 6,
      allowedTypes: ['meaning_choice', 'reverse_meaning', 'listening_choice', 'fill_gap', 'picture_matching', 'true_false'],
    });
    setTargetRace(race);
    setActiveSeed(seed);
    setQuestions(qSet);
    setQIndex(0);
    setCorrectCount(0);
    setSelectedAns('');
    setStartMs(Date.now());
    setRaceError(null);
    setMode('playing_join');
    if (qSet[0]?.type === 'listening_choice') {
      playWordOrSentence(qSet[0].audioText || qSet[0].targetWord, race.targetLanguage, 1.0, selectedVoice);
    }
  };

  const handleAnswer = async (ans: string) => {
    const cur = questions[qIndex];
    if (!cur || selectedAns) return;
    setSelectedAns(ans);
    const isOk = ans.trim().toLowerCase() === cur.correctAnswer.trim().toLowerCase();
    const nextCorrect = isOk ? correctCount + 1 : correctCount;
    setCorrectCount(nextCorrect);

    setTimeout(async () => {
      if (qIndex + 1 < questions.length) {
        const nextI = qIndex + 1;
        setQIndex(nextI);
        setSelectedAns('');
        const nq = questions[nextI];
        const activeL = mode === 'playing_join' && targetRace ? targetRace.targetLanguage : raceLang;
        if (nq?.type === 'listening_choice') {
          playWordOrSentence(nq.audioText || nq.targetWord, activeL, 1.0, selectedVoice);
        }
        return;
      }

      const elapsed = Math.max(500, Date.now() - startMs);
      const score = Math.round((nextCorrect / Math.max(1, questions.length)) * 100);
      setMode('saving');

      if (mode === 'playing_create') {
        const created = await createFriendRace({
          creatorName: myName,
          creatorScore: score,
          creatorTimeMs: elapsed,
          targetLanguage: raceLang,
          seed: activeSeed,
          questionCount: qCount,
          cefrLevel: cefr,
          rematchOfId: rematchFromId,
        });
        if (created) {
          setFinishedRace(created);
          await onAwardIdempotent(`friend_create_${created.id}`, 12, 25, 'friend_contest_create');
          onSaveChallengeHistory({
            id: `hist_fc_${created.id}`,
            mode: 'friend_contest_create',
            targetLanguage: raceLang,
            cefrLevel: cefr,
            score,
            correctCount: nextCorrect,
            totalQuestions: questions.length,
            durationMs: elapsed,
            coinsEarned: 12,
            xpEarned: 25,
            timestamp: Date.now(),
          });
          refreshRaces();
          setMode('result');
        } else {
          setRaceError(
            pickUi(uiLang, {
              ku: 'نەتوانرا تەحەداکە لە سێرڤەر تۆمار بکرێت. دڵنیابە لە هێڵی ئینتەرنێت و دووبارە هەوڵ بدە.',
              badini: 'نەشیا تەحەدا ل سێرڤەری بهێتە تۆمارکرن. دووبارە هەول بدە.',
              ar: 'تعذر حفظ التحدي على الخادم. يرجى التحقق من الاتصال والمحاولة مجدداً.',
              en: 'Could not save the new contest to the server. Please check your connection and try again.',
            })
          );
          setMode('lobby');
        }
      } else if (mode === 'playing_join' && targetRace) {
        const completed = await completeFriendRace(targetRace, myName, score, elapsed);
        if (!completed) {
          setRaceError(
            pickUi(uiLang, {
              ku: 'ئەم پێشبڕکێیە پێشتر تەواو بووە یان هی تۆیە و ناتوانرێت ئەنجامەکەی بنێردرێت.',
              badini: 'ئەڤ پێشبڕکێیە بەرێ هاتیە تەمامکرن یان بەردەست نینە.',
              ar: 'هذا التحدي لم يعد مفتوحاً (قد يكون أكمله لاعب آخر مسبقاً أو تعذر تحديثه).',
              en: 'Could not submit join result — this contest may already be finished or unavailable.',
            })
          );
          refreshRaces();
          setMode('lobby');
          return;
        }
        const bonusWin = completed.winnerUid === myUid ? 15 : 8;
        const xpWin = completed.winnerUid === myUid ? 35 : 20;
        await onAwardIdempotent(`friend_join_${targetRace.id}`, bonusWin, xpWin, 'friend_contest_join');
        onSaveChallengeHistory({
          id: `hist_fj_${targetRace.id}`,
          mode: 'friend_contest_join',
          targetLanguage: targetRace.targetLanguage,
          cefrLevel: (targetRace.cefrLevel as CefrLevel | 'ALL') || 'ALL',
          score,
          correctCount: nextCorrect,
          totalQuestions: questions.length,
          durationMs: elapsed,
          coinsEarned: bonusWin,
          xpEarned: xpWin,
          timestamp: Date.now(),
        });
        setFinishedRace(completed);
        refreshRaces();
        setMode('result');
      }
    }, 480);
  };

  const handleFindByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteInput.trim()) return;
    setLookupError(null);
    const found = await findFriendRaceByInviteCode(inviteInput);
    if (!found) {
      setLookedUpRace(null);
      setLookupError(
        pickUi(uiLang, {
          ku: 'کۆدی بانگهێشت نەدۆزرایەوە.',
          badini: 'کۆدێ بانگهێشتێ نەهاتە دیتن.',
          ar: 'لم يتم العثور على تحدٍ بهذا الرمز.',
          en: 'Invite code not found.',
        })
      );
      return;
    }
    setLookedUpRace(found);
  };

  const buildShareUrl = (race: FriendRace) => {
    const code = race.inviteCode || race.id;
    const base = typeof window !== 'undefined' ? window.location.origin : '';
    return `${base}/?race=${encodeURIComponent(code)}`;
  };

  const buildWhatsappHref = (race: FriendRace) => {
    const code = race.inviteCode || race.id;
    const url = buildShareUrl(race);
    const msg = `ZIMAN SAZ — Friend Challenge! Score ${race.creatorScore}% in ${(race.creatorTimeMs / 1000).toFixed(1)}s. Join with code ${code}: ${url}`;
    return `https://wa.me/?text=${encodeURIComponent(msg)}`;
  };

  const handleCopy = (id: string, txt: string) => {
    navigator.clipboard?.writeText(txt).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // Playing view
  if (mode === 'playing_create' || mode === 'playing_join') {
    const cur = questions[qIndex];
    const activeL = mode === 'playing_join' && targetRace ? targetRace.targetLanguage : raceLang;
    if (!cur) return null;

    return (
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between text-xs font-black">
          <span className="text-[#009739] dark:text-[#FFD100] flex items-center gap-1.5">
            <Timer className="w-4 h-4" />
            {pickUi(uiLang, { ku: 'پێشبڕکێی هاوڕێیان', badini: 'پێشبڕکێیا هەڤالان', ar: 'تحدي الأصدقاء', en: 'Friend Contest' })} · {qIndex + 1}/{questions.length}
          </span>
          <button
            type="button"
            onClick={() => setMode('lobby')}
            className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer"
          >
            {pickUi(uiLang, { ku: 'دەرچوون', badini: 'دەرکەفتن', ar: 'إلغاء', en: 'Cancel' })}
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5">
          <span className="text-xs font-black text-[#009739] dark:text-[#FFD100]">{cur.promptLabel}</span>
          {cur.type === 'listening_choice' && !selectedAns ? (
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">{cur.promptMain}</p>
          ) : (
            <p className="text-lg sm:text-xl font-black wrap-safe">{cur.promptMain}</p>
          )}
          {cur.audioText && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playWordOrSentence(cur.audioText || cur.targetWord, activeL, 1.0, selectedVoice)}
                className="px-3 py-1.5 rounded-xl bg-[#009739] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{pickUi(uiLang, { ku: 'بیستن', badini: 'گوهلێبوون', ar: 'استماع', en: 'Listen' })}</span>
              </button>
              <button
                type="button"
                onClick={() => playWordOrSentence(cur.audioText || cur.targetWord, activeL, 0.65, selectedVoice)}
                className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Snail className="w-3.5 h-3.5" />
                <span>{pickUi(uiLang, { ku: 'هێواش', badini: 'هێدی', ar: 'بطيء', en: 'Slow' })}</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(cur.options || []).map((opt) => {
            const picked = selectedAns === opt;
            const correct = opt === cur.correctAnswer;
            return (
              <button
                key={opt}
                type="button"
                disabled={Boolean(selectedAns)}
                onClick={() => handleAnswer(opt)}
                className={`min-h-[48px] p-3.5 rounded-2xl border-2 text-start text-sm font-bold wrap-safe cursor-pointer transition ${
                  selectedAns
                    ? correct
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-[#009739]'
                      : picked
                      ? 'bg-rose-50 dark:bg-rose-950/40 border-[#ED2024]'
                      : 'opacity-55 border-slate-200 dark:border-slate-700'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-[#FFD100]'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (mode === 'saving') {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#14213D] p-10 text-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#009739] mx-auto" />
        <p className="text-xs font-bold">
          {pickUi(uiLang, { ku: 'تۆمارکردنی ئەنجام...', badini: 'تۆمارکرنا ئەنجامی...', ar: 'جارٍ حفظ النتيجة...', en: 'Saving contest result...' })}
        </p>
      </div>
    );
  }

  if (mode === 'result' && finishedRace) {
    return (
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-5 sm:p-6 space-y-4">
        <div className="text-center space-y-2">
          <Trophy className="w-10 h-10 text-[#FFD100] mx-auto" />
          <h3 className="text-lg font-black">
            {finishedRace.status === 'finished'
              ? pickUi(uiLang, { ku: 'ئەنجامی کۆتایی پێشبڕکێ', badini: 'ئەنجامێ دوماهیێ یێ پێشبڕکێیێ', ar: 'النتيجة النهائية للتحدي', en: 'Contest Final Comparison' })
              : pickUi(uiLang, { ku: 'پێشبڕکێ دروستکرا! کۆدەکە بنێرە بۆ هاوڕێکەت', badini: 'پێشبڕکێ هاتە چێکرن! کۆدی بھنێرە', ar: 'تم إنشاء التحدي! أرسل الرمز أو الرابط لصديقك', en: 'Contest Ready! Share Invite Code or Link' })}
          </h3>
        </div>

        {/* Side by Side Comparison */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div
            className={`p-4 rounded-2xl border-2 space-y-1 ${
              finishedRace.winnerUid === finishedRace.creatorUid
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-[#009739]'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
          >
            <span className="text-[11px] font-bold text-slate-500 block">
              {pickUi(uiLang, { ku: 'دروستکەر', badini: 'چێکەر', ar: 'المنشئ', en: 'Creator' })}
            </span>
            <p className="text-sm font-black">{finishedRace.creatorName}</p>
            <p className="font-bold text-[#009739] dark:text-[#FFD100]">
              {finishedRace.creatorScore}% · {(finishedRace.creatorTimeMs / 1000).toFixed(1)}s
            </p>
            {finishedRace.winnerUid === finishedRace.creatorUid && (
              <span className="inline-block text-[11px] font-black text-amber-600 dark:text-[#FFD100]">🏆 Winner</span>
            )}
          </div>

          <div
            className={`p-4 rounded-2xl border-2 space-y-1 ${
              finishedRace.winnerUid && finishedRace.winnerUid === finishedRace.challengerUid
                ? 'bg-emerald-50 dark:bg-emerald-950/30 border-[#009739]'
                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700'
            }`}
          >
            <span className="text-[11px] font-bold text-slate-500 block">
              {pickUi(uiLang, { ku: 'ڕکابەر', badini: 'هەڤڕک', ar: 'المنافس', en: 'Challenger' })}
            </span>
            <p className="text-sm font-black">
              {finishedRace.challengerName || pickUi(uiLang, { ku: 'چاوەڕێی هاوڕێیەک...', badini: 'چاڤەڕێی هەڤالەکی...', ar: 'بانتظار قبول صديق...', en: 'Waiting for friend...' })}
            </p>
            {finishedRace.challengerScore !== undefined && (
              <p className="font-bold text-[#009739] dark:text-[#FFD100]">
                {finishedRace.challengerScore}% · {((finishedRace.challengerTimeMs || 0) / 1000).toFixed(1)}s
              </p>
            )}
            {finishedRace.winnerUid && finishedRace.winnerUid === finishedRace.challengerUid && (
              <span className="inline-block text-[11px] font-black text-amber-600 dark:text-[#FFD100]">🏆 Winner</span>
            )}
          </div>
        </div>

        {/* Share & Invite Actions */}
        {finishedRace.status === 'open' && (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span>
                {pickUi(uiLang, { ku: 'کۆدی بانگهێشت:', badini: 'کۆدێ بانگهێشتێ:', ar: 'رمز الدعوة:', en: 'Invite Code:' })}{' '}
                <strong className="font-mono text-sm text-[#009739] dark:text-[#FFD100]">
                  {finishedRace.inviteCode || finishedRace.id}
                </strong>
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('code', finishedRace.inviteCode || finishedRace.id)}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  {copiedId === 'code' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{pickUi(uiLang, { ku: 'کۆپیی کۆد', badini: 'کۆپیا کۆدی', ar: 'نسخ الرمز', en: 'Copy Code' })}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy('link', buildShareUrl(finishedRace))}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold flex items-center gap-1 cursor-pointer"
                >
                  {copiedId === 'link' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{pickUi(uiLang, { ku: 'کۆپیی لینک', badini: 'کۆپیا لینکی', ar: 'نسخ الرابط', en: 'Copy Link' })}</span>
                </button>
                <a
                  href={buildWhatsappHref(finishedRace)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-[#009739] text-white font-bold flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() =>
              startCreatingContest({
                lang: finishedRace.targetLanguage,
                cefrLvl: (finishedRace.cefrLevel as 'ALL' | CefrLevel) || 'ALL',
                count: (finishedRace.questionCount as 6 | 8 | 10) || 6,
                rematchOf: finishedRace.id,
              })
            }
            className="min-h-[44px] px-5 rounded-2xl bg-[#FFD100] text-[#0B132B] text-xs font-black flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{pickUi(uiLang, { ku: 'تەحەدای دووبارە (Rematch)', badini: 'تەحەدا دووبارە', ar: 'إعادة التحدي (Rematch)', en: 'Rematch' })}</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('lobby')}
            className="min-h-[44px] px-5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-black cursor-pointer"
          >
            {pickUi(uiLang, { ku: 'گەڕانەوە بۆ هۆڵ', badini: 'زڤرین بۆ هۆلێ', ar: 'العودة للقائمة', en: 'Back to Lobby' })}
          </button>
        </div>
      </div>
    );
  }

  // Lobby
  return (
    <div className="space-y-4">
      {raceError && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700 text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
          <span>{raceError}</span>
          <button
            type="button"
            onClick={() => setRaceError(null)}
            className="px-2 py-1 rounded-lg bg-rose-500/15 font-black cursor-pointer shrink-0"
          >
            OK
          </button>
        </div>
      )}
      {/* Create Contest Card */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-[#009739]" />
          <div>
            <h2 className="text-base sm:text-lg font-black">
              {pickUi(uiLang, {
                ku: 'تەحەدای ڕاستەقینەی هاوڕێیان (بێ هیچ بۆتێک)',
                badini: 'تەحەدا راستەقینە یا هەڤالان',
                ar: 'تحدي الأصدقاء الحقيقي (بدون خصوم وهميين)',
                en: 'Seeded Friend Contests (Real Users Only)',
              })}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {pickUi(uiLang, {
                ku: 'پێشبڕکێیەک بە کۆد دروست بکە و بۆ هاوڕێکەت بنێرە — هەردووکتان هەمان پرسیار وەڵام دەدەنەوە.',
                badini: 'پێشبڕکێیەکێ ب کۆد چێبکە و بۆ هەڤالێ خۆ بهنێرە.',
                ar: 'أنشئ تحدياً برمز دعوة ليخوض صديقك نفس الأسئلة بالضبط وتتم مقارنة النتيجة والسرعة.',
                en: 'Create a seeded contest and share your code or link — both players answer the exact same questions.',
              })}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <select
            value={raceLang}
            onChange={(e) => setRaceLang(e.target.value as TargetLanguage)}
            className="min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-xs font-bold"
          >
            {LEARNING_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeName} ({l.names[uiLang]})
              </option>
            ))}
          </select>

          <select
            value={cefr}
            onChange={(e) => setCefr(e.target.value as 'ALL' | CefrLevel)}
            className="min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-xs font-bold"
          >
            <option value="ALL">{pickUi(uiLang, { ku: 'هەموو ئاستەکان', badini: 'هەمی ئاست', ar: 'كل المستويات', en: 'All Levels' })}</option>
            {(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as CefrLevel[]).map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>

          <select
            value={qCount}
            onChange={(e) => setQCount(Number(e.target.value) as 6 | 8 | 10)}
            className="min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-xs font-bold"
          >
            <option value={6}>6 {pickUi(uiLang, { ku: 'پرسیار', badini: 'پرسیار', ar: 'أسئلة', en: 'Questions' })}</option>
            <option value={8}>8 {pickUi(uiLang, { ku: 'پرسیار', badini: 'پرسیار', ar: 'أسئلة', en: 'Questions' })}</option>
            <option value={10}>10 {pickUi(uiLang, { ku: 'پرسیار', badini: 'پرسیار', ar: 'أسئلة', en: 'Questions' })}</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => startCreatingContest()}
          className="w-full min-h-[46px] rounded-2xl bg-[#009739] hover:bg-emerald-700 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-4 h-4" />
          <span>{pickUi(uiLang, { ku: 'دروستکردنی تەحەدا و وەرگرتنی کۆد', badini: 'چێکرنا تەحەدایێ و وەرگرتنا کۆدی', ar: 'أنشئ التحدي وابدأ جولتك', en: 'Create & Play Seeded Contest' })}</span>
        </button>
      </div>

      {/* Join by Invite Code Card */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3">
        <h3 className="text-sm font-black">
          {pickUi(uiLang, { ku: 'بەشداریکردن بە کۆدی بانگهێشت', badini: 'بەشداربوون ب کۆدێ بانگهێشتێ', ar: 'انضم لتحدي صديق برمز الدعوة', en: 'Join a Friend Contest by Invite Code' })}
        </h3>
        <form onSubmit={handleFindByCode} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute top-3.5 start-3" />
            <input
              type="text"
              value={inviteInput}
              onChange={(e) => setInviteInput(e.target.value)}
              placeholder="RC-XXXXXX"
              className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 ps-9 pe-3 text-xs font-bold uppercase"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] px-4 rounded-xl bg-[#0F172A] dark:bg-[#FFD100] text-white dark:text-[#0B132B] text-xs font-black cursor-pointer"
          >
            {pickUi(uiLang, { ku: 'دۆزینەوە', badini: 'دیتن', ar: 'بحث', en: 'Find' })}
          </button>
        </form>

        {lookupError && <p className="text-xs font-bold text-rose-500">{lookupError}</p>}

        {lookedUpRace && (
          <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-[#FFD100] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <p className="font-black">
                {lookedUpRace.creatorName} · {lookedUpRace.targetLanguage.toUpperCase()} ({lookedUpRace.creatorScore}%)
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                {(lookedUpRace.creatorTimeMs / 1000).toFixed(1)}s · {lookedUpRace.questionCount || 6} Q · {lookedUpRace.cefrLevel || 'ALL'}
              </p>
            </div>
            {lookedUpRace.status === 'open' && lookedUpRace.creatorUid !== myUid ? (
              <button
                type="button"
                onClick={() => startJoiningContest(lookedUpRace)}
                className="min-h-[40px] px-4 rounded-xl bg-[#009739] text-white font-black cursor-pointer"
              >
                {pickUi(uiLang, { ku: 'یاری بکە ئێستا', badini: 'یاری بکە نوکە', ar: 'اقبل التحدي الآن', en: 'Accept Challenge' })}
              </button>
            ) : (
              <span className="font-bold text-slate-500">
                {lookedUpRace.status === 'finished'
                  ? `Finished (${lookedUpRace.challengerName}: ${lookedUpRace.challengerScore}%)`
                  : pickUi(uiLang, { ku: 'تەحەدای خۆتە', badini: 'تەحەدایێ تەیە', ar: 'تحديك أنت', en: 'Your Contest' })}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Live Firestore Contests List */}
      <div className="rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black">
            {pickUi(uiLang, { ku: 'پێشبڕکێ کراو و تەواوکراوەکان', badini: 'پێشبڕکێیێن ڤەکری و تەمامکری', ar: 'تحديات المتعلمين الحقيقيين', en: 'Real Learner Contests' })}
          </h3>
          <button
            type="button"
            onClick={refreshRaces}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer"
            aria-label="Refresh contests"
          >
            <RefreshCw className={`w-4 h-4 ${loadingRaces ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {races.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {pickUi(uiLang, {
              ku: 'هێشتا هیچ تەحەدایەک نییە. یەکەم تەحەدا دروست بکە!',
              badini: 'هێشتا چ تەحەدا نینن. تەحەدا ئێکێ چێبکە!',
              ar: 'لا توجد تحديات مسجلة بعد. أنشئ أول تحدٍ الآن!',
              en: 'No contests yet. Create the first seeded contest above!',
            })}
          </p>
        ) : (
          <div className="space-y-2.5">
            {races.map((r) => (
              <div
                key={r.id}
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 font-black">
                    <span>{r.creatorName}</span>
                    {r.inviteCode && (
                      <span className="font-mono px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[10px]">
                        {r.inviteCode}
                      </span>
                    )}
                    <span className="text-[#009739] dark:text-[#FFD100]">{r.targetLanguage.toUpperCase()}</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400">
                    {r.creatorScore}% · {(r.creatorTimeMs / 1000).toFixed(1)}s
                    {r.status === 'finished' && r.challengerName
                      ? `  vs  ${r.challengerName} (${r.challengerScore}% · ${((r.challengerTimeMs || 0) / 1000).toFixed(1)}s)`
                      : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {r.status === 'open' && r.creatorUid === myUid && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleCopy(r.id, buildShareUrl(r))}
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
                      >
                        {copiedId === r.id ? 'Copied' : pickUi(uiLang, { ku: 'ناردنی لینک', badini: 'لینک', ar: 'نسخ الرابط', en: 'Share Link' })}
                      </button>
                      <a
                        href={buildWhatsappHref(r)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-[#009739] text-white font-bold"
                      >
                        WhatsApp
                      </a>
                    </>
                  )}
                  {r.status === 'open' && r.creatorUid !== myUid && (
                    <button
                      type="button"
                      onClick={() => startJoiningContest(r)}
                      className="px-3.5 py-2 rounded-xl bg-[#009739] text-white font-black cursor-pointer"
                    >
                      {pickUi(uiLang, { ku: 'ڕکابەری بکە', badini: 'بەشداریێ بکە', ar: 'نافس الآن', en: 'Race Now' })}
                    </button>
                  )}
                  {r.status === 'finished' && (
                    <button
                      type="button"
                      onClick={() => {
                        setFinishedRace(r);
                        setMode('result');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/20 text-amber-800 dark:text-[#FFD100] font-black cursor-pointer"
                    >
                      {pickUi(uiLang, { ku: 'ئەنجام و ڕیماتچ', badini: 'ئەنجام', ar: 'النتيجة وإعادة اللعب', en: 'Details & Rematch' })}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
