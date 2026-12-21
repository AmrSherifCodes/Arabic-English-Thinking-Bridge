// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export interface BukhariBookMeta {
  bookNumber: number;
  nameAr: string;
  nameEn: string;
  firstHadith: number;
  lastHadith: number;
}

/**
 * Lightweight 97-Book index of Sahih al-Bukhari aligned with fawazahmed0/hadith-api section numbers (1..97).
 * Hadith text itself is NEVER bundled here — it is fetched on-demand and cached locally.
 */
export const BUKHARI_BOOKS: readonly BukhariBookMeta[] = [
  { bookNumber: 1, nameAr: 'كتاب بدء الوحي', nameEn: 'Revelation', firstHadith: 1, lastHadith: 7 },
  { bookNumber: 2, nameAr: 'كتاب الإيمان', nameEn: 'Belief', firstHadith: 8, lastHadith: 58 },
  { bookNumber: 3, nameAr: 'كتاب العلم', nameEn: 'Knowledge', firstHadith: 59, lastHadith: 134 },
  { bookNumber: 4, nameAr: 'كتاب الوضوء', nameEn: "Ablutions (Wudu')", firstHadith: 135, lastHadith: 247 },
  { bookNumber: 5, nameAr: 'كتاب الغسل', nameEn: 'Bathing (Ghusl)', firstHadith: 248, lastHadith: 293 },
  { bookNumber: 6, nameAr: 'كتاب الحيض', nameEn: 'Menstrual Periods', firstHadith: 294, lastHadith: 333 },
  { bookNumber: 7, nameAr: 'كتاب التيمم', nameEn: 'Rubbing hands and feet with dust (Tayammum)', firstHadith: 334, lastHadith: 348 },
  { bookNumber: 8, nameAr: 'كتاب الصلاة', nameEn: 'Prayers (Salat)', firstHadith: 349, lastHadith: 520 },
  { bookNumber: 9, nameAr: 'كتاب مواقيت الصلاة', nameEn: 'Times of the Prayers', firstHadith: 522, lastHadith: 602 },
  { bookNumber: 10, nameAr: 'كتاب الأذان', nameEn: 'Call to Prayers (Adhaan)', firstHadith: 603, lastHadith: 875 },
  { bookNumber: 11, nameAr: 'كتاب الجمعة', nameEn: 'Friday Prayer', firstHadith: 876, lastHadith: 941 },
  { bookNumber: 12, nameAr: 'كتاب صلاة الخوف', nameEn: 'Fear Prayer', firstHadith: 942, lastHadith: 947 },
  { bookNumber: 13, nameAr: 'كتاب العيدين', nameEn: 'The Two Festivals (Eids)', firstHadith: 948, lastHadith: 989 },
  { bookNumber: 14, nameAr: 'كتاب الوتر', nameEn: 'Witr Prayer', firstHadith: 990, lastHadith: 1004 },
  { bookNumber: 15, nameAr: 'كتاب الاستسقاء', nameEn: 'Invoking Allah for Rain (Istisqaa)', firstHadith: 1005, lastHadith: 1039 },
  { bookNumber: 16, nameAr: 'كتاب الكسوف', nameEn: 'Eclipses', firstHadith: 1040, lastHadith: 1066 },
  { bookNumber: 17, nameAr: 'كتاب سجود القرآن', nameEn: "Prostration During Recital of Qur'an", firstHadith: 1067, lastHadith: 1079 },
  { bookNumber: 18, nameAr: 'كتاب تقصير الصلاة', nameEn: 'Shortening the Prayers (At-Taqseer)', firstHadith: 1080, lastHadith: 1119 },
  { bookNumber: 19, nameAr: 'كتاب التهجد', nameEn: 'Prayer at Night (Tahajjud)', firstHadith: 1120, lastHadith: 1187 },
  { bookNumber: 20, nameAr: 'كتاب فضل الصلاة في مسجد مكة والمدينة', nameEn: 'Virtues of Prayer at Masjid Makkah and Madinah', firstHadith: 1188, lastHadith: 1197 },
  { bookNumber: 21, nameAr: 'كتاب العمل في الصلاة', nameEn: 'Actions while Praying', firstHadith: 1198, lastHadith: 1223 },
  { bookNumber: 22, nameAr: 'كتاب السهو', nameEn: 'Forgetfulness in Prayer', firstHadith: 1224, lastHadith: 1236 },
  { bookNumber: 23, nameAr: 'كتاب الجنائز', nameEn: "Funerals (Al-Janaa'iz)", firstHadith: 1237, lastHadith: 1394 },
  { bookNumber: 24, nameAr: 'كتاب الزكاة', nameEn: 'Obligatory Charity Tax (Zakat)', firstHadith: 1395, lastHadith: 1512 },
  { bookNumber: 25, nameAr: 'كتاب الحج', nameEn: 'Hajj (Pilgrimage)', firstHadith: 1513, lastHadith: 1772 },
  { bookNumber: 26, nameAr: 'كتاب العمرة', nameEn: "'Umrah (Minor pilgrimage)", firstHadith: 1773, lastHadith: 1805 },
  { bookNumber: 27, nameAr: 'كتاب المحصر', nameEn: 'Pilgrims Prevented from Completing the Pilgrimage', firstHadith: 1806, lastHadith: 1820 },
  { bookNumber: 28, nameAr: 'كتاب جزاء الصيد', nameEn: 'Penalty of Hunting while on Pilgrimage', firstHadith: 1821, lastHadith: 1866 },
  { bookNumber: 29, nameAr: 'كتاب فضائل المدينة', nameEn: 'Virtues of Madinah', firstHadith: 1867, lastHadith: 1890 },
  { bookNumber: 30, nameAr: 'كتاب الصوم', nameEn: 'Fasting', firstHadith: 1891, lastHadith: 2007 },
  { bookNumber: 31, nameAr: 'كتاب صلاة التراويح', nameEn: 'Praying at Night in Ramadaan (Taraweeh)', firstHadith: 2008, lastHadith: 2013 },
  { bookNumber: 32, nameAr: 'كتاب فضل ليلة القدر', nameEn: 'Virtues of the Night of Qadr', firstHadith: 2014, lastHadith: 2024 },
  { bookNumber: 33, nameAr: 'كتاب الاعتكاف', nameEn: "Retiring to a Mosque for Remembrance of Allah (I'tikaf)", firstHadith: 2025, lastHadith: 2046 },
  { bookNumber: 34, nameAr: 'كتاب البيوع', nameEn: 'Sales and Trade', firstHadith: 2047, lastHadith: 2238 },
  { bookNumber: 35, nameAr: 'كتاب السلم', nameEn: 'Sales in which a Price is paid for Goods to be Delivered Later (As-Salam)', firstHadith: 2239, lastHadith: 2256 },
  { bookNumber: 36, nameAr: 'كتاب الشفعة', nameEn: "Shuf'a", firstHadith: 2257, lastHadith: 2259 },
  { bookNumber: 37, nameAr: 'كتاب الإجارة', nameEn: 'Hiring', firstHadith: 2260, lastHadith: 2286 },
  { bookNumber: 38, nameAr: 'كتاب الحوالات', nameEn: 'Transferance of a Debt from One Person to Another (Al-Hawaala)', firstHadith: 2287, lastHadith: 2289 },
  { bookNumber: 39, nameAr: 'كتاب الكفالة', nameEn: 'Kafalah', firstHadith: 2290, lastHadith: 2298 },
  { bookNumber: 40, nameAr: 'كتاب الوكالة', nameEn: 'Representation, Authorization, Business by Proxy', firstHadith: 2299, lastHadith: 2319 },
  { bookNumber: 41, nameAr: 'كتاب الحرث والمزارعة', nameEn: 'Agriculture', firstHadith: 2320, lastHadith: 2350 },
  { bookNumber: 42, nameAr: 'كتاب المساقاة', nameEn: 'Distribution of Water', firstHadith: 2351, lastHadith: 2383 },
  { bookNumber: 43, nameAr: 'كتاب في الاستقراض وأداء الديون', nameEn: 'Loans, Payment of Loans, Freezing of Property, Bankruptcy', firstHadith: 2385, lastHadith: 2409 },
  { bookNumber: 44, nameAr: 'كتاب الخصومات', nameEn: 'Khusoomaat', firstHadith: 2410, lastHadith: 2425 },
  { bookNumber: 45, nameAr: 'كتاب في اللقطة', nameEn: 'Lost Things Picked up by Someone (Luqatah)', firstHadith: 2426, lastHadith: 2439 },
  { bookNumber: 46, nameAr: 'كتاب المظالم والغصب', nameEn: 'Oppressions', firstHadith: 2440, lastHadith: 2482 },
  { bookNumber: 47, nameAr: 'كتاب الشركة', nameEn: 'Partnership', firstHadith: 2483, lastHadith: 2507 },
  { bookNumber: 48, nameAr: 'كتاب الرهن', nameEn: 'Mortgaging', firstHadith: 2508, lastHadith: 2515 },
  { bookNumber: 49, nameAr: 'كتاب العتق', nameEn: 'Manumission of Slaves', firstHadith: 2517, lastHadith: 2559 },
  { bookNumber: 50, nameAr: 'كتاب المكاتب', nameEn: 'Makaatib', firstHadith: 2560, lastHadith: 2565 },
  { bookNumber: 51, nameAr: 'كتاب الهبة وفضلها', nameEn: 'Gifts', firstHadith: 2566, lastHadith: 2636 },
  { bookNumber: 52, nameAr: 'كتاب الشهادات', nameEn: 'Witnesses', firstHadith: 2637, lastHadith: 2689 },
  { bookNumber: 53, nameAr: 'كتاب الصلح', nameEn: 'Peacemaking', firstHadith: 2690, lastHadith: 2710 },
  { bookNumber: 54, nameAr: 'كتاب الشروط', nameEn: 'Conditions', firstHadith: 2712, lastHadith: 2737 },
  { bookNumber: 55, nameAr: 'كتاب الوصايا', nameEn: 'Wills and Testaments (Wasaayaa)', firstHadith: 2738, lastHadith: 2781 },
  { bookNumber: 56, nameAr: 'كتاب الجهاد والسير', nameEn: 'Fighting for the Cause of Allah (Jihaad)', firstHadith: 2782, lastHadith: 3090 },
  { bookNumber: 57, nameAr: 'كتاب فرض الخمس', nameEn: 'One-fifth of Booty to the Cause of Allah (Khumus)', firstHadith: 3091, lastHadith: 3155 },
  { bookNumber: 58, nameAr: 'كتاب الجزية والموادعة', nameEn: "Jizyah and Mawaada'ah", firstHadith: 3157, lastHadith: 3189 },
  { bookNumber: 59, nameAr: 'كتاب بدء الخلق', nameEn: 'Beginning of Creation', firstHadith: 3190, lastHadith: 3325 },
  { bookNumber: 60, nameAr: 'كتاب أحاديث الأنبياء', nameEn: 'Prophets', firstHadith: 3326, lastHadith: 3488 },
  { bookNumber: 61, nameAr: 'كتاب المناقب', nameEn: 'Virtues and Merits of the Prophet (pbuh) and his Companions', firstHadith: 3489, lastHadith: 3648 },
  { bookNumber: 62, nameAr: 'كتاب فضائل أصحاب النبي ﷺ', nameEn: 'Companions of the Prophet', firstHadith: 3649, lastHadith: 3775 },
  { bookNumber: 63, nameAr: 'كتاب مناقب الأنصار', nameEn: 'Merits of the Helpers in Madinah (Ansaar)', firstHadith: 3776, lastHadith: 3948 },
  { bookNumber: 64, nameAr: 'كتاب المغازي', nameEn: 'Military Expeditions led by the Prophet (pbuh) (Al-Maghaazi)', firstHadith: 3949, lastHadith: 4473 },
  { bookNumber: 65, nameAr: 'كتاب التفسير', nameEn: "Prophetic Commentary on the Qur'an (Tafseer)", firstHadith: 4474, lastHadith: 4977 },
  { bookNumber: 66, nameAr: 'كتاب فضائل القرآن', nameEn: "Virtues of the Qur'an", firstHadith: 4979, lastHadith: 5062 },
  { bookNumber: 67, nameAr: 'كتاب النكاح', nameEn: 'Wedlock, Marriage (Nikaah)', firstHadith: 5063, lastHadith: 5250 },
  { bookNumber: 68, nameAr: 'كتاب الطلاق', nameEn: 'Divorce', firstHadith: 5251, lastHadith: 5350 },
  { bookNumber: 69, nameAr: 'كتاب النفقات', nameEn: 'Supporting the Family', firstHadith: 5351, lastHadith: 5372 },
  { bookNumber: 70, nameAr: 'كتاب الأطعمة', nameEn: 'Food, Meals', firstHadith: 5373, lastHadith: 5466 },
  { bookNumber: 71, nameAr: 'كتاب العقيقة', nameEn: "Sacrifice on Occasion of Birth ('Aqiqa)", firstHadith: 5467, lastHadith: 5474 },
  { bookNumber: 72, nameAr: 'كتاب الذبائح والصيد', nameEn: 'Hunting, Slaughtering', firstHadith: 5475, lastHadith: 5544 },
  { bookNumber: 73, nameAr: 'كتاب الأضاحي', nameEn: 'Al-Adha Festival Sacrifice (Adaahi)', firstHadith: 5545, lastHadith: 5574 },
  { bookNumber: 74, nameAr: 'كتاب الأشربة', nameEn: 'Drinks', firstHadith: 5575, lastHadith: 5639 },
  { bookNumber: 75, nameAr: 'كتاب المرضى', nameEn: 'Patients', firstHadith: 5640, lastHadith: 5677 },
  { bookNumber: 76, nameAr: 'كتاب الطب', nameEn: 'Medicine', firstHadith: 5678, lastHadith: 5782 },
  { bookNumber: 77, nameAr: 'كتاب اللباس', nameEn: 'Dress', firstHadith: 5783, lastHadith: 5969 },
  { bookNumber: 78, nameAr: 'كتاب الأدب', nameEn: 'Good Manners and Form (Al-Adab)', firstHadith: 5970, lastHadith: 6226 },
  { bookNumber: 79, nameAr: 'كتاب الاستئذان', nameEn: 'Asking Permission', firstHadith: 6227, lastHadith: 6303 },
  { bookNumber: 80, nameAr: 'كتاب الدعوات', nameEn: 'Invocations', firstHadith: 6304, lastHadith: 6411 },
  { bookNumber: 81, nameAr: 'كتاب الرقاق', nameEn: 'To make the Heart Tender (Ar-Riqaq)', firstHadith: 6412, lastHadith: 6593 },
  { bookNumber: 82, nameAr: 'كتاب القدر', nameEn: 'Divine Will (Al-Qadar)', firstHadith: 6594, lastHadith: 6620 },
  { bookNumber: 83, nameAr: 'كتاب الأيمان والنذور', nameEn: 'Oaths and Vows', firstHadith: 6621, lastHadith: 6707 },
  { bookNumber: 84, nameAr: 'كتاب كفارات الأيمان', nameEn: 'Expiation for Unfulfilled Oaths', firstHadith: 6708, lastHadith: 6722 },
  { bookNumber: 85, nameAr: 'كتاب الفرائض', nameEn: "Laws of Inheritance (Al-Faraa'id)", firstHadith: 6723, lastHadith: 6771 },
  { bookNumber: 86, nameAr: 'كتاب الحدود', nameEn: 'Limits and Punishments set by Allah (Hudood)', firstHadith: 6772, lastHadith: 6860 },
  { bookNumber: 87, nameAr: 'كتاب الديات', nameEn: 'Blood Money (Ad-Diyat)', firstHadith: 6861, lastHadith: 6917 },
  { bookNumber: 88, nameAr: 'كتاب استتابة المرتدين والمعاندين', nameEn: 'Apostates', firstHadith: 6918, lastHadith: 6939 },
  { bookNumber: 89, nameAr: 'كتاب الإكراه', nameEn: '(Statements made under) Coercion', firstHadith: 6940, lastHadith: 6952 },
  { bookNumber: 90, nameAr: 'كتاب الحيل', nameEn: 'Tricks', firstHadith: 6953, lastHadith: 6981 },
  { bookNumber: 91, nameAr: 'كتاب التعبير', nameEn: 'Interpretation of Dreams', firstHadith: 6982, lastHadith: 7047 },
  { bookNumber: 92, nameAr: 'كتاب الفتن', nameEn: 'Afflictions and the End of the World', firstHadith: 7048, lastHadith: 7136 },
  { bookNumber: 93, nameAr: 'كتاب الأحكام', nameEn: 'Judgments (Ahkaam)', firstHadith: 7137, lastHadith: 7225 },
  { bookNumber: 94, nameAr: 'كتاب التمني', nameEn: 'Wishes', firstHadith: 7226, lastHadith: 7245 },
  { bookNumber: 95, nameAr: 'كتاب أخبار الآحاد', nameEn: 'Accepting Information Given by a Truthful Person', firstHadith: 7246, lastHadith: 7267 },
  { bookNumber: 96, nameAr: 'كتاب الاعتصام بالكتاب والسنة', nameEn: "Holding Fast to the Qur'an and Sunnah", firstHadith: 7268, lastHadith: 7370 },
  { bookNumber: 97, nameAr: 'كتاب التوحيد', nameEn: 'Oneness, Uniqueness of Allah (Tawheed)', firstHadith: 7371, lastHadith: 7563 },
];

export interface BukhariThematicChapter {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  icon: string;
  bookNumbers: readonly number[];
}

export const BUKHARI_START_HERE_BOOKS = [1, 2, 3, 78] as const;

export const BUKHARI_THEMATIC_CHAPTERS: readonly BukhariThematicChapter[] = [
  {
    id: 'faith-knowledge',
    titleAr: 'الوحي والإيمان والعلم والقرآن',
    titleEn: 'Revelation, Faith, Knowledge & Qur’an',
    subtitleAr: 'الأساس العقائدي وبدء الوحي وفضل العلم وتفسير القرآن',
    subtitleEn: 'Foundations of belief, revelation, knowledge, and Qur’anic commentary',
    icon: '✨',
    bookNumbers: [1, 2, 3, 65, 66, 82, 95, 96, 97],
  },
  {
    id: 'purification-prayer',
    titleAr: 'الطهارة والصلاة والجنائز',
    titleEn: 'Purification, Prayer & Funerals',
    subtitleAr: 'الوضوء والغسل وأحكام الصلاة والجمعة والتهجد والجنائز',
    subtitleEn: 'Wudu, prayer rulings, Friday prayer, night prayer, and funerals',
    icon: '🕌',
    bookNumbers: [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23],
  },
  {
    id: 'zakat-fasting-hajj',
    titleAr: 'الزكاة والحج والصوم',
    titleEn: 'Zakat, Pilgrimage & Fasting',
    subtitleAr: 'الزكاة ومناسك الحج والعمرة وفضائل المدينة والصيام ورمضان',
    subtitleEn: 'Charity, Hajj, Umrah, virtues of Madinah, fasting, and Ramadan',
    icon: '🕋',
    bookNumbers: [24, 25, 26, 27, 28, 29, 30, 31, 32, 33],
  },
  {
    id: 'manners-heart',
    titleAr: 'الأدب والدعاء والرقاق والفتن',
    titleEn: 'Manners, Supplications & Heart-Softeners',
    subtitleAr: 'حسن الخلق وصلة الرحم والأدعية والرقاق وتعبير الرؤيا',
    subtitleEn: 'Good character, invocations, spirituality, dreams, and end times',
    icon: '🌿',
    bookNumbers: [78, 79, 80, 81, 91, 92, 94],
  },
  {
    id: 'seerah-virtues',
    titleAr: 'السيرة والأنبياء ومناقب الصحابة',
    titleEn: 'Prophets, Seerah & Companions',
    subtitleAr: 'بدء الخلق وقصص الأنبياء ومناقب الصحابة والأنصار والمغازي',
    subtitleEn: 'Creation, stories of the Prophets, Companions, and expeditions',
    icon: '📜',
    bookNumbers: [56, 57, 58, 59, 60, 61, 62, 63, 64],
  },
  {
    id: 'family-daily-life',
    titleAr: 'الأسرة والطعام والطب واللباس',
    titleEn: 'Family, Food, Medicine & Daily Life',
    subtitleAr: 'النكاح والطلاق والنفقة والأطعمة والأشربة والمرضى والطب واللباس',
    subtitleEn: 'Marriage, family support, meals, health, medicine, and attire',
    icon: '🏡',
    bookNumbers: [67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77],
  },
  {
    id: 'transactions-law',
    titleAr: 'المعاملات والبيوع والقضاء والأحكام',
    titleEn: 'Trade, Contracts, Justice & Rulings',
    subtitleAr: 'البيوع والإجارة والديون والوصايا والأيمان والفرائض والحدود والأحكام',
    subtitleEn: 'Sales, loans, wills, oaths, inheritance, and judicial rulings',
    icon: '⚖️',
    bookNumbers: [
      34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55,
      83, 84, 85, 86, 87, 88, 89, 90, 93,
    ],
  },
];

const BOOK_BY_NUMBER = new Map<number, BukhariBookMeta>(
  BUKHARI_BOOKS.map((book) => [book.bookNumber, book])
);

export function getBukhariBookMeta(bookNumber: number): BukhariBookMeta | undefined {
  return BOOK_BY_NUMBER.get(bookNumber);
}
