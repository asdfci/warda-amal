/* ============================================================
   وردة أمل — App Content
   ------------------------------------------------------------
   هذا الملف يحتوي على كل محتوى التطبيق:
   - الاقتباسات (مع مصادرها)
   - قصص الأمل
   - الفيديوهات الداعمة
   - الرسائل الشخصية
   - فئات المزاج
   ------------------------------------------------------------
   لإضافة أو تعديل المحتوى، عدّل القوائم أدناه ثم احفظ الملف.
   كل اقتباس يجب أن يحتوي على المصدر؛ إذا كان أصلياً
   من التطبيق فضع verified: false و sourceName: "رسالة دعم أصلية".
   ============================================================ */

/* ---------- الفئات (Categories) ---------- */
const CATEGORIES = [
  { key: 'all',    label: 'الكل',    emoji: '🌸' },
  { key: 'أمل',    label: 'أمل',     emoji: '🌷' },
  { key: 'صبر',    label: 'صبر',     emoji: '🤲' },
  { key: 'قوة',    label: 'قوة',     emoji: '💪' },
  { key: 'حب',     label: 'حب',      emoji: '💗' },
  { key: 'شفاء',   label: 'شفاء',    emoji: '🌿' },
  { key: 'إيمان',  label: 'إيمان',   emoji: '🕊️' }
];

/* ---------- الاقتباسات (Quotes) ----------
   كل اقتباس يحتوي على:
   - quote:      النص
   - author:     المؤلف أو القائل
   - sourceName: اسم المصدر (موقع أو كتاب)
   - sourceUrl:  رابط المصدر (أو null)
   - category:   الفئة (أمل، صبر، قوة، حب، شفاء، إيمان)
   - verified:   هل المصدر موثوق (true) أم رسالة أصلية (false)
*/
const QUOTES = [
  // === القرآن الكريم ===
  {
    id: 'q1',
    quote: 'إِنَّمَا يُوَفَّى ٱلصَّـٰبِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ',
    author: 'القرآن الكريم',
    sourceName: 'سورة الزمر، الآية 10 — islamweb.net',
    sourceUrl: 'https://www.islamweb.net/ar/fatwa/264664/',
    category: 'صبر',
    verified: true
  },
  {
    id: 'q2',
    quote: 'وَٱصْبِرُوٓاْ ۚ إِنَّ ٱللَّهَ مَعَ ٱلصَّـٰبِرِينَ',
    author: 'القرآن الكريم',
    sourceName: 'سورة الأنفال، الآية 46 — islamweb.net',
    sourceUrl: 'https://www.islamweb.net/ar/fatwa/264664/',
    category: 'صبر',
    verified: true
  },
  {
    id: 'q3',
    quote: 'فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا',
    author: 'القرآن الكريم',
    sourceName: 'سورة الشرح، الآيتان 5-6 — quraniq.net',
    sourceUrl: 'https://quraniq.net/%D8%A2%D9%8A%D8%A7%D8%AA-%D8%B9%D9%86-%D8%A7%D9%84%D8%B5%D8%A8%D8%B1-%D9%88%D8%A7%D9%84%D9%81%D8%B1%D8%AC/',
    category: 'أمل',
    verified: true
  },
  {
    id: 'q4',
    quote: 'وَبَشِّرِ ٱلصَّـٰبِرِينَ ٱلَّذِينَ إِذَآ أَصَـٰبَتْهُم مُّصِيبَةٌ قَالُوٓاْ إِنَّا لِلَّهِ وَإِنَّآ إِلَيْهِ رَٰجِعُونَ',
    author: 'القرآن الكريم',
    sourceName: 'سورة البقرة، الآيات 155-156 — islamweb.net',
    sourceUrl: 'https://www.islamweb.net/ar/fatwa/264664/',
    category: 'إيمان',
    verified: true
  },
  {
    id: 'q5',
    quote: 'وَٱصْبِرْ فَإِنَّ ٱللَّهَ لَا يُضِيعُ أَجْرَ ٱلْمُحْسِنِينَ',
    author: 'القرآن الكريم',
    sourceName: 'سورة هود، الآية 115 — quraniq.net',
    sourceUrl: 'https://quraniq.net/%D8%A2%D9%8A%D8%A7%D8%AA-%D8%B9%D9%86-%D8%A7%D9%84%D8%B5%D8%A8%D8%B1-%D9%88%D8%A7%D9%84%D9%81%D8%B1%D8%AC/',
    category: 'صبر',
    verified: true
  },

  // === الحديث الشريف ===
  {
    id: 'q6',
    quote: 'عَجَبًا لِأَمْرِ ٱلْمُؤْمِنِ، إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ، وَلَيْسَ ذَاكَ لِأَحَدٍ إِلَّا لِلْمُؤْمِنِ؛ إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ فَكَانَ خَيْرًا لَهُ، وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ فَكَانَ خَيْرًا لَهُ.',
    author: 'النبي محمد ﷺ',
    sourceName: 'صحيح مسلم — islamweb.net',
    sourceUrl: 'https://www.islamweb.net/ar/article/200245/',
    category: 'إيمان',
    verified: true
  },
  {
    id: 'q7',
    quote: 'مَا يُصِيبُ ٱلْمُسْلِمَ مِنْ نَصَبٍ وَلَا وَصَبٍ وَلَا هَمٍّ وَلَا حُزْنٍ وَلَا أَذًى وَلَا غَمٍّ، حَتَّى ٱلشَّوْكَةُ يُشَاكُهَا، إِلَّا كَفَّرَ ٱللَّهُ بِهَا مِنْ خَطَايَاهُ.',
    author: 'النبي محمد ﷺ',
    sourceName: 'صحيح البخاري — islamweb.net',
    sourceUrl: 'https://www.islamweb.net/ar/article/200245/',
    category: 'صبر',
    verified: true
  },
  {
    id: 'q8',
    quote: 'إِذَا مَرِضَ ٱلْعَبْدُ أَوْ سَافَرَ، كُتِبَ لَهُ مِنَ ٱلْأَجْرِ مِثْلُ مَا كَانَ يَعْمَلُ صَحِيحًا مُقِيمًا.',
    author: 'النبي محمد ﷺ',
    sourceName: 'صحيح البخاري — islamweb.net',
    sourceUrl: 'https://www.islamweb.net/ar/article/200245/',
    category: 'شفاء',
    verified: true
  },

  // === محمود درويش ===
  {
    id: 'q9',
    quote: 'حتى لو لم يكن هناك أملٌ، فمن واجبنا أن نخلقه. بدون الأمل سنضيع.',
    author: 'محمود درويش',
    sourceName: 'thebestqoutes.com',
    sourceUrl: 'https://www.thebestqoutes.com/2023/08/mahmoud-darwish-quotes.html',
    category: 'أمل',
    verified: true
  },
  {
    id: 'q10',
    quote: 'لا شيء يموتُ ما دام هناك من يحلمُ به ويؤمنُ به؛ فالحياةُ أقوى من الموت، والأملُ أقوى من اليأس.',
    author: 'محمود درويش',
    sourceName: 'thebestqoutes.com',
    sourceUrl: 'https://www.thebestqoutes.com/2023/08/mahmoud-darwish-quotes.html',
    category: 'أمل',
    verified: true
  },
  {
    id: 'q11',
    quote: 'القويُّ هو من يستطيع انتزاع نفسه من أيِّ شيءٍ لا يلائمه.',
    author: 'محمود درويش',
    sourceName: 'thebestqoutes.com',
    sourceUrl: 'https://www.thebestqoutes.com/2023/08/mahmoud-darwish-quotes.html',
    category: 'قوة',
    verified: true
  },

  // === الشعر العربي الكلاسيكي ===
  {
    id: 'q12',
    quote: 'إذا اشتدَّ عُسْرٌ فارجُ يُسْرًا، فإنه\nقَضَى اللهُ أنَّ العُسْرَ يَتْبَعُهُ اليُسْرُ',
    author: 'الإمام الشافعي (منسوب)',
    sourceName: 'ديوان العرب — diwanalarab.com',
    sourceUrl: 'https://diwanalarab.com/%D8%AC%D9%88%D9%84%D8%A9-%D9%85%D8%B9-%D8%A7%D9%84%D8%B5%D8%A8%D8%B1-%D9%88%D8%A7%D9%84%D9%81%D8%B1%D8%AC',
    category: 'أمل',
    verified: true
  },
  {
    id: 'q13',
    quote: 'إنَّ الأمورَ إذا اشتدَّتْ مَسالِكُها\nفالصبرُ يَفرُجُ منها كلَّ ما ارْتَتَجَا\nلا تَيْأَسَنَّ وإنْ طالتْ مُطالَبَةٌ\nإذا استعنتَ بصبرٍ أنْ تَرى فَرَجَا',
    author: 'من شعر الحكمة العربي',
    sourceName: 'ديوان العرب — diwanalarab.com',
    sourceUrl: 'https://diwanalarab.com/%D8%AC%D9%88%D9%84%D8%A9-%D9%85%D8%B9-%D8%A7%D9%84%D8%B5%D8%A8%D8%B1-%D9%88%D8%A7%D9%84%D9%81%D8%B1%D8%AC',
    category: 'صبر',
    verified: true
  },

  // === رسائل دعم أصلية من التطبيق ===
  {
    id: 'q14',
    quote: 'أنتِ أقوى مما تتخيلين.',
    author: 'رسالة دعم أصلية',
    sourceName: 'رسالة دعم من تطبيق وردة أمل',
    sourceUrl: null,
    category: 'قوة',
    verified: false
  },
  {
    id: 'q15',
    quote: 'كلُّ يومٍ هو خطوةٌ جديدةٌ نحو الشفاء.',
    author: 'رسالة دعم أصلية',
    sourceName: 'رسالة دعم من تطبيق وردة أمل',
    sourceUrl: null,
    category: 'شفاء',
    verified: false
  },
  {
    id: 'q16',
    quote: 'لا تحاربي وحدكِ، نحن معكِ دائمًا.',
    author: 'رسالة دعم أصلية',
    sourceName: 'رسالة دعم من تطبيق وردة أمل',
    sourceUrl: null,
    category: 'حب',
    verified: false
  },
  {
    id: 'q17',
    quote: 'الأملُ وردةٌ لا تذبل.',
    author: 'رسالة دعم أصلية',
    sourceName: 'رسالة دعم من تطبيق وردة أمل',
    sourceUrl: null,
    category: 'أمل',
    verified: false
  },
  {
    id: 'q18',
    quote: 'أحبكِ في كلِّ لحظة، ومعكِ في كلِّ خطوة.',
    author: 'رسالة دعم أصلية',
    sourceName: 'رسالة دعم من تطبيق وردة أمل',
    sourceUrl: null,
    category: 'حب',
    verified: false
  },
  {
    id: 'q19',
    quote: 'كوني لطيفةً مع نفسك اليوم؛ أنتِ تَبذُلين أكثر مما يَعلمه أحد.',
    author: 'رسالة دعم أصلية',
    sourceName: 'رسالة دعم من تطبيق وردة أمل',
    sourceUrl: null,
    category: 'حب',
    verified: false
  },
  {
    id: 'q20',
    quote: 'نَفَسٌ عميق… الآن أنتِ هنا، وأنتِ بخير.',
    author: 'رسالة دعم أصلية',
    sourceName: 'رسالة دعم من تطبيق وردة أمل',
    sourceUrl: null,
    category: 'شفاء',
    verified: false
  }
];

/* ---------- قصص الأمل (Stories of Hope) ----------
   ملخصات قصيرة محترمة لقصص حقيقية مع رابط للقصة الكاملة.
*/
const STORIES = [
  {
    id: 's1',
    title: 'قصة "سيان" — ناجية من سرطان الثدي، أبوظبي',
    summary: 'بفضل دعم فريقها الطبي ووقوف عائلتها وأصدقائها إلى جانبها، تعافت سيان وأصبحت تعمل على رفع الوعي حول سرطان الثدي وتدعم المرضى الذين شُخِّصوا حديثًا برسائل أمل وقوة.',
    sourceName: 'Cleveland Clinic Abu Dhabi',
    sourceUrl: 'https://www.clevelandclinicabudhabi.ae/ar-ae/patients-and-visitors/patient-stories/a-story-of-hope-from-a-breast-cancer-survivor'
  },
  {
    id: 's2',
    title: '25 ناجية يَروين قصص الشفاء والأمل',
    summary: 'احتفلت إحدى المستشفيات في الشارقة بأكثر من 25 سيدة استطعنَ هزيمة سرطان الثدي. اجتمعنَ مع عائلاتهن في احتفال يُجسِّد الإرادة والإصرار، وأكَّدن أن المعركة لا تُخاض وحدها.',
    sourceName: 'صحيفة الاتحاد',
    sourceUrl: 'https://www.aletihad.ae/news/%D8%A7%D9%84%D8%A5%D9%85%D8%A7%D8%B1%D8%A7%D8%AA/4524984/25-%D9%86%D8%A7%D8%AC%D9%8A%D8%A9-%D9%85%D9%86--%D8%B3%D8%B1%D8%B7%D8%A7%D9%86-%D8%A7%D9%84%D8%AB%D8%AF%D9%8A--%D9%8A%D8%B1%D9%88%D9%8A%D9%86-%D9%82%D8%B5%D8%B5-%D8%A7%D9%84%D8%B4%D9%81%D8%A7%D8%A1-%D9%88%D8%A7%D9%84%D8%A3%D9%85%D9%84'
  },
  {
    id: 's3',
    title: 'تونسيّات يَروين تجاربهن في التعافي',
    summary: 'مجموعة من النساء التونسيات يُشاركن رحلتهن من اللحظة الأولى للتشخيص حتى التعافي. كلٌّ منهنّ تحدَّثت بصدقٍ عن مشاعرها، ودور الأسرة والإيمان في تجاوز المرض.',
    sourceName: 'الجزيرة',
    sourceUrl: 'https://www.aljazeera.net/women/2019/10/22/%D8%AA%D9%88%D9%86%D8%B3%D9%8A%D8%A7%D8%AA-%D9%86%D8%A7%D8%AC%D9%8A%D8%A7%D8%AA-%D9%85%D9%86-%D8%B3%D8%B1%D8%B7%D8%A7%D9%86-%D8%A7%D9%84%D8%AB%D8%AF%D9%8A-%D9%8A%D8%B1%D9%88%D9%8A%D9%86'
  },
  {
    id: 's4',
    title: 'المؤسسة المصرية لمكافحة سرطان الثدي — قصص نجاح',
    summary: 'مجموعة من قصص النجاح والتعافي من سيدات مصريات، تُوثِّقها المؤسسة المصرية لمكافحة سرطان الثدي، تَحمل رسائلَ أملٍ ودعمٍ للسيدات اللواتي يَخُضنَ نفس التجربة.',
    sourceName: 'المؤسسة المصرية لمكافحة سرطان الثدي',
    sourceUrl: 'https://www.bcfe.org/ar/stories'
  },
  {
    id: 's5',
    title: 'قصص ملهمة من ناجيات شجاعات',
    summary: 'تَحكي مجموعة من السيدات الناجيات تفاصيل رحلتهن، ويُؤكِّدنَ جميعًا أن الدعم المعنوي من الأهل والأصدقاء كان لا يَقِلُّ أهميةً عن العلاج الطبي.',
    sourceName: 'Sheikh Shakhbout Medical City',
    sourceUrl: 'https://ssmc.ae/patient-story/inspirational-stories-from-brave-breast-cancer-survivors/'
  }
];

/* ---------- فيديوهات داعمة (Supportive Videos) ----------
   روابط بحث على يوتيوب لمحتوى داعم — لا تُحتوي على
   فيديو محدد قد يُحذف، بل على نتائج بحث حية.
   يمكن للزوج إضافة روابط فيديوهات بعينها يثق بها.
*/
const VIDEOS = [
  {
    id: 'v1',
    title: 'تلاوات قرآنية للراحة والسكينة',
    sub: 'تلاوات هادئة تَبعث على الطمأنينة',
    emoji: '🕊️',
    url: 'https://www.youtube.com/results?search_query=%D8%AA%D9%84%D8%A7%D9%88%D8%A7%D8%AA+%D9%82%D8%B1%D8%A2%D9%86%D9%8A%D8%A9+%D9%84%D9%84%D8%B1%D8%A7%D8%AD%D8%A9+%D8%A7%D9%84%D9%86%D9%81%D8%B3%D9%8A%D8%A9'
  },
  {
    id: 'v2',
    title: 'تأملات هادئة وأذكار شفاء',
    sub: 'أدعية وأذكار للسكينة الداخلية',
    emoji: '🤲',
    url: 'https://www.youtube.com/results?search_query=%D8%A3%D8%AF%D8%B9%D9%8A%D8%A9+%D9%88%D8%A3%D8%B0%D9%83%D8%A7%D8%B1+%D8%A7%D9%84%D8%B4%D9%81%D8%A7%D8%A1'
  },
  {
    id: 'v3',
    title: 'قصص ناجيات من سرطان الثدي',
    sub: 'قصص أمل من نساء قويات',
    emoji: '🌷',
    url: 'https://www.youtube.com/results?search_query=%D9%82%D8%B5%D8%B5+%D9%86%D8%A7%D8%AC%D9%8A%D8%A7%D8%AA+%D9%85%D9%86+%D8%B3%D8%B1%D8%B7%D8%A7%D9%86+%D8%A7%D9%84%D8%AB%D8%AF%D9%8A'
  },
  {
    id: 'v4',
    title: 'موسيقى هادئة للاسترخاء',
    sub: 'أصوات طبيعة وموسيقى مريحة',
    emoji: '🎵',
    url: 'https://www.youtube.com/results?search_query=%D9%85%D9%88%D8%B3%D9%8A%D9%82%D9%89+%D9%87%D8%A7%D8%AF%D8%A6%D8%A9+%D9%84%D9%84%D8%A7%D8%B3%D8%AA%D8%B1%D8%AE%D8%A7%D8%A1+%D9%88%D8%A7%D9%84%D8%B4%D9%81%D8%A7%D8%A1'
  },
  {
    id: 'v5',
    title: 'تمارين تنفس وتأمل بالعربية',
    sub: 'تمارين قصيرة للهدوء والتركيز',
    emoji: '🌿',
    url: 'https://www.youtube.com/results?search_query=%D8%AA%D9%85%D8%A7%D8%B1%D9%8A%D9%86+%D8%AA%D9%86%D9%81%D8%B3+%D9%88%D8%AA%D8%A3%D9%85%D9%84+%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A%D8%A9'
  }
];

/* ---------- الرسائل الشخصية (Love Messages) ----------
   يمكن للزوج/العائلة إضافة رسائل خاصة هنا.
   كل رسالة: text (النص) + from (المُرسِل).
*/
const LOVE_MESSAGES = [
  {
    id: 'm1',
    text: 'حبيبتي… أنتِ نور بيتي وقلبي. كلَّ يومٍ معكِ هو هديةٌ، وأنا فخورٌ بقوَّتكِ.',
    from: 'من زوجكِ'
  },
  {
    id: 'm2',
    text: 'أعدُكِ ألَّا تكوني وحدكِ في أيِّ لحظة. يدي في يدكِ، وقلبي مع قلبكِ.',
    from: 'من زوجكِ'
  },
  {
    id: 'm3',
    text: 'تذكَّري دائمًا أنَّ الله معكِ، وأنَّ دعواتنا تُحيطكِ من كلِّ مكان.',
    from: 'من العائلة'
  },
  {
    id: 'm4',
    text: 'ابتسامتكِ تَزرع الأملَ في كلِّ من حولكِ. لا تُطفئيها أبدًا.',
    from: 'من زوجكِ'
  },
  {
    id: 'm5',
    text: 'أنتِ بطلتنا — صبركِ يُعلِّمنا الحياة، وقوَّتكِ تَجعلنا فخورين بكِ.',
    from: 'من العائلة'
  }
];

/* ---------- أحوال المزاج ---------- */
const MOODS = [
  { key: 'great', face: '😊', label: 'ممتازة' },
  { key: 'good',  face: '🙂', label: 'جيدة' },
  { key: 'okay',  face: '😐', label: 'مقبولة' },
  { key: 'tired', face: '😔', label: 'متعبة' },
  { key: 'sad',   face: '😢', label: 'حزينة' }
];

/* ---------- أذكار التسبيح (Dhikr presets) ---------- */
const DHIKR_PRESETS = [
  { key: 'subhan',    text: 'سُبْحَانَ اللهِ',           target: 33 },
  { key: 'hamd',      text: 'الْحَمْدُ لِلَّهِ',           target: 33 },
  { key: 'akbar',     text: 'اللهُ أَكْبَر',              target: 34 },
  { key: 'tahlil',    text: 'لَا إِلَهَ إِلَّا اللهُ',        target: 100 },
  { key: 'istighfar', text: 'أَسْتَغْفِرُ اللهَ',           target: 100 },
  { key: 'salah',     text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّد', target: 100 }
];

/* ---------- أسماء الأشهر الهجرية ---------- */
const HIJRI_MONTHS = [
  'محرَّم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة',
  'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'
];

/* ---------- ذكريات (Memories) ---------- */
/* صورٌ من أيامكِ الجميلة — اللمسة الأشد دفئًا في التطبيق.
   لإضافة صورة: ضَعِ الملف في مجلد images/ ثم أضِف عنصرًا هنا. */
const MEMORIES = [
  {
    id: 'mem1',
    src: 'images/01-beach-day.png',
    caption: 'يومٌ مشرقٌ على الشاطئ 🌊',
    sub: 'أنتِ ومن تُحبّين'
  },
  {
    id: 'mem2',
    src: 'images/02-beach-sunset.png',
    caption: 'غروبٌ لا يُنسى 🌅',
    sub: 'أيامٌ ذهبيةٌ تَبقى في القلب'
  },
  {
    id: 'mem3',
    src: 'images/03-stroller-and-cafe.png',
    caption: 'أيامٌ دافئةٌ معًا 💕',
    sub: 'من نُزهة الحديقة إلى لقاءات العائلة'
  },
  {
    id: 'mem4',
    src: 'images/04-cafe-lights.png',
    caption: 'ليالٍ مُضيئةٌ بكِ ✨',
    sub: 'تحت الأضواء، معك وقلبكِ الصغير'
  },
  {
    id: 'mem5',
    src: 'images/05-resting.png',
    caption: 'استريحي يا حبيبتي 🌙',
    sub: 'راحةٌ تَستحقّينها كلَّ يوم'
  }
];

/* ---------- تصدير ---------- */
window.APP_DATA = {
  CATEGORIES, QUOTES, STORIES, VIDEOS, LOVE_MESSAGES, MOODS,
  DHIKR_PRESETS, HIJRI_MONTHS, MEMORIES
};
