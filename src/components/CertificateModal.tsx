import React, { useState } from 'react';
import { TargetLanguage, UILanguage } from '../types';
import { getLearningLanguageMeta, pickUi } from '../data/languages';
import { getEarnedCefrLevel } from '../data/speakingStages1000';
import { KurdistanFlag } from './KurdistanFlag';
import { KuVoiceLogo } from './KuVoiceLogo';
import { X, Printer, Award, Lock } from 'lucide-react';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  uiLang: UILanguage;
  targetLang: TargetLanguage;
  unlockedStage: number;
  completedStageScores: Record<number, number>;
  currentCefr: string;
  placementCompleted?: boolean;
  placementCefr?: string;
  studentName?: string;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  uiLang,
  targetLang,
  unlockedStage,
  completedStageScores,
  placementCompleted = false,
  placementCefr,
  studentName,
}) => {
  const [nameInput, setNameInput] = useState(studentName || '');

  if (!isOpen) return null;

  const completedStagesCount = Object.keys(completedStageScores).length;
  const highestCompletedStage =
    completedStagesCount > 0 ? Math.max(...Object.keys(completedStageScores).map(Number)) : 0;
  const hasCompletedAtLeastOneStage = unlockedStage > 1 || completedStagesCount > 0;
  const verifiedCefr = getEarnedCefrLevel(
    completedStageScores,
    Boolean(placementCompleted),
    placementCefr,
    unlockedStage
  );
  const avgScore =
    completedStagesCount > 0
      ? Math.round(
          Object.values(completedStageScores).reduce((sum, v) => sum + v, 0) / completedStagesCount
        )
      : 0;

  const langMeta = getLearningLanguageMeta(targetLang);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-0 sm:p-4">
      <div className="w-full h-[100dvh] sm:h-auto sm:max-w-2xl sm:max-h-[92vh] overflow-y-auto rounded-none sm:rounded-3xl bg-white dark:bg-[#0B132B] border-0 sm:border border-slate-200 dark:border-slate-700 shadow-2xl p-4 sm:p-6 space-y-5 text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <Award className="w-5 h-5 text-amber-500 shrink-0" />
            <h2 className="text-base sm:text-lg font-black wrap-safe">
              {pickUi(uiLang, {
                ku: 'بڕوانامەی تەواوکردنی کۆرسی ZIMAN SAZ — زمان ساز',
                badini: 'باوەرناما تەمامکرنا کۆرسێ ZIMAN SAZ — زمان ساز',
                ar: 'شهادة إتمام دورة ZIMAN SAZ — زمان ساز',
                en: 'ZIMAN SAZ — زمان ساز Course-Completion Certificate',
              })}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!hasCompletedAtLeastOneStage ? (
          <div className="p-8 text-center space-y-3 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/15 flex items-center justify-center text-amber-500">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-black">
              {pickUi(uiLang, {
                ku: 'سەرەتا لانیکەم قۆناغێک تەواو بکە',
                badini: 'دەستپێکێ هەرە کێم قۆناغەکێ تەمام بکە',
                ar: 'أكمل مرحلة واحدة على الأقل أولاً',
                en: 'Complete at Least One Stage First',
              })}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              {pickUi(uiLang, {
                ku: 'بڕوانامەی ZIMAN SAZ — زمان ساز دوای تەواوکردنی قۆناغێکی مەشق دەکرێتەوە. ئەمە تەنها بڕوانامەی تەواوکردنی کۆرسی ناو ئەپە، فەرمی یان باوەڕپێکراو نییە و جێگرەوەی IELTS یان TOEFL نییە.',
                badini: 'باوەرناما ZIMAN SAZ — زمان ساز پشتی تەمامکرنا قۆناغەکا مەشقێ ڤەدبیت. ئەڤە تەنها باوەرناما ناڤ ئەپێ یە، فەرمی و باوەرپێکری نینە و جهێ IELTS یان TOEFL ناگریت.',
                ar: 'تفتح شهادة إتمام دورة ZIMAN SAZ — زمان ساز بعد إكمال مرحلة تدريبية بنجاح. هذه شهادة إتمام داخل التطبيق فقط، وليست شهادة رسمية أو معتمدة، ولا تُغني عن اختبارات IELTS أو TOEFL.',
                en: 'The ZIMAN SAZ — زمان ساز Course Certificate unlocks after finishing at least one learning stage. It is an in-app course-completion certificate only, not an official or accredited certificate, and not a substitute for IELTS or TOEFL.',
              })}
            </p>
          </div>
        ) : (
          <>
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                {pickUi(uiLang, {
                  ku: 'ناوی فێرخواز لەسەر بڕوانامەکە',
                  badini: 'ناڤێ فێرخوازێ ل سەر باوەرنامێ',
                  ar: 'اسم المتعلم على الشهادة',
                  en: 'Learner Name on Certificate',
                })}
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={pickUi(uiLang, {
                  ku: 'ناوی تەواوت بنووسە...',
                  badini: 'ناڤێ خۆ یێ تەمام بنڤیسە...',
                  ar: 'اكتب اسمك الكامل...',
                  en: 'Enter your full name...',
                })}
                className="w-full h-11 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 text-sm font-bold"
              />
            </div>

            {/* Printable Certificate Canvas */}
            <div className="rounded-2xl border-4 border-[#FFD100] bg-gradient-to-br from-[#0B132B] via-[#14213D] to-[#0B132B] text-white p-5 sm:p-8 text-center space-y-5 shadow-xl relative overflow-hidden">
              {/* Top Kurdistan Tricolor Accent Line */}
              <div className="flex h-1.5 w-full rounded-full overflow-hidden">
                <div className="flex-1 bg-[#ED2024]" />
                <div className="flex-1 bg-white" />
                <div className="flex-1 bg-[#009739]" />
              </div>

              <div className="flex items-center justify-between gap-2">
                <KuVoiceLogo size="sm" showText={false} glow={false} theme="dark" />
                <span className="text-xs font-black tracking-widest text-[#FFD100] uppercase">
                  ZIMAN SAZ — زمان ساز
                </span>
                <KurdistanFlag size="sm" glow={false} />
              </div>

              <div className="space-y-2 py-2">
                <p className="text-xs uppercase tracking-widest text-amber-300 font-bold">
                  {pickUi(uiLang, {
                    ku: 'بڕوانامەی تەواوکردنی قۆناغی کۆرس',
                    badini: 'باوەرناما تەمامکرنا قۆناغا کۆرسی',
                    ar: 'شهادة إتمام مرحلة تدريبية',
                    en: 'Course-Completion Certificate — Practice Summary',
                  })}
                </p>
                <h3 className="text-2xl sm:text-3xl font-black text-white">
                  {nameInput.trim() || studentName || 'ZIMAN SAZ Learner'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-lg mx-auto">
                  {pickUi(uiLang, {
                    ku: `قۆناغی ${highestCompletedStage}ی لە کۆرسی زمانی ${langMeta.names.ku} بە ئەنجامی مەشقی ${avgScore}٪ تەواو کرد.`,
                    badini: `قۆناغا ${highestCompletedStage} د کۆرسێ زمانێ ${langMeta.names.badini} دا ب ئەنجامێ مەشقا ${avgScore}٪ تەمام کر.`,
                    ar: `أتم المرحلة ${highestCompletedStage} في مسار لغة ${langMeta.names.ar} بمتوسط أداء تدريبي ${avgScore}%.`,
                    en: `Completed Stage ${highestCompletedStage} in ${langMeta.names.en} with a ${avgScore}% practice score average.`,
                  })}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center bg-white/5 rounded-xl p-3 border border-white/10">
                <div>
                  <span className="text-[11px] text-slate-400 block">
                    {pickUi(uiLang, { ku: 'قۆناغی مەشق', badini: 'قۆناغا مەشقێ', ar: 'المرحلة', en: 'Practice Stage' })}
                  </span>
                  <span className="text-sm font-black text-[#FFD100]">{highestCompletedStage} / 1000</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">
                    {pickUi(uiLang, { ku: 'تێکڕای مەشق', badini: 'تێکڕا مەشقێ', ar: 'المتوسط التدريبي', en: 'Practice Avg' })}
                  </span>
                  <span className="text-sm font-black text-emerald-400">{avgScore}%</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">
                    {pickUi(uiLang, { ku: 'ئاستی مەشق', badini: 'ئاستێ مەشقێ', ar: 'مستوى التدريب', en: 'Practice Level' })}
                  </span>
                  <span className="text-sm font-black text-white">{verifiedCefr}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-300">
                <span className="font-bold text-amber-300 text-start">
                  {pickUi(uiLang, {
                    ku: 'تێبینی: ئەمە تەنها بڕوانامەی تەواوکردنی کۆرسی ناو ئەپی ZIMAN SAZ ـە، بڕوانامەیەکی فەرمی یان باوەڕپێکراو نییە و جێگرەوەی IELTS یان TOEFL نییە.',
                    badini: 'تێبینی: ئەڤە تەنها باوەرناما تەمامکرنا کۆرسێ ناڤ ئەپێ ZIMAN SAZ ـە، باوەرنامەکا فەرمی و باوەرپێکری نینە و جهێ IELTS یان TOEFL ناگریت.',
                    ar: 'ملاحظة: هذه شهادة إتمام دورة داخل تطبيق ZIMAN SAZ فقط، وليست شهادة رسمية أو معتمدة، وليست بديلاً عن اختبارات IELTS أو TOEFL.',
                    en: 'Notice: In-app ZIMAN SAZ — زمان ساز course-completion certificate only. Not an official or accredited certificate and not a substitute for IELTS or TOEFL.',
                  })}
                </span>
                <span className="shrink-0">{new Date().toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#009739] hover:bg-emerald-700 text-white text-xs font-black cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>{pickUi(uiLang, { ku: 'چاپکردن / PDF', badini: 'چاپکرن / PDF', ar: 'طباعة / حفظ PDF', en: 'Print / Save PDF' })}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
