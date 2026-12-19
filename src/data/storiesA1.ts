import type { ShortStoryItem } from '../types/index.ts';

export const STORIES_A1: ShortStoryItem[] = [
  {
    id: 'story_a1_01',
    cefr: 'A1',
    category: 'Daily',
    title: {
      ku: 'بەیانییەکی خۆش لە نانەواخانە',
      badini: 'سپێدەکا خۆش ل نانەواخانێ',
      ar: 'صباح جميل في المخبز',
      en: 'A Warm Morning at the Bakery',
    },
    paragraphs: [
      {
        targetSampleEn: 'Every morning, Dara wakes up at seven and walks to the small bakery near his house. The warm smell of bread fills the quiet street.',
        ku: 'هەموو بەیانییەک دارا کاتژمێر حەوت هەڵدەستێت و بە پێ دەچێت بۆ نانەواخانە بچووکەکەی نزیک ماڵیان. بۆنی گەرمی نان کۆڵانە هێمنەکە پڕ دەکات.',
        badini: 'هەر سپێدێ دارا دەمژمێر حەفتێ رادبیت و ب پیا دچیتە نانەواخانا بچویک ل نێزیک مالا خۆ. بێهنا گەرم یا نانی کولانا ئارام تژی دکەت.',
        ar: 'كل صباح يستيقظ دارا في السابعة ويمشي إلى المخبز الصغير القريب من منزله. تملأ رائحة الخبز الدافئ الشارع الهادئ.',
        en: 'Every morning, Dara wakes up at seven and walks to the small bakery near his house. The warm smell of bread fills the quiet street.',
      },
      {
        targetSampleEn: 'He buys fresh bread, white cheese, and hot tea for his mother and father.',
        ku: 'نانی تازە، پەنیری سپی و چای گەرم بۆ دایک و باوکی دەکڕێت.',
        badini: 'ئەو نانێ تازە، پەنیرێ سپی و چایا گەرم بۆ دایک و بابێ خۆ دکڕیت.',
        ar: 'يشتري خبزاً طازجاً وجبناً أبيض وشاياً ساخناً لأمه وأبيه.',
        en: 'He buys fresh bread, white cheese, and hot tea for his mother and father.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'دارا کاتژمێر چەند هەڵدەستێت؟', badini: 'دارا دەمژمێر چەندێ رادبیت؟', ar: 'في أي ساعة يستيقظ دارا؟', en: 'What time does Dara wake up?' },
        options: [
          { ku: 'حەوتی بەیانی', badini: 'حەفتێ سپێدێ', ar: 'السابعة صباحاً', en: 'Seven in the morning' },
          { ku: 'دەی شەو', badini: 'دەهێ شەڤێ', ar: 'العاشرة مساءً', en: 'Ten at night' },
          { ku: 'نیوەڕۆ', badini: 'نیڤرۆ', ar: 'الظهيرة', en: 'At noon' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'دارا چی دەکڕێت؟', badini: 'دارا چ دکڕیت؟', ar: 'ماذا يشتري دارا؟', en: 'What does Dara buy?' },
        options: [
          { ku: 'نان، پەنیر و چا', badini: 'نان، پەنیر و چا', ar: 'خبز وجبن وشاي', en: 'Bread, cheese, and tea' },
          { ku: 'پەرتووک و قەڵەم', badini: 'پەرتووک و پێنڤیس', ar: 'كتاب وقلم', en: 'A book and pen' },
          { ku: 'ئاو و سێو', badini: 'ئاڤ و سێڤ', ar: 'ماء وتفاح', en: 'Water and apples' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'بۆ کێ خواردنەکان دەکڕێت؟', badini: 'بۆ کێ خوارنێ دکڕیت؟', ar: 'لمن يشتري الطعام؟', en: 'Who does he buy the food for?' },
        options: [
          { ku: 'دایک و باوکی', badini: 'دایک و بابێ خۆ', ar: 'والديه', en: 'His mother and father' },
          { ku: 'مامۆستاکەی', badini: 'مامۆستایێ خۆ', ar: 'معلمه', en: 'His teacher' },
          { ku: 'دکتۆرەکە', badini: 'نۆژدار', en: 'The doctor', ar: 'الطبيب' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a1_02',
    cefr: 'A1',
    category: 'Family',
    title: {
      ku: 'خێزانە دڵخۆشەکەم',
      badini: 'خێزانا من یا کەیفخۆش',
      ar: 'عائلتي السعيدة',
      en: 'My Happy Family at Home',
    },
    paragraphs: [
      {
        targetSampleEn: 'My name is Sara. I live in a sunny house with my parents and my little brother Azad. My mother is a kind teacher at our local school.',
        ku: 'ناوم سارایە. لە خانوویەکی خۆرەتاودا لەگەڵ دایک و باوکم و برا بچووکەکەم ئازاد دەژیم. دایکم مامۆستایەکی میهرەبانە لە قوتابخانەکەمان.',
        badini: 'ناڤێ من سارایە. ئەز د مالەکا رۆناک دا دگەل دایک و بابێ خۆ و برایێ خۆ یێ بچویک ئازاد دژیم. دایکا من مامۆستایەکا دلوڤانە.',
        ar: 'اسمي سارة. أعيش في بيت مشمس مع والديّ وأخي الصغير آزاد. أمي معلمة لطيفة في مدرستنا المحلية.',
        en: 'My name is Sara. I live in a sunny house with my parents and my little brother Azad. My mother is a kind teacher at our local school.',
      },
      {
        targetSampleEn: 'Every evening, we eat dinner together and drink hot tea in the green garden.',
        ku: 'هەموو ئێوارەیەک پێکەوە نانی ئێوارە دەخۆین و لە باخچە سەوزەکەدا چای گەرم دەخۆینەوە.',
        badini: 'هەر ئێڤاری ئەم پێکڤە شیڤێ دخۆین و د باغچێ کەسک دا چایا گەرم ڤەدخۆین.',
        ar: 'كل مساء نتناول العشاء معاً ونشرب الشاي الساخن في الحديقة الخضراء.',
        en: 'Every evening, we eat dinner together and drink hot tea in the green garden.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'کاری دایکی سارا چییە؟', badini: 'کارێ دایکا سارایێ چیە؟', ar: 'ما عمل والدة سارة؟', en: 'What is Sara mother job?' },
        options: [
          { ku: 'مامۆستایە', badini: 'مامۆستایە', ar: 'معلمة', en: 'She is a teacher' },
          { ku: 'شۆفێرە', badini: 'شۆفێرە', ar: 'سائقة', en: 'She is a driver' },
          { ku: 'فڕۆکەوانە', badini: 'فرۆکەڤانە', ar: 'طيارة', en: 'She is a pilot' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'ناوی برا بچووکەکەی کێیە؟', badini: 'ناڤێ برایێ وێ یێ بچویک کیە؟', ar: 'ما اسم أخيها الصغير؟', en: 'What is her little brother name?' },
        options: [
          { ku: 'ئازاد', badini: 'ئازاد', ar: 'آزاد', en: 'Azad' },
          { ku: 'کاروان', badini: 'کاروان', ar: 'كاروان', en: 'Karwan' },
          { ku: 'شێرزاد', badini: 'شێرزاد', ar: 'شيرزاد', en: 'Sherzad' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'ئێواران لە کوێ چا دەخۆنەوە؟', badini: 'ئێڤاران ل کیڤە چایێ ڤەدخۆن؟', ar: 'أين يشربون الشاي في المساء؟', en: 'Where do they drink tea in the evening?' },
        options: [
          { ku: 'لە باخچە سەوزەکە', badini: 'د باغچێ کەسک دا', ar: 'في الحديقة الخضراء', en: 'In the green garden' },
          { ku: 'لە بازاڕ', badini: 'ل بازاری', ar: 'في السوق', en: 'At the market' },
          { ku: 'لە فڕۆکەخانە', badini: 'ل فرۆکەخانێ', ar: 'في المطار', en: 'At the airport' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a1_03',
    cefr: 'A1',
    category: 'School',
    title: {
      ku: 'ڕۆژی یەکەم لە قوتابخانە',
      badini: 'رۆژا ئێکێ ل قوتابخانێ',
      ar: 'اليوم الأول في المدرسة',
      en: 'First Day in the Classroom',
    },
    paragraphs: [
      {
        targetSampleEn: 'Hiwa opens his blue bag and puts two books and a green pen inside. Today is Monday, and he is very happy to see his friends.',
        ku: 'هیوا جانتا شینەکەی دەکاتەوە و دوو پەرتووک و قەڵەمێکی سەوزی تێدەکات. ئەمڕۆ دووشەممەیە و زۆر خۆشحاڵە هاوڕێکانی ببینێت.',
        badini: 'هیوا جانتێ خۆ یێ شین ڤەدکەت و دوو پەرتووکان و پێنڤیسەکێ کەسک دکەتە تێدا. ئەڤرۆ دووشەمبی یە و گەلەک کەیفخۆشە.',
        ar: 'يفتح هيوا حقيبته الزرقاء ويضع كتابين وقلماً أخضر بداخلها. اليوم هو الإثنين، وهو سعيد جداً برؤية أصدقائه.',
        en: 'Hiwa opens his blue bag and puts two books and a green pen inside. Today is Monday, and he is very happy to see his friends.',
      },
      {
        targetSampleEn: 'His teacher smiles and says welcome to the class. Everyone reads a short word together.',
        ku: 'مامۆستاکەی پێدەکەنێت و دەڵێت بەخێربێن بۆ پۆل. هەمووان پێکەوە وشەیەکی کورت دەخوێننەوە.',
        badini: 'مامۆستایێ وی دکەنیت و دبێژیت ب خێر بێن. هەمی پێکڤە پەیڤەکا کورت دخوینن.',
        ar: 'يبتسم معلمه ويقول أهلاً بكم في الصف. يقرأ الجميع كلمة قصيرة معاً.',
        en: 'His teacher smiles and says welcome to the class. Everyone reads a short word together.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'جانتای هیوا چ ڕەنگە؟', badini: 'جانتێ هیوا چ رەنگە؟', ar: 'ما لون حقيبة هيوا؟', en: 'What color is Hiwa bag?' },
        options: [
          { ku: 'شین', badini: 'شین', ar: 'أزرق', en: 'Blue' },
          { ku: 'سوور', badini: 'سۆر', ar: 'أحمر', en: 'Red' },
          { ku: 'ڕەش', badini: 'رەش', ar: 'أسود', en: 'Black' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'چەند پەرتووکی خستە ناو جانتاکە؟', badini: 'چەند پەرتووک کرنە د جانتی دا؟', ar: 'كم كتاباً وضع في الحقيبة؟', en: 'How many books did he put inside?' },
        options: [
          { ku: 'دوو پەرتووک', badini: 'دوو پەرتووک', ar: 'كتابان', en: 'Two books' },
          { ku: 'پێنج پەرتووک', badini: 'پێنج پەرتووک', ar: 'خمسة كتب', en: 'Five books' },
          { ku: 'یەک پەرتووک', badini: 'ئێک پەرتووک', ar: 'كتاب واحد', en: 'One book' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'ئەو ڕۆژە کام ڕۆژەی هەفتە بوو؟', badini: 'ئەو رۆژە کیژ رۆژا حەفتیێ بوو؟', ar: 'ما هو ذلك اليوم؟', en: 'Which day of the week is it?' },
        options: [
          { ku: 'دووشەممە', badini: 'دووشەمبی', ar: 'الإثنين', en: 'Monday' },
          { ku: 'هەینی', badini: 'ئینی', ar: 'الجمعة', en: 'Friday' },
          { ku: 'شەممە', badini: 'شەمبی', ar: 'السبت', en: 'Saturday' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a1_04',
    cefr: 'A1',
    category: 'Food',
    title: {
      ku: 'سێوە سوورەکان و ئاوی سارد',
      badini: 'سێڤێن سۆر و ئاڤا تەزی',
      ar: 'التفاح الأحمر والماء البارد',
      en: 'Red Apples and Cold Water',
    },
    paragraphs: [
      {
        targetSampleEn: 'After playing football in the park, Nyan feels hungry and thirsty. She sits under a tall tree on the green grass.',
        ku: 'دوای یاریکردنی تۆپی پێ لە پارکەکەدا، نیان برسی و تینووی دەبێت. لە ژێر دارێکی بەرزدا لەسەر چیمەنە سەوزەکە دادەنیشێت.',
        badini: 'پشتی یاریا تەپاپێی ل پارکێ، نیان برسی و تێهنی دبیت. ل بن دارەکا بلند ل سەر گیایێ کەسک دروینیت.',
        ar: 'بعد لعب كرة القدم في الحديقة، تشعر نيان بالجوع والعطش. تجلس تحت شجرة طويلة على العشب الأخضر.',
        en: 'After playing football in the park, Nyan feels hungry and thirsty. She sits under a tall tree on the green grass.',
      },
      {
        targetSampleEn: 'She washes two sweet red apples and drinks a big glass of cold water.',
        ku: 'دوو سێوی سووری شیرین دەشواتەوە و پەرداخێکی گەورە ئاوی سارد دەخواتەوە.',
        badini: 'ئەو دوو سێڤێن سۆر یێن شرین دشۆت و گلاسەکێ مەزن یێ ئاڤا تەزی ڤەدخۆت.',
        ar: 'تغسل تفاحتين حمراوين حلوَتين وتشرب كوباً كبيراً من الماء البارد.',
        en: 'She washes two sweet red apples and drinks a big glass of cold water.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'نیان چ یارییەکی دەکرد؟', badini: 'نیان چ یاری دکر؟', ar: 'ماذا كانت تلعب نيان؟', en: 'What game did Nyan play?' },
        options: [
          { ku: 'تۆپی پێ', badini: 'تەپاپێ', ar: 'كرة القدم', en: 'Football' },
          { ku: 'شەترەنج', badini: 'شەترەنج', ar: 'الشطرنج', en: 'Chess' },
          { ku: 'مەلەوانی', badini: 'مەلەڤانی', ar: 'السباحة', en: 'Swimming' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'سێوەکان چ ڕەنگ بوون؟', badini: 'سێڤ چ رەنگ بوون؟', ar: 'ما لون التفاح؟', en: 'What color were the apples?' },
        options: [
          { ku: 'سوور', badini: 'سۆر', ar: 'أحمر', en: 'Red' },
          { ku: 'زەرد', badini: 'زەر', ar: 'أصفر', en: 'Yellow' },
          { ku: 'شین', badini: 'شین', ar: 'أزرق', en: 'Blue' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'چی خواردەوە؟', badini: 'چ ڤەخوار؟', ar: 'ماذا شربت؟', en: 'What did she drink?' },
        options: [
          { ku: 'ئاوی سارد', badini: 'ئاڤا تەزی', ar: 'ماء بارد', en: 'Cold water' },
          { ku: 'قاوەی گەرم', badini: 'قەهوەیا گەرم', ar: 'قهوة ساخنة', en: 'Hot coffee' },
          { ku: 'شیر', badini: 'شیر', ar: 'حليب', en: 'Milk' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a1_05',
    cefr: 'A1',
    category: 'Travel',
    title: {
      ku: 'پاسی زەرد بەرەو سەنتەری شار',
      badini: 'پاسا زەر بەرەڤ سەنتەرێ باژێڕی',
      ar: 'الحافلة الصفراء إلى وسط المدينة',
      en: 'The Yellow Bus to Town',
    },
    paragraphs: [
      {
        targetSampleEn: 'Karwan stands at the bus stop with his friend Aram. Soon a bright yellow bus arrives on time. They say good morning to the driver.',
        ku: 'کاروان لە وێستگەی پاس لەگەڵ هاوڕێکەی ئارام وەستاوە. زوو پاسێکی زەردی گەش لە کاتی خۆیدا دەگات. ئەوان بەیانی باش بە شۆفێرەکە دەڵێن.',
        badini: 'کاروان ل راوەستانا پاسان دگەل هەڤالێ خۆ ئارامی راوەستیایە. زوی پاسەکا زەر دگەهیت. ئەو سپێدە باشێ ل شۆفێری دکەن.',
        ar: 'يقف كاروان في موقف الحافلات مع صديقه آرام. سرعان ما تصل حافلة صفراء زاهية في الوقت المحدد. يحيّيان السائق.',
        en: 'Karwan stands at the bus stop with his friend Aram. Soon a bright yellow bus arrives on time. They say good morning to the driver.',
      },
      {
        targetSampleEn: 'They sit near the window and watch tall trees along the road.',
        ku: 'لە نزیک پەنجەرەکە دادەنیشن و تەماشای دارە بەرزەکانی سەر ڕێگاکە دەکەن.',
        badini: 'ل نێزیک پەنجەرێ دروینن و تەماشەی دارێن بلند دکەن.',
        ar: 'يجلسان قرب النافذة ويشاهدان الأشجار الطويلة على طول الطريق.',
        en: 'They sit near the window and watch tall trees along the road.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'پاسەکە چ ڕەنگ بوو؟', badini: 'پاس چ رەنگ بوو؟', ar: 'ما لون الحافلة؟', en: 'What color was the bus?' },
        options: [
          { ku: 'زەرد', badini: 'زەر', ar: 'صفراء', en: 'Yellow' },
          { ku: 'سەوز', badini: 'کەسک', ar: 'خضراء', en: 'Green' },
          { ku: 'سپی', badini: 'سپی', ar: 'بيضاء', en: 'White' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'کاروان لەگەڵ کێ بوو؟', badini: 'کاروان دگەل کێ بوو؟', ar: 'مع من كان كاروان؟', en: 'Who was with Karwan?' },
        options: [
          { ku: 'ئارام', badini: 'ئارام', ar: 'آرام', en: 'Aram' },
          { ku: 'دارا', badini: 'دارا', ar: 'دارا', en: 'Dara' },
          { ku: 'دایکی', badini: 'دایکا وی', ar: 'أمه', en: 'His mother' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'لە کوێ دانیشتن؟', badini: 'ل کیڤە روینشتن؟', ar: 'أين جلسا؟', en: 'Where did they sit?' },
        options: [
          { ku: 'لە نزیک پەنجەرە', badini: 'ل نێزیک پەنجەرێ', ar: 'قرب النافذة', en: 'Near the window' },
          { ku: 'لە باخچە', badini: 'د باغچەی دا', ar: 'في الحديقة', en: 'In the garden' },
          { ku: 'لە ماڵەوە', badini: 'ل مال', ar: 'في المنزل', en: 'At home' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a1_06',
    cefr: 'A1',
    category: 'Health',
    title: {
      ku: 'چای گەرم و پشوویەکی باش',
      badini: 'چایا گەرم و بێهنڤەدانەکا باش',
      ar: 'شاي دافئ وراحة جيدة',
      en: 'Warm Tea and Good Rest',
    },
    paragraphs: [
      {
        targetSampleEn: 'Today Barzan feels tired because he worked outside in the cold wind. His head hurts a little. He goes home early to rest.',
        ku: 'ئەمڕۆ بەرزان هەست بە ماندووبوون دەکات چونکە لە دەرەوە لە بای سارددا کاری کردووە. کەمێک سەری دێشێت. زوو دەگەڕێتەوە ماڵەوە بۆ پشوودان.',
        badini: 'ئەڤرۆ بەرزان هەست ب ماندیبوونێ دکەت ژبەر کو ل دەرڤە د بایێ سار دا کار کریە. زوی دچیتە مال دا بێهنا خۆ ڤەدەت.',
        ar: 'اليوم يشعر برزان بالتعب لأنه عمل في الخارج في الرياح الباردة. رأسه يؤلمه قليلاً. يعود إلى المنزل مبكراً للراحة.',
        en: 'Today Barzan feels tired because he worked outside in the cold wind. His head hurts a little. He goes home early to rest.',
      },
      {
        targetSampleEn: 'After drinking warm lemon tea and sleeping well, he feels strong again.',
        ku: 'دوای خواردنەوەی چای گەرمی لیمۆ و خەوێکی باش، جارێکی تر هەست بە بەهێزی دەکات.',
        badini: 'پشتی ڤەخوارنا چایا گەرم یا لیمۆنێ و نڤستنەکا باش، جارەکا دی هەست ب ب هێزبوونێ دکەت.',
        ar: 'بعد شرب شاي الليمون الدافئ والنوم جيداً، يشعر بالقوة مرة أخرى.',
        en: 'After drinking warm lemon tea and sleeping well, he feels strong again.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'بۆچی بەرزان ماندوو بوو؟', badini: 'بۆچی بەرزان ماندی بوو؟', ar: 'لماذا شعر برزان بالتعب؟', en: 'Why was Barzan tired?' },
        options: [
          { ku: 'لە بای سارددا کاری کرد', badini: 'د بایێ سار دا کار کر', ar: 'عمل في الهواء البارد', en: 'He worked in cold wind' },
          { ku: 'ڕاکردنی زۆری کرد', badini: 'بەزیا زۆر کر', ar: 'ركض كثيراً', en: 'He ran far' },
          { ku: 'تەلەفزیۆنی بینی', badini: 'تەلەفزیۆن دیت', ar: 'شاهد التلفاز', en: 'He watched TV' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'چ جۆرە چایەکی خواردەوە؟', badini: 'چ جۆرێ چایێ ڤەخوار؟', ar: 'أي نوع من الشاي شرب؟', en: 'What kind of tea did he drink?' },
        options: [
          { ku: 'چای لیمۆ', badini: 'چایا لیمۆنێ', ar: 'شاي الليمون', en: 'Lemon tea' },
          { ku: 'شەربەتی سێو', badini: 'شەربەتا سێڤێ', ar: 'عصير تفاح', en: 'Apple juice' },
          { ku: 'شیر و شەکر', badini: 'شیر', ar: 'حليب', en: 'Warm milk' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'دوای خەو چۆن بوو؟', badini: 'پشتی نڤستنێ چاوا بوو؟', ar: 'كيف شعر بعد النوم؟', en: 'How did he feel after sleeping?' },
        options: [
          { ku: 'هەستی بە بەهێزی کرد', badini: 'هەست ب هێزێ کر', ar: 'شعر بالقوة', en: 'He felt strong again' },
          { ku: 'هێشتا سەری دەئێشا', badini: 'هێشتا سەرێ وی دئێشا', ar: 'ما زال متعباً', en: 'Still sick' },
          { ku: 'برسی بوو', badini: 'برسی بوو', ar: 'جائعاً', en: 'Hungry' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a1_07',
    cefr: 'A1',
    category: 'Work',
    title: {
      ku: 'دوکانە بچووکەکەی سەلام',
      badini: 'دوکانا بچویک یا سەلامی',
      ar: 'متجر سلام الصغير',
      en: 'Salam and His Little Shop',
    },
    paragraphs: [
      {
        targetSampleEn: 'Salam opens his neighborhood fruit shop at eight o’clock every day. He puts yellow bananas, red tomatoes, and sweet grapes on clean wooden tables.',
        ku: 'سەلام هەموو ڕۆژێک کاتژمێر هەشت دوکانە میوەکەی گەڕەک دەکاتەوە. مۆزی زەرد، تەماتەی سوور و ترێی شیرین لەسەر مێزە تەختە پاکەکان دادەنێت.',
        badini: 'سەلام هەر رۆژ دەمژمێر هەشت دوکانا خۆ یا فێقی ڤەدکەت. مۆزێن زەر و باجانێن سۆر ددانیتە سەر مێزێن پاقژ.',
        ar: 'يفتح سلام متجر الفاكهة في الحي الساعة الثامنة كل يوم. يرتب الموز الأصفر والطماطم الحمراء والعنب الحلو على طاولات نظيفة.',
        en: 'Salam opens his neighborhood fruit shop at eight o’clock every day. He puts yellow bananas, red tomatoes, and sweet grapes on clean wooden tables.',
      },
      {
        targetSampleEn: 'Neighbors love his shop because he always speaks politely and smiles.',
        ku: 'دراوسێکان دوکانەکەی خۆشدەوێت چونکە هەمیشە بە ڕێزەوە قسە دەکات و زەردەخەنەی هەیە.',
        badini: 'جیران دوکانا وی حەز دکەن ژبەر کو هەمی دەما ب رێز دئاخڤیت.',
        ar: 'يحب الجيران متجره لأنه يتحدث دائماً بلطف ويبتسم.',
        en: 'Neighbors love his shop because he always speaks politely and smiles.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'سەلام چی دەفرۆشێت؟', badini: 'سەلام چ دفڕۆشیت؟', ar: 'ماذا يبيع سلام؟', en: 'What does Salam sell?' },
        options: [
          { ku: 'میوە و سەوزە', badini: 'فێقی و زەرزەوات', ar: 'الفواكه والخضروات', en: 'Fruit and vegetables' },
          { ku: 'پێڵاو', badini: 'پێلاڤ', ar: 'الأحذية', en: 'Shoes' },
          { ku: 'مۆبایل', badini: 'مۆبایل', ar: 'الهواتف', en: 'Phones' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'کاتژمێر چەند دوکان دەکاتەوە؟', badini: 'دەمژمێر چەندێ دوکانێ ڤەدکەت؟', ar: 'متى يفتح المتجر؟', en: 'What time does he open?' },
        options: [
          { ku: 'هەشت', badini: 'هەشت', ar: 'الثامنة', en: 'Eight o’clock' },
          { ku: 'دوازدە', badini: 'دوازدە', ar: 'الثانية عشرة', en: 'Twelve o’clock' },
          { ku: 'چوار', badini: 'چار', ar: 'الرابعة', en: 'Four o’clock' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'بۆچی دراوسێکان دوکانەکەی خۆشدەوێت؟', badini: 'بۆچی جیران دوکانێ حەز دکەن؟', ar: 'لماذا يحب الجيران متجره؟', en: 'Why do neighbors like his shop?' },
        options: [
          { ku: 'بە ڕێزەوە قسە دەکات', badini: 'ب رێز دئاخڤیت', ar: 'يتحدث بلطف ويبتسم', en: 'He speaks politely and smiles' },
          { ku: 'تاکو شەو کراوەیە', badini: 'هەتا شەڤێ ڤەکریە', ar: 'يفتح ليلاً فقط', en: 'Only open at night' },
          { ku: 'گەورەترین مۆڵە', badini: 'مەزنترین مۆلە', ar: 'أكبر مول', en: 'It is a huge mall' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a1_08',
    cefr: 'A1',
    category: 'Technology',
    title: {
      ku: 'پەیوەندی ڤیدیۆیی لەگەڵ نەنک',
      badini: 'پەیوەندیا ڤیدیۆیی دگەل داپیرێ',
      ar: 'مكالمة فيديو مع الجدة',
      en: 'A Video Call with Grandma',
    },
    paragraphs: [
      {
        targetSampleEn: 'Jiyan takes her white phone and calls her grandmother in the village. On the bright screen, her grandmother waves her hand happily.',
        ku: 'ژیان مۆبایلە سپییەکەی هەڵدەگرێت و پەیوەندی بە نەنکییەوە دەکات لە گوندەکە. لەسەر شاشە ڕووناکەکە نەنکی بە خۆشییەوە دەستی ڕادەوەشێنێت.',
        badini: 'ژیان مۆبایلا خۆ یا سپی رادکەت و پەیوەندیێ ب داپیرا خۆ ل گوندی دکەت. ل سەر شاشێ داپیر دەستێ خۆ دڕاوەشينیت.',
        ar: 'تأخذ جيان هاتفها الأبيض وتتصل بجدتها في القرية. على الشاشة الساطعة، تلوّح جدتها بيدها بسعادة.',
        en: 'Jiyan takes her white phone and calls her grandmother in the village. On the bright screen, her grandmother waves her hand happily.',
      },
      {
        targetSampleEn: 'They talk for ten minutes about the snow on the mountain.',
        ku: 'بۆ ماوەی دە خولەک دەربارەی بەفری سەر شاخەکە قسە دەکەن.',
        badini: 'بۆ ماوێ دەهـ خولەکان لدۆر بەفرا سەر چیای دئاخڤن.',
        ar: 'تتحدثان لمدة عشر دقائق عن الثلج فوق الجبل.',
        en: 'They talk for ten minutes about the snow on the mountain.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'نەنکی ژیان لە کوێ دەژی؟', badini: 'داپیرا ژیانێ ل کیڤە دژیت؟', ar: 'أين تعيش الجدة؟', en: 'Where does Grandma live?' },
        options: [
          { ku: 'لە گوندەکە', badini: 'ل گوندی', ar: 'في القرية', en: 'In the village' },
          { ku: 'لە فڕۆکەخانە', badini: 'ل فرۆکەخانێ', ar: 'في المطار', en: 'At the airport' },
          { ku: 'لە قوتابخانە', badini: 'ل قوتابخانێ', ar: 'في المدرسة', en: 'At school' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'مۆبایلەکە چ ڕەنگ بوو؟', badini: 'مۆبایل چ رەنگ بوو؟', ar: 'ما لون الهاتف؟', en: 'What color was the phone?' },
        options: [
          { ku: 'سپی', badini: 'سپی', ar: 'أبيض', en: 'White' },
          { ku: 'سوور', badini: 'سۆر', ar: 'أحمر', en: 'Red' },
          { ku: 'زەرد', badini: 'زەر', ar: 'أصفر', en: 'Yellow' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'چەند خولەک قسەیان کرد؟', badini: 'چەند خولەکان ئاخفتن؟', ar: 'كم دقيقة تحدثتا؟', en: 'How many minutes did they talk?' },
        options: [
          { ku: 'دە خولەک', badini: 'دەهـ خولەکان', ar: 'عشر دقائق', en: 'Ten minutes' },
          { ku: 'دوو کاتژمێر', badini: 'دوو دەمژمێر', ar: 'ساعتين', en: 'Two hours' },
          { ku: 'یەک خولەک', badini: 'ئێک خولەک', ar: 'دقيقة واحدة', en: 'One minute' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a1_09',
    cefr: 'A1',
    category: 'Emotions',
    title: {
      ku: 'دیارییەکی بچووک بۆ هاوڕێیەک',
      badini: 'دیاریەکا بچویک بۆ هەڤالەکی',
      ar: 'هدية صغيرة لصديق',
      en: 'A Small Gift for a Friend',
    },
    paragraphs: [
      {
        targetSampleEn: 'Today is Rawan’s birthday. Her best friend Viyan buys a red flower and writes a short thank-you card. Rawan feels very proud and happy.',
        ku: 'ئەمڕۆ ڕۆژی لەدایکبوونی ڕەوانە. باشترین هاوڕێی ڤیان گوڵێکی سوور دەکڕێت و کارتێکی کورتی پیرۆزبایی دەنووسێت. ڕەوان زۆر دڵخۆش دەبێت.',
        badini: 'ئەڤرۆ رۆژا بوونا رەوانێ یە. هەڤالا وێ ڤیان گولەکا سۆر دکڕیت و کارتەکێ پیرۆزباهیێ دنڤیسیت.',
        ar: 'اليوم عيد ميلاد روان. تشتري صديقتها المفضلة فيان زهرة حمراء وتكتب بطاقة قصيرة. تشعر روان بسعادة كبيرة.',
        en: 'Today is Rawan’s birthday. Her best friend Viyan buys a red flower and writes a short thank-you card. Rawan feels very proud and happy.',
      },
      {
        targetSampleEn: 'They share chocolate cake together after school.',
        ku: 'دوای قوتابخانە پێکەوە کێکی چوکلاتە دەخۆن.',
        badini: 'پشتی قوتابخانێ پێکڤە کێکا چوکلاتی دخۆن.',
        ar: 'تتشاركان كعكة الشوكولاتة معاً بعد المدرسة.',
        en: 'They share chocolate cake together after school.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'ئەمڕۆ بۆنەی چییە؟', badini: 'ئەڤرۆ چ هەلکەفتە؟', ar: 'ما المناسبة اليوم؟', en: 'What is the special occasion today?' },
        options: [
          { ku: 'ڕۆژی لەدایکبوونی ڕەوان', badini: 'رۆژا بوونا رەوانێ', ar: 'عيد ميلاد روان', en: 'Rawan’s birthday' },
          { ku: 'گەشتی شاخ', badini: 'گەشتا چیای', ar: 'رحلة جبلية', en: 'Mountain trip' },
          { ku: 'تاقیکردنەوە', badini: 'ئەزموون', ar: 'امتحان', en: 'School exam' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'ڤیان چی کڕی؟', badini: 'ڤیان چ کڕی؟', ar: 'ماذا اشترت فيان؟', en: 'What did Viyan buy?' },
        options: [
          { ku: 'گوڵێکی سوور', badini: 'گولەکا سۆر', ar: 'زهرة حمراء', en: 'A red flower' },
          { ku: 'کاتژمێرێک', badini: 'دەمژمێرەک', ar: 'ساعة', en: 'A clock' },
          { ku: 'پەرتووکێک', badini: 'پەرتووکەک', ar: 'كتاب', en: 'A book' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'پێکەوە چیان خوارد؟', badini: 'پێکڤە چ خوار؟', ar: 'ماذا أكلتا معاً؟', en: 'What did they share after school?' },
        options: [
          { ku: 'کێکی چوکلاتە', badini: 'کێکا چوکلاتی', ar: 'كعكة شوكولاتة', en: 'Chocolate cake' },
          { ku: 'نان و پەنیر', badini: 'نان و پەنیر', ar: 'خبز وجبن', en: 'Bread and cheese' },
          { ku: 'شۆربای گەرم', badini: 'شۆربا گەرم', ar: 'حساء ساخن', en: 'Hot soup' },
        ],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'story_a1_10',
    cefr: 'A1',
    category: 'Daily',
    title: {
      ku: 'کاتێکی هێمن پێش خەوتن',
      badini: 'دەمەکێ ئارام بەری نڤستنێ',
      ar: 'وقت هادئ قبل النوم',
      en: 'Quiet Time Before Sleep',
    },
    paragraphs: [
      {
        targetSampleEn: 'At nine o’clock at night, the bright stars shine in the dark sky. Little Sherko brushes his teeth and drinks a glass of water.',
        ku: 'کاتژمێر نۆی شەو، ئەستێرە گەشەکان لە ئاسمانی تاریکدا دەدرەوشێنەوە. شێرکۆی بچووک ددانەکانی دەشوات و پەرداخێک ئاو دەخواتەوە.',
        badini: 'دەمژمێر نەهێ شەڤێ، ستێرێن گەش ل ئەسمانێ تەنگ دبرقن. شێرکۆ ددانێن خۆ دشۆت و گلاسەکێ ئاڤێ ڤەدخۆت.',
        ar: 'في التاسعة ليلاً، تلمع النجوم المضيئة في السماء المظلمة. يفرش شيركو الصغير أسنانه ويشرب كوباً من الماء.',
        en: 'At nine o’clock at night, the bright stars shine in the dark sky. Little Sherko brushes his teeth and drinks a glass of water.',
      },
      {
        targetSampleEn: 'His father reads two short pages from an animal book, and Sherko falls asleep calmly.',
        ku: 'باوکی دوو لاپەڕەی کورت لە پەرتووکی ئاژەڵان دەخوێنێتەوە، شێرکۆش بە هێمنی خەوی لێدەکەوێت.',
        badini: 'بابێ وی دوو بەرپەڕێن کورت ژ پەرتووکا گیانەوەران دخوینیت و شێرکۆ ب ئارامی دنڤیت.',
        ar: 'يقرأ والده صفحتين قصيرتين من كتاب الحيوانات، وينام شيركو بهدوء.',
        en: 'His father reads two short pages from an animal book, and Sherko falls asleep calmly.',
      },
    ],
    questions: [
      {
        id: 'q1',
        question: { ku: 'کاتژمێر چەند شێرکۆ دەخەوێت؟', badini: 'دەمژمێر چەندێ شێرکۆ دنڤیت؟', ar: 'في أي ساعة ينام شيركو؟', en: 'What time is bedtime?' },
        options: [
          { ku: 'نۆی شەو', badini: 'نەهێ شەڤێ', ar: 'التاسعة ليلاً', en: 'Nine at night' },
          { ku: 'حەوتی بەیانی', badini: 'حەفتێ سپێدێ', ar: 'السابعة صباحاً', en: 'Seven in the morning' },
          { ku: 'چواری پاشنیوەڕۆ', badini: 'چارێ پشتی نیڤرۆ', ar: 'الرابعة عصراً', en: 'Four in the afternoon' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q2',
        question: { ku: 'پێش خەوتن باوکی چی بۆ دەخوێنێتەوە؟', badini: 'بەری نڤستنێ بابێ وی چ بۆ دخوینیت؟', ar: 'ماذا يقرأ والده له؟', en: 'What does his father read?' },
        options: [
          { ku: 'پەرتووکی ئاژەڵان', badini: 'پەرتووکا گیانەوەران', ar: 'كتاب الحيوانات', en: 'An animal book' },
          { ku: 'پەرتووکی بیرکاری', badini: 'پەرتووکا بیرکاریێ', ar: 'كتاب الرياضيات', en: 'A math book' },
          { ku: 'ڕۆژنامەی وەرزش', badini: 'رۆژناما وەرزشی', ar: 'صحيفة رياضية', en: 'A sports newspaper' },
        ],
        correctIndex: 0,
      },
      {
        id: 'q3',
        question: { ku: 'لە ئاسماندا چی دەبینرێت؟', badini: 'ل ئەسمانی چ تێتە دیتن؟', ar: 'ماذا يلمع في السماء؟', en: 'What shines in the sky?' },
        options: [
          { ku: 'ئەستێرە گەشەکان', badini: 'ستێرێن گەش', ar: 'النجوم المضيئة', en: 'Bright stars' },
          { ku: 'فڕۆکەی سەوز', badini: 'فرۆکا کەسک', ar: 'طائرة خضراء', en: 'A green plane' },
          { ku: 'هەوری باران', badini: 'عەورێ بارانێ', ar: 'غيوم مطيرة', en: 'Rain clouds' },
        ],
        correctIndex: 0,
      },
    ],
  },
];
