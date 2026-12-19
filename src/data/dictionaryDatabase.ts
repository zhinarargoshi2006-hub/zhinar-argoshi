import type {
  CefrLevel,
  DictionaryCategory,
  DictionaryEntry,
  DictionaryExampleSentence,
  PartOfSpeech,
  TargetLanguage,
  UILanguage,
} from '../types/index.ts';
import type { DictRow } from './dictTypes.ts';
import { DICT_ROWS_1 } from './dictBank1.ts';
import { DICT_ROWS_2 } from './dictBank2.ts';
import { DICT_ROWS_3 } from './dictBank3.ts';
import { DICT_ROWS_4 } from './dictBank4.ts';
import { DICT_ROWS_5 } from './dictBank5.ts';
import { DICT_ROWS_6 } from './dictBank6.ts';
import { DICT_ROWS_7 } from './dictBank7.ts';
import { DICT_ROWS_8 } from './dictBank8.ts';
import { DICT_ROWS_9 } from './dictBank9.ts';
import { DICT_ROWS_10 } from './dictBank10.ts';
import { MULTILINGUAL_CURRICULUM_BANK } from './languageCurricula15.ts';

const LANG_ORDER: TargetLanguage[] = [
  'en', 'ku', 'badini', 'ar', 'tr', 'fa', 'de', 'fr', 'ru', 'zh', 'ja', 'ko', 'it', 'es', 'pt',
];

const AI_CACHE_KEY = 'ziman_saz_dict_ai_cache_v1';

export const DICTIONARY_CATEGORIES: DictionaryCategory[] = [
  'daily',
  'travel',
  'work',
  'health',
  'school',
  'business',
  'technology',
  'family',
  'food',
  'emotions',
];

export const CATEGORY_LABELS: Record<DictionaryCategory, Record<UILanguage, string>> = {
  daily: { ku: 'ژیانی ڕۆژانە', badini: 'ژیانا رۆژانە', ar: 'الحياة اليومية', en: 'Daily Life' },
  travel: { ku: 'گەشت و ڕێگا', badini: 'گەشت و رێک', ar: 'السفر والطرق', en: 'Travel' },
  work: { ku: 'کار و پیشە', badini: 'کار و پیشە', ar: 'العمل والمهن', en: 'Work' },
  health: { ku: 'تەندروستی', badini: 'ساخلەمی', ar: 'الصحة', en: 'Health' },
  school: { ku: 'خوێندن و زانست', badini: 'خاندن و زانست', ar: 'المدرسة والعلم', en: 'School & Science' },
  business: { ku: 'بازرگانی و کارگێڕی', badini: 'بازرگانی و کارگێڕی', ar: 'الأعمال والتجارة', en: 'Business' },
  technology: { ku: 'تەکنەلۆژیا', badini: 'تەکنۆلۆژیا', ar: 'التكنولوجيا', en: 'Technology' },
  family: { ku: 'خێزان و کۆمەڵگا', badini: 'خێزان و جڤاک', ar: 'الأسرة والمجتمع', en: 'Family' },
  food: { ku: 'خواردن و خواردنەوە', badini: 'خوارن و ڤەخوارن', ar: 'الطعام والشراب', en: 'Food & Drink' },
  emotions: { ku: 'هەست و سۆز', badini: 'هەست و سۆز', ar: 'المشاعر', en: 'Emotions' },
};

function deriveForms(enWord: string, pos: PartOfSpeech): string[] {
  const clean = enWord.trim();
  if (pos === 'noun' && !clean.includes(' ')) {
    const plural =
      /(s|x|z|ch|sh)$/i.test(clean)
        ? `${clean}es`
        : /[^aeiou]y$/i.test(clean)
        ? `${clean.slice(0, -1)}ies`
        : `${clean}s`;
    return [clean, plural];
  }
  if (pos === 'verb' && !clean.includes(' ')) {
    const ing = clean.endsWith('e') && !clean.endsWith('ee') ? `${clean.slice(0, -1)}ing` : `${clean}ing`;
    const past = clean.endsWith('e') ? `${clean}d` : `${clean}ed`;
    return [clean, ing, past];
  }
  return [clean];
}

function deriveWordFamily(enWord: string, pos: PartOfSpeech): string[] {
  const base = enWord.trim().split(' ')[0];
  if (!base || base.length < 3) return [enWord];
  if (pos === 'verb') return [base, `${base}er`, `${base}ing`];
  if (pos === 'adjective') return [base, `${base}ly`, `${base}ness`];
  if (pos === 'noun') return [base, `${base}s`];
  return [enWord];
}

function buildEntryFromRow(row: DictRow): DictionaryEntry {
  const [id, cefr, category, pos, phonetic, svgKind, synonymsCsv, antonymsCsv, collocationEn, tuple] = row;
  const translations = {} as Record<TargetLanguage, string>;
  LANG_ORDER.forEach((lang, idx) => {
    translations[lang] = tuple[idx];
  });

  const synonyms = synonymsCsv ? synonymsCsv.split(',').map((s) => s.trim()).filter(Boolean) : [];
  const antonyms = antonymsCsv ? antonymsCsv.split(',').map((s) => s.trim()).filter(Boolean) : [];

  return {
    id,
    cefr,
    category,
    partOfSpeech: pos,
    phonetic,
    svgKind,
    translations,
    forms: deriveForms(translations.en, pos),
    synonyms,
    antonyms,
    wordFamily: deriveWordFamily(translations.en, pos),
    collocations: collocationEn ? [collocationEn] : [],
    idiom:
      cefr === 'B2' || cefr === 'C1' || cefr === 'C2'
        ? {
            en: `"${translations.en}" in formal context (${collocationEn || translations.en})`,
            ku: `بەکارهێنانی فەرمی بۆ "${translations.ku}"`,
            badini: `بکارئینانا فەرمی بۆ "${translations.badini}"`,
            ar: `استخدام تعبيري لـ "${translations.ar}"`,
          }
        : undefined,
    examples: [],
    isPhrase: pos === 'phrase' || translations.en.includes(' '),
  };
}

function hydrateCoreEntries(): DictionaryEntry[] {
  const rawAll: DictRow[] = [
    ...DICT_ROWS_1,
    ...DICT_ROWS_2,
    ...DICT_ROWS_3,
    ...DICT_ROWS_4,
    ...DICT_ROWS_5,
    ...DICT_ROWS_6,
    ...DICT_ROWS_7,
    ...DICT_ROWS_8,
    ...DICT_ROWS_9,
    ...DICT_ROWS_10,
  ];
  const seen = new Set<string>();
  const out: DictionaryEntry[] = [];
  for (const row of rawAll) {
    if (seen.has(row[0])) continue;
    seen.add(row[0]);
    out.push(buildEntryFromRow(row));
  }
  return out;
}

export const CORE_DICTIONARY_ENTRIES: DictionaryEntry[] = hydrateCoreEntries();

function mapCurriculumCategory(rawCat: string): DictionaryCategory {
  const c = rawCat.toLowerCase();
  if (c.includes('travel') || c.includes('airport') || c.includes('hotel')) return 'travel';
  if (c.includes('food') || c.includes('shop') || c.includes('market') || c.includes('restaurant')) return 'food';
  if (c.includes('health') || c.includes('doctor') || c.includes('body')) return 'health';
  if (c.includes('school') || c.includes('study') || c.includes('science') || c.includes('language')) return 'school';
  if (c.includes('business') || c.includes('finance') || c.includes('economy')) return 'business';
  if (c.includes('work') || c.includes('job') || c.includes('career')) return 'work';
  if (c.includes('tech') || c.includes('digital') || c.includes('media')) return 'technology';
  if (c.includes('family') || c.includes('friend') || c.includes('people')) return 'family';
  if (c.includes('emotion') || c.includes('feeling')) return 'emotions';
  return 'daily';
}

export const CURRICULUM_PHRASE_ENTRIES: DictionaryEntry[] = MULTILINGUAL_CURRICULUM_BANK.map((p) => ({
  id: `phr_${p.id}`,
  cefr: p.cefr,
  category: mapCurriculumCategory(p.category),
  partOfSpeech: 'phrase' as PartOfSpeech,
  phonetic: p.phoneticHint,
  svgKind: 'book',
  translations: p.text,
  forms: [p.text.en],
  synonyms: [],
  antonyms: [],
  wordFamily: [],
  collocations: [],
  examples: [],
  isPhrase: true,
}));

// Extra contextual phrasebook lines per situation (always included in Situation Phrasebooks)
export interface SituationPhraseItem {
  id: string;
  category: DictionaryCategory;
  cefr: CefrLevel;
  translations: Record<TargetLanguage, string>;
}

const EXTRA_SITUATION_PHRASES: SituationPhraseItem[] = [
  {
    id: 'sp_daily_1',
    category: 'daily',
    cefr: 'A1',
    translations: {
      en: 'Good morning, how are you feeling today?',
      ku: 'بەیانیت باش، ئەمڕۆ هەستت چۆنە؟',
      badini: 'سپێدە باش، ئەڤرۆ تۆ چاوانی؟',
      ar: 'صباح الخير، كيف حالك اليوم؟',
      tr: 'Günaydın, bugün kendini nasıl hissediyorsun?',
      fa: 'صبح بخیر، امروز چطوری؟',
      de: 'Guten Morgen, wie fühlst du dich heute?',
      fr: 'Bonjour, comment vous sentez-vous aujourd’hui ?',
      ru: 'Доброе утро, как ты себя чувствуешь сегодня?',
      zh: '早上好，你今天感觉怎么样？',
      ja: 'おはようございます、今日の調子はいかがですか？',
      ko: '좋은 아침이에요, 오늘 기분이 어때요?',
      it: 'Buongiorno, come ti senti oggi?',
      es: 'Buenos días, ¿cómo te sientes hoy?',
      pt: 'Bom dia, como você está se sentindo hoje?',
    },
  },
  {
    id: 'sp_travel_1',
    category: 'travel',
    cefr: 'A2',
    translations: {
      en: 'Excuse me, which platform does the train leave from?',
      ku: 'ببوورە، شەمەندەفەرەکە لە کام سەکۆ دەڕوات؟',
      badini: 'ببورە، شەمەندەفەر ژ کیژ سەکۆی دچیت؟',
      ar: 'لو سمحت، من أي رصيف يغادر القطار؟',
      tr: 'Affedersiniz, tren hangi perondan kalkıyor?',
      fa: 'ببخشید، قطار از کدام سکو حرکت می‌کند؟',
      de: 'Entschuldigung, von welchem Gleis fährt der Zug ab?',
      fr: 'Excusez-moi, de quel quai part le train ?',
      ru: 'Извините, с какой платформы отправляется поезд?',
      zh: '请问，火车从哪个站台出发？',
      ja: 'すみません、電車は何番ホームから発車しますか？',
      ko: '실례합니다, 기차는 몇 번 승강장에서 출발하나요?',
      it: 'Mi scusi, da quale binario parte il treno?',
      es: 'Disculpe, ¿de qué andén sale el tren?',
      pt: 'Com licença, de qual plataforma sai o trem?',
    },
  },
  {
    id: 'sp_health_1',
    category: 'health',
    cefr: 'A2',
    translations: {
      en: 'I need to book an appointment with the doctor this afternoon.',
      ku: 'پێویستە دوای نیوەڕۆ وادەیەک لەگەڵ پزیشک بگرم.',
      badini: 'پێدڤیە پشتی نیڤرۆ ژڤانەکی دگەل نۆژداری بگرم.',
      ar: 'أحتاج إلى حجز موعد مع الطبيب بعد الظهر.',
      tr: 'Bu öğleden sonra doktorla randevu almam gerekiyor.',
      fa: 'باید برای بعدازظهر با پزشک نوبت بگیرم.',
      de: 'Ich muss heute Nachmittag einen Arzttermin vereinbaren.',
      fr: 'Je dois prendre rendez-vous chez le médecin cet après-midi.',
      ru: 'Мне нужно записаться к врачу на сегодня после обеда.',
      zh: '我需要预约今天下午看医生。',
      ja: '今日の午後に医者の予約を取る必要があります。',
      ko: '오늘 오후에 의사 진료를 예약해야 합니다.',
      it: 'Devo prenotare una visita dal medico questo pomeriggio.',
      es: 'Necesito pedir cita con el médico esta tarde.',
      pt: 'Preciso marcar uma consulta com o médico hoje à tarde.',
    },
  },
  {
    id: 'sp_work_1',
    category: 'work',
    cefr: 'B1',
    translations: {
      en: 'Please send me the updated schedule before our team meeting.',
      ku: 'تکایە پێش کۆبوونەوەی تیمەکەمان خشتە نوێکراوەکەم بۆ بنێرە.',
      badini: 'هیڤیە بەری کۆمبوونا تیما مە خشتێ نوی بۆ من بهنێرە.',
      ar: 'يرجى إرسال الجدول المحدّث قبل اجتماع فريقنا.',
      tr: 'Lütfen ekip toplantımızdan önce güncellenmiş programı bana gönder.',
      fa: 'لطفاً برنامه به‌روزرسانی‌شده را قبل از جلسه تیم برایم بفرستید.',
      de: 'Bitte sende mir den aktualisierten Zeitplan vor unserem Teamtreffen.',
      fr: 'Veuillez m’envoyer le planning mis à jour avant notre réunion d’équipe.',
      ru: 'Пожалуйста, отправьте мне обновлённое расписание до встречи команды.',
      zh: '请在团队会议前把更新后的日程表发给我。',
      ja: 'チームミーティングの前に最新のスケジュールを送ってください。',
      ko: '팀 회의 전에 업데이트된 일정을 보내 주세요.',
      it: 'Per favore, inviami il programma aggiornato prima della riunione.',
      es: 'Por favor, envíame el horario actualizado antes de nuestra reunión.',
      pt: 'Por favor, envie-me a agenda atualizada antes da reunião da equipe.',
    },
  },
  {
    id: 'sp_business_1',
    category: 'business',
    cefr: 'B2',
    translations: {
      en: 'We reviewed the budget and agreed on a fair long-term contract.',
      ku: 'پێداچوونەوەمان بە بودجەدا کرد و لەسەر گرێبەستێکی دادپەروەرانەی درێژخایەن ڕێککەوتین.',
      badini: 'مە پێداچوون د بودجەی دا کر و ل سەر گرێبەستەکا دادپەروەر رێککەفتین.',
      ar: 'راجعنا الميزانية واتفقنا على عقد عادل طويل الأمد.',
      tr: 'Bütçeyi gözden geçirdik ve adil bir uzun vadeli sözleşme üzerinde anlaştık.',
      fa: 'بودجه را بررسی کردیم و بر سر یک قرارداد بلندمدت منصفانه به توافق رسیدیم.',
      de: 'Wir haben das Budget geprüft und einen fairen langfristigen Vertrag vereinbart.',
      fr: 'Nous avons examiné le budget et convenu d’un contrat équitable à long terme.',
      ru: 'Мы рассмотрели бюджет и договорились о справедливом долгосрочном контракте.',
      zh: '我们审核了预算并达成了一项公平的长期合同。',
      ja: '予算を確認し、公正な長期契約に合意しました。',
      ko: '예산을 검토하고 공정한 장기 계약에 합의했습니다.',
      it: 'Abbiamo esaminato il budget e concordato un contratto equo a lungo termine.',
      es: 'Revisamos el presupuesto y acordamos un contrato justo a largo plazo.',
      pt: 'Revisamos o orçamento e concordamos com um contrato justo de longo prazo.',
    },
  },
  {
    id: 'sp_school_1',
    category: 'school',
    cefr: 'A2',
    translations: {
      en: 'Practicing five new words every morning improves memory quickly.',
      ku: 'مەشقکردنی پێنج وشەی نوێ هەموو بەیانییەک یادەوەری بە خێرایی باشتر دەکات.',
      badini: 'مەشقا پێنج پەیڤێن نوی هەر سپێدێ بیرهاتنێ ب بلەزی باشتر دکەت.',
      ar: 'ممارسة خمس كلمات جديدة كل صباح تحسّن الذاكرة بسرعة.',
      tr: 'Her sabah beş yeni kelime çalışmak hafızayı hızla geliştirir.',
      fa: 'تمرین پنج واژه جدید هر صبح حافظه را به سرعت تقویت می‌کند.',
      de: 'Jeden Morgen fünf neue Wörter zu üben verbessert das Gedächtnis schnell.',
      fr: 'Pratiquer cinq nouveaux mots chaque matin améliore vite la mémoire.',
      ru: 'Повторение пяти новых слов каждое утро быстро улучшает память.',
      zh: '每天早上练习五个新单词能迅速提高记忆力。',
      ja: '毎朝5つの新しい単語を練習すると記憶力が素早く向上します。',
      ko: '매일 아침 새 단어 다섯 개를 연습하면 기억력이 빠르게 향상됩니다.',
      it: 'Praticare cinque nuove parole ogni mattina migliora rapidamente la memoria.',
      es: 'Practicar cinco palabras nuevas cada mañana mejora rápido la memoria.',
      pt: 'Praticar cinco palavras novas toda manhã melhora a memória rapidamente.',
    },
  },
  {
    id: 'sp_technology_1',
    category: 'technology',
    cefr: 'B1',
    translations: {
      en: 'You can download this unit now and practice offline without internet.',
      ku: 'دەتوانیت ئەم یەکەیە ئێستا دابگریت و بەبێ ئینتەرنێت بە ئۆفلاین مەشق بکەیت.',
      badini: 'تۆ دشێی ئەڤێ ئێکەیێ نوکە دابگری و بێی ئینتەرنێت مەشقێ بکەی.',
      ar: 'يمكنك تنزيل هذه الوحدة الآن والتدرب بدون اتصال بالإنترنت.',
      tr: 'Bu üniteyi şimdi indirip internet olmadan çevrimdışı çalışabilirsin.',
      fa: 'می‌توانید همین الان این درس را دانلود کرده و بدون اینترنت تمرین کنید.',
      de: 'Du kannst diese Einheit jetzt herunterladen und offline ohne Internet üben.',
      fr: 'Vous pouvez télécharger cette unité maintenant et pratiquer hors ligne.',
      ru: 'Вы можете скачать этот раздел сейчас и заниматься офлайн без интернета.',
      zh: '你现在可以下载这个单元，并在没有网络的情况下离线练习。',
      ja: 'このユニットをダウンロードすればインターネットなしでオフライン練習できます。',
      ko: '지금 이 단원을 다운로드하면 인터넷 없이 오프라인으로 연습할 수 있습니다.',
      it: 'Puoi scaricare questa unità ora e fare pratica offline senza internet.',
      es: 'Puedes descargar esta unidad ahora y practicar sin conexión a internet.',
      pt: 'Você pode baixar esta unidade agora e praticar offline sem internet.',
    },
  },
  {
    id: 'sp_family_1',
    category: 'family',
    cefr: 'A1',
    translations: {
      en: 'Our whole family gathers at our grandmother’s house on Friday.',
      ku: 'هەموو خێزانەکەمان ڕۆژی هەینی لە ماڵی نەنکمان کۆدەبنەوە.',
      badini: 'هەمی خێزانا مە رۆژا ئینێ ل مالا داپیرا مە کۆمدبن.',
      ar: 'تجتمع عائلتنا كلها في بيت جدتنا يوم الجمعة.',
      tr: 'Cuma günü tüm ailemiz büyükannemizin evinde toplanır.',
      fa: 'تمام خانواده ما روز جمعه در خانه مادربزرگمان جمع می‌شوند.',
      de: 'Am Freitag versammelt sich unsere ganze Familie bei unserer Großmutter.',
      fr: 'Toute notre famille se réunit chez notre grand-mère vendredi.',
      ru: 'В пятницу вся наша семья собирается в доме бабушки.',
      zh: '星期五我们全家都在祖母家聚会。',
      ja: '金曜日に家族全員が祖母の家に集まります。',
      ko: '금요일에 우리 온 가족이 할머니 댁에 모입니다.',
      it: 'Venerdì tutta la nostra famiglia si riunisce a casa della nonna.',
      es: 'El viernes toda nuestra familia se reúne en casa de nuestra abuela.',
      pt: 'Na sexta-feira toda a nossa família se reúne na casa da nossa avó.',
    },
  },
  {
    id: 'sp_food_1',
    category: 'food',
    cefr: 'A1',
    translations: {
      en: 'Could I have warm bread, white cheese, and hot tea please?',
      ku: 'تکایە دەکرێت نانی گەرم و پەنیری سپی و چای گەرمم پێ بدەیت؟',
      badini: 'هیڤیە دێ شێی نانێ گەرم و پەنیرێ سپی و چایا گەرم بدەیە من؟',
      ar: 'هل يمكنني الحصول على خبز دافئ وجبن أبيض وشاي ساخن من فضلك؟',
      tr: 'Lütfen sıcak ekmek, beyaz peynir ve sıcak çay alabilir miyim?',
      fa: 'لطفاً می‌توانم نان گرم، پنیر سفید و چای داغ داشته باشم؟',
      de: 'Könnte ich bitte warmes Brot, weißen Käse und heißen Tee bekommen?',
      fr: 'Puis-je avoir du pain chaud, du fromage blanc et du thé chaud s’il vous plaît ?',
      ru: 'Можно мне тёплого хлеба, белого сыра и горячего чая, пожалуйста?',
      zh: '请问可以给我热面包、白奶酪和热茶吗？',
      ja: '温かいパンと白いチーズと熱い紅茶をいただけますか？',
      ko: '따뜻한 빵과 화이트 치즈, 그리고 뜨거운 차 좀 주시겠어요?',
      it: 'Posso avere del pane caldo, formaggio fresco e tè caldo per favore?',
      es: '¿Me puede dar pan tibio, queso blanco y té caliente, por favor?',
      pt: 'Poderia me trazer pão quentinho, queijo branco e chá quente, por favor?',
    },
  },
  {
    id: 'sp_emotions_1',
    category: 'emotions',
    cefr: 'A2',
    translations: {
      en: 'I feel proud and grateful whenever I finish a difficult lesson.',
      ku: 'هەر کاتێک وانەیەکی قورس تەواو دەکەم هەست بە شانازی و سوپاسگوزاری دەکەم.',
      badini: 'هەر دەمێ وانەیەکا زەحمەت تەمام دکەم هەست ب سەربلندی و سوپاسداریێ دکەم.',
      ar: 'أشعر بالفخر والامتنان كلما أكملت درساً صعباً.',
      tr: 'Zor bir dersi her bitirdiğimde gururlu ve minnettar hissediyorum.',
      fa: 'هر زمان که درس دشواری را تمام می‌کنم، احساس افتخار و قدردانی می‌کنم.',
      de: 'Ich bin stolz und dankbar, wann immer ich eine schwierige Lektion abschließe.',
      fr: 'Je me sens fier et reconnaissant chaque fois que je termine une leçon difficile.',
      ru: 'Я чувствую гордость и благодарность каждый раз, когда завершаю сложный урок.',
      zh: '每当我完成一节困难的课程时，我都感到自豪和感激。',
      ja: '難しいレッスンを終えるたびに誇らしく感謝の気持ちになります。',
      ko: '어려운 수업을 마칠 때마다 자부심과 감사함을 느낍니다.',
      it: 'Mi sento fiero e grato ogni volta che completo una lezione difficile.',
      es: 'Me siento orgulloso y agradecido cada vez que termino una lección difícil.',
      pt: 'Sinto-me orgulhoso e grato sempre que concluo uma lição difícil.',
    },
  },
];

import DICT_EXAMPLES_RAW from './dictExamples.json';

type CuratedExamplePack = Array<{
  kind: 'short' | 'medium' | 'long' | 'question' | 'dialogue';
  en: string;
  ku: string;
  badini: string;
  ar: string;
  pt: string;
}>;

const DICT_EXAMPLES_MAP = DICT_EXAMPLES_RAW as unknown as Record<string, CuratedExamplePack>;
const EXAMPLE_TRANSLATION_CACHE_KEY = 'ziman_saz_dict_ex_cache_v1';

const inMemoryExCache: Record<string, DictionaryExampleSentence[]> = (() => {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(EXAMPLE_TRANSLATION_CACHE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, DictionaryExampleSentence[]>) : {};
  } catch {
    return {};
  }
})();

export function getCachedTranslatedExamples(
  entryId: string,
  targetLang: TargetLanguage
): DictionaryExampleSentence[] | null {
  const key = `${entryId}:${targetLang}`;
  return inMemoryExCache[key] || null;
}

export function saveCachedTranslatedExamples(
  entryId: string,
  targetLang: TargetLanguage,
  examples: Array<{ kind: DictionaryExampleSentence['kind']; targetText: string; highlightWord: string }>,
  englishOrCuratedPack?: CuratedExamplePack,
  uiLang: UILanguage = 'ku'
): void {
  const key = `${entryId}:${targetLang}`;
  const formatted: DictionaryExampleSentence[] = examples.map((ex, idx) => {
    const base = englishOrCuratedPack?.[idx];
    const uiTranslation = base
      ? base[uiLang] || base.en
      : ex.targetText;
    return {
      kind: ex.kind,
      targetText: ex.targetText,
      uiTranslation,
      highlightWord: ex.highlightWord,
    };
  });
  inMemoryExCache[key] = formatted;
  try {
    if (typeof localStorage !== 'undefined') {
      const keys = Object.keys(inMemoryExCache);
      if (keys.length > 400) {
        delete inMemoryExCache[keys[0]];
      }
      localStorage.setItem(EXAMPLE_TRANSLATION_CACHE_KEY, JSON.stringify(inMemoryExCache));
    }
  } catch {}
}

export function getCuratedPackForEntry(entry: DictionaryEntry): CuratedExamplePack | null {
  if (entry.multilingualExamples && entry.multilingualExamples.length >= 5) {
    return entry.multilingualExamples;
  }
  const pack = DICT_EXAMPLES_MAP[entry.id];
  if (Array.isArray(pack) && pack.length >= 5) {
    return pack;
  }
  return null;
}

export const CORE_EXAMPLE_SUPPORTED_LANGS: readonly TargetLanguage[] = ['en', 'ku', 'badini', 'ar', 'pt'];

function findRelevantSituationExamples(
  entry: DictionaryEntry,
  targetLang: TargetLanguage,
  uiLang: UILanguage
): DictionaryExampleSentence[] {
  const catPhrases = [...EXTRA_SITUATION_PHRASES, ...CURRICULUM_PHRASE_ENTRIES.map((p) => ({
    id: p.id,
    category: p.category,
    cefr: p.cefr,
    translations: p.translations,
  }))].filter((p) => p.category === entry.category);
  const pool = catPhrases.length >= 5 ? catPhrases : EXTRA_SITUATION_PHRASES;
  const kinds: Array<DictionaryExampleSentence['kind']> = ['short', 'medium', 'long', 'question', 'dialogue'];
  return kinds.map((kind, i) => {
    const item = pool[i % pool.length];
    return {
      kind,
      targetText: item.translations[targetLang] || item.translations.en,
      uiTranslation: item.translations[uiLang] || item.translations.en,
      highlightWord: entry.translations[targetLang] || entry.translations.en,
    };
  });
}

export function getEntryExamples(
  entry: DictionaryEntry,
  targetLang: TargetLanguage,
  uiLang: UILanguage
): DictionaryExampleSentence[] {
  const pack = getCuratedPackForEntry(entry);
  const targetWord = entry.translations[targetLang] || entry.translations.en;

  if (pack) {
    // Direct curated sentences for en, ku, badini, ar, pt
    if (CORE_EXAMPLE_SUPPORTED_LANGS.includes(targetLang)) {
      const langKey = targetLang as 'en' | 'ku' | 'badini' | 'ar' | 'pt';
      return pack.slice(0, 5).map((item) => ({
        kind: item.kind,
        targetText: item[langKey] || item.en,
        uiTranslation: item[uiLang] || item.en,
        highlightWord: targetWord,
      }));
    }

    // Cached AI-translated real sentences for tr, fa, de, fr, ru, zh, ja, ko, it, es
    const cached = getCachedTranslatedExamples(entry.id, targetLang);
    if (cached && cached.length >= 5) {
      return cached.map((c, idx) => ({
        ...c,
        uiTranslation: pack[idx]?.[uiLang] || pack[idx]?.en || c.uiTranslation,
      }));
    }

    // Before online translation arrives, return English curated sentence paired with UI translation (never fake templates!)
    return pack.slice(0, 5).map((item) => ({
      kind: item.kind,
      targetText: item.en,
      uiTranslation: item[uiLang] || item.en,
      highlightWord: entry.translations.en,
    }));
  }

  if (entry.examples && entry.examples.length >= 5) {
    return entry.examples;
  }

  return findRelevantSituationExamples(entry, targetLang, uiLang);
}

// Quality check for Sorani & Badini Kurdish script (Arabic-based alphabet, rejects Latin garbage)
export function validateKurdishScript(text: string): boolean {
  const clean = text.trim();
  if (!clean) return false;
  const hasArabicKurdishChars = /[\u0600-\u06FF\u0750-\u077F]/.test(clean);
  const hasStrayLatinWords = /[a-zA-Z]{3,}/.test(clean);
  return hasArabicKurdishChars && !hasStrayLatinWords;
}

export function loadExpandedAiDictionaryCache(): DictionaryEntry[] {
  try {
    const raw = localStorage.getItem(AI_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveExpandedAiEntryToCache(entry: DictionaryEntry): DictionaryEntry[] {
  const existing = loadExpandedAiDictionaryCache();
  const normEn = (entry.translations.en || '').trim().toLowerCase();
  const filtered = existing.filter(
    (e) => e.id !== entry.id && (e.translations.en || '').trim().toLowerCase() !== normEn
  );
  const next = [entry, ...filtered].slice(0, 300);
  try {
    localStorage.setItem(AI_CACHE_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function getAllDictionaryEntries(): DictionaryEntry[] {
  const cached = loadExpandedAiDictionaryCache();
  if (cached.length === 0) return CORE_DICTIONARY_ENTRIES;
  const ids = new Set(CORE_DICTIONARY_ENTRIES.map((e) => e.id));
  return [...cached.filter((c) => !ids.has(c.id)), ...CORE_DICTIONARY_ENTRIES];
}

export function getSituationPhrasebooks(category?: DictionaryCategory | 'all') {
  const merged = [
    ...EXTRA_SITUATION_PHRASES,
    ...CURRICULUM_PHRASE_ENTRIES.map((p) => ({
      id: p.id,
      category: p.category,
      cefr: p.cefr,
      translations: p.translations,
    })),
  ];
  if (!category || category === 'all') return merged;
  return merged.filter((m) => m.category === category);
}

export function getDictionaryStats() {
  const cached = loadExpandedAiDictionaryCache();
  const phrasebooks = getSituationPhrasebooks('all');
  return {
    coreWordsCount: CORE_DICTIONARY_ENTRIES.length,
    phrasesCount: phrasebooks.length,
    expandedCachedCount: cached.length,
    totalLanguages: LANG_ORDER.length,
  };
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const maxLen = Math.max(a.length, b.length);
  if (Math.abs(a.length - b.length) > 3 && maxLen > 6) return 99;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] =
        a[i - 1] === b[j - 1]
          ? prev
          : 1 + Math.min(prev, dp[j], dp[j - 1]);
      prev = tmp;
    }
  }
  return dp[b.length];
}

export function searchDictionary(
  query: string,
  opts?: {
    category?: DictionaryCategory | 'all';
    cefr?: CefrLevel | 'all';
    pos?: PartOfSpeech | 'all';
    favouritesOnly?: boolean;
    favouriteIds?: string[];
    targetLang?: TargetLanguage;
    limit?: number;
  }
): DictionaryEntry[] {
  let pool = getAllDictionaryEntries();
  if (opts?.category && opts.category !== 'all') {
    pool = pool.filter((e) => e.category === opts.category);
  }
  if (opts?.cefr && opts.cefr !== 'all') {
    pool = pool.filter((e) => e.cefr === opts.cefr);
  }
  if (opts?.pos && opts.pos !== 'all') {
    pool = pool.filter((e) => e.partOfSpeech === opts.pos);
  }
  if (opts?.favouritesOnly) {
    const favSet = new Set(opts.favouriteIds || []);
    pool = pool.filter((e) => favSet.has(e.id));
  }

  const q = query.trim().toLowerCase();
  if (!q) {
    return pool.slice(0, opts?.limit ?? 120);
  }

  const scored: { entry: DictionaryEntry; rank: number }[] = [];
  for (const entry of pool) {
    let bestRank = 999;
    const candidates = [
      ...Object.values(entry.translations),
      entry.phonetic,
      ...entry.synonyms,
    ];
    for (const raw of candidates) {
      const val = (raw || '').toLowerCase();
      if (!val) continue;
      if (val === q) {
        bestRank = Math.min(bestRank, 0);
        break;
      } else if (val.startsWith(q)) {
        bestRank = Math.min(bestRank, 1);
      } else if (val.includes(q)) {
        bestRank = Math.min(bestRank, 2);
      } else if (q.length >= 3 && Math.abs(val.length - q.length) <= 2) {
        const dist = levenshtein(val, q);
        if (dist <= 2) {
          bestRank = Math.min(bestRank, 3 + dist);
        }
      }
    }
    if (bestRank < 999) {
      scored.push({ entry, rank: bestRank });
    }
  }

  scored.sort((a, b) => a.rank - b.rank || a.entry.cefr.localeCompare(b.entry.cefr));
  return scored.slice(0, opts?.limit ?? 80).map((s) => s.entry);
}

export function lookupWordInDictionary(
  rawWord: string,
  targetLang?: TargetLanguage
): DictionaryEntry | null {
  const clean = rawWord
    .replace(/[.,!?;:«»"'()؟،؛。、「」！？]/g, '')
    .trim()
    .toLowerCase();
  if (!clean) return null;

  const all = getAllDictionaryEntries();

  // Exact match in priority language first
  if (targetLang) {
    const exactTarget = all.find(
      (e) => (e.translations[targetLang] || '').trim().toLowerCase() === clean
    );
    if (exactTarget) return exactTarget;
  }

  // Exact match across all 15 languages or forms
  const exactAny = all.find(
    (e) =>
      Object.values(e.translations).some((v) => v.trim().toLowerCase() === clean) ||
      e.forms.some((f) => f.trim().toLowerCase() === clean)
  );
  if (exactAny) return exactAny;

  // Prefix / stem match for inflected forms (e.g., running -> run, bakery -> bake)
  if (clean.length >= 4) {
    const stemMatch = all.find((e) => {
      const tgt = targetLang ? (e.translations[targetLang] || '').toLowerCase() : '';
      const en = e.translations.en.toLowerCase();
      return (
        (tgt.length >= 3 && clean.startsWith(tgt)) ||
        (en.length >= 3 && clean.startsWith(en))
      );
    });
    if (stemMatch) return stemMatch;
  }

  return null;
}
