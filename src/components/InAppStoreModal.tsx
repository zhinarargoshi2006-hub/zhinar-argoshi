import React, { useState } from 'react';
import { UILanguage } from '../types';
import { pickUi } from '../data/languages';
import { X, Coins, Shield, Sparkles, Palette, Award, CheckCircle, AlertTriangle } from 'lucide-react';

interface InAppStoreModalProps {
  isOpen: boolean;
  onClose?: () => void;
  embedded?: boolean;
  uiLang: UILanguage;
  coins: number;
  streakFreezes: number;
  unlockedScenarios: string[];
  onBuyItem: (itemId: string, cost: number, itemType: string) => boolean;
}

interface StoreItemDef {
  id: string;
  type: string;
  cost: number;
  badge: Record<'ku' | 'badini' | 'ar' | 'en', string>;
  title: Record<'ku' | 'badini' | 'ar' | 'en', string>;
  desc: Record<'ku' | 'badini' | 'ar' | 'en', string>;
  icon: React.ReactNode;
}

export const InAppStoreModal: React.FC<InAppStoreModalProps> = ({
  isOpen,
  onClose,
  embedded = false,
  uiLang,
  coins,
  streakFreezes,
  unlockedScenarios,
  onBuyItem,
}) => {
  const [confirmItem, setConfirmItem] = useState<StoreItemDef | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  if (!isOpen && !embedded) return null;

  const items: StoreItemDef[] = [
    {
      id: 'streak_freeze',
      type: 'freeze',
      cost: 120,
      badge: { ku: 'یارمەتیدەری زنجیرە', badini: 'هاریکارێ زنجیرێ', ar: 'ميزة إضافية', en: 'Optional Bonus' },
      title: {
        ku: 'پارێزەری زنجیرە (Streak Freeze)',
        badini: 'پارێزەرێ زنجیرێ (Streak Freeze)',
        ar: 'تجميد السلسلة اليومية',
        en: 'Streak Freeze Shield',
      },
      desc: {
        ku: 'بۆنەسی ئارەزوومەندانە: زنجیرەی ڕۆژانەت دەپارێزێت ئەگەر ڕۆژێک مەشق نەکەیت.',
        badini: 'بۆنەسا ئارەزوومەندانە: زنجیرەیا تە دپارێزیت ئەگەر رۆژەکێ مەشقێ نەکەی.',
        ar: 'ميزة اختيارية تحمي سلسلة أيامك المتتالية إذا فاتك يوم تدريب واحد.',
        en: 'Optional perk that protects your daily streak for one missed day.',
      },
      icon: <Shield className="w-5 h-5 text-sky-500" />,
    },
    {
      id: 'cosmetic_gold_ring',
      type: 'cosmetic_gold_ring',
      cost: 100,
      badge: { ku: 'ڕازاندنەوە تەنها', badini: 'خەملاندن بتنێ', ar: 'تجميلي فقط', en: 'Cosmetic Only' },
      title: {
        ku: 'ئەڵقەی زێڕینی پڕۆفایل',
        badini: 'خەلەکا زێڕین یا پرۆفایلی',
        ar: 'إطار الملف الشخصي الذهبي',
        en: 'Golden Profile Ring',
      },
      desc: {
        ku: 'تەنها شێوەی پڕۆفایل دەڕازێنێتەوە؛ هیچ وانە یان تایبەتمەندییەکی فێربوون ناکاتەوە.',
        badini: 'بتنێ شێوێ پرۆفایلی دڕازینیت؛ چ وانێن فێربوونێ ڤەناکەت.',
        ar: 'مظهر تجميلي فقط لملفك الشخصي ولا يفتح أي محتوى تعليمي.',
        en: 'Visual flair only for your profile — unlocks no learning content.',
      },
      icon: <Award className="w-5 h-5 text-[#FFD100]" />,
    },
    {
      id: 'cosmetic_emerald_glow',
      type: 'cosmetic_emerald_glow',
      cost: 120,
      badge: { ku: 'ڕازاندنەوە تەنها', badini: 'خەملاندن بتنێ', ar: 'تجميلي فقط', en: 'Cosmetic Only' },
      title: {
        ku: 'ڕەنگی تایبەتی زمڕوتی',
        badini: 'رەنگێ تایبەت یێ زمرودی',
        ar: 'تأثير البطاقات الزمردي',
        en: 'Emerald Card Accent',
      },
      desc: {
        ku: 'تەنها ڕازاندنەوەی ڕووکارە و پێویست نییە بۆ هیچ قۆناغ یان مۆکێک.',
        badini: 'بتنێ خەملاندنا رووکارییە و پێدڤی نینە بۆ چ ئاستان.',
        ar: 'تخصيص بصري تجميلي فقط وغير مطلوب لأي درس أو اختبار.',
        en: 'Decorative accent style only — never required for any lesson or mock.',
      },
      icon: <Palette className="w-5 h-5 text-[#009739]" />,
    },
    {
      id: 'cosmetic_spark_badge',
      type: 'cosmetic_spark_badge',
      cost: 150,
      badge: { ku: 'ڕازاندنەوە تەنها', badini: 'خەملاندن بتنێ', ar: 'تجميلي فقط', en: 'Cosmetic Only' },
      title: {
        ku: 'نیشانەی ئاهەنگی سەرکەوتن',
        badini: 'نیشانا ئاهەنگا سەرکەفتنێ',
        ar: 'شارة احتفال الإنجاز',
        en: 'Celebration Spark Badge',
      },
      desc: {
        ku: 'تەنها نیشانەیەکی ڕازاندنەوەیە کە لە دەستکەوتەکانت دەردەکەوێت.',
        badini: 'بتنێ نیشانەکا خەملاندنێ یە د دەستکەفتێن تە دا دیار دبیت.',
        ar: 'شارة تجميلية تظهر مع إنجازاتك فقط ولا تغيّر المحتوى التعليمي.',
        en: 'Purely cosmetic collector badge displayed with your rewards.',
      },
      icon: <Sparkles className="w-5 h-5 text-amber-500" />,
    },
  ];

  const handleConfirmPurchase = () => {
    if (!confirmItem) return;
    if (coins < confirmItem.cost) {
      setFeedback({
        ok: false,
        msg: pickUi(uiLang, {
          ku: 'سکەی زێڕینت بەس نییە. بە مەشقکردن سکە کۆبکەرەوە.',
          badini: 'سکەیێن تە یێن زێڕین تێرا ناکەن. ب مەشقکرنێ سکەیان کۆم بکە.',
          ar: 'عملاتك الذهبية غير كافية. اجمع العملات بإكمال التمارين.',
          en: 'Not enough Gold Coins. Earn coins by completing lessons.',
        }),
      });
      setConfirmItem(null);
      return;
    }

    const bought = onBuyItem(confirmItem.id, confirmItem.cost, confirmItem.type);
    setConfirmItem(null);
    if (bought) {
      setFeedback({
        ok: true,
        msg: pickUi(uiLang, {
          ku: 'کڕینەکە بە سەرکەوتوویی ئەنجامدرا.',
          badini: 'کڕین ب سەرکەفتی هاتە ئەنجامدان.',
          ar: 'تمت عملية الشراء بنجاح.',
          en: 'Purchase completed successfully.',
        }),
      });
    }
  };

  const innerContent = (
    <div
      className={
        embedded
          ? 'w-full max-w-3xl mx-auto rounded-3xl bg-white dark:bg-[#14213D] border border-slate-200 dark:border-slate-700 shadow-sm p-4 sm:p-6 space-y-5 text-slate-900 dark:text-slate-100'
          : 'w-full h-[100dvh] sm:h-auto sm:max-w-lg sm:max-h-[92vh] overflow-y-auto rounded-none sm:rounded-3xl bg-white dark:bg-[#14213D] border-0 sm:border border-slate-200 dark:border-slate-700 shadow-2xl p-4 sm:p-6 space-y-5 text-slate-900 dark:text-slate-100'
      }
    >
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-4 gap-2">
        <div className="min-w-0">
          <h2 className="text-base sm:text-lg font-black wrap-safe">
            {pickUi(uiLang, { ku: 'فرۆشگای ڕازاندنەوەی ZIMAN SAZ', badini: 'فرۆشگەها خەملاندنا ZIMAN SAZ', ar: 'متجر العناصر التجميلية ZIMAN SAZ', en: 'ZIMAN SAZ Cosmetic Shop' })}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 wrap-safe">
            {pickUi(uiLang, {
              ku: 'تەنها کەرەستەی ڕازاندنەوە و بۆنەس — هیچ وانەیەک بە سکە ناکرێتەوە',
              badini: 'بتنێ کەرەستێن خەملاندنێ — چ وانە ب سکەیان ناڤەبن',
              ar: 'عناصر تجميلية ومزايا إضافية فقط — جميع الدروس مجانية ومفتوحة',
              en: 'Cosmetic items & optional perks only — coins never gate learning',
            })}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="flex items-center gap-1 min-h-[40px] px-3 rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-[#FFD100] text-xs font-black tabular-nums">
            <Coins className="w-4 h-4" />
            {coins}
          </span>
          {!embedded && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Explicit 100% Free Learning Promise Banner */}
      <div className="p-3.5 rounded-2xl bg-[#009739]/10 border border-[#009739]/35 text-xs font-bold text-[#009739] dark:text-emerald-300 flex items-start gap-2.5">
        <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
        <span className="leading-relaxed wrap-safe">
          {pickUi(uiLang, {
            ku: 'هەموو ناوەڕۆکی فێربوون ١٠٠٪ بەخۆڕاییە و کراوەتەوە: ١٥ زمان، ١,٠٠٠ قۆناغ، فەرهەنگ، ٦٠ چیرۆک، سیناریۆی هاوڕێی زیرەک، مۆکەکانی IELTS، هەڵسەنگاندنی نووسین و قسەکردن. سکە و XP تەنها پاداشتن، هەرگیز قفڵ نین.',
            badini: 'هەمی ناڤەرۆکا فێربوونێ ١٠٠٪ بێ بەرامبەر و ڤەکرییە: ١٥ زمان، ١,٠٠٠ ئاست، فەرهەنگ، ٦٠ چیرۆک، ئاخفتنێن AI، مۆکێن IELTS، هەلسەنگاندنا نڤیسین و ئاخفتنێ. سکە و XP بتنێ خەلاتن.',
            ar: 'جميع محتويات التعلم مجانية ومفتوحة ١٠٠٪: ١٥ لغة، ١,٠٠٠ مستوى، القاموس، ٦٠ قصة، حوارات الذكاء الاصطناعي، اختبارات IELTS، وتقييم الكتابة والمحادثة. العملات والنقاط مكافآت فقط وليست قفلاً لأي ميزة.',
            en: 'All learning content is 100% free and unlocked: all 15 languages, 1,000 levels, dictionary, 60 stories, AI chat scenarios, IELTS mocks, Writing marking, and Speaking evaluation. Coins and XP are rewards only — never a gate.',
          })}
        </span>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl text-xs font-bold flex items-center gap-2 ${
            feedback.ok
              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700'
              : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-700'
          }`}
        >
          {feedback.ok ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
          <span>{feedback.msg}</span>
        </div>
      )}

      <div className="space-y-3">
        {items.map((item) => {
          const alreadyOwned =
            item.type.startsWith('cosmetic_') && unlockedScenarios.includes(item.type);

          return (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="text-sm font-bold wrap-safe">{pickUi(uiLang, item.title)}</h3>
                    <span className="px-2 py-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 text-[10px] font-black text-slate-600 dark:text-slate-300">
                      {pickUi(uiLang, item.badge)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 wrap-safe">{pickUi(uiLang, item.desc)}</p>
                  {item.type === 'freeze' && (
                    <p className="text-[11px] font-bold text-sky-600 dark:text-sky-400 mt-1">
                      {pickUi(uiLang, { ku: 'ئێستا هەتە:', badini: 'نوکە تە هەیە:', ar: 'المتوفر لديك:', en: 'Owned:' })} {streakFreezes}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                disabled={alreadyOwned || coins < item.cost}
                onClick={() => setConfirmItem(item)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black shrink-0 cursor-pointer transition-colors ${
                  alreadyOwned
                    ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 cursor-default'
                    : coins >= item.cost
                    ? 'bg-[#FFD100] text-[#0B132B] hover:bg-amber-400'
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                }`}
              >
                {alreadyOwned
                  ? pickUi(uiLang, { ku: 'هەتە', badini: 'تە هەیە', ar: 'مملوك', en: 'Owned' })
                  : `${item.cost}`}
              </button>
            </div>
          );
        })}
      </div>

        {/* Mandatory Purchase Confirmation Dialog */}
        {confirmItem && (
          <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400 space-y-3">
            <p className="text-xs font-black text-amber-900 dark:text-[#FFD100]">
              {pickUi(uiLang, {
                ku: `دڵنیایت دەتەوێت "${confirmItem.title.ku}" بکڕیت بە ${confirmItem.cost} سکە؟`,
                badini: `تە دڤێت "${confirmItem.title.badini}" بکڕی ب ${confirmItem.cost} سکەیان؟`,
                ar: `هل تؤكد شراء "${confirmItem.title.ar}" مقابل ${confirmItem.cost} عملة ذهبية؟`,
                en: `Confirm purchase of "${confirmItem.title.en}" for ${confirmItem.cost} Gold Coins?`,
              })}
            </p>
            <div className="flex items-center gap-2 justify-end">
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-xs sm:text-sm font-bold cursor-pointer"
              >
                {pickUi(uiLang, { ku: 'پاشگەزبوونەوە', badini: 'پاشگەزبوون', ar: 'إلغاء', en: 'Cancel' })}
              </button>
              <button
                type="button"
                onClick={handleConfirmPurchase}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#009739] text-white text-xs sm:text-sm font-black cursor-pointer"
              >
                {pickUi(uiLang, { ku: 'دڵنیام، بکڕە', badini: 'پشتراست دکەم، بکڕە', ar: 'تأكيد الشراء', en: 'Confirm Purchase' })}
              </button>
            </div>
          </div>
        )}
    </div>
  );

  if (embedded) return innerContent;

  return (
    <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4">
      {innerContent}
    </div>
  );
};
