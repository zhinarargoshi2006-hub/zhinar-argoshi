import React, { useState, useEffect } from 'react';
import {
  ChallengeHistoryEntry,
  KidsProgressState,
  PersonalBests,
  SpacedFlashcardItem,
  TargetLanguage,
  UILanguage,
} from '../types';
import { pickUi } from '../data/languages';
import { WordGamesPanel } from './games/WordGamesPanel';
import { KidsModePanel } from './games/KidsModePanel';
import { FriendChallengePanel } from './games/FriendChallengePanel';
import { QuickChallengePanel } from './games/QuickChallengePanel';
import { Baby, Gamepad2, Users, Zap } from 'lucide-react';

interface GamesAndKidsHubProps {
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  selectedVoice: string;
  currentUser: any;
  personalBests: PersonalBests;
  kidsProgress: KidsProgressState;
  seenChallengeIds: string[];
  initialRaceInviteCode?: string | null;
  onClearInitialRaceInvite?: () => void;
  onAwardIdempotent: (claimId: string, coins: number, xp: number, source: string) => Promise<boolean>;
  onSaveChallengeHistory: (entry: Omit<ChallengeHistoryEntry, 'userId'>) => void;
  onUpdatePersonalBests: (patch: Partial<PersonalBests>) => void;
  onUpdateKidsProgress: (next: KidsProgressState) => void;
  onAddToMistakeDeck: (
    card: Omit<SpacedFlashcardItem, 'id' | 'masteryLevel' | 'nextReviewTime' | 'mistakeCount'>
  ) => void;
  onMarkSeenChallengeIds: (ids: string[]) => void;
}

export const GamesAndKidsHub: React.FC<GamesAndKidsHubProps> = ({
  uiLang,
  targetLang,
  selectedVoice,
  currentUser,
  personalBests,
  kidsProgress,
  seenChallengeIds,
  initialRaceInviteCode,
  onClearInitialRaceInvite,
  onAwardIdempotent,
  onSaveChallengeHistory,
  onUpdatePersonalBests,
  onUpdateKidsProgress,
  onAddToMistakeDeck,
  onMarkSeenChallengeIds,
}) => {
  const [tab, setTab] = useState<'word_games' | 'kids_mode' | 'friend_race' | 'quick_sprint'>(() =>
    initialRaceInviteCode ? 'friend_race' : 'word_games'
  );

  useEffect(() => {
    if (initialRaceInviteCode) {
      setTab('friend_race');
    }
  }, [initialRaceInviteCode]);

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          {
            id: 'word_games' as const,
            icon: <Gamepad2 className="w-4 h-4 shrink-0" />,
            label: pickUi(uiLang, { ku: 'یاری وشەکان', badini: 'یاریا پەیڤان', ar: 'ألعاب الكلمات', en: 'Word Games' }),
          },
          {
            id: 'kids_mode' as const,
            icon: <Baby className="w-4 h-4 shrink-0" />,
            label: pickUi(uiLang, { ku: 'بەشی منداڵان', badini: 'بەشێ زارۆکان', ar: 'قسم الأطفال', en: 'Kids Mode' }),
          },
          {
            id: 'friend_race' as const,
            icon: <Users className="w-4 h-4 shrink-0" />,
            label: pickUi(uiLang, { ku: 'تەحەدای هاوڕێ', badini: 'تەحەدا هەڤالان', ar: 'تحدي الأصدقاء', en: 'Friend Challenge' }),
          },
          {
            id: 'quick_sprint' as const,
            icon: <Zap className="w-4 h-4 shrink-0" />,
            label: pickUi(uiLang, { ku: 'تەحەدای خێرا (٦٠س)', badini: 'تەحەدایێ بلەز', ar: 'التحدي السريع', en: 'Quick Sprint' }),
          },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[48px] px-3 rounded-2xl border text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
              tab === item.id
                ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B] border-transparent shadow-sm'
                : 'bg-white dark:bg-[#14213D] border-slate-200 dark:border-slate-700'
            }`}
          >
            {item.icon}
            <span className="wrap-safe">{item.label}</span>
          </button>
        ))}
      </div>

      {tab === 'word_games' && (
        <WordGamesPanel
          uiLang={uiLang}
          targetLang={targetLang}
          selectedVoice={selectedVoice}
          seenChallengeIds={seenChallengeIds}
          personalBests={personalBests}
          onAwardIdempotent={onAwardIdempotent}
          onSaveChallengeHistory={onSaveChallengeHistory}
          onUpdatePersonalBests={onUpdatePersonalBests}
          onAddToMistakeDeck={onAddToMistakeDeck}
          onMarkSeenChallengeIds={onMarkSeenChallengeIds}
        />
      )}

      {tab === 'kids_mode' && (
        <KidsModePanel
          uiLang={uiLang}
          targetLang={targetLang}
          selectedVoice={selectedVoice}
          kidsProgress={kidsProgress}
          onUpdateKidsProgress={onUpdateKidsProgress}
          onAwardIdempotent={onAwardIdempotent}
        />
      )}

      {tab === 'friend_race' && (
        <FriendChallengePanel
          uiLang={uiLang}
          targetLang={targetLang}
          selectedVoice={selectedVoice}
          currentUser={currentUser}
          initialInviteCode={initialRaceInviteCode}
          onClearInitialInvite={onClearInitialRaceInvite}
          onAwardIdempotent={onAwardIdempotent}
          onSaveChallengeHistory={onSaveChallengeHistory}
        />
      )}

      {tab === 'quick_sprint' && (
        <QuickChallengePanel
          uiLang={uiLang}
          targetLang={targetLang}
          selectedVoice={selectedVoice}
          personalBests={personalBests}
          seenChallengeIds={seenChallengeIds}
          onAwardIdempotent={onAwardIdempotent}
          onSaveChallengeHistory={onSaveChallengeHistory}
          onUpdatePersonalBests={onUpdatePersonalBests}
          onAddToMistakeDeck={onAddToMistakeDeck}
        />
      )}
    </div>
  );
};
