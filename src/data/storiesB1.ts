import type { ShortStoryItem } from '../types/index.ts';

export const STORIES_B1: ShortStoryItem[] = [
  {
    id: 'story_b1_01',
    cefr: 'B1',
    category: 'Travel',
    title: {
      ku: 'گەشتی یەکەم لە فڕۆکەخانەی نێودەوڵەتی',
      badini: 'گەشتا ئێکێ ل فرۆکەخانەیا نێڤدەولەتی',
      ar: 'الرحلة الأولى عبر المطار الدولي',
      en: 'Confidence at the International Airport',
    },
    paragraphs: [
      {
        targetSampleEn: 'Because Zhyar arrived at the international terminal two full hours before departure, he did not feel rushed at all. Although the departure hall was crowded with travelers carrying heavy suitcases, he easily read the glowing screens above the check-in counters and found the correct line within five minutes.',
        ku: 'چونکە ژیار دوو کاتژمێری تەواو پێش کاتی فڕین گەیشتە هۆڵی نێودەوڵەتی فڕۆکەخانە، بە هیچ شێوەیەک هەستی بە پەلەپەل نەکرد. هەرچەندە هۆڵەکە قەرەباڵغ بوو بە گەشتیارانی جانتا قورسەوە، بەڵام بە ئاسانی شاشە ڕووناکەکانی سەر مێزی تۆمارکردنی خوێندەوە و لە ماوەی پێنج خولەکدا ڕیزە دروستەکەی دۆزییەوە.',
        badini: 'ژبەر کو ژیار دوو دەمژمێران بەری دەمێ فرینێ گەهشتە فرۆکەخانێ، چ پەلەپەل نەکر. هەرچەندە هۆل یا قەرەبالغ بوو، وی ب ئاسانی شاشە خواندن و رێزا درست د پێنج خولەکان دا دیت.',
        ar: 'بما أن جيار وصل إلى صالة المطار الدولي قبل موعد الإقلاع بساعتين كاملتين، لم يشعر بأي استعجال. ورغم ازدحام الصالة بالمسافرين وحقائبهم الثقيلة، قرأ الشاشات المضيئة بسهولة ووجد مكتبه الصحيح خلال خمس دقائق.',
        en: 'Because Zhyar arrived at the international terminal two full hours before departure, he did not feel rushed at all. Although the departure hall was crowded with travelers carrying heavy suitcases, he easily read the glowing screens above the check-in counters and found the correct line within five minutes.',
      },
      {
        targetSampleEn: 'For three weeks prior to the trip, he had practiced polite airport questions aloud every evening—asking for a window seat, checking baggage weight limits, and confirming the boarding gate number. That steady practice gave him complete calm when the passport officer asked about the purpose and length of his educational visit.',
        ku: 'بۆ ماوەی سێ هەفتە پێش گەشتەکە، هەموو ئێوارەیەک بە دەنگی بەرز مەشقی لەسەر پرسیارە گەشتیارییە بەڕێزەکان کردبوو: داواکردنی کورسی تەنیشت پەنجەرە، پشکنینی کێشی جانتا و دڵنیابوون لە ژمارەی دەروازەی سواربوون. ئەو مەشقە بەردەوامە ئارامییەکی تەواوی پێبەخشی کاتێک ئەفسەری پاسپۆرت پرسیاری دەربارەی مەبەست و ماوەی سەردانە خوێندکارییەکەی لێکرد.',
        badini: 'بۆ ماوێ سێ حەفتیان بەری گەشتێ، وی مەشقا پرسیارێن فرۆکەخانێ کربوو، ژ بەر هندێ دەمێ ئەفسەرێ پاسپۆرتێ پسیارا ئارمانج و ماوێ گەشتا وی کری، وی ب ئارامی و باوەری بەرسڤ دا.',
        ar: 'وخلال الأسابيع الثلاثة التي سبقت السفر، تدرب بصوت مسموع كل مساء على عبارات المطار المهذبة؛ مثل طلب مقعد بجانب النافذة والتحقق من وزن الأمتعة ورقم البوابة. منحَه ذلك التدريب هدوءاً تاماً عندما سأله موظف الجوازات عن غرض زيارته التعليمية ومدتها.',
        en: 'For three weeks prior to the trip, he had practiced polite airport questions aloud every evening—asking for a window seat, checking baggage weight limits, and confirming the boarding gate number. That steady practice gave him complete calm when the passport officer asked about the purpose and length of his educational visit.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'بۆچی ژیار هەستی بە پەلەپەل نەکرد؟', badini: 'بۆچی ژیار هەست ب پەلەپەلێ نەکر؟', ar: 'لماذا لم يشعر جيار بالاستعجال؟', en: 'Why did Zhyar avoid feeling rushed?' },
        options: [
          { ku: 'دوو کاتژمێر پێش کاتی فڕین گەیشتبوو', badini: 'دوو دەمژمێران بەری دەمێ فرینێ گەهشتبوو', ar: 'وصل قبل الإقلاع بساعتين كاملتين', en: 'He arrived two full hours early' },
          { ku: 'هیچ گەشتیارێکی تر لەوێ نەبوو', badini: 'کەس ل وێرێ نەبوو', ar: 'لم يكن هناك مسافرون آخرون', en: 'The airport was completely empty' },
          { ku: 'جانتای هەڵنەگرتبوو', badini: 'چ جانتە دگەل نەبوو', ar: 'لم يحمل أي أمتعة', en: 'He had zero luggage' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'پێش گەشتەکە چەند هەفتە مەشقی قسەکردنی کردبوو؟', badini: 'بەری گەشتێ چەند حەفتیان مەشق کربوو؟', ar: 'كم أسبوعاً تدرب قبل الرحلة؟', en: 'How long did he practice airport phrases beforehand?' },
        options: [
          { ku: 'سێ هەفتە', badini: 'سێ حەفتیان', ar: 'ثلاثة أسابيع', en: 'Three weeks' },
          { ku: 'تەنها دوو کاتژمێر', badini: 'دوو دەمژمێر', ar: 'ساعتين فقط', en: 'Two hours only' },
          { ku: 'شەش مانگ', badini: 'شەش هەیڤ', ar: 'ستة أشهر', en: 'Six months' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'ئەفسەری پاسپۆرت پرسیاری دەربارەی چی کرد؟', badini: 'ئەفسەرێ پاسپۆرتێ پسیارا چ کر؟', ar: 'عمّ سأل موظف الجوازات؟', en: 'What did the passport officer ask about?' },
        options: [
          { ku: 'مەبەست و ماوەی سەردانە خوێندکارییەکەی', badini: 'ئارمانج و ماوێ گەشتێ', ar: 'غرض الزيارة التعليمية ومدتها', en: 'The purpose and length of his visit' },
          { ku: 'نرخی تەکسیکە', badini: 'بهایێ تەکسیێ', ar: 'سعر سيارة الأجرة', en: 'His taxi fare' },
          { ku: 'ئاوهەوای هەولێر', badini: 'سەقایێ باژێڕی', ar: 'حالة الطقس', en: 'The local weather' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_b1_02',
    cefr: 'B1',
    category: 'Work',
    title: {
      ku: 'گفتوگۆیەکی ئارام لە یەکەم هەفتەی کاردا',
      badini: 'ئاخفتنەکا ئارام د ئێکەم حەفتیا کاری دا',
      ar: 'حوار هادئ في الأسبوع الأول من العمل',
      en: 'Teamwork During the First Week at Work',
    },
    paragraphs: [
      {
        targetSampleEn: 'During his first week at a design office, Hemn noticed that clients often received confusing replies because two teams answered emails separately without sharing an updated schedule. While some colleagues thought fixing it would take months, Hemn suggested creating one simple shared folder.',
        ku: 'لە یەکەم هەفتەی کارکردنیدا لە نووسینگەیەکی دیزاین، هێمن تێبینی کرد کڕیارەکان زۆرجار وەڵامی سەرلێشێوێنەریان وەردەگرت چونکە دوو تیم بە جیا وەڵامی ئیمەیڵەکانیان دەدایەوە بەبێ هاوبەشکردنی خشتەی نوێکراو. لە کاتێکدا هەندێک هاوکار وایان دەزانی چارەسەرکردنی مانگەها دەخایەنێت، هێمن پێشنیاری فۆڵدەرێکی هاوبەشی سادەی کرد.',
        badini: 'د حەفتیا ئێکێ یا کارێ خۆ دا، هێمنی دیت کو دوو تیم جودا بەرسڤا ئیمێلان ددەن و ئەڤە دبیتە ئەگەرێ شاشبوونێ. وی پێشنیازا فۆڵدەرەکێ هەڤپشک کر دا کار رێکوپێکتر بیت.',
        ar: 'خلال أسبوعه الأول في مكتب التصميم، لاحظ هيمن أن العملاء يتلقون ردوداً متضاربة لأن فريقين كانا يردان على الرسائل بشكل منفصل دون جدول مشترك. وبينما ظن بعض الزملاء أن الإصلاح سيستغرق أشهراً، اقترح هيمن مجلداً مشتركاً بسيطاً.',
        en: 'During his first week at a design office, Hemn noticed that clients often received confusing replies because two teams answered emails separately without sharing an updated schedule. While some colleagues thought fixing it would take months, Hemn suggested creating one simple shared folder.',
      },
      {
        targetSampleEn: 'By Friday morning, everyone tested the new system together, and response delays dropped by half. His manager thanked him for listening carefully before proposing a practical improvement.',
        ku: 'تا بەیانی هەینی، هەمووان پێکەوە سیستەمە نوێیەکەیان تاقیکردەوە و دواکەوتنی وەڵامدانەوە بۆ نیوە کەمبووەوە. بەڕێوەبەرەکەی سوپاسی کرد بۆ ئەوەی پێش پێشنیارکردنی چارەسەرێکی کرداری بە وردی گوێی گرتبوو.',
        badini: 'هەتا سپێدا ئینێ هەمیان سیستەمێ نوی تاقیکر و گیروبوون گەلەک کێم بوو. رێڤەبەری دەستخۆشی ل هێمنی کر.',
        ar: 'وبحلول صباح الجمعة، اختبر الجميع النظام الجديد معاً فانخفض التأخير إلى النصف، وشكره المدير على حسن استماعه قبل اقتراح حل عملي.',
        en: 'By Friday morning, everyone tested the new system together, and response delays dropped by half. His manager thanked him for listening carefully before proposing a practical improvement.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'سەرچاوەی سەرەکی کێشەی ئیمەیڵەکان چی بوو؟', badini: 'ئەگەرێ ئاریشەیا ئیمێلان چ بوو؟', ar: 'ما سبب ارتباك العملاء في البداية؟', en: 'What caused confusing client replies?' },
        options: [
          { ku: 'دوو تیم بە جیا و بێ خشتەی هاوبەش وەڵامیان دەدایەوە', badini: 'دوو تیمان جودا بەرسڤ ددا بێ هەڤپشکی', ar: 'رد فريقان بشكل منفصل دون جدول موحد', en: 'Two teams replied separately without sharing updates' },
          { ku: 'کارەبای نووسینگەکە بڕابوو', badini: 'کارەبا نەبوو', ar: 'انقطاع الكهرباء الدائم', en: 'No electricity in the office' },
          { ku: 'هیچ کۆمپیوتەرێکیان نەبوو', badini: 'چ کۆمپیوتەر نەبوون', ar: 'عدم وجود حواسيب', en: 'They had no computers' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'پێشنیارەکەی هێمن چی بوو؟', badini: 'پێشنیازا هێمنی چ بوو؟', ar: 'ماذا اقترح هيمن؟', en: 'What did Hemn suggest?' },
        options: [
          { ku: 'دروستکردنی فۆڵدەرێکی هاوبەشی سادە', badini: 'چێکرنا فۆڵدەرەکێ هەڤپشک', ar: 'إنشاء مجلد مشترك بسيط', en: 'Creating a simple shared folder' },
          { ku: 'داخستنی نووسینگە بۆ ماوەی مانگێک', badini: 'گرتنا نڤیسینگەهێ', ar: 'إغلاق المكتب شهراً', en: 'Closing the office for a month' },
          { ku: 'سڕینەوەی هەموو ئیمەیڵەکان', badini: 'ژێبرنا ئیمێلان', ar: 'حذف جميع الرسائل', en: 'Deleting all emails' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'ئەنجامی سیستەمە نوێیەکە چی بوو؟', badini: 'ئەنجامێ سیستەمێ نوی چ بوو؟', ar: 'ما نتيجة النظام الجديد؟', en: 'What happened after testing the new system?' },
        options: [
          { ku: 'دواکەوتنی وەڵام بۆ نیوە کەمبووەوە', badini: 'گیروبوون ب نیڤی کێم بوو', ar: 'انخفض التأخير إلى النصف', en: 'Response delays dropped by half' },
          { ku: 'کێشەکان دوو هێندە بوون', badini: 'ئاریشە زێدەتر بوون', ar: 'تضاعفت المشاكل', en: 'Delays doubled' },
          { ku: 'تیمەکان ڕەتیدەکەنەوە', badini: 'تیمان رەتکر', ar: 'رفضه الزملاء', en: 'Everyone refused to use it' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_b1_03',
    cefr: 'B1',
    category: 'Business',
    title: {
      ku: 'گەشەکردنی کارگەیەکی بچووکی نان و شیرینی',
      badini: 'گەشەکرنا کارگەهەکا بچویک یا نانی',
      ar: 'تطوير مخبز عائلي صغير',
      en: 'Modernizing a Neighborhood Bakery',
    },
    paragraphs: [
      {
        targetSampleEn: 'For ten years, Mrs. Kajal baked traditional pastries in a small stone oven using only cash payments and handwritten paper receipts. Although loyal regulars loved the taste, younger office workers often passed by because they rarely carried cash during busy weekday mornings.',
        ku: 'بۆ ماوەی دە ساڵ، خاتوو کاژاڵ لە فڕنێکی بەردینی بچووکدا شیرینی نەریتی دەبرژاند و تەنها پارەی کاش و پسوولەی کاغەزی دەستنووسی بەکاردەهێنا. هەرچەندە کڕیارە هەمیشەییەکان تامەکەیان خۆشدەویست، بەڵام فەرمانبەرە گەنجەکان زۆرجار تێدەپەڕین چونکە بەیانیان کاشیان پێ نەبوو.',
        badini: 'بۆ دەهـ سالان، خاتین کاژالێ ب تنێ پارێ کاش و پسوولێن کاغەزی بکاردئینان. فەرمانبەرێن گەنج زۆرجاران ب بێ کاش تێپەڕدبوون.',
        ar: 'لمدة عشر سنوات، خبزت السيدة كاجال المعجنات التقليدية معتمدة فقط على الدفع النقدي والفواتير الورقية. ورغم حب الزبائن الدائمين للمذاق، كان الموظفون الشباب يمرون دون شراء لأنهم نادراً ما يحملون نقوداً صباحاً.',
        en: 'For ten years, Mrs. Kajal baked traditional pastries in a small stone oven using only cash payments and handwritten paper receipts. Although loyal regulars loved the taste, younger office workers often passed by because they rarely carried cash during busy weekday mornings.',
      },
      {
        targetSampleEn: 'Last spring, her nephew helped set up a simple digital payment sign alongside pre-order messages. Within six weeks, morning orders rose steadily without losing the warm, personal welcome that neighbors cherished.',
        ku: 'بەهاری ڕابردوو، برازاکەی یارمەتی دا نیشانەیەکی سادەی پارەدانی ئەلیکترۆنی و داواکاری پێشوەختە بە نامە دابنێت. لە ماوەی شەش هەفتەدا داواکاری بەیانیان بە شێوەیەکی بەرچاو زیادی کرد بێ ئەوەی گەرمی و ڕێزی کۆڵانەکە لەدەست بدات.',
        badini: 'بهارا بۆری، برارزایێ وێ هاریکاریا وێ کر سیستەمێ پارەدانا دیجیتاڵی دانیت و د شەش حەفتیان دا داخوازیێن سپێدێ زێدەبوون.',
        ar: 'في الربيع الماضي، ساعدها ابن أخيها في إضافة الدفع الرقمي والطلب المسبق بالرسائل. وخلال ستة أسابيع، ارتفعت طلبات الصباح بشكل مطرد مع الحفاظ على الترحيب الدافئ الذي اعتاده الجيران.',
        en: 'Last spring, her nephew helped set up a simple digital payment sign alongside pre-order messages. Within six weeks, morning orders rose steadily without losing the warm, personal welcome that neighbors cherished.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'بۆچی فەرمانبەرە گەنجەکان زۆرجار نەیاندەکڕی؟', badini: 'بۆچی گەنج زۆرجار نەدکڕی؟', ar: 'لماذا لم يشترِ الموظفون الشباب في البداية؟', en: 'Why did young office workers rarely stop before?' },
        options: [
          { ku: 'بەیانیان پارەی کاشیان پێ نەبوو', badini: 'سپێدێ پارێ کاش دگەل نەبوو', ar: 'لم يكونوا يحملون نقوداً صباحاً', en: 'They rarely carried cash on weekday mornings' },
          { ku: 'حەزیان لە تامی نانەکە نەبوو', badini: 'حەز ژ تامێ نەدکر', ar: 'لم يعجبهم الطعم', en: 'They disliked the taste' },
          { ku: 'دوکانەکە زۆر دوور بوو', badini: 'دوکان یا دویر بوو', ar: 'المخبز كان مغلقاً', en: 'The bakery was always closed' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'برازاکەی چ گۆڕانکارییەکی کرد؟', badini: 'برارزایێ وێ چ گوهۆڕین کر؟', ar: 'ما التغيير الذي أضافه ابن أخيها؟', en: 'What improvement did her nephew add?' },
        options: [
          { ku: 'پارەدانی دیجیتاڵی و داواکاری پێشوەختە', badini: 'پارەدانا دیجیتاڵی و داخوازا بەرێ', ar: 'الدفع الرقمي والطلب المسبق', en: 'Digital payments and pre-orders' },
          { ku: 'فرۆشتنی مۆبایل', badini: 'فڕۆتنا مۆبایلان', ar: 'بيع الهواتف', en: 'Selling smartphones' },
          { ku: 'لادانی فڕنە بەردینەکە', badini: 'لابرنا فڕنا بەردی', ar: 'إزالة الفرن القديم', en: 'Removing the stone oven' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'لە ماوەی چەند هەفتەدا فرۆشتن زیادی کرد؟', badini: 'د چەند حەفتیان دا فڕۆتن زێدەبوو؟', ar: 'خلال كم أسبوعاً ارتفعت الطلبات؟', en: 'How quickly did morning orders grow?' },
        options: [
          { ku: 'لە ماوەی شەش هەفتەدا', badini: 'د شەش حەفتیان دا', ar: 'خلال ستة أسابيع', en: 'Within six weeks' },
          { ku: 'دوای دوو ساڵ', badini: 'پشتی دوو سالان', ar: 'بعد سنتين', en: 'After two years' },
          { ku: 'لە شەوێکدا', badini: 'د شەڤەکێ دا', ar: 'خلال ساعة', en: 'In one hour' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_b1_04',
    cefr: 'B1',
    category: 'Technology',
    title: {
      ku: 'جیاکردنەوەی هەواڵی ڕاست و ساختە لە تۆڕەکاندا',
      badini: 'ژێکجوداکرنا نووچەیێن راست و خەلەت',
      ar: 'التحقق من الأخبار والمصادر عبر الإنترنت',
      en: 'Checking Reliable Sources Online',
    },
    paragraphs: [
      {
        targetSampleEn: 'One evening, Dana received a dramatic message in a group chat claiming that all school exams would be canceled permanently the next day. Before forwarding it to fifty classmates, he remembered his teacher’s advice: dramatic headlines often travel faster than careful verification.',
        ku: 'ئێوارەیەک، دانا نامەیەکی سەرنجڕاکێشی لە گرووپ چاتێکدا پێگەیشت کە بانگەشەی ئەوەی دەکرد سبەینێ هەموو تاقیکردنەوەکانی قوتابخانە هەڵدەوەشێنرێنەوە. پێش ئەوەی بینێرێت بۆ پەنجا هاوپۆل، ئامۆژگاری مامۆستاکەی بیری هاتەوە: سەردێڕە ورووژێنەرەکان زۆرجار لە دڵنیابوونەوەی دروست خێراتر بڵاودەبنەوە.',
        badini: 'ئێڤاریەکێ، دانای نامەیەکا سەیر د گروپەکێ دا دیت کو دگۆت سوبەهی هەمی ئەزموون هاتنە راگرتن. بەری بهنێریتە هەڤالێن خۆ، بیرا وی هات کو پێدڤیە سەرچاوێ فەرمی بپشکنیت.',
        ar: 'في أحد الأمسيات، وصلت إلى دانا رسالة مثيرة في مجموعة دردشة تزعم إلغاء جميع الامتحانات المدرسية نهائياً في اليوم التالي. وقبل إعادة إرسالها إلى خمسين زميلاً، تذكر نصيحة معلمه بأن العناوين المثيرة تنتشر أسرع من التحقق الدقيق.',
        en: 'One evening, Dana received a dramatic message in a group chat claiming that all school exams would be canceled permanently the next day. Before forwarding it to fifty classmates, he remembered his teacher’s advice: dramatic headlines often travel faster than careful verification.',
      },
      {
        targetSampleEn: 'He opened the official education portal, checked the date, and realized the rumor was edited from an old announcement three winters ago. By sharing the real link politely, he prevented unnecessary confusion before exam morning.',
        ku: 'پۆرتاڵی فەرمی پەروەردەی کردەوە، بەروارەکەی پشکنین و زانی کە دەنگۆکە لە ڕاگەیەندراوێکی کۆنی سێ زستان لەمەوبەر دەستکاری کراوە. بە ناردنی لینکی ڕاستەقینە بە ڕێزەوە، ڕێگری لە شڵەژانێکی ناپێویست گرت پێش بەیانی تاقیکردنەوە.',
        badini: 'وی سایتی فەرمی یێ پەروەردێ ڤەکر و زانی ئەڤ نووچەیە یێ سێ زڤستانان بەری نوکەیە. ب هەڤپشکرنا لینکێ راست رێ ل شلەژانا هەڤالان گرت.',
        ar: 'فتح البوابة الرسمية للتربية وتحقق من التاريخ، فاكتشف أن الشائعة مأخوذة ومعدلة من إعلان قديم قبل ثلاث سنوات. وبنشره للرابط الرسمي بأدب، منع الارتباك قبل صباح الامتحان.',
        en: 'He opened the official education portal, checked the date, and realized the rumor was edited from an old announcement three winters ago. By sharing the real link politely, he prevented unnecessary confusion before exam morning.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'دانا چ نامەیەکی پێگەیشت؟', badini: 'دانا چ نامەیەک گەهشتێ؟', ar: 'ما مضمون الرسالة التي وصلت دانا؟', en: 'What did the forwarded rumor claim?' },
        options: [
          { ku: 'تاقیکردنەوەکانی سبەینێ هەڵوەشاونەتەوە', badini: 'ئەزموونێن سوبەهی هاتینە هەلوەشاندن', ar: 'إلغاء جميع الامتحانات في اليوم التالي', en: 'That school exams were canceled' },
          { ku: 'کتێبخانە داخراوە', badini: 'پەرتووکخانە گرتیە', ar: 'إغلاق المكتبة العامة', en: 'That the library was closed' },
          { ku: 'باران دەبارێت', badini: 'باران دباریت', ar: 'توقع أمطار غزيرة', en: 'Heavy rain tomorrow' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'چۆن دڵنیا بووەوە لە ڕاستییەکە؟', badini: 'چەوا ژ راستیێ پشتراست بوو؟', ar: 'كيف تحقق من صحة الخبر؟', en: 'How did he verify the information?' },
        options: [
          { ku: 'بەروار و پۆرتاڵی فەرمی پشکنین', badini: 'مالپەڕێ فەرمی و مێژوو پشکنی', ar: 'راجع البوابة الرسمية وتاريخ الإعلان', en: 'Checked the date on the official education portal' },
          { ku: 'بە هەڕەمەکی باوەڕی پێ کرد', badini: 'ئێکسەر باوەڕ کر', ar: 'صدّقها فوراً', en: 'Believed it without checking' },
          { ku: 'پرسیاری لە شۆفێر کرد', badini: 'پسیار ژ شۆفێری کر', ar: 'سأل سائق الحافلة', en: 'Asked a bus driver' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'ڕاگەیەندراوەکە هی کەی بوو؟', badini: 'راگەهاندن یا کەنگی بوو؟', ar: 'متى نُشر الإعلان الأصلي في الحقيقة؟', en: 'When was the original announcement actually from?' },
        options: [
          { ku: 'سێ زستان لەمەوبەر', badini: 'سێ زڤستانان بەری نوکە', ar: 'قبل ثلاث سنوات', en: 'Three winters ago' },
          { ku: 'ئەم بەیانییە', badini: 'ئەڤ سپێدە', ar: 'هذا الصباح', en: 'This morning' },
          { ku: 'ساڵی داهاتوو', badini: 'سالا داهاتی', ar: 'العام القادم', en: 'Next year' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_b1_05',
    cefr: 'B1',
    category: 'Health',
    title: {
      ku: 'ڕۆژانی بێ شاشە پێش خەوتن',
      badini: 'رۆژێن بێی شاشە بەری نڤستنێ',
      ar: 'تجربة الابتعاد عن الشاشات قبل النوم',
      en: 'A Screen-Free Evening Habit',
    },
    paragraphs: [
      {
        targetSampleEn: 'For months, Tara scrolled through short videos on her phone until midnight, wondering why she always felt exhausted at seven in the morning. Even though she stayed in bed for seven hours, her mind remained restless and unfocused during morning lectures.',
        ku: 'بۆ چەندین مانگ، تارا تا نیوەشەو لەسەر مۆبایلەکەی تەماشای ڤیدیۆ کورتەکانی دەکرد و سەری دەسووڕما کە بۆچی هەموو کاتژمێر حەوتی بەیانی هەست بە شەکەتی دەکات. هەرچەندە حەوت کاتژمێر لە جێگادا بوو، بەڵام مێشکی نائارام بوو لە کاتی وانەکاندا.',
        badini: 'بۆ چەند هەیڤان، تارا هەتا نیڤا شەڤێ ل سەر مۆبایلێ بوو و سپێدێ هەست ب ماندیبوونێ دکر. مێشکێ وێ نەئارام بوو.',
        ar: 'لأشهر عدة، كانت تارا تتصفح المقاطع القصيرة على هاتفها حتى منتصف الليل وتتساءل عن سبب إرهاقها في السابعة صباحاً. ورغم بقائها في السرير سبع ساعات، ظل ذهنها مشتتاً في المحاضرات الصباحية.',
        en: 'For months, Tara scrolled through short videos on her phone until midnight, wondering why she always felt exhausted at seven in the morning. Even though she stayed in bed for seven hours, her mind remained restless and unfocused during morning lectures.',
      },
      {
        targetSampleEn: 'Deciding to run a two-week experiment, she placed her charger outside the bedroom and kept a paper novel on her nightstand. After ten nights, she fell asleep faster, remembered vocabulary easily, and woke up genuinely refreshed.',
        ku: 'بڕیاریدا تاقیکردنەوەیەکی دوو هەفتەیی بکات: شەحنەکەی لە دەرەوەی ژووری نووستن دانا و ڕۆمانێکی کاغەزی خستە تەنیشت جێگاکەی. دوای دە شەو، خێراتر خەوی لێکەوت و بە تەواوی بە چالاکی هەڵسا.',
        badini: 'وێ بڕیار دا شەحنێ مۆبایلێ ل دەرڤەی ژوورا نڤستنێ دانیت و پەرتووکەکا کاغەزی بخوینیت. پشتی دەهـ شەڤان، خەوا وێ زۆر باشتر بوو.',
        ar: 'قررت إجراء تجربة لأسبوعين، فوضعت الشاحن خارج غرفة النوم وأبقت رواية ورقية بجانب سريرها. وبعد عشر ليالٍ، أصبحت تنام أسرع وتستيقظ بنشاط حقيقي.',
        en: 'Deciding to run a two-week experiment, she placed her charger outside the bedroom and kept a paper novel on her nightstand. After ten nights, she fell asleep faster, remembered vocabulary easily, and woke up genuinely refreshed.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'تارا شەحنەکەی لە کوێ دانا؟', badini: 'تارا شەحن ل کیڤە دانا؟', ar: 'أين وضعت تارا شاحن الهاتف؟', en: 'Where did Tara put her phone charger?' },
        options: [
          { ku: 'لە دەرەوەی ژووری نووستن', badini: 'ل دەرڤەی ژوورا نڤستنێ', ar: 'خارج غرفة النوم', en: 'Outside her bedroom' },
          { ku: 'لە ناو جانتای قوتابخانە', badini: 'د ناڤ جانتێ قوتابخانێ دا', ar: 'داخل الحقيبة', en: 'Inside her school bag' },
          { ku: 'لەسەر سەرینەکەی', badini: 'ل سەر بالیفا خۆ', ar: 'فوق وسادتها', en: 'Under her pillow' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'لە بری مۆبایل چی خستە تەنیشت جێگاکەی؟', badini: 'ل شوینا مۆبایلێ چ دانا؟', ar: 'ماذا وضعت بدلاً من الهاتف؟', en: 'What did she keep on her nightstand?' },
        options: [
          { ku: 'ڕۆمانێکی کاغەزی', badini: 'پەرتووکەکا کاغەزی', ar: 'رواية ورقية', en: 'A paper novel' },
          { ku: 'تەلەفزیۆنێک', badini: 'تەلەفزیۆنەک', ar: 'تلفاز', en: 'A television' },
          { ku: 'سەعاتێکی بەرز', badini: 'دەمژمێرەکا دەنگبلند', ar: 'راديو', en: 'A loud radio' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'دوای چەند شەو هەستی بە باشبوون کرد؟', badini: 'پشتی چەند شەڤان هەست ب باشبوونێ کر؟', ar: 'بعد كم ليلة شعرت بالتحسن؟', en: 'After how many nights did she notice improvement?' },
        options: [
          { ku: 'دە شەو', badini: 'دەهـ شەڤان', ar: 'عشر ليالٍ', en: 'Ten nights' },
          { ku: 'یەک کاتژمێر', badini: 'ئێک دەمژمێر', ar: 'ساعة واحدة', en: 'One hour' },
          { ku: 'چل مانگ', badini: 'چل هەیڤان', ar: 'أربعون شهراً', en: 'Forty months' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_b1_06',
    cefr: 'B1',
    category: 'Environment',
    title: {
      ku: 'باخچەی سەر بان لە بینایەکی قەرەباڵغدا',
      badini: 'باغچێ ل سەر بانێ ئاڤاهیەکی',
      ar: 'حديقة فوق السطح في حي مزدحم',
      en: 'A Shared Rooftop Garden',
    },
    paragraphs: [
      {
        targetSampleEn: 'Living in a six-floor apartment building meant that neighbors rarely knew each other beyond a quick hello in the elevator. However, when the flat concrete roof stayed empty and hot every summer, two families asked the building committee for permission to build wooden planter boxes.',
        ku: 'ژیان لە باڵەخانەیەکی شەش نهۆمیدا وایکردبوو دراوسێکان بە دەگمەن لە سڵاوێکی خێرا زیاتر یەکتر بناسن. بەڵام کاتێک سەربانە کۆنکرێتییە تەختەکە هەموو هاوینێک چۆڵ و گەرم دەمایەوە، دوو خێزان داوای مۆڵەتیان لە لیژنەی باڵەخانەکە کرد بۆ دانانی سندوقی تەختەی چاندن.',
        badini: 'ل ئاڤاهیەکێ شەش قاتی، جیرانان گەلەک هەڤدو نەدنیاسین. دوو خێزانان داخوازا مۆلەتێ کر دا سندوقێن چاندنا رووەکان ل سەر بانی دانن.',
        ar: 'العيش في مبنى سكني من ستة طوابق جعل الجيران نادراً ما يتبادلون أكثر من تحية سريعة في المصعد. وعندما بقي السطح الإسمنتي فارغاً وحاراً كل صيف، استأذنت عائلتان لجنة البناء لإنشاء أحواض زراعة خشبية.',
        en: 'Living in a six-floor apartment building meant that neighbors rarely knew each other beyond a quick hello in the elevator. However, when the flat concrete roof stayed empty and hot every summer, two families asked the building committee for permission to build wooden planter boxes.',
      },
      {
        targetSampleEn: 'Soon twelve households joined in, watering mint, peppers, and basil together at sunset. Not only did the top floor feel cooler indoors, but strangers quickly became trusted friends sharing fresh herbs across every floor.',
        ku: 'زۆری نەخایاند دوانزە خێزان بەشدارییان کرد و لە خۆرئاوابووندا پێکەوە نەعنا، بیبەر و ڕەیحانیان ئاو دەدا. نەک هەر نهۆمی سەرەوە فێنکتر بووەوە، بەڵکو دراوسێ نەناسراوەکانیش بوونە هاوڕێی متمانەپێکراو.',
        badini: 'زوی دوازدە خێزانان پشکداری کر و پێکڤە نەعنا و رەیحان چاندن. ئەڤێ چەندێ هەم سەربان هێنک کر و هەم جیران کرنە هەڤال.',
        ar: 'وسرعان ما انضمت اثنتا عشرة أسرة لسقي النعناع والفلفل والريحان معاً عند الغروب. لم تقتصر الفائدة على تبريد الطابق العلوي فحسب، بل تحول الجيران إلى أصدقاء يتقاسمون الأعشاب الطازجة.',
        en: 'Soon twelve households joined in, watering mint, peppers, and basil together at sunset. Not only did the top floor feel cooler indoors, but strangers quickly became trusted friends sharing fresh herbs across every floor.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'چەند نهۆم لە باڵەخانەکەدا هەبوو؟', badini: 'ئاڤاهی چەند قات بوو؟', ar: 'كم طابقاً في المبنى؟', en: 'How many floors did the apartment building have?' },
        options: [
          { ku: 'شەش نهۆم', badini: 'شەش قات', ar: 'ستة طوابق', en: 'Six floors' },
          { ku: 'دوو نهۆم', badini: 'دوو قات', ar: 'طابقان', en: 'Two floors' },
          { ku: 'بیست نهۆم', badini: 'بیست قات', ar: 'عشرون طابقاً', en: 'Twenty floors' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'لە سەرەتا و دواتر چەند خێزان بەشداری باخچەکەیان کرد؟', badini: 'پاشان چەند خێزان پشکدار بوون؟', ar: 'كم أسرة انضمت للمشروع لاحقاً؟', en: 'How many households eventually joined?' },
        options: [
          { ku: 'دوانزە خێزان', badini: 'دوازدە خێزان', ar: 'اثنتا عشرة أسرة', en: 'Twelve households' },
          { ku: 'یەک خێزان', badini: 'ئێک خێزان', ar: 'أسرة واحدة', en: 'One household' },
          { ku: 'پەنجا خێزان', badini: 'پێنجی خێزان', ar: 'خمسون أسرة', en: 'Fifty households' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'باخچەی سەربان چ دوو سوودێکی هەبوو؟', badini: 'باغچێ سەربانی چ دوو مفا هەبوون؟', ar: 'ما الفائدتان الرئيسيتان لحديقة السطح؟', en: 'What were the two main benefits?' },
        options: [
          { ku: 'فێنککردنەوەی نهۆمی سەرەوە و دروستکردنی هاوڕێیەتی', badini: 'هێنککرنا قاتێ سەری و هەڤالینیا جیرانان', ar: 'تبريد الطابق العلوي وبناء صداقات بين الجيران', en: 'Cooler top floor and closer neighbor friendships' },
          { ku: 'فرۆشتنی باڵەخانەکە و قەرەباڵغی', badini: 'فڕۆتنا ئاڤاهی', ar: 'زيادة الضجيج', en: 'Selling the building' },
          { ku: 'نەهێشتنی مەسعەدەکە', badini: 'راکێشانا ئەلیکتریکێ', ar: 'إيقاف المصعد', en: 'Shutting down the elevator' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_b1_07',
    cefr: 'B1',
    category: 'Culture',
    title: {
      ku: 'فێستیڤاڵی میوزیک و جلوبەرگی فۆلکلۆر',
      badini: 'فیستیڤالا موزیک و جلكێن فۆلکلۆری',
      ar: 'مهرجان الموسيقى والحرف التقليدية',
      en: 'Sounds of the Autumn Cultural Festival',
    },
    paragraphs: [
      {
        targetSampleEn: 'Every October, artisans and musicians from surrounding mountain towns bring handmade carpets, wooden flutes, and copper trays to the central park for a three-day cultural market. Visitors walk slowly between colorful stalls while tasting warm fig jam and roasted chestnuts.',
        ku: 'هەموو مانگی تشرینی یەکەمێک، دەستڕەنگینەکان و میوزیکژەنەکان لە شارۆچکە شاخاوییەکانەوە فەرشی دەستی، شمشاڵی تەختە و سینی مس دەهێننە پارکە سەرەکییەکە بۆ فێستیڤاڵێکی سێ ڕۆژە. سەردانکەران بە هێمنی لە نێوان کەپرە ڕەنگاوڕەنگەکاندا دەگەڕێن.',
        badini: 'هەر هەیڤا چریا ئێکێ، هونەرمەند مافورێن دەستی و بلورێن تەختەی دهیننە پارکێ بۆ فیستیڤالەکا سێ رۆژی.',
        ar: 'في كل شهر أكتوبر، يجلب الحرفيون والموسيقيون من البلدات الجبلية السجاد اليدوي والناي الخشبي والصواني النحاسية إلى الحديقة المركزية لمهرجان ثقافي يدوم ثلاثة أيام، حيث يتذوق الزوار مربى التين والكستناء المشوية.',
        en: 'Every October, artisans and musicians from surrounding mountain towns bring handmade carpets, wooden flutes, and copper trays to the central park for a three-day cultural market. Visitors walk slowly between colorful stalls while tasting warm fig jam and roasted chestnuts.',
      },
      {
        targetSampleEn: 'What touches guests most is watching elderly weavers patiently teach children how natural plant dyes create deep reds, greens, and golden yellows that last for generations.',
        ku: 'ئەوەی زیاتر لە هەموو شتێک دڵی میوانەکان دەگرێت، بینینی جۆڵا بەتەمەنەکانە کە بە ئارامی فێری منداڵان دەکەن چۆن بۆیەی ڕووەکی سروشتی ڕەنگی سوور و سەوز و زەردی زێڕینی درێژخایەن دروست دەکات.',
        badini: 'تشتێ هەرە جوان ئەوە کو پیرەمێر و پیرەژن ب سەبر نیشا زارۆکان ددەن کا رەنگێن سروشتی چەوا تێنە چێکرن.',
        ar: 'وأكثر ما يلامس قلوب الزوار رؤية النساجين الكبار وهم يعلمون الأطفال بصبر كيف تنتج الأصباغ النباتية الطبيعية ألواناً حمراء وخضراء وذهبية تدوم لأجيال.',
        en: 'What touches guests most is watching elderly weavers patiently teach children how natural plant dyes create deep reds, greens, and golden yellows that last for generations.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'فێستیڤاڵەکە چەند ڕۆژ دەخایەنێت؟', badini: 'فیستیڤال چەند رۆژان ڤەدکێشیت؟', ar: 'كم يوماً يستمر المهرجان؟', en: 'How many days does the cultural market last?' },
        options: [
          { ku: 'سێ ڕۆژ', badini: 'سێ رۆژان', ar: 'ثلاثة أيام', en: 'Three days' },
          { ku: 'یەک مانگ', badini: 'ئێک هەیڤ', ar: 'شهراً واحداً', en: 'One month' },
          { ku: 'چەند کاتژمێرێک', badini: 'چەند دەمژمێران', ar: 'ساعات قليلة', en: 'Just two hours' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'بۆیە درێژخایەنەکان لە چی دروست دەکرێن؟', badini: 'رەنگ ژ چ تێنە چێکرن؟', ar: 'مما تُصنع الأصباغ التي تدوم طويلاً؟', en: 'What are the traditional dyes made from?' },
        options: [
          { ku: 'لە ڕووەکی سروشتی', badini: 'ژ رووەکێن سروشتی', ar: 'من النباتات الطبيعية', en: 'Natural plants' },
          { ku: 'لە پلاستیک', badini: 'ژ پلاستیکی', ar: 'من البلاستيك', en: 'Melted plastic' },
          { ku: 'لە ئاوی دەریا', badini: 'ژ ئاڤا دەریای', ar: 'من ماء البحر', en: 'Ocean salt only' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'کێ فێری منداڵان دەکات؟', badini: 'کی نیشا زارۆکان ددەت؟', ar: 'من يعلم الأطفال في المهرجان؟', en: 'Who teaches the children at the stalls?' },
        options: [
          { ku: 'جۆڵا بەتەمەنەکان', badini: 'هونەرمەندێن ب تەمەن', ar: 'النساجون الكبار', en: 'Elderly weavers' },
          { ku: 'شۆفێرەکان', badini: 'شۆفێر', ar: 'السائقون', en: 'Bus drivers' },
          { ku: 'ئەندازیارانی نەوت', badini: 'ئەندازیار', ar: 'مهندسو البترول', en: 'Oil engineers' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_b1_08',
    cefr: 'B1',
    category: 'School',
    title: {
      ku: 'گفتوگۆی ڕێزدارانە لە کاتی جیاوازی بۆچووندا',
      badini: 'ئاخفتنا ب رێز ل دەمێ جوداهیا بۆچوونان',
      ar: 'أدب الحوار عند اختلاف الآراء',
      en: 'Listening Well During a Class Debate',
    },
    paragraphs: [
      {
        targetSampleEn: 'During a Friday literature club meeting, students debated whether schools should replace printed history textbooks completely with tablets. Half the room spoke enthusiastically about lighter backpacks and instant search buttons.',
        ku: 'لە کۆبوونەوەیەکی یانەی ئەدەبی رۆژی هەینیدا، قوتابیان گفتوگۆیان کرد دەربارەی ئەوەی ئایا قوتابخانەکان دەبێت پەرتووکی چاپکراوی مێژوو بە تەواوی بگۆڕن بە تابلێت. نیوەی پۆلەکە بە جۆشەوە باسیان لە سووکبوونی جانتا و گەڕانی خێرا دەکرد.',
        badini: 'د کۆمبوونەکا قوتابخانێ دا، قوتابیان گەنگەشە کر ل سەر گوهۆڕینا پەرتووکێن کاغەزی بۆ تابلێتان. نیڤەکا پۆلێ ب جۆش پشتەڤانیا تابلێتان دکر.',
        ar: 'خلال اجتماع نادي القراءة يوم الجمعة، ناقش الطلاب ما إذا كان ينبغي استبدال كتب التاريخ الورقية بالكامل بأجهزة لوحية. فتحدث نصفهم بحماس عن خفة الحقائب وسرعة البحث.',
        en: 'During a Friday literature club meeting, students debated whether schools should replace printed history textbooks completely with tablets. Half the room spoke enthusiastically about lighter backpacks and instant search buttons.',
      },
      {
        targetSampleEn: 'Instead of interrupting, Soma waited her turn, thanked the first speakers, and noted that paper margins allow deeper reflection without distracting pop-up alerts. By combining quiet reading with digital archives, the club agreed on a balanced compromise.',
        ku: 'لە جیاتی بڕینی قسە، سۆما چاوەڕێی نۆرەی خۆی کرد، سوپاسی قسەکەرانی پێشووی کرد و ئاماژەی بەوە دا کە پەراوێزی کاغەز ڕێگە بە بیرکردنەوەی قووڵتر دەدات بەبێ سەرقاڵبوون بە ئاگادارکردنەوەی شاشە. لە کۆتاییدا هەردوولا لەسەر هاوسەنگی نێوان کاغەز و دیجیتاڵ ڕێککەوتن.',
        badini: 'سۆما ب رێز چاڤەڕێی نۆرەیا خۆ کر و گۆت خواندنا ل سەر کاغەزێ بێی ئاگەهداریێن مۆبایلێ مێشکی ئارامتر دکەت. ل دوماهیێ لسەر تێکەلکرنا هەردووان رێککەفتن.',
        ar: 'وبدلاً من المقاطعة، انتظرت سوما دورها، وشكرت المتحدثين الأوائل، ثم أوضحت أن القراءة على الورق تمنح تركيزاً أعمق بعيداً عن إشعارات الشاشة. فتوصل النادي إلى حل وسط متوازن يجمع بين الاثنين.',
        en: 'Instead of interrupting, Soma waited her turn, thanked the first speakers, and noted that paper margins allow deeper reflection without distracting pop-up alerts. By combining quiet reading with digital archives, the club agreed on a balanced compromise.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'بابەتی گفتوگۆی قوتابیان چی بوو؟', badini: 'بابەتێ گەنگەشەیا قوتابیان چ بوو؟', ar: 'ما موضوع النقاش في النادي؟', en: 'What was the debate topic?' },
        options: [
          { ku: 'گۆڕینی پەرتووکی چاپکراو بە تابلێت', badini: 'گوهۆڕینا پەرتووکان بۆ تابلێتان', ar: 'استبدال الكتب الورقية بالأجهزة اللوحية', en: 'Replacing printed textbooks with tablets' },
          { ku: 'ڕەنگی جلوبەرگی قوتابخانە', badini: 'رەنگێ جلكێن قوتابخانێ', ar: 'لون الزي المدرسي', en: 'School uniform colors' },
          { ku: 'وەرزشی مەلەوانی', badini: 'وەرزشا مەلەڤانیێ', ar: 'حصة السباحة', en: 'Swimming lessons' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'سۆما چ سوودێکی پەرتووکی کاغەزی باس کرد؟', badini: 'سۆمایێ چ مفایەکێ کاغەزێ گۆت؟', ar: 'ما ميزة القراءة الورقية التي ذكرتها سوما؟', en: 'What advantage of paper did Soma highlight?' },
        options: [
          { ku: 'تەرکیزی قووڵتر بێ ئاگادارکردنەوەی سەر شاشە', badini: 'تەرکیزا باشتر بێی ئاگەهداریێن شاشێ', ar: 'تركيز أعمق دون إشعارات مشتتة', en: 'Deeper reflection without distracting alerts' },
          { ku: 'زۆر قورسترە', badini: 'گرانتڕە', ar: 'أثقل وزناً', en: 'Heavier backpacks' },
          { ku: 'پێویستی بە کارەبایە', badini: 'پێدڤی ب کارەبێ یە', ar: 'تحتاج للكهرباء', en: 'Requires daily charging' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'کۆتایی گفتوگۆکە بە چی گەیشت؟', badini: 'دوماهیا گەنگەشێ ب چ گەهشت؟', ar: 'بماذا انتهى النقاش؟', en: 'How did the debate conclude?' },
        options: [
          { ku: 'ڕێککەوتنێکی هاوسەنگ لە نێوان هەردووکیاندا', badini: 'رێککەفتنەکا هەڤسەنگ دناڤبەرا هەردووان دا', ar: 'اتفاق متوازن يجمع بين الورق والرقمي', en: 'A balanced compromise combining both' },
          { ku: 'تووڕەبوون و هەڵوەشانەوە', badini: 'تۆڕەبوون', ar: 'خلاف حاد', en: 'An angry argument' },
          { ku: 'داخستنی یانەکە', badini: 'گرتنا کۆمبوونێ', ar: 'إلغاء النادي', en: 'Canceling the club' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_b1_09',
    cefr: 'B1',
    category: 'Daily',
    title: {
      ku: 'ونکردنی کلیل و دەستکەوتنی هاوڕێی نوێ',
      badini: 'بەرزەکرنا کلیلان و دیتنا هەڤالەکێ نوی',
      ar: 'مفتاح ضائع وصداقة جديدة',
      en: 'A Lost Keychain and a New Friend',
    },
    paragraphs: [
      {
        targetSampleEn: 'After jogging around the city park on a windy Saturday morning, Kamal reached into his jacket pocket and realized his brass apartment keys were missing. He retraced his path nervously past the benches and water fountain.',
        ku: 'دوای ڕاکردنی بەیانی لە دەوری پارکی شار لە ڕۆژێکی شەممەی باوبۆراندا، کەمال دەستی خستە گیرفانی چاکەتەکەی و بۆی دەرکەوت کلیلە برۆنزییەکانی ماڵەوە دیار نین. بە نیگەرانییەوە گەڕایەوە بەسەر ڕێڕەوەکەدا.',
        badini: 'پشتی غاردانا سپێدێ ل پارکێ، کەمال زانی کو کلیلێن مالا وی بەرزە بووینە. ب دلگرانی ل رێکا خۆ گەڕیا.',
        ar: 'بعد الجري حول حديقة المدينة صباح سبت عاصف، أدخل كمال يده في جيب سترته فاكتشف اختفاء مفاتيح شقته النحاسية. عاد متوتراً يتتبع خطواته قرب المقاعد ونافورة المياه.',
        en: 'After jogging around the city park on a windy Saturday morning, Kamal reached into his jacket pocket and realized his brass apartment keys were missing. He retraced his path nervously past the benches and water fountain.',
      },
      {
        targetSampleEn: 'A young university student named Bryar had spotted the shiny keychain in the grass and waited near the park gate in case the owner returned. Relieved and grateful, Kamal invited Bryar for warm coffee across the street, beginning a lasting friendship.',
        ku: 'خوێندکارێکی گەنج بە ناوی بڕیار کلیلە بریقەدارەکانی لە ناو چیمەنەکەدا دۆزیبووەوە و لە نزیک دەرگای پارکەکە چاوەڕێی کردبوو نەوەک خاوەنەکەی بگەڕێتەوە. کەمال بە ئارامی و سوپاسگوزارییەوە بڕیاری بانگهێشت کرد بۆ قاوەیەکی گەرم لە قاوەخانەی بەرامبەر.',
        badini: 'قوتابیەکێ زانکۆیێ ب ناڤێ بڕیار کلیل د ناڤ گیای دا دیتبوون و ل بەر دەرگەهێ پارکێ چاڤەڕێ بوو. کەمال ژ دڵ سوپاسیا وی کر و پێکڤە قەهوە ڤەخوار.',
        ar: 'كان طالب جامعي يدعى بريار قد رأى سلسلة المفاتيح اللامعة وسط العشب وانتظر قرب بوابة الحديقة تحسباً لعودة صاحبها. تنفس كمال الصعداء ودعا بريار إلى فنجان قهوة دافئ، فبدأت بينهما صداقة دائمة.',
        en: 'A young university student named Bryar had spotted the shiny keychain in the grass and waited near the park gate in case the owner returned. Relieved and grateful, Kamal invited Bryar for warm coffee across the street, beginning a lasting friendship.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'کەمال چی ون کردبوو؟', badini: 'کەمالی چ بەرزە کربوو؟', ar: 'ماذا أضاع كمال؟', en: 'What did Kamal lose in the park?' },
        options: [
          { ku: 'کلیلەکانی شوقەکەی', badini: 'کلیلێن مالا خۆ', ar: 'مفاتيح شقته', en: 'His apartment keys' },
          { ku: 'جزدانە ڕەشەکەی', badini: 'جزدانێ خۆ', ar: 'محفظته', en: 'His wallet' },
          { ku: 'پاسپۆرتەکەی', badini: 'پاسپۆرتا خۆ', ar: 'جواز سفره', en: 'His passport' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'بڕیار کلیلەکانی لە کوێ دۆزییەوە؟', badini: 'بڕیاری کلیل ل کیڤە دیتن؟', ar: 'أين وجد بريار المفاتيح؟', en: 'Where did Bryar find the keys?' },
        options: [
          { ku: 'لە ناو چیمەنەکەدا', badini: 'د ناڤ گیای دا', ar: 'وسط العشب', en: 'In the grass' },
          { ku: 'لە ناو قاوەخانە', badini: 'د قەهوەخانێ دا', ar: 'داخل المقهى', en: 'Inside the cafe' },
          { ku: 'لە سەر فڕۆکە', badini: 'ل سەر فرۆکێ', ar: 'في الحافلة', en: 'On a bus' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'کەمال چۆن سوپاسی بڕیاری کرد؟', badini: 'کەمال چەوا سوپاسیا بڕیاری کر؟', ar: 'كيف شكر كمال بريار؟', en: 'How did Kamal thank Bryar?' },
        options: [
          { ku: 'بانگهێشتی کرد بۆ قاوەی گەرم', badini: 'مێڤان کر بۆ قەهوەیا گەرم', ar: 'دعاه لتناول قهوة دافئة', en: 'Invited him for warm coffee' },
          { ku: 'پەرتووکێکی پێدا', badini: 'پەرتووکەک دایێ', ar: 'أهداه ساعة', en: 'Gave him a watch' },
          { ku: 'هیچی نەوت', badini: 'چ نەگۆت', ar: 'غادر مسرعاً', en: 'Walked away quietly' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_b1_10',
    cefr: 'B1',
    category: 'Emotions',
    title: {
      ku: 'فێربوونی ئارامی و متمانە بەخۆبوون لە قسەکردندا',
      badini: 'فێربوونا ئارامیێ و باوەری ب خۆ بوونێ',
      ar: 'التغلب على التردد عند التحدث بلغة جديدة',
      en: 'Overcoming Shyness When Speaking',
    },
    paragraphs: [
      {
        targetSampleEn: 'When Shilan first started learning English and German, she understood reading exercises well yet hesitated to speak aloud in front of others because she worried about making minor grammar mistakes.',
        ku: 'کاتێک شیلان سەرەتا دەستی بە فێربوونی ئینگلیزی و ئەڵمانی کرد، ڕاهێنانەکانی خوێندنەوەی بە باشی تێدەگەیشت بەڵام دوودڵ بوو لە قسەکردن بە دەنگی بەرز لەبەردەم خەڵکدا چونکە دەترسا هەڵەیەکی بچووکی ڕێزمانی بکات.',
        badini: 'دەمێ شیلانێ دەست ب فێربوونا زمانان کری، خواندنێ تێدگەهشت لێ ژ ئاخفتنا ب دەنگێ بلند دترسا ژبەر شاشیێن بچویک.',
        ar: 'عندما بدأت شيلان تعلم الإنجليزية والألمانية، كانت تفهم القراءة جيداً لكنها تتردد في التحدث بصوت مسموع أمام الآخرين خوفاً من ارتكاب أخطاء نحوية بسيطة.',
        en: 'When Shilan first started learning English and German, she understood reading exercises well yet hesitated to speak aloud in front of others because she worried about making minor grammar mistakes.',
      },
      {
        targetSampleEn: 'One afternoon, she realized that friendly listeners appreciate clear effort far more than perfection. By recording short voice notes daily and practicing slow clear phrases, she discovered that each small mistake actually became a helpful stepping stone toward fluency.',
        ku: 'ئێوارەیەک تێگەیشت کە گوێگرە دۆستانەکان زۆر زیاتر ڕێز لە هەوڵدانی ڕاستەقینە دەگرن وەک لە بێکەمکوڕی. بە تۆمارکردنی یاداشتی دەنگی کورت ڕۆژانە، بۆی دەرکەوت هەر هەڵەیەکی بچووک بووەتە هەنگاوێکی بەسوود بەرەو پاراوبوون.',
        badini: 'پاشان تێگەهشت کو هەر شاشیەکا بچویک پێنگاڤەکە بەرەڤ فێربوونێ. ب تۆمارکرنا دەنگێ خۆ رۆژانە، ئاخفتنا وێ گەلەک پێشکەفت.',
        ar: 'وفي أحد الأيام أدركت أن المستمعين يقدّرون المحاولة الواضحة أكثر بكثير من الكمال. ومع تسجيل مقاطع صوتية يومية قصيرة والتدرب ببطء، تحولت كل زلة صغيرة إلى خطوة مفيدة نحو الطلاقة.',
        en: 'One afternoon, she realized that friendly listeners appreciate clear effort far more than perfection. By recording short voice notes daily and practicing slow clear phrases, she discovered that each small mistake actually became a helpful stepping stone toward fluency.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'شیلان لە سەرەتادا لە چی دوودڵ بوو؟', badini: 'شیلان ل دەستپێکێ ژ چ دترسا؟', ar: 'ممّ كانت تخشى شيلان في البداية؟', en: 'Why did Shilan hesitate to speak aloud?' },
        options: [
          { ku: 'ترسا لە هەڵەی بچووکی ڕێزمانی', badini: 'ترسا ژ شاشیێن بچویک یێن رێزمانێ', ar: 'الخوف من أخطاء نحوية بسيطة', en: 'Worried about minor grammar mistakes' },
          { ku: 'نەیتوانی بخوێنێتەوە', badini: 'نەدشیا بخوینیت', ar: 'لم تستطع القراءة', en: 'She could not read' },
          { ku: 'مۆبایلی نەبوو', badini: 'مۆبایل نەبوو', ar: 'لم يكن لديها هاتف', en: 'She had no phone' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'ڕۆژانە چی دەکرد بۆ پەرەپێدانی دەنگی؟', badini: 'رۆژانە چ دکر بۆ پێشئێخستنا دەنگێ خۆ؟', ar: 'ماذا كانت تفعل يومياً لتحسين نطقها؟', en: 'What daily habit helped her improve?' },
        options: [
          { ku: 'تۆمارکردنی یاداشتی دەنگی و مەشقی هێواش', badini: 'تۆمارکرنا دەنگی و مەشقا هێدی', ar: 'تسجيل مقاطع صوتية قصيرة والتدرب ببطء', en: 'Recording voice notes and slow phrases' },
          { ku: 'تەنها بێدەنگبوون', badini: 'ب تنێ بێدەنگبوون', ar: 'الصمت التام', en: 'Staying completely silent' },
          { ku: 'وازهێنان لە خوێندن', badini: 'هێلانا خواندنێ', ar: 'التوقف عن الدراسة', en: 'Quitting study' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'گوێگرە دۆستانەکان چییان لا گرنگترە؟', badini: 'گوهدرێن دلوڤان چ ب گرنگتر دبینن؟', ar: 'ما الذي يقدّره المستمعون أكثر؟', en: 'What do friendly listeners appreciate most?' },
        options: [
          { ku: 'هەوڵدانی ڕوون و ڕاستەقینە', badini: 'بزاڤا زەلال و راستەقینە', ar: 'المحاولة الصادقة والواضحة', en: 'Clear genuine effort' },
          { ku: 'خێرا قسەکردنی بێ وەستان', badini: 'ئاخفتنا ب لەز بێی راوەستان', ar: 'السرعة دون توقف', en: 'Speaking very fast without pausing' },
          { ku: 'بێ هەڵەبوونی سەد لە سەد', badini: 'بێی چ شاشیان', ar: 'الكمال التام بنسبة ١٠٠٪', en: 'Total 100% perfection' },
        ],
        correctIndex: 0,
      },
    ],
  },
];
