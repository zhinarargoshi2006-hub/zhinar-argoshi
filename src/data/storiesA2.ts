import type { ShortStoryItem } from '../types/index.ts';

export const STORIES_A2: ShortStoryItem[] = [
  {
    id: 'story_a2_01',
    cefr: 'A2',
    category: 'Shopping',
    title: {
      ku: 'گەشتی بازاڕی قەڵا و هەنگوینی کوێستان',
      badini: 'گەشتا بازارێ کەلەهێ و هنگڤینێ چیای',
      ar: 'جولة في سوق القلعة وعسل الجبال',
      en: 'A Walk Through the Citadel Bazaar',
    },
    paragraphs: [
      {
        targetSampleEn: 'Last Friday afternoon, Lanya visited the old stone bazaar with her grandmother to buy fresh red apples, walnuts, and mountain honey for the whole family.',
        ku: 'پاشنیوەڕۆی هەینی ڕابردوو، لانیا لەگەڵ نەنکی سەردانی بازاڕە بەردینە کۆنەکەی کرد بۆ کڕینی سێوی سووری تازە، گوێز و هەنگوینی کوێستان بۆ هەموو خێزانەکە.',
        badini: 'پشتی نیڤرۆیا ئینیا بۆری، لانیا دگەل داپیرا خۆ سەرەدانا بازارێ کەڤن کر دا سێڤێن تازە، گویز و هنگڤینێ چیای بۆ هەمی خێزانێ بکڕیت.',
        ar: 'بعد ظهر الجمعة الماضية، زارت لانيا السوق الحجري القديم مع جدتها لشراء التفاح الأحمر الطازج والجوز وعسل الجبال لجميع أفراد العائلة.',
        en: 'Last Friday afternoon, Lanya visited the old stone bazaar with her grandmother to buy fresh red apples, walnuts, and mountain honey for the whole family.',
      },
      {
        targetSampleEn: 'The friendly shopkeeper welcomed them warmly with hot black tea in small glass cups. He explained how beekeepers carefully gather wild flower honey in high green valleys every summer before autumn begins.',
        ku: 'دووکاندارە میهرەبانەکە بە گەرمی و بە چای ڕەشی گەرم لە پەرداخی شووشەی بچووکدا پێشوازی لێکردن. ئەو ڕوونی کردەوە کە چۆن هەنگەوانەکان هەموو هاوینێک هەنگوینی گوڵی کێوی لە دۆڵە سەوزە بەرزەکاندا کۆدەکەنەوە.',
        badini: 'دوکاندارێ دلوڤان ب گەرمی پێشوازیا وان کر و چایا رەش د پەرداخێن بچویک دا ئینا. وی شڕۆڤە کر کا هەنگەڤان چەوا د دۆلێن بلند دا هنگڤینێ گولێن کێڤی کۆمدکەن.',
        ar: 'رحب بهما صاحب المتجر بحفاوة مع الشاي الأسود الساخن في أكواب زجاجية صغيرة، وشرح كيف يجمع النحالون عسل الأزهار البرية من الوديان الخضراء العالية كل صيف.',
        en: 'The friendly shopkeeper welcomed them warmly with hot black tea in small glass cups. He explained how beekeepers carefully gather wild flower honey in high green valleys every summer before autumn begins.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'لانیا و نەنکی چییان کڕی؟', badini: 'لانیا و داپیرا وێ چ کڕی؟', ar: 'ماذا اشترت لانيا وجدتها؟', en: 'What did Lanya and her grandmother buy?' },
        options: [
          { ku: 'سێو، گوێز و هەنگوین', badini: 'سێڤ، گویز و هنگڤین', ar: 'تفاح وجوز وعسل', en: 'Apples, walnuts, and honey' },
          { ku: 'جلوبەرگ و پێڵاو', badini: 'جلك و پێلاڤ', ar: 'ملابس وأحذية', en: 'Clothes and shoes' },
          { ku: 'پەرتووک و تێنووس', badini: 'پەرتووک و دەفتەر', ar: 'كتب ودفاتر', en: 'Books and notebooks' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'دووکاندارەکە چی پێشکەش کردن؟', badini: 'دوکاندارێ چ پێشکێشی وان کر؟', ar: 'ماذا قدّم لهما البائع؟', en: 'What did the shopkeeper offer them?' },
        options: [
          { ku: 'چای ڕەشی گەرم', badini: 'چایا رەش یا گەرم', ar: 'شاي أسود ساخن', en: 'Hot black tea' },
          { ku: 'شەربەتی پرتەقاڵ', badini: 'شەربەتا پرتەقالان', ar: 'عصير برتقال', en: 'Orange juice' },
          { ku: 'ئاوی سارد', badini: 'ئاڤا تەزی', ar: 'ماء بارد', en: 'Cold water' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'هەنگوینەکە لە کوێوە کۆدەکرێتەوە؟', badini: 'هنگڤین ژ کیڤە تێتە کۆمکرن؟', ar: 'من أين يُجمع العسل؟', en: 'Where is the wild honey gathered?' },
        options: [
          { ku: 'لە دۆڵە سەوزە بەرزەکان', badini: 'ژ دۆلێن بلند یێن کەسک', ar: 'من الوديان الخضراء العالية', en: 'From high green valleys' },
          { ku: 'لە کەنار دەریا', badini: 'ژ کەنارێ دەریای', ar: 'من شاطئ البحر', en: 'From a sandy beach' },
          { ku: 'لە سەنتەری مۆڵ', badini: 'ژ مۆلێ باژێڕی', ar: 'من مركز التسوق', en: 'Inside a shopping mall' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a2_02',
    cefr: 'A2',
    category: 'Travel',
    title: {
      ku: 'وێستگەی شەمەندەفەر و جانتا ونبووەکە',
      badini: 'وێستگەها شەمەندەفەرێ و جانتێ بەرزەبووی',
      ar: 'محطة القطار والحقيبة المفقودة',
      en: 'At the Train Station Information Desk',
    },
    paragraphs: [
      {
        targetSampleEn: 'Yesterday morning, Sherzad traveled by train for the very first time to visit his uncle in another city. When he arrived at the busy platform, he realized his small brown bag was still near the ticket window.',
        ku: 'دوێنێ بەیانی، شێرزاد بۆ یەکەمجار بە شەمەندەفەر گەشتی کرد بۆ سەردانی مامی لە شارێکی دیکە. کاتێک گەیشتە سەکۆ قەرەباڵغەکە، زانی جانتا قاوەییە بچووکەکەی هێشتا لە نزیک پەنجەرەی بلیتەکان ماوەتەوە.',
        badini: 'دوهی سپێدێ، شێرزاد بۆ جارا ئێکێ ب شەمەندەفەرێ گەشت کر دا سەرەدانا مامێ خۆ بکەت. دەمێ گەهشتیە سەکۆی، دیت جانتێ وی یێ قەهوایی ل نێزیک پەنجەرا بلیتان مایە.',
        ar: 'صباح أمس، سافر شيرزاد بالقطار للمرة الأولى لزيارة عمه في مدينة أخرى. وعندما وصل إلى الرصيف المزدحم، أدرك أن حقيبته البنية الصغيرة لا تزال قرب شباك التذاكر.',
        en: 'Yesterday morning, Sherzad traveled by train for the very first time to visit his uncle in another city. When he arrived at the busy platform, he realized his small brown bag was still near the ticket window.',
      },
      {
        targetSampleEn: 'He walked quickly to the station guard and described the bag politely. Two minutes later, the friendly officer handed it back safely before the whistle blew.',
        ku: 'بە خێرایی چوو بۆ لای پاسەوانی وێستگەکە و بە ڕێزەوە وەسفی جانتاکەی کرد. دوای دوو خولەک ئەفسەرە دڵسۆزەکە بە سەلامەتی جانتاکەی پێدایەوە پێش ئەوەی شەمەندەفەرەکە بجوڵێت.',
        badini: 'ب بلەزی چوو دەف پاسەوانێ وێستگەهێ و ب رێز وەسفا جانتی کر. پشتی دوو خولەکان ئەفسەری جانتە ب سەلامەتی دایە ڤە.',
        ar: 'توجه بسرعة إلى موظف الأمن ووصف الحقيبة بأدب. وبعد دقيقتين أعادها الموظف بأمان قبل أن تنطلق صافرة القطار.',
        en: 'He walked quickly to the station guard and described the bag politely. Two minutes later, the friendly officer handed it back safely before the whistle blew.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'شێرزاد بۆ سەردانی کێ گەشتی دەکرد؟', badini: 'شێرزاد بۆ سەرەدانا کێ گەشت دکر؟', ar: 'لمن كان يسافر شيرزاد للزيارة؟', en: 'Who was Sherzad traveling to visit?' },
        options: [
          { ku: 'مامی', badini: 'مامێ خۆ', ar: 'عمه', en: 'His uncle' },
          { ku: 'پۆلیس', badini: 'پۆلیس', ar: 'الشرطي', en: 'A police officer' },
          { ku: 'هاوکارەکەی', badini: 'هەڤکارێ خۆ', ar: 'زميله', en: 'His coworker' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'جانتاکەی لە کوێ لەبیرکردبوو؟', badini: 'جانتێ خۆ ل کیڤە ژبیرکربوو؟', ar: 'أين نسي حقيبته؟', en: 'Where had he left his bag?' },
        options: [
          { ku: 'نزیک پەنجەرەی بلیتەکان', badini: 'نێزیک پەنجەرا بلیتان', ar: 'قرب شباك التذاكر', en: 'Near the ticket window' },
          { ku: 'لە ماڵەوە', badini: 'ل مال', ar: 'في المنزل', en: 'At home' },
          { ku: 'لە ناو تەکسی', badini: 'د تەکسیێ دا', ar: 'في سيارة الأجرة', en: 'Inside a taxi' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'چۆن جانتاکەی وەرگرتەوە؟', badini: 'چەوا جانتێ خۆ وەرگرتە ڤە؟', ar: 'كيف استعاد الحقيبة؟', en: 'How did he get it back?' },
        options: [
          { ku: 'لە پاسەوانی وێستگەکە پرسی', badini: 'ژ پاسەوانێ وێستگەهێ پسیار کر', ar: 'سأل موظف المحطة بأدب', en: 'He politely asked the station guard' },
          { ku: 'جانتایەکی نوێی کڕی', badini: 'جانتەکێ نوی کڕی', ar: 'اشترى حقيبة جديدة', en: 'He bought a new bag' },
          { ku: 'گەڕایەوە ماڵ', badini: 'زڤری مال', ar: 'عاد إلى بيته', en: 'He went back home' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a2_03',
    cefr: 'A2',
    category: 'School',
    title: {
      ku: 'کتێبخانەی گشتی و پڕۆژەی زانست',
      badini: 'پەرتووکخانا گشتی و پڕۆژێ زانستی',
      ar: 'المكتبة العامة ومشروع العلوم',
      en: 'Studying at the Public Library',
    },
    paragraphs: [
      {
        targetSampleEn: 'Every Tuesday after school, three classmates named Rozh, Zana, and Mila meet at the quiet library on Oak Street to prepare their science poster about clean river water.',
        ku: 'هەموو سێشەممەیەک دوای قوتابخانە، سێ هاوپۆل بە ناوەکانی ڕۆژ، زانا و میلا لە کتێبخانە هێمنەکەی شەقامی بەڕوو کۆدەبنەوە بۆ ئامادەکردنی پۆستەرە زانستییەکەیان دەربارەی ئاوی پاکی ڕووبارەکان.',
        badini: 'هەر سێشەمبی پشتی قوتابخانێ، سێ هەڤپۆل رۆژ، زانا و میلا ل پەرتووکخانا ئارام کۆمدبن دا پۆستەرێ خۆ یێ زانستی لدۆر ئاڤا پاقژ بەرهەڤ بکەن.',
        ar: 'كل يوم ثلاثاء بعد المدرسة، يجتمع ثلاثة زملاء وهم روج وزانا وميلا في المكتبة الهادئة لإعداد ملصق علمي حول نظافة مياه الأنهار.',
        en: 'Every Tuesday after school, three classmates named Rozh, Zana, and Mila meet at the quiet library on Oak Street to prepare their science poster about clean river water.',
      },
      {
        targetSampleEn: 'They borrow four illustrated books, take neat notes in blue notebooks, and share their discoveries happily with the class on Thursday.',
        ku: 'چوار پەرتووکی وێنەدار وەردەگرن، تێبینییەکان بە ڕێکی لە دەفتەرە شینەکاندا دەنووسن و ڕۆژی پێنجشەممە بە دڵخۆشییەوە لەگەڵ پۆلەکەدا هاوبەشی دەکەن.',
        badini: 'چار پەرتووکێن وێنەدار وەردگرن، تێبینیان ب رێکی د دەفتەرێن شین دا دنڤیسن و رۆژا پێنجشەمبی بۆ پۆلێ شڕۆڤە دکەن.',
        ar: 'يستعيرون أربعة كتب مصورة، ويدونون ملاحظات مرتبة في دفاترهم الزرقاء، ثم يعرضون نتائجهم أمام الصف يوم الخميس.',
        en: 'They borrow four illustrated books, take neat notes in blue notebooks, and share their discoveries happily with the class on Thursday.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'لە کام ڕۆژدا لە کتێبخانە کۆدەبنەوە؟', badini: 'ل کیژ رۆژێ ل پەرتووکخانێ کۆمدبن؟', ar: 'في أي يوم يجتمعون في المكتبة؟', en: 'Which day do they meet at the library?' },
        options: [
          { ku: 'سێشەممە', badini: 'سێشەمبی', ar: 'الثلاثاء', en: 'Tuesday' },
          { ku: 'هەینی', badini: 'ئینی', ar: 'الجمعة', en: 'Friday' },
          { ku: 'یەکشەممە', badini: 'ئێکشەمبی', ar: 'الأحد', en: 'Sunday' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'پۆستەرەکەیان دەربارەی چییە؟', badini: 'پۆستەرێ وان لدۆر چیە؟', ar: 'ما موضوع الملصق العلمي؟', en: 'What is their science poster about?' },
        options: [
          { ku: 'ئاوی پاکی ڕووبارەکان', badini: 'ئاڤا پاقژ یا رووباران', ar: 'نظافة مياه الأنهار', en: 'Clean river water' },
          { ku: 'ئەستێرە و هەسارەکان', badini: 'ستێر و هەسارە', ar: 'النجوم والكواكب', en: 'Stars and planets' },
          { ku: 'مێژووی مۆسیقا', badini: 'مێژوویا موزیکێ', ar: 'تاريخ الموسيقى', en: 'Music history' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'کەی پۆستەرەکە پێشکەشی پۆل دەکەن؟', badini: 'کەنگی پێشکێشی پۆلێ دکەن؟', ar: 'متى يعرضون مشروعهم؟', en: 'When do they present to the class?' },
        options: [
          { ku: 'پێنجشەممە', badini: 'پێنجشەمبی', ar: 'الخميس', en: 'Thursday' },
          { ku: 'دووشەممە', badini: 'دووشەمبی', ar: 'الإثنين', en: 'Monday' },
          { ku: 'چوارشەممە', badini: 'چارشەمبی', ar: 'الأربعاء', en: 'Wednesday' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a2_04',
    cefr: 'A2',
    category: 'Health',
    title: {
      ku: 'وانەی وەرزشی بەیانی لە پارک',
      badini: 'وانەیا وەرزشا سپێدێ ل پارکێ',
      ar: 'تمارين الصباح في الحديقة',
      en: 'Morning Exercise in the Park',
    },
    paragraphs: [
      {
        targetSampleEn: 'Two months ago, Dr. Rebin advised his patient Alan to walk briskly for thirty minutes every morning instead of sitting inside all day. At first, waking up early felt a bit difficult.',
        ku: 'دوو مانگ لەمەوبەر، دکتۆر ڕێبین ئامۆژگاری نەخۆشەکەی ئالانی کرد هەموو بەیانییەک بۆ ماوەی ٣٠ خولەک بە خێرایی پیاسە بکات لە جیاتی ئەوەی هەموو ڕۆژەکە لە ژوورەوە دابنیشێت. لە سەرەتادا زوو هەڵستان کەمێک سەخت بوو.',
        badini: 'بەری دوو هەیڤان، دکتۆر رێبینی شیرەت ل ئالانی کر کو هەر سپێدێ ٣٠ خولەکان ب پیا بچیت ل شوینا روینشتنێ. ل دەستپێکێ زوی رابوون کەمەکێ ب زەحمەت بوو.',
        ar: 'قبل شهرين، نصح الدكتور ريبين مريضه آلان بالمشي السريع لمدة ثلاثين دقيقة كل صباح بدلاً من الجلوس طوال اليوم. في البداية، كان الاستيقاظ مبكراً صعباً بعض الشيء.',
        en: 'Two months ago, Dr. Rebin advised his patient Alan to walk briskly for thirty minutes every morning instead of sitting inside all day. At first, waking up early felt a bit difficult.',
      },
      {
        targetSampleEn: 'However, after three weeks, Alan noticed better sleep, stronger legs, and a bright cheerful mood throughout his entire workday.',
        ku: 'بەڵام دوای سێ هەفتە، ئالان تێبینی کرد کە خەوەکەی باشتر بووە، قاچەکانی بەهێزتر بوون و بە درێژایی ڕۆژی کارکردنی هەست بە گەشبینی دەکات.',
        badini: 'لێ پشتی سێ حەفتیان، ئالانی هەست پێکر کو نڤستنا وی باشتر بوویە و ل سەر کارێ خۆ چالاکترە.',
        ar: 'لكن بعد ثلاثة أسابيع، لاحظ آلان تحسن نومه وقوة ساقيه ومزاجاً مشرقاً طوال يوم عمله.',
        en: 'However, after three weeks, Alan noticed better sleep, stronger legs, and a bright cheerful mood throughout his entire workday.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'دکتۆر چ ئامۆژگارییەکی ئالانی کرد؟', badini: 'دکتۆری چ شیرەت ل ئالانی کر؟', ar: 'بماذا نصح الطبيب آلان؟', en: 'What did the doctor advise Alan to do?' },
        options: [
          { ku: '٣٠ خولەک پیاسەکردن لە بەیانیاندا', badini: '٣٠ خولەکان سپێدێ ب پیا بچیت', ar: 'المشي ٣٠ دقيقة كل صباح', en: 'Walk briskly 30 minutes every morning' },
          { ku: 'خواردنی شیرینی زیاتر', badini: 'خوارنا شریناهیێ', ar: 'تناول المزيد من الحلوى', en: 'Eat more candy' },
          { ku: 'خەوتنی دوانزە کاتژمێر', badini: 'نڤستنا ١٢ دەمژمێران', ar: 'النوم ١٢ ساعة', en: 'Sleep twelve hours' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'دوای چەند هەفتە گۆڕانکارییە باشەکانی بینی؟', badini: 'پشتی چەند حەفتیان گوهۆڕین دیتن؟', ar: 'بعد كم أسبوع لاحظ التحسن؟', en: 'How soon did he notice better sleep?' },
        options: [
          { ku: 'دوای سێ هەفتە', badini: 'پشتی سێ حەفتیان', ar: 'بعد ثلاثة أسابيع', en: 'After three weeks' },
          { ku: 'دوای یەک کاتژمێر', badini: 'پشتی دەمژمێرەکێ', ar: 'بعد ساعة واحدة', en: 'After one hour' },
          { ku: 'دوای دە ساڵ', badini: 'پشتی دەهـ سالان', ar: 'بعد عشر سنوات', en: 'After ten years' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'تەندروستی ئالان چۆن گۆڕا؟', badini: 'ساخلەمیا ئالانی چەوا گوهۆڕی؟', ar: 'كيف تغيرت صحته؟', en: 'What improved for Alan?' },
        options: [
          { ku: 'خەو، هێز و دڵخۆشی', badini: 'نڤستن، هێز و کەیفخۆشی', ar: 'النوم والقوة والمزاج', en: 'Sleep, leg strength, and mood' },
          { ku: 'ئازاری سەر زیادی کرد', badini: 'سەرئێشان زێدەبوو', ar: 'زاد تعبه', en: 'He got more tired' },
          { ku: 'وازهێنان لە کار', badini: 'کار هێلا', ar: 'ترك عمله', en: 'He quit his job' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a2_05',
    cefr: 'A2',
    category: 'Food',
    title: {
      ku: 'فێربوونی چێشتلێنان لەگەڵ باپیرە',
      badini: 'فێربوونا چێکرنا خوارنێ دگەل باپیرێ',
      ar: 'تعلم الطبخ مع الجد',
      en: 'Cooking Rice with Grandfather',
    },
    paragraphs: [
      {
        targetSampleEn: 'On Sunday evening, Hawkar stayed in the bright kitchen with his grandfather to learn how to cook yellow saffron rice and fresh grilled tomatoes over low heat.',
        ku: 'ئێوارەی یەکشەممە، هاوکار لە چێشتخانە ڕووناکەکەدا لەگەڵ باپیرەی مایەوە بۆ ئەوەی فێر بێت چۆن برنجی زەعفەرانی زەرد و تەماتەی برژاو لەسەر ئاگرێکی هێمن ئامادە بکات.',
        badini: 'ئێڤارا ئێکشەمبی، هاوکار ل چێشتخانێ دگەل باپیرێ خۆ ما دا فێرببیت چەوا برنجێ زەر و باجانێن برژای ل سەر ئاگرەکێ هێدی چێکەت.',
        ar: 'مساء الأحد، بقي هوكار في المطبخ المضيء مع جده ليتعلم كيف يطهو الأرز الأصفر بالزعفران والطماطم المشوية على نار هادئة.',
        en: 'On Sunday evening, Hawkar stayed in the bright kitchen with his grandfather to learn how to cook yellow saffron rice and fresh grilled tomatoes over low heat.',
      },
      {
        targetSampleEn: 'His grandfather showed him how to measure clean cups of water carefully and wait patiently without lifting the lid too soon. Everyone praised the delicious meal.',
        ku: 'باپیرەی پیشانی دا کە چۆن پەرداخی ئاوەکە بە وردی بپێوێت و بە ئارامی چاوەڕێ بکات بەبێ ئەوەی زوو سەری مەنجەڵەکە لابدات. هەمووان دەستخۆشییان لێکرد.',
        badini: 'باپیرێ نیشا دا کا چەوا پەرداخێن ئاڤێ ب پیڤە و بێی لەز سەرێ قازانێ ڤەنەکەت. هەمیان دەستخۆشی لێکر.',
        ar: 'أراه جده كيف يقيس أكواب الماء بدقة وينتظر بصبر دون فتح الغطاء مبكراً. وأثنى الجميع على الطبق اللذيذ.',
        en: 'His grandfather showed him how to measure clean cups of water carefully and wait patiently without lifting the lid too soon. Everyone praised the delicious meal.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'هاوکار فێری چ خواردنێک بوو؟', badini: 'هاوکار فێری چ خوارنەکێ بوو؟', ar: 'ماذا تعلم هوكار أن يطبخ؟', en: 'What dish did Hawkar learn to cook?' },
        options: [
          { ku: 'برنجی زەعفەران و تەماتە', badini: 'برنجێ زەر و باجان', ar: 'أرز بالزعفران وطماطم مشوية', en: 'Saffron rice and grilled tomatoes' },
          { ku: 'پیتزا و پاستا', badini: 'پیتزا و پاستا', ar: 'بيتزا ومعكرونة', en: 'Pizza and pasta' },
          { ku: 'کێکی مۆز', badini: 'کێکا مۆزان', ar: 'كعكة الموز', en: 'Banana cake' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'باپیرەی چ ڕێنماییەکی گرنگی پێدا؟', badini: 'باپیرێ چ ڕێنمایەک دا وی؟', ar: 'ما النصيحة المهمة التي قدمها الجد؟', en: 'What important tip did Grandfather give?' },
        options: [
          { ku: 'ئاوەکە بپێوێت و سەری مەنجەڵەکە زوو لانەدات', badini: 'ئاڤێ بپیڤیت و سەرێ قازانێ زوی ڤەنەکەت', ar: 'قياس الماء وعدم رفع الغطاء مبكراً', en: 'Measure water and do not lift the lid too soon' },
          { ku: 'ئاگرەکە زۆر بەرز بکاتەوە', badini: 'ئاگری بلند بکەت', ar: 'رفع النار عالياً جداً', en: 'Use the highest flame' },
          { ku: 'بۆ یەک خولەک بیکوڵێنێت', badini: 'ئێک خولەک بکەلینیت', ar: 'الطبخ لدقيقة واحدة فقط', en: 'Cook for only one minute' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'کارەکەی لە کام ڕۆژدا بوو؟', badini: 'ئەڤە ل کیژ رۆژێ بوو؟', ar: 'في أي يوم كان ذلك؟', en: 'On which evening did they cook?' },
        options: [
          { ku: 'ئێوارەی یەکشەممە', badini: 'ئێڤارا ئێکشەمبی', ar: 'مساء الأحد', en: 'Sunday evening' },
          { ku: 'بەیانی هەینی', badini: 'سپێدا ئینی', ar: 'صباح الجمعة', en: 'Friday morning' },
          { ku: 'ئێوارەی چوارشەممە', badini: 'ئێڤارا چارشەمبی', ar: 'مساء الأربعاء', en: 'Wednesday evening' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a2_06',
    cefr: 'A2',
    category: 'Technology',
    title: {
      ku: 'فێربوونی زمان لە کاتی بێ ئینتەرنێتدا',
      badini: 'فێربوونا زمانان بێی ئینتەرنێت',
      ar: 'مراجعة الدروس بدون إنترنت',
      en: 'Practicing Offline on a Long Trip',
    },
    paragraphs: [
      {
        targetSampleEn: 'Before leaving on a four-hour car trip through the high mountains, Dilshad downloaded two vocabulary packs onto his tablet while he still had strong Wi-Fi at home.',
        ku: 'پێش گەشتە چوار کاتژمێرییەکەی بە ئۆتۆمبێل بەناو شاخە بەرزەکاندا، دڵشاد دوو پاکێجی وشەکانی لەسەر تابلێتەکەی داگرت کاتێک هێشتا لە ماڵەوە وایفای بەهێزی هەبوو.',
        badini: 'بەری گەشتا خۆ یا ٤ دەمژمێری ب ناڤ چیایان دا، دلشادی دوو پاکێجێن پەیڤان داگرتنە سەر تابلێتا خۆ دەمێ هێشتا ل مال وایفای هەی.',
        ar: 'قبل الانطلاق في رحلة بالسيارة لمدة أربع ساعات عبر الجبال العالية، قام دلشاد بتنزيل حزمتي مفردات على جهازه اللوحي بينما كان لديه اتصال واي فاي منزلي قوي.',
        en: 'Before leaving on a four-hour car trip through the high mountains, Dilshad downloaded two vocabulary packs onto his tablet while he still had strong Wi-Fi at home.',
      },
      {
        targetSampleEn: 'Even when cellular signal disappeared inside deep valleys, he listened to slow pronunciation clips and reviewed fifteen new travel words effortlessly.',
        ku: 'تەنانەت کاتێک لە ناو دۆڵە قووڵەکاندا هێڵی تەلەفۆن بڕا، ئەو گوێی لە دەنگی هێواش دەگرت و بە ئاسانی ١٥ وشەی نوێی گەشتیاری پێداچووەوە.',
        badini: 'تەنانەت دەمێ د دۆلێن کویر دا تۆڕا ئینتەرنێتێ نەمای، وی گوهـ ل دەنگێ هێدی دگرت و ١٥ پەیڤێن نوی پێداچوون.',
        ar: 'وحتى عندما اختفت إشارة الهاتف داخل الوديان العميقة، استمع إلى المقاطع الصوتية البطيئة وراجع خمس عشرة كلمة سفر جديدة بسهولة.',
        en: 'Even when cellular signal disappeared inside deep valleys, he listened to slow pronunciation clips and reviewed fifteen new travel words effortlessly.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'دڵشاد پێش گەشتەکە چی کرد؟', badini: 'دلشادی بەری گەشتێ چ کر؟', ar: 'ماذا فعل دلشاد قبل الرحلة؟', en: 'What did Dilshad do before leaving?' },
        options: [
          { ku: 'دوو پاکێجی وانەکانی داگرت', badini: 'دوو پاکێجێن پەیڤان داگرتن', ar: 'نزّل حزمتي مفردات دون إنترنت', en: 'Downloaded two vocabulary packs' },
          { ku: 'تابلێتەکەی لە ماڵ جێهێشت', badini: 'تابلێت ل مال هێلا', ar: 'ترك الجهاز في المنزل', en: 'Left his tablet at home' },
          { ku: 'پاسپۆرتی ون کرد', badini: 'پاسپۆرت بەرزە کر', ar: 'أضاع جوازه', en: 'Lost his passport' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'گەشتەکەی چەند کاتژمێر بوو؟', badini: 'گەشتا وی چەند دەمژمێران بوو؟', ar: 'كم استغرقت الرحلة؟', en: 'How long was the car trip?' },
        options: [
          { ku: 'چوار کاتژمێر', badini: 'چار دەمژمێر', ar: 'أربع ساعات', en: 'Four hours' },
          { ku: 'دە خولەک', badini: 'دەهـ خولەک', ar: 'عشر دقائق', en: 'Ten minutes' },
          { ku: 'دوو ڕۆژ', badini: 'دوو رۆژ', ar: 'يومان', en: 'Two days' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'چەند وشەی نوێی پێداچووەوە؟', badini: 'چەند پەیڤێن نوی پێداچوون؟', ar: 'كم كلمة جديدة راجع؟', en: 'How many words did he review?' },
        options: [
          { ku: 'پازدە وشە', badini: 'پازدە پەیڤ', ar: 'خمس عشرة كلمة', en: 'Fifteen words' },
          { ku: 'دووسەد وشە', badini: 'دووسەد پەیڤ', ar: 'مائتا كلمة', en: 'Two hundred words' },
          { ku: 'هیچ وشەیەک', badini: 'چ پەیڤەک نە', ar: 'لا شيء', en: 'Zero words' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a2_07',
    cefr: 'A2',
    category: 'Work',
    title: {
      ku: 'ئێشکگری پەرستار و هاوکاری تیم',
      badini: 'کارێ سستەری و هاریکاریا تیمێ',
      ar: 'مناوبة الممرضة والعمل الجماعي',
      en: 'A Helpful Nurse Shift',
    },
    paragraphs: [
      {
        targetSampleEn: 'Avin works at a calm neighborhood clinic from eight until four. Yesterday, a visitor arrived who could only speak Sorani Kurdish and needed help reading a pharmacy form clearly.',
        ku: 'ئاڤین لە نۆرینگەیەکی هێمنی گەڕەکدا لە کاتژمێر هەشت تا چوار کار دەکات. دوێنێ سەردانکەرێک هات کە تەنها کوردیی سۆرانی دەزانی و پێویستی بە یارمەتی بوو بۆ خوێندنەوەی فۆرمی دەرمانخانەکە.',
        badini: 'ئاڤین ل بنگەهەکێ ساخلەمیێ ژ هەشتێ هەتا چارێ کار دکەت. دوهی سەرەدانکەرەک هات کو پێدڤی ب هاریکاریێ بوو بۆ خواندنا فۆرما دەرمانخانێ.',
        ar: 'تعمل أفين في عيادة هادئة بالحي من الثامنة حتى الرابعة. بالأمس وصل زائر احتاج إلى مساعدة واضحة لقراءة استمارة الصيدلية.',
        en: 'Avin works at a calm neighborhood clinic from eight until four. Yesterday, a visitor arrived who could only speak Sorani Kurdish and needed help reading a pharmacy form clearly.',
      },
      {
        targetSampleEn: 'Avin smiled warmly, explained every medicine instruction slowly step by step, and wrote simple clock times on the box so the patient felt safe and confident.',
        ku: 'ئاڤین بە گەرمی زەردەخەنەی کرد، هەموو ڕێنمایی دەرمانەکانی هێواش هەنگاو بە هەنگاو ڕوون کردەوە و کاتەکانی بە ڕوونی لەسەر پاکەتەکە نووسی تا نەخۆشەکە دڵنیا بێت.',
        badini: 'ئاڤین ب رێز و گرنژین رێنمایێن دەرمانان هێدی هێدی شڕۆڤە کرن و دەم ل سەر پێچا دەرمانان نڤیسی.',
        ar: 'ابتسمت أفين بلطف، وشرحت تعليمات الدواء ببطء خطوة بخطوة، وكتبت أوقات الجرعات بوضوح على العلبة ليشعر المريض بالاطمئنان.',
        en: 'Avin smiled warmly, explained every medicine instruction slowly step by step, and wrote simple clock times on the box so the patient felt safe and confident.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'ئاڤین لە کوێ کار دەکات؟', badini: 'ئاڤین ل کیڤە کار دکەت؟', ar: 'أين تعمل أفين؟', en: 'Where does Avin work?' },
        options: [
          { ku: 'لە نۆرینگەیەکی گەڕەک', badini: 'ل بنگەهەکێ ساخلەمیێ', ar: 'في عيادة بالحي', en: 'At a neighborhood clinic' },
          { ku: 'لە وێستگەی شەمەندەفەر', badini: 'ل وێستگەها شەمەندەفەرێ', ar: 'في محطة القطار', en: 'At a train station' },
          { ku: 'لە نانەواخانە', badini: 'ل سەمونخانێ', ar: 'في مخبز', en: 'At a bakery' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'ئاڤین چۆن یارمەتی سەردانکەرەکەی دا؟', badini: 'ئاڤین چەوا هاریکاریا وی کر؟', ar: 'كيف ساعدت الزائر؟', en: 'How did Avin help the visitor?' },
        options: [
          { ku: 'ڕێنماییەکانی بە هێواشی ڕوون کردەوە و کاتەکانی نووسی', badini: 'رێنمای ب هێدی شڕۆڤە کرن و دەم نڤیسی', ar: 'شرحت التعليمات ببطء وكتبت الأوقات', en: 'Explained instructions slowly and wrote clock times' },
          { ku: 'داوای لێکرد سبەینێ بێتەوە', badini: 'گۆتێ سوبەهی وەرە', ar: 'طلبت منه العودة غداً', en: 'Asked him to return tomorrow' },
          { ku: 'فۆرمەکەی وەنەگرت', badini: 'فۆرم وەرنەگرت', ar: 'رفضت الاستمارة', en: 'Refused the form' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'کاتژمێری کارکردنی چەند بۆ چەندە؟', badini: 'دەمژمێرێن کارێ وێ چەند بۆ چەندن؟', ar: 'ما ساعات عملها؟', en: 'What are her work hours?' },
        options: [
          { ku: 'لە هەشت تا چوار', badini: 'ژ هەشتێ هەتا چارێ', ar: 'من الثامنة إلى الرابعة', en: 'From eight until four' },
          { ku: 'تەنها نیوەڕۆ', badini: 'ب تنێ نیڤرۆ', ar: 'ساعة واحدة ظهراً', en: 'Only at noon' },
          { ku: 'دوازدەی شەو', badini: 'دوازدەی شەڤێ', ar: 'منتصف الليل', en: 'At midnight' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a2_08',
    cefr: 'A2',
    category: 'Family',
    title: {
      ku: 'نەمام چاندن لە باخچەی باپیرە',
      badini: 'چاندنا داران د باغچێ باپیرێ دا',
      ar: 'زراعة الأشجار في حديقة الجد',
      en: 'Planting Olive Trees in Spring',
    },
    paragraphs: [
      {
        targetSampleEn: 'Every April, cousins gather at Uncle Tariq’s garden to plant young olive trees along the stone wall. First, the older children dig small round holes while the younger ones carry yellow watering cans.',
        ku: 'هەموو مانگی نیسانێک، ئامۆزاکان لە باخچەی مام تارق کۆدەبنەوە بۆ چاندنی نەمامی زەیتوونی گەنج بەدرێژایی دیوارە بەردینەکە. سەرەتا منداڵە گەورەکان چاڵە خڕەکان هەڵدەکەنن و بچووکەکان ئاوی پێدا دەکەن.',
        badini: 'هەر هەیڤا نیسانێ، پسمام ل باغچێ مام تارقی کۆمدبن دا دارێن زەیتوونان بچینن. مەزنتر چالێن بچویک دکۆلن و بچویکتر ئاڤێ پێدادکەن.',
        ar: 'في كل شهر أبريل، يجتمع أبناء العم في حديقة العم طارق لزراعة أشجار الزيتون الصغيرة بجانب السور الحجري. يحفر الكبار حفراً صغيرة بينما يحمل الصغار أباريق الماء الصفراء.',
        en: 'Every April, cousins gather at Uncle Tariq’s garden to plant young olive trees along the stone wall. First, the older children dig small round holes while the younger ones carry yellow watering cans.',
      },
      {
        targetSampleEn: 'Uncle Tariq reminds them that each tree needs patience and care, and one day those trees will give shade and olives to future grandchildren.',
        ku: 'مام تارق بیریان دەخاتەوە کە هەر دارێک پێویستی بە ئارامی و گرنگیپێدانە، ڕۆژێکیش ئەم دارانە سێبەر و زەیتوون دەبەخشن بە نەوەکانی داهاتوو.',
        badini: 'مام تارق بیرا وان دئینیت کو هەر دارەک پێدڤی ب سەبر و خزمەتێ یە دا سوبەهی سیبەر و زەیتوونان بدەتە نەڤیان.',
        ar: 'يذكرهم العم طارق بأن كل شجرة تحتاج إلى الصبر والرعاية، وستمنح هذه الأشجار يوماً ما الظل والزيتون للأحفاد.',
        en: 'Uncle Tariq reminds them that each tree needs patience and care, and one day those trees will give shade and olives to future grandchildren.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'چ جۆرە دارێک دەچێنن؟', badini: 'چ جۆرێ داران دچینن؟', ar: 'أي نوع من الأشجار يزرعون؟', en: 'What kind of trees do they plant?' },
        options: [
          { ku: 'داری زەیتوون', badini: 'دارێن زەیتوونان', ar: 'أشجار الزيتون', en: 'Olive trees' },
          { ku: 'داری خورما', badini: 'دارێن قەسپان', ar: 'أشجار النخيل', en: 'Palm trees' },
          { ku: 'گوڵەبەڕۆژە', badini: 'گولبەڕۆژ', ar: 'عباد الشمس', en: 'Sunflowers' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'لە کام مانگدا کۆدەبنەوە؟', badini: 'د کیژ هەیڤێ دا کۆمدبن؟', ar: 'في أي شهر يجتمعون؟', en: 'In which month do they gather?' },
        options: [
          { ku: 'نیسان (ئەپریل)', badini: 'نیسان', ar: 'أبريل (نيسان)', en: 'April' },
          { ku: 'کانوونی دووەم', badini: 'کانوونا دووێ', ar: 'يناير', en: 'January' },
          { ku: 'ئاب', badini: 'تەباخ', ar: 'أغسطس', en: 'August' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'منداڵە بچووکەکان چی دەکەن؟', badini: 'زارۆکێن بچویک چ دکەن؟', ar: 'ماذا يفعل الصغار؟', en: 'What do the younger children do?' },
        options: [
          { ku: 'ئاو دەهێنن بە قاپە زەردەکان', badini: 'ئاڤێ ب سەتڵێن زەر دهینن', ar: 'يحملون أباريق الماء الصفراء', en: 'Carry yellow watering cans' },
          { ku: 'دەخەون', badini: 'دنڤن', ar: 'ينامون', en: 'Take a nap' },
          { ku: 'شۆفێری دەکەن', badini: 'شۆفێریێ دکەن', ar: 'يقودون السيارة', en: 'Drive a truck' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a2_09',
    cefr: 'A2',
    category: 'Daily',
    title: {
      ku: 'ئێوارەباران و هاوبەشکردنی چەترێک',
      badini: 'بارانا ئێڤاری و هەڤپشککرنا سیوانەکێ',
      ar: 'مطر المساء ومشاركة المظلة',
      en: 'Sharing an Umbrella in the Rain',
    },
    paragraphs: [
      {
        targetSampleEn: 'When Nadia stepped out of the museum at five o’clock, heavy rain suddenly started falling onto the stone square. She had forgotten her umbrella inside her other coat at home.',
        ku: 'کاتێک نادیە کاتژمێر پێنج لە مۆزەخانەکە هاتە دەرەوە، لەناکاو بارانێکی بەخوڕ بەسەر گۆڕەپانە بەردینەکەدا باری. ئەو چەترەکەی لەناو چاکەتەکەی تریدا لە ماڵەوە لەبیرکردبوو.',
        badini: 'دەمێ نادیە دەمژمێر پێنج ژ موزەخانێ دەرکەفتی، ژ نشکان ڤە بارانەکا خوڕت هات. وێ سیوانا خۆ ل مال ژبیرکربوو.',
        ar: 'عندما خرجت نادية من المتحف في الساعة الخامسة، بدأ مطر غزير يتساقط فجأة على الساحة الحجرية. وكانت قد نسيت مظلتها في معطفها الآخر بالمنزل.',
        en: 'When Nadia stepped out of the museum at five o’clock, heavy rain suddenly started falling onto the stone square. She had forgotten her umbrella inside her other coat at home.',
      },
      {
        targetSampleEn: 'A polite elderly neighbor saw her waiting under the roof and offered to share his wide black umbrella all the way to the bus stop. Nadia thanked him warmly for his kindness.',
        ku: 'دراوسێیەکی بەتەمەنی بەڕێز ئەوی بینی لە ژێر سەقفەکەدا چاوەڕێ دەکات و پێشنیاری کرد چەترە ڕەشە گەورەکەی پێکەوە بەش بکەن تا وێستگەی پاس. نادیە بە گەرمی سوپاسی میهرەبانییەکەی کرد.',
        badini: 'جیرانەکێ مەزن ئەو ل بن سەقفی دیت و سیوانا خۆ یا رەش دگەل دا هەڤپشک کر هەتا وێستگەها پاسێ.',
        ar: 'رآها جار مسن مهذب تنتظر تحت المظلة الحجرية فعرض عليها مشاركة مظلته السوداء الواسعة حتى موقف الحافلة، فشكرته نادية بحرارة على لطفه.',
        en: 'A polite elderly neighbor saw her waiting under the roof and offered to share his wide black umbrella all the way to the bus stop. Nadia thanked him warmly for his kindness.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'نادیە کاتژمێر چەند لە مۆزەخانە دەرچوو؟', badini: 'نادیە دەمژمێر چەندێ ژ موزەخانێ دەرکەفت؟', ar: 'متى خرجت نادية من المتحف؟', en: 'What time did Nadia leave the museum?' },
        options: [
          { ku: 'پێنجی ئێوارە', badini: 'پێنجی ئێڤاری', ar: 'الخامسة مساءً', en: 'Five o’clock' },
          { ku: 'هەشتی بەیانی', badini: 'هەشتێ سپێدێ', ar: 'الثامنة صباحاً', en: 'Eight in the morning' },
          { ku: 'دوازدەی شەو', badini: 'دوازدەی شەڤێ', ar: 'منتصف الليل', en: 'Midnight' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'بۆچی چەتری پێ نەبوو؟', badini: 'بۆچی سیوان دگەل نەبوو؟', ar: 'لماذا لم تكن تحمل مظلتها؟', en: 'Why did she not have her umbrella?' },
        options: [
          { ku: 'لە ماڵەوە لەناو چاکەتێکی تردا لەبیرکردبوو', badini: 'ل مال ژبیرکربوو', ar: 'نسيتها في معطف آخر بالمنزل', en: 'She left it in another coat at home' },
          { ku: 'لە پاسدا ونی کردبوو', badini: 'د پاسێ دا بەرزە کربوو', ar: 'أضاعتها في الحافلة', en: 'She lost it on the bus' },
          { ku: 'شکابوو', badini: 'شکیابوو', ar: 'كانت مكسورة', en: 'It was broken' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'کێ یارمەتی نادیەی دا؟', badini: 'کێ هاریکاریا نادیەی کر؟', ar: 'من ساعد نادية؟', en: 'Who helped Nadia?' },
        options: [
          { ku: 'دراوسێیەکی بەتەمەن', badini: 'جیرانەکێ ب تەمەن', ar: 'جار مسن مهذب', en: 'A polite elderly neighbor' },
          { ku: 'شۆفێری فڕۆکە', badini: 'فرۆکەڤان', ar: 'طيار', en: 'A pilot' },
          { ku: 'دکتۆرێک', badini: 'نۆژدارەک', ar: 'طبيب', en: 'A doctor' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a2_10',
    cefr: 'A2',
    category: 'Emotions',
    title: {
      ku: 'یەکەم دیاری بە مووچەی خۆت',
      badini: 'ئێکەمین دیاری ب مووچێ خۆ',
      ar: 'أول هدية من راتبي الأول',
      en: 'My First Gift From Hard Work',
    },
    paragraphs: [
      {
        targetSampleEn: 'Last month, young craftsman Payam finished helping build wooden bookshelves at a local workshop and received his very first salary. He felt deeply proud because he had worked patiently every single morning.',
        ku: 'مانگی ڕابردوو، وەستای گەنج پەیام یارمەتی دروستکردنی ڕەفەی تەختەی پەرتووکی دا لە کارگەیەکی ناوخۆیی و یەکەم مووچەی وەرگرت. زۆر هەستی بە شانازی کرد چونکە هەموو بەیانییەک بە ئارامی کاری کردبوو.',
        badini: 'هەیڤا بۆری، پەیامێ گەنج هاریکاریا چێکرنا رەفکێن تەختەی کر و ئێکەمین مووچێ خۆ وەرگرت. گەلەک هەست ب سەربلندیێ کر.',
        ar: 'الشهر الماضي، أنهى الشاب بيام المساعدة في صناعة رفوف خشبية للكتب في ورشة محلية وحصل على أول راتب له. وشعر بفخر كبير لأنه عمل بجد وصبر كل صباح.',
        en: 'Last month, young craftsman Payam finished helping build wooden bookshelves at a local workshop and received his very first salary. He felt deeply proud because he had worked patiently every single morning.',
      },
      {
        targetSampleEn: 'On his way home, he bought warm winter gloves for his mother and a box of dates for his grandfather, making the whole house smile at dinner.',
        ku: 'لە ڕێگای گەڕانەوەدا، دەستکێشی گەرمی زستانەی بۆ دایکی و پاکەتێک خورمای بۆ باپیرەی کڕی، بەمەش هەموو ماڵەکەی لەسەر نانی ئێوارە دڵخۆش کرد.',
        badini: 'ل رێکا مال، دەستکێشێن گەرم بۆ دایکا خۆ و قەسپ بۆ باپیرێ خۆ کڕین و هەمی مال کەیفخۆش کر.',
        ar: 'وفي طريق عودته، اشترى قفازات شتوية دافئة لأمه وعلبة تمر لجده، مما رسم الابتسامة على وجوه الجميع حول مائدة العشاء.',
        en: 'On his way home, he bought warm winter gloves for his mother and a box of dates for his grandfather, making the whole house smile at dinner.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'پەیام چی دروست دەکرد لە کارگەکە؟', badini: 'پەیامی چ چێدکر ل کارگەهێ؟', ar: 'ماذا ساعد بيام في صنعه؟', en: 'What did Payam help build?' },
        options: [
          { ku: 'ڕەفەی تەختەی پەرتووک', badini: 'رەفکێن تەختەی بۆ پەرتووکان', ar: 'رفوف خشبية للكتب', en: 'Wooden bookshelves' },
          { ku: 'پاسکیل', badini: 'پاسکیل', ar: 'دراجات هوائية', en: 'Bicycles' },
          { ku: 'پەنجەرەی ئاسن', badini: 'پەنجەرێن ئاسنی', ar: 'نوافذ حديدية', en: 'Iron gates' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'بۆ دایکی چی کڕی؟', badini: 'بۆ دایکا خۆ چ کڕی؟', ar: 'ماذا اشترى لأمه؟', en: 'What did he buy for his mother?' },
        options: [
          { ku: 'دەستکێشی گەرمی زستانە', badini: 'دەستکێشێن گەرم یێن زڤستانێ', ar: 'قفازات شتوية دافئة', en: 'Warm winter gloves' },
          { ku: 'تەلەفزیۆن', badini: 'تەلەفزیۆن', ar: 'تلفاز', en: 'A television' },
          { ku: 'کورسی', badini: 'کورسی', ar: 'كرسي', en: 'A chair' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'بۆ باپیرەی چی کڕی؟', badini: 'بۆ باپیرێ خۆ چ کڕی؟', ar: 'ماذا اشترى لجده؟', en: 'What did he buy for his grandfather?' },
        options: [
          { ku: 'خورما', badini: 'قەسپ', ar: 'تمر', en: 'A box of dates' },
          { ku: 'سەیارە', badini: 'ترومبێل', ar: 'سيارة', en: 'A car' },
          { ku: 'پێنووس', badini: 'پێنڤیس', ar: 'قلم حبر', en: 'An ink pen' },
        ],
        correctIndex: 0,
      },
    ],
  },
];
