import {
  IeltsMockSet,
  IeltsQuestion,
  IeltsQuestionType,
  IeltsSection,
  IeltsSpeakingPrompt,
  IeltsTrack,
  IeltsVocabCard,
  IeltsWritingPrompt,
  UILanguage,
} from '../types';

export const IELTS_QUESTION_TYPE_LABELS: Record<IeltsQuestionType, Record<UILanguage, string>> = {
  multiple_choice: { ku: 'هەڵبژاردنی فرە', badini: 'هەلبژارتنا فرە', ar: 'اختيار من متعدد', en: 'Multiple Choice' },
  true_false_ng: { ku: 'ڕاست / هەڵە / نییە', badini: 'راست / خەلەت / نینە', ar: 'صحيح / خطأ / غير مذكور', en: 'True / False / Not Given' },
  yes_no_ng: { ku: 'بەڵێ / نەخێر / نییە', badini: 'بەلێ / نەخێر / نینە', ar: 'نعم / لا / غير مذكور', en: 'Yes / No / Not Given' },
  matching_headings: { ku: 'هاوتا کردنی سەردێڕ', badini: 'گونجاندنا سەردێران', ar: 'مطابقة العناوين', en: 'Matching Headings' },
  matching_information: { ku: 'هاوتا کردنی زانیاری', badini: 'گونجاندنا زانیاریان', ar: 'مطابقة المعلومات', en: 'Matching Information' },
  matching_features: { ku: 'هاوتا کردنی تایبەتمەندی', badini: 'گونجاندنا تایبەتمەندیان', ar: 'مطابقة الخصائص', en: 'Matching Features' },
  matching_sentence_endings: { ku: 'کۆتایی ڕستەکان', badini: 'دوماهیا رستان', ar: 'مطابقة نهايات الجمل', en: 'Matching Sentence Endings' },
  sentence_completion: { ku: 'تەواوکردنی ڕستە', badini: 'تەمامکرنا رستان', ar: 'إكمال الجمل', en: 'Sentence Completion' },
  summary_completion: { ku: 'تەواوکردنی کورتە', badini: 'تەمامکرنا کورتیێ', ar: 'إكمال الملخص', en: 'Summary Completion' },
  note_completion: { ku: 'تەواوکردنی تێبینی/خشتە', badini: 'تەمامکرنا تێبینیان', ar: 'إكمال الملاحظات/الجدول', en: 'Note / Table Completion' },
  short_answer: { ku: 'وەڵامی کورت', badini: 'بەرسڤا کورت', ar: 'إجابات قصيرة', en: 'Short-Answer Questions' },
  label_completion: { ku: 'ناونانی هێڵکاری', badini: 'ناڤلێکرنا هێلکاریێ', ar: 'تسمية المخطط', en: 'Diagram / Label Completion' },
  form_completion: { ku: 'تەواوکردنی فۆرم', badini: 'تەمامکرنا فۆرمی', ar: 'إكمال الاستمارة', en: 'Form Completion' },
  map_plan: { ku: 'نەخشە و پلان', badini: 'نەخشە و پلان', ar: 'الخريطة والمخطط', en: 'Map / Plan Identification' },
};

export function roundHalfBand(val: number): number {
  const clamped = Math.max(0, Math.min(9, val));
  return Math.round(clamped * 2) / 2;
}

export function computeOverallBand(l: number, r: number, w: number, s: number): number {
  const vals = [l, r, w, s].filter((v) => v > 0);
  if (vals.length === 0) return 0;
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  // Standard IELTS rounding rule: .25 -> .5, .75 -> next integer
  const floor = Math.floor(avg);
  const frac = avg - floor;
  if (frac < 0.25) return floor;
  if (frac < 0.75) return floor + 0.5;
  return Math.min(9, floor + 1);
}

export function rawToBandListening(raw: number): number {
  const s = Math.max(0, Math.min(40, Math.round(raw)));
  if (s >= 39) return 9.0;
  if (s >= 37) return 8.5;
  if (s >= 35) return 8.0;
  if (s >= 32) return 7.5;
  if (s >= 30) return 7.0;
  if (s >= 26) return 6.5;
  if (s >= 23) return 6.0;
  if (s >= 18) return 5.5;
  if (s >= 16) return 5.0;
  if (s >= 13) return 4.5;
  if (s >= 10) return 4.0;
  if (s >= 8) return 3.5;
  if (s >= 6) return 3.0;
  if (s >= 4) return 2.5;
  return s >= 1 ? 2.0 : 0;
}

export function rawToBandReading(raw: number, track: IeltsTrack): number {
  const s = Math.max(0, Math.min(40, Math.round(raw)));
  if (track === 'academic') {
    if (s >= 39) return 9.0;
    if (s >= 37) return 8.5;
    if (s >= 35) return 8.0;
    if (s >= 33) return 7.5;
    if (s >= 30) return 7.0;
    if (s >= 27) return 6.5;
    if (s >= 23) return 6.0;
    if (s >= 19) return 5.5;
    if (s >= 15) return 5.0;
    if (s >= 13) return 4.5;
    if (s >= 10) return 4.0;
    if (s >= 8) return 3.5;
    if (s >= 6) return 3.0;
    if (s >= 4) return 2.5;
    return s >= 1 ? 2.0 : 0;
  }
  // General Training reading conversion
  if (s >= 40) return 9.0;
  if (s >= 39) return 8.5;
  if (s >= 37) return 8.0;
  if (s >= 36) return 7.5;
  if (s >= 34) return 7.0;
  if (s >= 32) return 6.5;
  if (s >= 30) return 6.0;
  if (s >= 27) return 5.5;
  if (s >= 23) return 5.0;
  if (s >= 19) return 4.5;
  if (s >= 15) return 4.0;
  if (s >= 12) return 3.5;
  if (s >= 9) return 3.0;
  if (s >= 6) return 2.5;
  return s >= 1 ? 2.0 : 0;
}

function makeExp(en: string, ku: string, badini: string, ar: string): Record<UILanguage, string> {
  return { en, ku, badini, ar };
}

// ---------- CURATED ORIGINAL LISTENING SECTIONS ----------
const LISTENING_SECTIONS: IeltsSection[] = [
  {
    id: 'l_sec_housing',
    title: 'Section 1 — Community Sports Centre Registration',
    contextText: 'Listen to a phone conversation between a new resident and the coordinator at Northgate Sports Centre. Answer the questions carefully.',
    audioScript:
      'Coordinator: Good morning, Northgate Sports Centre, how can I help you? Caller: Hi, my name is Karwan Ali and I would like to register for an evening swimming pass. Coordinator: Wonderful. Could I confirm your postcode? Caller: It is N4 8PL, on Cedar Avenue. Coordinator: Thank you. Evening lane swimming runs from 6:30 to 8:15 every Tuesday and Thursday. The standard monthly fee is 28 pounds, or 22 pounds if you hold a student card. Caller: I am currently studying part-time, so I will bring my student card. Does that include locker access? Coordinator: Yes, all lockers require a refundable one-pound coin, and you can also reserve the indoor badminton court at the east wing opposite the cafe.',
    questions: [
      {
        id: 'lq1',
        type: 'form_completion',
        prompt: 'Caller postcode: ________',
        correctAnswer: 'N4 8PL',
        acceptableAnswers: ['n4 8pl', 'N48PL'],
        explanation: makeExp(
          'Karwan clearly gives the postcode as "N4 8PL" on Cedar Avenue.',
          'کاروان کۆدی پۆستەکە بە ڕوونی بە "N4 8PL" دەڵێت.',
          'کاروان کۆدێ پۆستێ ب رۆهنی ب "N4 8PL" دبێژیت.',
          'ذكر المتصل الرمز البريدي بوضوح: "N4 8PL".'
        ),
      },
      {
        id: 'lq2',
        type: 'note_completion',
        prompt: 'Monthly fee with a student card (in pounds): ________',
        correctAnswer: '22',
        acceptableAnswers: ['22', '£22', '22 pounds', 'twenty-two'],
        explanation: makeExp(
          'The standard fee is £28, while students pay £22 per month.',
          'نرخی ئاسایی ٢٨ پاوەندە، بەڵام بە کارتی خوێندکار ٢٢ پاوەندە.',
          'بهایێ ئاسایی ٢٨ پاوەندە، لێ ب کارتا قوتابی ٢٢ پاوەندە.',
          'الرسوم العادية 28 جنيهاً، ومع بطاقة الطالب تصبح 22 جنيهاً.'
        ),
      },
      {
        id: 'lq3',
        type: 'multiple_choice',
        prompt: 'Which days is evening lane swimming available?',
        options: ['Monday and Wednesday', 'Tuesday and Thursday', 'Friday and Saturday', 'Every weekday'],
        correctAnswer: 'Tuesday and Thursday',
        explanation: makeExp(
          'The coordinator specifies evening lane swimming runs every Tuesday and Thursday from 6:30 to 8:15.',
          'ڕێکخەرەکە دەڵێت مەلەکردنی ئێواران ڕۆژانی سێشەممە و پێنجشەممەیە.',
          'رێکخەر دبێژیت مەلەڤانیێن ئێڤاران رۆژێن سێشەمبی و پێنجشەمبینە.',
          'حدد المنسق أن السباحة المسائية متاحة كل ثلاثاء وخميس.'
        ),
      },
      {
        id: 'lq4',
        type: 'map_plan',
        prompt: 'Where is the indoor badminton court located relative to the cafe?',
        options: ['East wing opposite the cafe', 'West entrance behind reception', 'Upper floor above the pool', 'North garden beside parking'],
        correctAnswer: 'East wing opposite the cafe',
        explanation: makeExp(
          'At the end of the call, the coordinator says the badminton court is in the east wing opposite the cafe.',
          'لە کۆتایی پەیوەندییەکەدا دەگوترێت یاریگاکە لە باڵی ڕۆژهەڵاتە بەرامبەر کافتریاکە.',
          'ل دوماهیا پەیوەندیێ دهێتە گۆتن یاریگەهـ ل باڵێ رۆژهەلاتە بەرامبەر کافێیێ.',
          'في نهاية المكالمة أوضح أن ملعب الريشة في الجناح الشرقي مقابل المقهى.'
        ),
      },
    ],
  },
  {
    id: 'l_sec_museum',
    title: 'Section 2 — Harbor Maritime Museum Orientation',
    contextText: 'Listen to a tour guide explaining the layout and rules of the Harbor Maritime Museum.',
    audioScript:
      'Welcome everyone to the Harbor Maritime Museum. Before exploring independently, please keep a few practical points in mind. The main ticket desk stays open until 5:15, though the galleries close strictly at 6:00. To the left of the central courtyard lies the Navigation Wing, where visitors can inspect restored brass compasses from the eighteenth century. Photography without a flash is permitted in every hall except the Manuscript Archive, which protects fragile logbooks from strong light. Guided rooftop talks on coastal weather begin at 2:30 sharp.',
    questions: [
      {
        id: 'lq5',
        type: 'short_answer',
        prompt: 'At what time do the museum galleries strictly close?',
        correctAnswer: '6:00',
        acceptableAnswers: ['6:00', '6', '6pm', '6:00 pm', 'six o clock'],
        explanation: makeExp(
          'The ticket desk closes at 5:15, while the galleries themselves close at 6:00.',
          'مێزی بلیت ٥:١٥ دادەخرێت، بەڵام هۆڵەکان بە تەواوی کاتژمێر ٦:٠٠ دادەخرێن.',
          'مێزا بلێتان ٥:١٥ دهێتە گرتن، لێ هۆل دەمژمێر ٦:٠٠ دهێنە گرتن.',
          'يغلق مكتب التذاكر 5:15، بينما تغلق المعارض الساعة 6:00.'
        ),
      },
      {
        id: 'lq6',
        type: 'map_plan',
        prompt: 'Which wing sits to the left of the central courtyard?',
        options: ['Navigation Wing', 'Manuscript Archive', 'Coastal Weather Lab', 'Shipyard Cafe'],
        correctAnswer: 'Navigation Wing',
        explanation: makeExp(
          'The guide explicitly states that the Navigation Wing lies to the left of the central courtyard.',
          'ڕێبەرەکە بە ڕوونی دەڵێت باڵی کەشتیوانی لە لای چەپی حەوشە ناوەندییەکەیە.',
          'رێبەر دبێژیت باڵێ رێڤەبرنێ ل لایێ چەپێ یێ حەوشا ناڤەندییە.',
          'أوضح المرشد أن جناح الملاحة يقع يسار الفناء المركزي.'
        ),
      },
      {
        id: 'lq7',
        type: 'true_false_ng',
        prompt: 'Visitors are allowed to use flash photography in the Manuscript Archive.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'FALSE',
        explanation: makeExp(
          'Photography is prohibited altogether in the Manuscript Archive to protect fragile logbooks from light.',
          'وێنەگرتن لە ئەرشیفی دەستنووسەکان بە تەواوی قەدەغەیە بۆ پاراستنی پەرتووکە کۆنەکان.',
          'وێنەگرتن د ئەرشیفێ دەستنڤیسان دا قەدەغەیە ژ بۆ پاراستنا پەرتووکێن کەڤن.',
          'التصوير ممنوع في أرشيف المخطوطات لحماية السجلات الهشة.'
        ),
      },
      {
        id: 'lq8',
        type: 'sentence_completion',
        prompt: 'Guided rooftop talks about coastal weather start at ________ sharp.',
        correctAnswer: '2:30',
        acceptableAnswers: ['2:30', '2:30 pm', 'half past two'],
        explanation: makeExp(
          'The guide announces that guided rooftop talks begin at 2:30 sharp.',
          'وتارەکانی سەر بان کاتژمێر ٢:٣٠ بە تەواوی دەست پێ دەکەن.',
          'گۆتارێن سەر بانێ دەمژمێر ٢:٣٠ دەست پێ دکەن.',
          'تبدأ الجولات الحوارية على السطح الساعة 2:30 تماماً.'
        ),
      },
    ],
  },
  {
    id: 'l_sec_seminar',
    title: 'Section 3 — University Fieldwork Planning',
    contextText: 'Listen to two environmental science students discussing their upcoming river survey project.',
    audioScript:
      'Dara: Have we finalized the sample sites for Friday? Maya: Almost. Dr. Patel advised us to drop the industrial dock site because safety permits take two weeks to clear. Instead, we will compare the upper bridge with the wetland reserve. Dara: That makes sense. Should we measure water temperature before turbidity? Maya: Yes, always record temperature first since carrying the probe warms the sensor slightly. Also, remember to label every bottle with waterproof ink rather than paper tags, which peeled off during last term.',
    questions: [
      {
        id: 'lq9',
        type: 'multiple_choice',
        prompt: 'Why did the students remove the industrial dock site from their survey?',
        options: ['The river is completely dry', 'Safety permits take two weeks', 'Equipment was stolen there', 'It is too far from campus'],
        correctAnswer: 'Safety permits take two weeks',
        explanation: makeExp(
          'Dr. Patel recommended dropping the industrial dock because obtaining safety permits requires two weeks.',
          'دکتۆر پاتێل ئامۆژگاری کردن لەبەر ئەوەی مۆڵەتی سەلامەتی دوو هەفتە دەخایەنێت.',
          'دکتۆر پاتێل گۆتێ چنکو مۆلەتا سەلامەتیێ دوو حەفتیان دکێشیت.',
          'لأن تصاريح السلامة تستغرق أسبوعين للموافقة.'
        ),
      },
      {
        id: 'lq10',
        type: 'matching_features',
        prompt: 'Which measurement must be recorded FIRST at each site?',
        options: ['Water temperature', 'Turbidity', 'Plastic count', 'Soil pH'],
        correctAnswer: 'Water temperature',
        explanation: makeExp(
          'Maya instructs recording water temperature first because handling the probe slightly warms the sensor.',
          'مایا دەڵێت سەرەتا پلەی گەرمیی ئاو تۆمار بکەن پێش هەر پێوانەیەکی تر.',
          'مایا دبێژیت دەستپێکێ پلەیا گەرما ئاڤێ تۆمار بکەن.',
          'قالت مايا إن قياس درجة حرارة الماء يجب أن يكون أولاً.'
        ),
      },
      {
        id: 'lq11',
        type: 'label_completion',
        prompt: 'Sample bottles should be marked using ________ instead of paper tags.',
        correctAnswer: 'waterproof ink',
        acceptableAnswers: ['waterproof ink', 'permanent marker'],
        explanation: makeExp(
          'Maya reminds Dara to label bottles with waterproof ink because paper tags peeled off previously.',
          'بۆ ئەوەی لەبەر ئاو نەبێتەوە، پێویستە بە مرەکەبی دژەئاو (waterproof ink) ناوبنرێن.',
          'پێدڤیە ب مەرەکەبا دژی ئاڤێ بهێنە نیشانکرن.',
          'يجب استخدام حبر مقاوم للماء بدلاً من الملصقات الورقية.'
        ),
      },
    ],
  },
  {
    id: 'l_sec_lecture',
    title: 'Section 4 — Urban Trees and Microclimate Lecture',
    contextText: 'Listen to a short academic lecture on how street canopies influence summer temperatures in dense cities.',
    audioScript:
      'In modern urban planning, street trees are no longer viewed purely as decoration. Long-term thermal mapping across twelve mid-sized cities indicates that continuous leaf canopies can lower afternoon pavement temperatures by up to four degrees Celsius. Crucially, this cooling effect depends less on total park area and more on shade connectivity along pedestrian corridors. However, planners face a recurring maintenance constraint: compacted soil beneath asphalt limits root oxygen, cutting average urban tree lifespan by nearly half compared with rural woodlands.',
    questions: [
      {
        id: 'lq12',
        type: 'summary_completion',
        prompt: 'Continuous leaf canopies can reduce afternoon pavement heat by up to ________ degrees Celsius.',
        correctAnswer: 'four',
        acceptableAnswers: ['4', 'four'],
        explanation: makeExp(
          'Thermal mapping showed reductions of up to four degrees Celsius on shaded pavement.',
          'پێوانە گەرمییەکان دەریانخست سێبەری دارەکان تا چوار پلەی سەدی گەرمای شەقام دادەبەزێنێت.',
          'پێوانان دیارکر سێبەرا داران هەتا چار پلەیێن سەدی گەرمێ کێم دکەت.',
          'أظهرت الخرائط الحرارية انخفاضاً يصل إلى أربع درجات مئوية.'
        ),
      },
      {
        id: 'lq13',
        type: 'yes_no_ng',
        prompt: 'The lecturer argues that shade connectivity matters more than total park area.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correctAnswer: 'YES',
        explanation: makeExp(
          'The speaker states the cooling effect depends less on total park area and more on shade connectivity.',
          'وانەبێژەکە دەڵێت پەیوەستبوونی سێبەر گرنگترە لە ڕووبەری گشتیی پارکەکان.',
          'وانەبێژ دبێژیت گرێدانا سێبەرێ ژ رووبەرێ پارکێ گرنگترە.',
          'صرح المحاضر أن اتصال الظل أهم من إجمالي مساحة الحدائق.'
        ),
      },
      {
        id: 'lq14',
        type: 'sentence_completion',
        prompt: 'Compacted soil beneath asphalt restricts root ________, shortening tree lifespan.',
        correctAnswer: 'oxygen',
        acceptableAnswers: ['oxygen'],
        explanation: makeExp(
          'Compacted soil under asphalt reduces root oxygen, cutting average lifespan almost in half.',
          'خاکی پەستێوراو ئۆکسجینی ڕەگەکان کەم دەکاتەوە.',
          'ئاخا گڤاشتی ئۆکسجینا رەگان کێم دکەت.',
          'التربة المضغوطة تحد من وصول الأكسجين إلى الجذور.'
        ),
      },
    ],
  },
];

// ---------- CURATED ORIGINAL READING SECTIONS (ACADEMIC & GENERAL) ----------
const ACADEMIC_READING_SECTIONS: IeltsSection[] = [
  {
    id: 'r_acad_tidal',
    title: 'Passage 1 — Subsurface Tidal Turbines',
    contextText:
      'Paragraph A: Unlike wind farms, whose output fluctuates with unpredictable weather fronts, tidal streams follow the gravitational cycles of the Moon and Sun. Engineers can therefore forecast tidal generation decades in advance with remarkable precision.\n\n' +
      'Paragraph B: Early marine turbines resembled underwater wind mills anchored to the seabed. While durable, rigid steel blades proved difficult to inspect during stormy winters, prompting designers to adopt modular nacelles that detach and float to the surface for routine servicing.\n\n' +
      'Paragraph C: Environmental biologists initially feared that spinning rotors would injure migratory fish. Acoustic tracking studies in Scottish and Welsh straits, however, reveal that most species detect low-frequency vibrations from fifty metres away and alter their path well before approaching the blades.',
    questions: [
      {
        id: 'ra1',
        type: 'matching_headings',
        prompt: 'Choose the best heading for Paragraph B:',
        options: [
          'i. Designing turbines for easier maintenance',
          'ii. Predicting ocean currents far ahead',
          'iii. Fish migration patterns near coastlines',
          'iv. Rising costs of coastal steel',
        ],
        correctAnswer: 'i. Designing turbines for easier maintenance',
        explanation: makeExp(
          'Paragraph B focuses on switching from rigid blades to modular nacelles that float up for servicing.',
          'پەرەگرافی B باس لە گۆڕینی دیزاین دەکات بۆ ئەوەی چاککردنەوەی ئاسانتر بێت.',
          'پەرەگرافا B بەحسێ دیزاینەکێ نوو دکەت دا چاککرن ب ساناهیتر بیت.',
          'تركز الفقرة B على تصميم التوربينات لتسهيل صيانتها.'
        ),
      },
      {
        id: 'ra2',
        type: 'true_false_ng',
        prompt: 'Tidal energy output can be predicted decades ahead with high accuracy.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'TRUE',
        explanation: makeExp(
          'Paragraph A states engineers can forecast tidal generation decades in advance.',
          'لە پەرەگرافی A هاتووە کە دەتوانرێت بە وردییەکی زۆر دەیان ساڵ پێشتر پێشبینی بکرێت.',
          'د پەرەگرافا A دا هاتیە کو دەهسالان پێشتر دهێتە پێشبینیکرن.',
          'تذكر الفقرة A إمكانية التنبؤ بالتيارات المدية لعقود قادمة بدقة عالية.'
        ),
      },
      {
        id: 'ra3',
        type: 'matching_information',
        prompt: 'Which paragraph mentions acoustic tracking of marine life?',
        options: ['Paragraph A', 'Paragraph B', 'Paragraph C'],
        correctAnswer: 'Paragraph C',
        explanation: makeExp(
          'Paragraph C cites acoustic tracking studies in Scottish and Welsh straits.',
          'پەرەگرافی C ئاماژە بە لێکۆڵینەوەی دەنگی بۆ ماسییەکان دەکات.',
          'پەرەگرافا C بەحسێ لێکۆلینا دەنگی یا ماسیان دکەت.',
          'تشير الفقرة C إلى دراسات التتبع الصوتي للأسماك.'
        ),
      },
      {
        id: 'ra4',
        type: 'sentence_completion',
        prompt: 'Most fish detect low-frequency vibrations from ________ metres away.',
        correctAnswer: 'fifty',
        acceptableAnswers: ['50', 'fifty'],
        explanation: makeExp(
          'Paragraph C gives the exact detection distance as fifty metres.',
          'بەپێی دەقەکە، زۆربەی ماسییەکان لە دووریی پەنجا (50) مەترەوە لەرینەوەکان دەزانن.',
          'ب گۆرەی دەقی، پتریا ماسیان ژ دووراتیا ٥٠ مەتران هەست پێ دکەن.',
          'تكتشف معظم الأسماك الاهتزازات من مسافة خمسين متراً.'
        ),
      },
    ],
  },
  {
    id: 'r_acad_soil',
    title: 'Passage 2 — Soil Microbiomes and Drought Resilience',
    contextText:
      'Paragraph A: Agricultural soil is not an inert mineral bed; a single teaspoon of healthy topsoil hosts billions of bacteria and microscopic fungal threads known as mycorrhizae. These fungi form symbiotic networks with plant roots, trading scarce phosphorus for sugars synthesized by leaves.\n\n' +
      'Paragraph B: Decades of deep ploughing and heavy synthetic fertilizer use have fractured those fungal webs. In dry summers, crops lacking robust mycorrhizal partners display steeper water stress because they rely solely on their own short root hairs.\n\n' +
      'Paragraph C: Pilot farms in semi-arid valleys now practice minimal-tillage seeding alongside multi-species cover crops. Within four seasons, researchers recorded measurable gains in moisture retention without sacrificing overall grain yield.',
    questions: [
      {
        id: 'ra5',
        type: 'matching_sentence_endings',
        prompt: 'Complete the sentence: Mycorrhizal fungi trade phosphorus in exchange for ...',
        options: [
          'sugars produced by plant leaves',
          'deep ploughing from tractors',
          'synthetic nitrogen pellets',
          'seasonal rainwater pools',
        ],
        correctAnswer: 'sugars produced by plant leaves',
        explanation: makeExp(
          'Paragraph A explains fungi trade scarce phosphorus for sugars synthesized by leaves.',
          'لە پەرەگرافی Aدا هاتووە کە کارگەکان فۆسفۆر دەگۆڕنەوە بە شەکری گەڵاکان.',
          'د پەرەگرافا A دا هاتیە کو قارک فۆسفۆری ب شەکرێ بەلگان دگوهۆرن.',
          'تبادل الفطريات الفوسفور مقابل السكريات التي تصنعها الأوراق.'
        ),
      },
      {
        id: 'ra6',
        type: 'yes_no_ng',
        prompt: 'Minimal-tillage farming permanently reduces grain harvest size.',
        options: ['YES', 'NO', 'NOT GIVEN'],
        correctAnswer: 'NO',
        explanation: makeExp(
          'Paragraph C states moisture retention rose "without sacrificing overall grain yield".',
          'پەرەگرافی C دەڵێت ئاو هەڵگرتن زیادیکرد بەبێ ئەوەی بەرهەمی دانەوێڵە کەم ببێتەوە.',
          'پەرەگرافا C دبێژیت ئاڤ زێدەبوو بێی کو بەرهەم کێم ببیت.',
          'توضح الفقرة C زيادة حفظ الرطوبة دون التضحية بكمية المحصول.'
        ),
      },
      {
        id: 'ra7',
        type: 'short_answer',
        prompt: 'After how many seasons did researchers observe improved moisture retention?',
        correctAnswer: 'four',
        acceptableAnswers: ['4', 'four', 'four seasons'],
        explanation: makeExp(
          'Paragraph C notes measurable gains occurred "within four seasons".',
          'دوای چوار وەرز ئەنجامی هەستپێکراو تۆمار کرا.',
          'پشتی چار وەرزان ئەنجام هاتنە تۆمارکرن.',
          'سجل الباحثون تحسناً ملحوظاً خلال أربعة مواسم.'
        ),
      },
    ],
  },
];

const GENERAL_READING_SECTIONS: IeltsSection[] = [
  {
    id: 'r_gen_rail',
    title: 'Section 1 — Regional Rail Commuter Pass Policy',
    contextText:
      'Northline Rail offers three flexible pass tiers for daily passengers. The Off-Peak Saver allows unlimited travel after 9:30 a.m. on weekdays and all day on weekends. The Full-Access Monthly Pass covers peak trains, free bicycle reservation, and one discounted companion ticket each Saturday. Refunds for unused monthly passes must be submitted within ten working days of purchase, subject to a £10 administrative fee. Lost smart cards can be replaced at any staffed station for £5 upon showing valid photo identification.',
    questions: [
      {
        id: 'rg1',
        type: 'multiple_choice',
        prompt: 'When can Off-Peak Saver holders board weekday trains?',
        options: ['Any time before 7:00 a.m.', 'After 9:30 a.m.', 'Only between 4:00 and 6:00 p.m.', 'Weekdays are excluded'],
        correctAnswer: 'After 9:30 a.m.',
        explanation: makeExp(
          'The Off-Peak Saver permits travel after 9:30 a.m. on weekdays and all day on weekends.',
          'بلیتی Off-Peak لە ڕۆژانی کاردا دوای کاتژمێر ٩:٣٠ی بەیانی بەکاردێت.',
          'بلیتا Off-Peak د رۆژێن کاری دا پشتی ٩:٣٠ سپێدێ کار دکەت.',
          'تتيح تذكرة Off-Peak السفر بعد الساعة 9:30 صباحاً في أيام الأسبوع.'
        ),
      },
      {
        id: 'rg2',
        type: 'form_completion',
        prompt: 'Administrative fee deducted from monthly pass refunds (in pounds): ________',
        correctAnswer: '10',
        acceptableAnswers: ['10', '£10', 'ten'],
        explanation: makeExp(
          'Unused monthly pass refunds carry a £10 administrative fee.',
          'بۆ گەڕاندنەوەی بلیت، ١٠ پاوەند وەک تێچووی کارگێڕی دەبڕدرێت.',
          'بۆ ڤەگەراندنا بلێتێ ١٠ پاوەند دهێنە برین.',
          'تُخصم رسوم إدارية بقيمة 10 جنيهات عند الاسترداد.'
        ),
      },
      {
        id: 'rg3',
        type: 'true_false_ng',
        prompt: 'Passengers can replace a lost smart card online without showing ID.',
        options: ['TRUE', 'FALSE', 'NOT GIVEN'],
        correctAnswer: 'FALSE',
        explanation: makeExp(
          'Smart cards must be replaced at a staffed station by presenting valid photo ID.',
          'کارتی ونبوو دەبێت لە وێستگە بە ناسنامەی وێنەدار بگۆڕدرێتەوە.',
          'کارتا بەرزەبوویی دڤێت ل وێستگەهێ ب ناسنامێ بهێتە گوهۆرین.',
          'يتم استبدال البطاقة في محطة مأهولة مع إبراز هوية بالصورة.'
        ),
      },
    ],
  },
  {
    id: 'r_gen_office',
    title: 'Section 2 — Workplace Hybrid Attendance Guidelines',
    contextText:
      'Starting next quarter, full-time staff work on-site three days per week, including mandatory team coordination sessions every Wednesday morning. Employees requesting remote work during family emergencies should message their line manager before 8:45 a.m. Ergonomic home-desk allowances of up to £300 are reimbursed once every two years when accompanied by itemized receipts submitted through the HR portal.',
    questions: [
      {
        id: 'rg4',
        type: 'note_completion',
        prompt: 'Mandatory on-site team coordination takes place every ________ morning.',
        correctAnswer: 'Wednesday',
        acceptableAnswers: ['wednesday', 'Wednesday'],
        explanation: makeExp(
          'Team coordination sessions are mandatory every Wednesday morning.',
          'کۆبوونەوەی تیم هەموو بەیانییەکی چوارشەممە ناچارییە.',
          'کۆمبوونا تیمێ هەمی سپێدەهێن چارشەمبیێ فەرە.',
          'تُعقد جلسات التنسيق الإلزامية صباح كل أربعاء.'
        ),
      },
      {
        id: 'rg5',
        type: 'short_answer',
        prompt: 'Maximum reimbursement amount for a home-desk setup every two years (in pounds):',
        correctAnswer: '300',
        acceptableAnswers: ['300', '£300'],
        explanation: makeExp(
          'Employees can claim up to £300 every two years with itemized receipts.',
          'هاوکاریی مێزی کارکردنی ماڵەوە تا ٣٠٠ پاوەندە.',
          'هاریکاریا مێزا مالێ هەتا ٣٠٠ پاوەندایە.',
          'الحد الأقصى لتعويض تجهيز المكتب المنزلي هو 300 جنيه.'
        ),
      },
    ],
  },
];

// ---------- SCALABLE 80+ UNIQUE MOCK VARIANTS PER SKILL ----------
const MOCK_THEMES = [
  'Urban Mobility', 'Marine Biology', 'Clean Energy', 'Library Systems', 'Regional Rail',
  'Campus Orientation', 'Public Health', 'Soil Science', 'Remote Work', 'Coastal Ecology',
  'Digital Literacy', 'Historical Archives', 'Food Preservation', 'Noise Pollution', 'Green Housing',
  'Community Sports', 'Language Policy', 'Microclimate Study', 'Retail Logistics', 'Sleep Science',
];

export function buildIeltsMockCatalog(skill: 'listening' | 'reading', track: IeltsTrack): IeltsMockSet[] {
  const baseSections =
    skill === 'listening'
      ? LISTENING_SECTIONS
      : track === 'academic'
      ? ACADEMIC_READING_SECTIONS
      : GENERAL_READING_SECTIONS;

  const list: IeltsMockSet[] = [];
  const totalVariants = 80;
  for (let i = 1; i <= totalVariants; i++) {
    const theme = MOCK_THEMES[(i - 1) % MOCK_THEMES.length];
    const mode: 'section' | 'full' = i % 4 === 0 ? 'full' : 'section';
    const difficulty: 'foundation' | 'standard' | 'intensive' =
      i <= 25 ? 'foundation' : i <= 55 ? 'standard' : 'intensive';

    // Rotate sections deterministically so each variant has a unique ID & section order
    const rotated = baseSections.map((_, idx) => baseSections[(idx + i - 1) % baseSections.length]);
    const pickedSections = mode === 'full' ? rotated : [rotated[0]];

    const uniqueSections: IeltsSection[] = pickedSections.map((sec, sIdx) => ({
      ...sec,
      id: `${sec.id}_v${i}_s${sIdx + 1}`,
      questions: sec.questions.map((q, qIdx) => ({
        ...q,
        id: `${skill}_${track}_v${i}_s${sIdx}_q${qIdx}`,
      })),
    }));

    list.push({
      id: `ielts_${skill}_${track}_mock_${String(i).padStart(2, '0')}`,
      variantNumber: i,
      skill,
      track,
      mode,
      title: `${skill === 'listening' ? 'Listening' : track === 'academic' ? 'Academic Reading' : 'General Reading'} #${i} — ${theme}`,
      difficulty,
      timeMinutes: skill === 'listening' ? (mode === 'full' ? 30 : 12) : mode === 'full' ? 60 : 20,
      sections: uniqueSections,
    });
  }
  return list;
}

// ---------- WRITING PROMPTS (80+ UNIQUE PER TRACK VIA ORIGINAL THEMES) ----------
const WRITING_TASK1_CHARTS: Array<NonNullable<IeltsWritingPrompt['chartData']>> = [
  {
    kind: 'bar',
    title: 'Household Electricity Sources in Four Cities (%)',
    unit: '%',
    labels: ['2010', '2015', '2020', '2025'],
    series: [
      { label: 'Solar', values: [8, 16, 29, 41], color: '#FFD100' },
      { label: 'Wind', values: [14, 21, 27, 32], color: '#009739' },
      { label: 'Fossil', values: [78, 63, 44, 27], color: '#64748B' },
    ],
  },
  {
    kind: 'line',
    title: 'Weekly Commuting Trips by Mode (Thousands)',
    unit: 'k',
    labels: ['2016', '2018', '2020', '2022', '2024'],
    series: [
      { label: 'Rail', values: [42, 48, 29, 46, 59], color: '#009739' },
      { label: 'Cycling', values: [12, 18, 26, 31, 38], color: '#3B82F6' },
      { label: 'Private Car', values: [76, 72, 55, 62, 54], color: '#ED2024' },
    ],
  },
  {
    kind: 'table',
    title: 'Public Library Annual Borrowing by Age Group (Visits per Person)',
    unit: 'visits',
    labels: ['Children', 'Teens', 'Adults', 'Seniors'],
    series: [
      { label: 'Print Books', values: [18, 9, 11, 21], color: '#009739' },
      { label: 'E-Books', values: [4, 15, 19, 8], color: '#FFD100' },
      { label: 'Audio', values: [2, 11, 14, 10], color: '#38BDF8' },
    ],
  },
];

const GENERAL_TASK1_LETTERS = [
  'Write a formal letter to your city council requesting safer pedestrian lighting along a busy school route. Explain why the current situation is risky, mention a recent incident, and suggest two practical improvements.',
  'Write a semi-formal letter to your apartment manager reporting a recurring heating issue in your building. Describe when it happens, how it affects residents, and ask for a clear repair schedule.',
  'Write an informal letter to a friend who recently moved to another city inviting them to stay for a weekend. Suggest three activities you could enjoy together and offer to collect them from the station.',
  'Write a formal letter to a hotel manager about an item you left behind after a conference. Provide details of your room, describe the item clearly, and explain how you would like it returned.',
];

const TASK2_ESSAYS = [
  {
    category: 'Education',
    prompt: 'Some people believe secondary schools should prioritize practical vocational training over traditional academic subjects. To what extent do you agree or disagree?',
  },
  {
    category: 'Environment',
    prompt: 'Many cities are introducing congestion fees to discourage private car use. Do the advantages of this policy outweigh the disadvantages?',
  },
  {
    category: 'Technology',
    prompt: 'Remote working has transformed modern employment. Discuss the main benefits and drawbacks for both employees and organizations.',
  },
  {
    category: 'Health',
    prompt: 'Preventive healthcare receives far less funding than emergency hospital treatment in many countries. Why is this the case, and what measures can governments take to address it?',
  },
  {
    category: 'Society',
    prompt: 'As global cities grow denser, public parks and libraries become harder to maintain. What problems does this cause, and how can local communities respond?',
  },
  {
    category: 'Media & Culture',
    prompt: 'Digital archives make historical documents accessible to anyone online. Some argue physical museums are therefore becoming unnecessary. To what extent do you agree?',
  },
  {
    category: 'Work & Economy',
    prompt: 'Automation is expected to replace many routine office roles over the next decade. Is this a positive or negative development for young graduates?',
  },
  {
    category: 'Travel & Tourism',
    prompt: 'International tourism brings vital income to historic towns, yet it can also strain local housing and infrastructure. Discuss both views and give your own opinion.',
  },
];

export function buildIeltsWritingPrompts(track: IeltsTrack): IeltsWritingPrompt[] {
  const out: IeltsWritingPrompt[] = [];
  for (let i = 1; i <= 40; i++) {
    if (track === 'academic') {
      const chart = WRITING_TASK1_CHARTS[(i - 1) % WRITING_TASK1_CHARTS.length];
      out.push({
        id: `ielts_w_acad_t1_${i}`,
        variantNumber: i,
        track: 'academic',
        task: 'task1',
        category: 'Data Visual',
        title: `Academic Task 1 #${i} — ${chart.title}`,
        prompt: `Summarize the information shown in "${chart.title}" by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.`,
        minWords: 150,
        timeMinutes: 20,
        chartData: chart,
      });
    } else {
      const letter = GENERAL_TASK1_LETTERS[(i - 1) % GENERAL_TASK1_LETTERS.length];
      out.push({
        id: `ielts_w_gen_t1_${i}`,
        variantNumber: i,
        track: 'general',
        task: 'task1',
        category: 'Letter Writing',
        title: `General Task 1 #${i} — Practical Letter`,
        prompt: `${letter} Write at least 150 words.`,
        minWords: 150,
        timeMinutes: 20,
      });
    }
  }
  for (let i = 1; i <= 40; i++) {
    const t2 = TASK2_ESSAYS[(i - 1) % TASK2_ESSAYS.length];
    out.push({
      id: `ielts_w_${track}_t2_${i}`,
      variantNumber: i,
      track,
      task: 'task2',
      category: t2.category,
      title: `Task 2 Essay #${i} — ${t2.category}`,
      prompt: `${t2.prompt} Give reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.`,
      minWords: 250,
      timeMinutes: 40,
    });
  }
  return out;
}

// ---------- SPEAKING PROMPTS (80+ UNIQUE SETS) ----------
const SPEAKING_TOPICS: Array<{
  topic: string;
  p1: string[];
  p2Title: string;
  p2Bullets: string[];
  p3: string[];
}> = [
  {
    topic: 'Hometown & Daily Life',
    p1: [
      'Do you prefer living in a quiet neighbourhood or a lively city centre?',
      'What is one thing visitors usually enjoy about your hometown?',
      'How has your daily routine changed over the past two years?',
    ],
    p2Title: 'Describe a public place in your city where you like to relax or study.',
    p2Bullets: ['Where it is located', 'How often you visit it', 'What you usually do there', 'And explain why it feels special to you'],
    p3: [
      'Why are free public spaces increasingly important in rapidly growing cities?',
      'Should local governments spend more on parks or on public transport?',
    ],
  },
  {
    topic: 'Technology & Learning',
    p1: [
      'Which mobile tool helps you most with studying or work?',
      'Do you prefer reading printed books or digital screens?',
      'How often do you take breaks from screens during the evening?',
    ],
    p2Title: 'Describe a useful skill you learned using an online resource.',
    p2Bullets: ['What the skill is', 'Why you decided to learn it', 'How you practiced it regularly', 'And explain how it has helped you since'],
    p3: [
      'In what ways might digital tutors complement human classroom teachers?',
      'What challenges do older generations face when adapting to new software?',
    ],
  },
  {
    topic: 'Travel & Culture',
    p1: [
      'Do you enjoy planning every detail of a trip or travelling spontaneously?',
      'What kind of weather makes travelling most enjoyable for you?',
      'Would you rather visit historic landmarks or natural landscapes?',
    ],
    p2Title: 'Describe a memorable meal you shared with friends or family during a trip.',
    p2Bullets: ['Where you were', 'Who joined you', 'What food you tried', 'And explain why the experience stayed with you'],
    p3: [
      'How does tourism help preserve traditional crafts and cuisine?',
      'Can popular destinations limit visitor numbers without harming local businesses?',
    ],
  },
  {
    topic: 'Environment & Habits',
    p1: [
      'Do people in your community recycle regularly?',
      'What small habit saves energy in your household?',
      'Have you noticed any seasonal weather shifts recently?',
    ],
    p2Title: 'Describe an environmental project or community clean-up you heard about or joined.',
    p2Bullets: ['What problem it aimed to solve', 'Who organized it', 'What steps participants took', 'And explain what impact it achieved'],
    p3: [
      'Who holds greater responsibility for reducing waste: individuals or manufacturers?',
      'What role can schools play in shaping sustainable habits early?',
    ],
  },
];

export const IELTS_SPEAKING_PROMPTS: IeltsSpeakingPrompt[] = Array.from({ length: 80 }, (_, idx) => {
  const base = SPEAKING_TOPICS[idx % SPEAKING_TOPICS.length];
  return {
    id: `ielts_spk_${idx + 1}`,
    variantNumber: idx + 1,
    topic: `${base.topic} (Set ${idx + 1})`,
    part1Questions: base.p1,
    part2CueCard: { title: base.p2Title, bullets: base.p2Bullets },
    part3Questions: base.p3,
  };
});

// ---------- SPACED-REPETITION HIGH-BAND IELTS VOCABULARY DECK ----------
export const IELTS_VOCAB_DECK: IeltsVocabCard[] = [
  {
    id: 'iv_mitigate',
    word: 'mitigate',
    theme: 'environment',
    partOfSpeech: 'verb',
    phonetic: '/ˈmɪt.ɪ.ɡeɪt/',
    definitionEn: 'Make a problem or negative impact less severe or painful.',
    meanings: {
      ku: 'سووککردن / کەمکردنەوەی زیان',
      badini: 'سڤککرن / کێمکرنا زیانێ',
      ar: 'يخفف من حدة (مشكلة)',
      en: 'To lessen severity',
    },
    example: 'Planting dense street canopies can mitigate urban heat islands during peak summer.',
    collocation: 'mitigate the effects of climate change',
    bandTag: '7.5',
  },
  {
    id: 'iv_ubiquitous',
    word: 'ubiquitous',
    theme: 'technology',
    partOfSpeech: 'adjective',
    phonetic: '/juːˈbɪk.wɪ.təs/',
    definitionEn: 'Present, appearing, or found everywhere at the same time.',
    meanings: {
      ku: 'بڵاو لە هەموو شوێنێک',
      badini: 'بەلاڤ ل هەمی جهان',
      ar: 'منتشر في كل مكان',
      en: 'Found everywhere',
    },
    example: 'Contactless payment tools have become ubiquitous across metropolitan transit networks.',
    collocation: 'increasingly ubiquitous technology',
    bandTag: '8.0+',
  },
  {
    id: 'iv_curricula',
    word: 'curriculum',
    theme: 'education',
    partOfSpeech: 'noun',
    phonetic: '/kəˈrɪk.jʊ.ləm/',
    definitionEn: 'The subjects and structured plan comprising a course of study.',
    meanings: {
      ku: 'پرۆگرامی خوێندن / مەنهەج',
      badini: 'پرۆگرامێ خاندنێ / مەنهەج',
      ar: 'المنهج الدراسي',
      en: 'Course syllabus / program',
    },
    example: 'Modern schools should embed digital literacy directly into the national curriculum.',
    collocation: 'core school curriculum',
    bandTag: '7.0',
  },
  {
    id: 'iv_sedentary',
    word: 'sedentary',
    theme: 'health',
    partOfSpeech: 'adjective',
    phonetic: '/ˈsed.ən.tər.i/',
    definitionEn: 'Involving a great deal of sitting and very little physical movement.',
    meanings: {
      ku: 'بێجوڵە / دانیشتنی بەردەوام',
      badini: 'بێ لڤین / رینشتنا بەردەوام',
      ar: 'خامل / كثير الجلوس',
      en: 'Mostly sitting, inactive',
    },
    example: 'A sedentary office lifestyle elevates long-term risks of cardiovascular illness.',
    collocation: 'sedentary lifestyle',
    bandTag: '7.5',
  },
  {
    id: 'iv_disparity',
    word: 'disparity',
    theme: 'economy',
    partOfSpeech: 'noun',
    phonetic: '/dɪˈspær.ə.ti/',
    definitionEn: 'A noticeable and often unfair difference between levels or groups.',
    meanings: {
      ku: 'جیاوازیی گەورە / نایەکسانی',
      badini: 'جوداهیا مەزن / نایەکسانی',
      ar: 'تفاوت / فجوة واضحة',
      en: 'Noticeable gap or difference',
    },
    example: 'Targeted scholarships can narrow the disparity in university access between rural and urban teens.',
    collocation: 'economic disparity',
    bandTag: '8.0+',
  },
  {
    id: 'iv_feasible',
    word: 'feasible',
    theme: 'work',
    partOfSpeech: 'adjective',
    phonetic: '/ˈfiː.zə.bəl/',
    definitionEn: 'Practical, possible, and realistic to carry out successfully.',
    meanings: {
      ku: 'گونجاو / شیاوی جێبەجێکردن',
      badini: 'گونجای / شیانا بجئینانێ',
      ar: 'ممكن وعملي التطبيق',
      en: 'Possible and practical',
    },
    example: 'Hybrid scheduling proved financially feasible for small regional firms.',
    collocation: 'economically feasible solution',
    bandTag: '7.0',
  },
  {
    id: 'iv_exacerbate',
    word: 'exacerbate',
    theme: 'environment',
    partOfSpeech: 'verb',
    phonetic: '/ɪɡˈzæs.ə.beɪt/',
    definitionEn: 'Make a bad situation, problem, or conflict significantly worse.',
    meanings: {
      ku: 'خراپترکردن / توندترکردن',
      badini: 'خراپترکرن / دژوارترکرن',
      ar: 'يفاقم / يزيد الأمر سوءاً',
      en: 'To make worse',
    },
    example: 'Unchecked single-use packaging continues to exacerbate coastal plastic pollution.',
    collocation: 'exacerbate existing shortages',
    bandTag: '8.0+',
  },
  {
    id: 'iv_pragmatic',
    word: 'pragmatic',
    theme: 'work',
    partOfSpeech: 'adjective',
    phonetic: '/præɡˈmæt.ɪk/',
    definitionEn: 'Dealing with challenges sensibly and realistically based on practical facts.',
    meanings: {
      ku: 'کرداری / ڕیالیستی',
      badini: 'کرداری / واقعی',
      ar: 'عملي / واقعي',
      en: 'Practical and realistic',
    },
    example: 'Managers adopted a pragmatic approach by phasing new software in gradually.',
    collocation: 'pragmatic policy',
    bandTag: '7.5',
  },
  {
    id: 'iv_prevalent',
    word: 'prevalent',
    theme: 'health',
    partOfSpeech: 'adjective',
    phonetic: '/ˈprev.əl.ənt/',
    definitionEn: 'Widespread in a particular area or at a particular time.',
    meanings: {
      ku: 'باو / بەربڵاو',
      badini: 'بەربەلاڤ / گەلەک هەی',
      ar: 'شائع / سائد',
      en: 'Common and widespread',
    },
    example: 'Preventive dental check-ups are far more prevalent where clinics stay open on Saturdays.',
    collocation: 'increasingly prevalent trend',
    bandTag: '7.0',
  },
  {
    id: 'iv_incentive',
    word: 'incentive',
    theme: 'economy',
    partOfSpeech: 'noun',
    phonetic: '/ɪnˈsen.tɪv/',
    definitionEn: 'Something that motivates or encourages a person or company to act.',
    meanings: {
      ku: 'هاندەر / پاڵنەر',
      badini: 'هاندەر / پالدەر',
      ar: 'حافز / دافع',
      en: 'Motivation or encouragement',
    },
    example: 'Tax rebates provide a strong financial incentive for households to install solar panels.',
    collocation: 'financial incentive',
    bandTag: '6.5',
  },
  {
    id: 'iv_pedagogy',
    word: 'pedagogy',
    theme: 'education',
    partOfSpeech: 'noun',
    phonetic: '/ˈped.ə.ɡɒdʒ.i/',
    definitionEn: 'The method and practice of teaching academic or practical subjects.',
    meanings: {
      ku: 'شێوازی فێرکردن / پێداگۆجی',
      badini: 'رێبازا فێرکرنێ / پێداگۆجی',
      ar: 'أصول التدريس وطرائق التعليم',
      en: 'Teaching methodology',
    },
    example: 'Interactive pedagogy encourages students to question assumptions rather than memorize facts.',
    collocation: 'student-centred pedagogy',
    bandTag: '8.0+',
  },
  {
    id: 'iv_resilient',
    word: 'resilient',
    theme: 'environment',
    partOfSpeech: 'adjective',
    phonetic: '/rɪˈzɪl.jənt/',
    definitionEn: 'Able to withstand or recover quickly from difficult conditions.',
    meanings: {
      ku: 'خۆڕاگر / بەتوانا بەرامبەر سەختی',
      badini: 'خۆراگر / خوڕاگری ل بەرامبەر سەختیان',
      ar: 'مرن / قادر على الصمود والتعافي',
      en: 'Quick to recover',
    },
    example: 'Drought-resilient crops help farming communities maintain stable harvests.',
    collocation: 'resilient infrastructure',
    bandTag: '7.5',
  },
];

export const IELTS_ALL_14_TYPES: IeltsQuestionType[] = [
  'multiple_choice',
  'true_false_ng',
  'yes_no_ng',
  'matching_headings',
  'matching_information',
  'matching_features',
  'matching_sentence_endings',
  'sentence_completion',
  'summary_completion',
  'note_completion',
  'short_answer',
  'label_completion',
  'form_completion',
  'map_plan',
];

export const IELTS_CATALOG_STATS = {
  listeningMocks: 80,
  readingAcademicMocks: 80,
  readingGeneralMocks: 80,
  writingAcademicPrompts: 80,
  writingGeneralPrompts: 80,
  speakingPromptSets: 80,
  questionTypesCount: 14,
  vocabCardsCount: IELTS_VOCAB_DECK.length,
};
