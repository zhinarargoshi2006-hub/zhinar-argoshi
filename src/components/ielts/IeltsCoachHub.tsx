import React, { useState } from 'react';
import {
  IeltsSessionRecord,
  IeltsTrack,
  IeltsUserState,
  UILanguage,
} from '../../types';
import { IELTS_CATALOG_STATS, IELTS_ALL_14_TYPES, IELTS_QUESTION_TYPE_LABELS } from '../../data/ieltsBank';
import { pickUi } from '../../data/languages';
import { IeltsListeningReading } from './IeltsListeningReading';
import { IeltsWritingCoach } from './IeltsWritingCoach';
import { IeltsSpeakingCoach } from './IeltsSpeakingCoach';
import { IeltsToolsPanel } from './IeltsToolsPanel';
import {
  BookOpen,
  GraduationCap,
  Headphones,
  Info,
  Mic,
  PenLine,
  Wrench,
  LayoutDashboard,
} from 'lucide-react';

interface IeltsCoachHubProps {
  uiLang: UILanguage;
  selectedVoice: string;
  ieltsState: IeltsUserState;
  sessions: IeltsSessionRecord[];
  onUpdateState: (patch: Partial<IeltsUserState>) => Promise<void>;
  onSaveSession: (session: Omit<IeltsSessionRecord, 'userId'>) => Promise<void>;
}

type IeltsSubTab = 'overview' | 'listening' | 'reading' | 'writing' | 'speaking' | 'tools';

export const IeltsCoachHub: React.FC<IeltsCoachHubProps> = ({
  uiLang,
  selectedVoice,
  ieltsState,
  sessions,
  onUpdateState,
  onSaveSession,
}) => {
  const [subTab, setSubTab] = useState<IeltsSubTab>('overview');
  const [jumpWriteId, setJumpWriteId] = useState<string | null>(null);
  const [jumpSpeakId, setJumpSpeakId] = useState<string | null>(null);

  const track: IeltsTrack = ieltsState.track === 'general' ? 'general' : 'academic';

  const handleTrackSwitch = async (next: IeltsTrack) => {
    if (next === track) return;
    await onUpdateState({ track: next });
  };

  const tabs: Array<{ id: IeltsSubTab; label: string; icon: React.ReactNode }> = [
    {
      id: 'overview',
      label: pickUi(uiLang, { ku: 'گشتی', badini: 'گشتی', ar: 'نظرة عامة', en: 'Overview' }),
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'listening',
      label: pickUi(uiLang, { ku: 'گوێگرتن', badini: 'گوهلێبوون', ar: 'الاستماع', en: 'Listening' }),
      icon: <Headphones className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'reading',
      label: pickUi(uiLang, { ku: 'خوێندنەوە', badini: 'خواندن', ar: 'القراءة', en: 'Reading' }),
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'writing',
      label: pickUi(uiLang, { ku: 'نووسین', badini: 'نڤیسین', ar: 'الكتابة', en: 'Writing' }),
      icon: <PenLine className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'speaking',
      label: pickUi(uiLang, { ku: 'قسەکردن', badini: 'ئاخفتن', ar: 'المحادثة', en: 'Speaking' }),
      icon: <Mic className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'tools',
      label: pickUi(uiLang, { ku: 'ئامرازەکان', badini: 'ئامراز', ar: 'الأدوات', en: 'Tools' }),
      icon: <Wrench className="w-4 h-4 shrink-0" />,
    },
  ];

  const totalMocksCompleted =
    ieltsState.mockCounts.listening +
    ieltsState.mockCounts.reading +
    ieltsState.mockCounts.writing +
    ieltsState.mockCounts.speaking;

  return (
    <div className="max-w-6xl mx-auto px-4 py-5 space-y-5">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-[#0B132B] via-[#14213D] to-[#0B132B] border border-slate-700/80 text-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-[#FFD100]">
              <GraduationCap className="w-6 h-6 shrink-0" />
              <span className="text-xs font-black uppercase tracking-wider">
                ZIMAN SAZ — {pickUi(uiLang, { ku: 'بێبەرامبەر بۆ هەمووان', badini: 'بێبەرامبەر بۆ هەمیان', ar: 'مجاني بالكامل للجميع', en: 'Free for All Learners' })}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              {pickUi(uiLang, {
                ku: 'ڕاهێنەری زیرەکی IELTS',
                badini: 'راهێنەرێ زیرەک یێ IELTS',
                ar: 'مدرب IELTS الذكي',
                en: 'IELTS Coach',
              })}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {pickUi(uiLang, {
                ku: 'ئامادەکاری تەواو بۆ ئەکادیمی و گشتی: ٨٠ مۆکی جیاواز بۆ هەر کارامەییەک، ١٤ جۆر پرسیار، هەڵسەنگاندنی نووسین و قسەکردنی AI بە خەمڵاندنی نیو-باند و ڕوونکردنەوەی سۆرانی، بادینی، عەرەبی و ئینگلیزی.',
                badini: 'ئامادەکاریا تەمام بۆ ئەکادیمی و گشتی: ٨٠ مۆک بۆ هەر کارامەییەک، ١٤ جۆر پسیار، و هەلسەنگاندنا AI ب سۆرانی، بادینی، عەرەبی و ئینگلیزی.',
                ar: 'تحضير متكامل للمسارين الأكاديمي والعام: ٨٠ اختباراً لكل مهارة، ١٤ نوع سؤال، وتقييم AI للكتابة والمحادثة بأنصاف الدرجات وشرح بالكوردية السورانية والبادينية والعربية والإنجليزية.',
                en: 'Full Academic & General Training practice: 80 unique mocks per skill, all 14 question types, half-band AI Writing & Speaking feedback with Sorani, Badini, Arabic, and English explanations.',
              })}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/80 border border-slate-700 rounded-2xl p-1">
            <button
              type="button"
              onClick={() => handleTrackSwitch('academic')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                track === 'academic'
                  ? 'bg-[#FFD100] text-[#0B132B]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Academic
            </button>
            <button
              type="button"
              onClick={() => handleTrackSwitch('general')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                track === 'general'
                  ? 'bg-[#FFD100] text-[#0B132B]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              General Training
            </button>
          </div>
        </div>

        {/* Honest Practice-Estimate Disclaimer */}
        <div className="flex items-start gap-2 p-3 rounded-2xl bg-amber-500/10 border border-[#FFD100]/30 text-xs text-amber-100">
          <Info className="w-4 h-4 text-[#FFD100] shrink-0 mt-0.5" />
          <p>
            {pickUi(uiLang, {
              ku: 'تێبینی گرنگ: ناوەڕۆکەکە ڕەسەنی ZIMAN SAZـە. هەموو نمرەکانی Band تەنها خەمڵاندنی مەشقن و نمرە یان بڕوانامەی فەرمیی تاقیکردنەوەی IELTS نین.',
              badini: 'تێبینی یا گرنگ: هەمی نمرێن Band تەنها خەملاندنێن مەشقێ نە و باوەرناما فەرمی یا IELTS نینن.',
              ar: 'تنويه مهم: جميع المحتويات أصلية من ZIMAN SAZ، وجميع درجات Band هي تقديرات تدريبية غير رسمية وليست شهادة أو نتيجة IELTS معتمدة.',
              en: 'Important: All content is original ZIMAN SAZ practice material. Band scores shown here are unofficial practice estimates, never an official IELTS score or certificate.',
            })}
          </p>
        </div>

        {/* KPI Strip (starts at zero for fresh accounts) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[
            {
              label: pickUi(uiLang, { ku: 'گشتی', badini: 'گشتی', ar: 'المعدل', en: 'Overall Est.' }),
              val: ieltsState.estimatedBands.overall > 0 ? ieltsState.estimatedBands.overall.toFixed(1) : '0.0',
              sub: `${totalMocksCompleted} ${pickUi(uiLang, { ku: 'تەواوکراو', badini: 'تەمامکری', ar: 'مكتمل', en: 'done' })}`,
            },
            {
              label: pickUi(uiLang, { ku: 'گوێگرتن', badini: 'گوهلێبوون', ar: 'الاستماع', en: 'Listening' }),
              val: ieltsState.estimatedBands.listening > 0 ? ieltsState.estimatedBands.listening.toFixed(1) : '0.0',
              sub: `${ieltsState.mockCounts.listening} / ${IELTS_CATALOG_STATS.listeningMocks}`,
            },
            {
              label: pickUi(uiLang, { ku: 'خوێندنەوە', badini: 'خواندن', ar: 'القراءة', en: 'Reading' }),
              val: ieltsState.estimatedBands.reading > 0 ? ieltsState.estimatedBands.reading.toFixed(1) : '0.0',
              sub: `${ieltsState.mockCounts.reading} / ${track === 'academic' ? IELTS_CATALOG_STATS.readingAcademicMocks : IELTS_CATALOG_STATS.readingGeneralMocks}`,
            },
            {
              label: pickUi(uiLang, { ku: 'نووسین', badini: 'نڤیسین', ar: 'الكتابة', en: 'Writing' }),
              val: ieltsState.estimatedBands.writing > 0 ? ieltsState.estimatedBands.writing.toFixed(1) : '0.0',
              sub: `${ieltsState.mockCounts.writing} / ${track === 'academic' ? IELTS_CATALOG_STATS.writingAcademicPrompts : IELTS_CATALOG_STATS.writingGeneralPrompts}`,
            },
            {
              label: pickUi(uiLang, { ku: 'قسەکردن', badini: 'ئاخفتن', ar: 'المحادثة', en: 'Speaking' }),
              val: ieltsState.estimatedBands.speaking > 0 ? ieltsState.estimatedBands.speaking.toFixed(1) : '0.0',
              sub: `${ieltsState.mockCounts.speaking} / ${IELTS_CATALOG_STATS.speakingPromptSets}`,
            },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl bg-slate-900/70 border border-slate-700/80 p-3 text-center">
              <p className="text-[11px] font-bold text-slate-300">{k.label}</p>
              <p className="text-xl font-black text-[#FFD100] tabular-nums">{k.val}</p>
              <p className="text-[10px] text-slate-400 tabular-nums">{k.sub}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-navigation tabs — all 6 fully visible on phone width (2 rows of 3) */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        {tabs.map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`min-h-[48px] px-2 py-2 rounded-2xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-black text-center leading-tight transition cursor-pointer ${
                active
                  ? 'bg-[#0F172A] text-[#FFD100] dark:bg-[#FFD100] dark:text-[#0B132B] shadow-sm'
                  : 'bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#009739]'
              }`}
            >
              {t.icon}
              <span className="truncate max-w-full">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Sub-tab */}
      {subTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {
                id: 'listening' as const,
                icon: <Headphones className="w-5 h-5 text-[#009739]" />,
                title: pickUi(uiLang, { ku: 'گوێگرتن', badini: 'گوهلێبوون', ar: 'الاستماع', en: 'Listening' }),
                desc: pickUi(uiLang, { ku: '٨٠ مۆک · دەق شاردراوە تا ناردن', badini: '٨٠ مۆک · دەق ڤەشارتی', ar: '٨٠ اختباراً · النص مخفي حتى التسليم', en: '80 mocks · script hidden until submit' }),
              },
              {
                id: 'reading' as const,
                icon: <BookOpen className="w-5 h-5 text-sky-500" />,
                title: pickUi(uiLang, { ku: 'خوێندنەوە', badini: 'خواندن', ar: 'القراءة', en: 'Reading' }),
                desc: pickUi(uiLang, { ku: '٨٠ مۆک · ئەکادیمی و گشتی', badini: '٨٠ مۆک · ئەکادیمی و گشتی', ar: '٨٠ اختباراً · أكاديمي وعام', en: '80 mocks · Academic & General' }),
              },
              {
                id: 'writing' as const,
                icon: <PenLine className="w-5 h-5 text-[#FFD100]" />,
                title: pickUi(uiLang, { ku: 'نووسین', badini: 'نڤیسین', ar: 'الكتابة', en: 'Writing' }),
                desc: pickUi(uiLang, { ku: 'Task 1 و 2 · هەڵسەنگاندنی AI', badini: 'Task 1 و 2 · AI', ar: 'مهمة ١ و٢ · تقييم AI بـ ٤ معايير', en: 'Task 1 & 2 · 4-criteria AI grading' }),
              },
              {
                id: 'speaking' as const,
                icon: <Mic className="w-5 h-5 text-rose-500" />,
                title: pickUi(uiLang, { ku: 'قسەکردن', badini: 'ئاخفتن', ar: 'المحادثة', en: 'Speaking' }),
                desc: pickUi(uiLang, { ku: 'بەشی ١، ٢، ٣ · دەنگی ڕاستەوخۆ', badini: 'بەشێ ١، ٢، ٣ · دەنگێ راستەوخۆ', ar: 'أجزاء ١–٣ · محادثة صوتية حية', en: 'Parts 1–3 · live voice examiner' }),
              },
            ].map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => setSubTab(card.id)}
                className="text-start p-4 rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 hover:border-[#009739] transition space-y-2 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  {card.icon}
                </div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">{card.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">{card.desc}</p>
              </button>
            ))}
          </div>

          <div className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {pickUi(uiLang, {
                ku: 'هەموو ١٤ جۆری پرسیاری IELTS لەم بەشەدا بەردەستن',
                badini: 'هەمی ١٤ جۆرێن پسیارێن IELTS بەردەستن',
                ar: 'جميع أنواع أسئلة IELTS الـ ١٤ متوفرة للتدريب',
                en: 'All 14 Official IELTS Question Types Covered',
              })}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-xs">
              {IELTS_ALL_14_TYPES.map((qType) => (
                <div
                  key={qType}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold text-slate-700 dark:text-slate-200"
                >
                  {pickUi(uiLang, IELTS_QUESTION_TYPE_LABELS[qType])}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 rounded-3xl p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-black text-slate-900 dark:text-white">
              {pickUi(uiLang, { ku: 'دواین مەشقە پاشەکەوتکراوەکان', badini: 'دوماهیک مەشقێن پاشەکەفتکری', ar: 'أحدث الجلسات المحفوظة', en: 'Recent Saved Sessions' })}
            </h3>
            {sessions.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {pickUi(uiLang, {
                  ku: 'هەژمارەکەت لە سفرەوە دەست پێدەکات — هێشتا هیچ مەشقێکی IELTS تۆمار نەکراوە.',
                  badini: 'هەژمارا تە ژ سفری دەست پێدکەت.',
                  ar: 'حسابك يبدأ من الصفر — لم تُحفظ أي جلسة IELTS بعد.',
                  en: 'Your account starts at zero — no IELTS sessions saved yet.',
                })}
              </p>
            ) : (
              <div className="space-y-2">
                {sessions.slice(0, 8).map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs"
                  >
                    <div>
                      <p className="font-black text-slate-900 dark:text-white" dir="ltr">{s.title}</p>
                      <p className="text-slate-500 capitalize">
                        {s.skill} · {s.track} · {new Date(s.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="font-black text-[#009739] dark:text-[#FFD100] tabular-nums">
                      Band {s.bandEstimate.toFixed(1)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {(subTab === 'listening' || subTab === 'reading') && (
        <IeltsListeningReading
          skill={subTab}
          track={track}
          uiLang={uiLang}
          selectedVoice={selectedVoice}
          onSaveSession={onSaveSession}
        />
      )}

      {subTab === 'writing' && (
        <IeltsWritingCoach
          track={track}
          uiLang={uiLang}
          initialPromptId={jumpWriteId}
          onSaveSession={onSaveSession}
        />
      )}

      {subTab === 'speaking' && (
        <IeltsSpeakingCoach
          track={track}
          uiLang={uiLang}
          selectedVoice={selectedVoice}
          initialPromptId={jumpSpeakId}
          onSaveSession={onSaveSession}
        />
      )}

      {subTab === 'tools' && (
        <IeltsToolsPanel
          track={track}
          uiLang={uiLang}
          selectedVoice={selectedVoice}
          ieltsState={ieltsState}
          sessions={sessions}
          onUpdateState={onUpdateState}
          onJumpToWriting={(id) => {
            setJumpWriteId(id);
            setSubTab('writing');
          }}
          onJumpToSpeaking={(id) => {
            setJumpSpeakId(id);
            setSubTab('speaking');
          }}
        />
      )}
    </div>
  );
};
