// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { BukhariHadith } from './bukhariStore';

export type TimelineEraId =
  | 'revelation_dawn'
  | 'makkan_call'
  | 'hijrah_madinah'
  | 'consolidation'
  | 'hudaybiyyah_letters'
  | 'conquest_makkah'
  | 'farewell_completion';

export interface TimelineEraMeta {
  id: TimelineEraId;
  order: number;
  titleAr: string;
  titleEn: string;
  spanAr: string;
  spanEn: string;
  accentClass: string;
}

export interface BukhariTimelineEvent {
  id: string;
  chronologicalOrder: number;
  /** Approximate Hijri year (negative = Before Hijrah, e.g. -13 = 13 BH) */
  hijriYear: number;
  ceYear: number;
  dateLabelAr: string;
  dateLabelEn: string;
  era: TimelineEraId;
  hadithNumber: number;
  bookNumber: number;
  titleAr: string;
  titleEn: string;
  storyAr: string;
  storyEn: string;
  locationAr: string;
  locationEn: string;
}

export const TIMELINE_ERAS: readonly TimelineEraMeta[] = [
  {
    id: 'revelation_dawn',
    order: 1,
    titleAr: 'فجر الوحي في غار حراء',
    titleEn: 'Dawn of Revelation at Hira',
    spanAr: '١٣ ق.هـ · ٦١٠ م',
    spanEn: '13 BH · 610 CE',
    accentClass: 'border-amber-400/40 bg-amber-500/12 text-amber-200',
  },
  {
    id: 'makkan_call',
    order: 2,
    titleAr: 'العهد المكي والإسراء والمعراج',
    titleEn: 'Makkan Era & Night Journey',
    spanAr: '١٢ – ١ ق.هـ · ٦١١ – ٦٢٢ م',
    spanEn: '12–1 BH · 611–622 CE',
    accentClass: 'border-sky-400/40 bg-sky-500/12 text-sky-200',
  },
  {
    id: 'hijrah_madinah',
    order: 3,
    titleAr: 'الهجرة وبناء المدينة المنورة',
    titleEn: 'The Hijrah & Madinah',
    spanAr: '١ هـ · ٦٢٢ م',
    spanEn: '1 AH · 622 CE',
    accentClass: 'border-emerald-400/40 bg-emerald-500/12 text-emerald-200',
  },
  {
    id: 'consolidation',
    order: 4,
    titleAr: 'تحويل القبلة وبدر وأحد والخندق',
    titleEn: 'Qiblah, Badr, Uhud & Trench',
    spanAr: '٢ – ٥ هـ · ٦٢٤ – ٦٢٧ م',
    spanEn: '2–5 AH · 624–627 CE',
    accentClass: 'border-cyan-400/40 bg-cyan-500/12 text-cyan-200',
  },
  {
    id: 'hudaybiyyah_letters',
    order: 5,
    titleAr: 'صلح الحديبية ورسائل الملوك',
    titleEn: 'Hudaybiyyah & Letters to Kings',
    spanAr: '٦ – ٧ هـ · ٦٢٨ – ٦٢٩ م',
    spanEn: '6–7 AH · 628–629 CE',
    accentClass: 'border-indigo-400/40 bg-indigo-500/12 text-indigo-200',
  },
  {
    id: 'conquest_makkah',
    order: 6,
    titleAr: 'فتح مكة وعام الوفود',
    titleEn: 'Conquest of Makkah & Delegations',
    spanAr: '٨ – ٩ هـ · ٦٣٠ – ٦٣١ م',
    spanEn: '8–9 AH · 630–631 CE',
    accentClass: 'border-violet-400/40 bg-violet-500/12 text-violet-200',
  },
  {
    id: 'farewell_completion',
    order: 7,
    titleAr: 'حجة الوداع وختام الرسالة',
    titleEn: 'Farewell Pilgrimage & Completion',
    spanAr: '١٠ – ١١ هـ · ٦٣٢ م',
    spanEn: '10–11 AH · 632 CE',
    accentClass: 'border-rose-400/40 bg-rose-500/12 text-rose-200',
  },
] as const;

/**
 * Historically ordered storyline of landmark Sahih al-Bukhari narrations.
 * Note how the chronological order differs from Bukhari's topical chapter order:
 * e.g., Hadith #3 (Cave of Hira, 13 BH / 610 CE) precedes Hadith #1 (Intentions & Hijrah, 1 AH / 622 CE),
 * and Hadith #7 (Heraclius letter, 6–7 AH) precedes Hadith #6 (Final Ramadan Quran review, 10 AH).
 */
export const BUKHARI_TIMELINE_EVENTS: readonly BukhariTimelineEvent[] = [
  {
    id: 'tl-01-hira',
    chronologicalOrder: 1,
    hijriYear: -13,
    ceYear: 610,
    dateLabelAr: '١٣ ق.هـ · ٦١٠ م',
    dateLabelEn: '13 BH · 610 CE',
    era: 'revelation_dawn',
    hadithNumber: 3,
    bookNumber: 1,
    titleAr: 'بداية الوحي في غار حراء ونزول «اقرأ»',
    titleEn: 'First Revelation in Cave Hira ("Read!")',
    storyAr: 'أول ما بُدئ به النبي ﷺ الرؤيا الصالحة، ثم جاءه جبريل في غار حراء بأول آيات القرآن الكريم: {اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ}.',
    storyEn: 'Revelation began with true dreams, followed by Angel Gabriel descending in Cave Hira with the first verses of the Quran.',
    locationAr: 'غار حراء · مكة',
    locationEn: 'Cave Hira · Makkah',
  },
  {
    id: 'tl-02-muddaththir',
    chronologicalOrder: 2,
    hijriYear: -13,
    ceYear: 610,
    dateLabelAr: '١٣ ق.هـ · ٦١٠ م',
    dateLabelEn: '13 BH · 610 CE',
    era: 'revelation_dawn',
    hadithNumber: 4,
    bookNumber: 1,
    titleAr: 'فترة الوحي ونزول «يا أيها المدثر»',
    titleEn: 'Pause in Revelation & "Arise and Warn"',
    storyAr: 'بعد فترة انقطاع مؤقتة للوحي، رأى النبي ﷺ الملك بين السماء والأرض ونزلت سورة المدثر، فحمي الوحي وتتابع.',
    storyEn: 'After a brief pause, Surat al-Muddaththir was revealed and revelation resumed continuously.',
    locationAr: 'مكة المكرمة',
    locationEn: 'Makkah',
  },
  {
    id: 'tl-03-how-revelation',
    chronologicalOrder: 3,
    hijriYear: -12,
    ceYear: 611,
    dateLabelAr: '١٢ ق.هـ · ٦١١ م',
    dateLabelEn: '12 BH · 611 CE',
    era: 'makkan_call',
    hadithNumber: 2,
    bookNumber: 1,
    titleAr: 'كيف كان ينزل الوحي على النبي ﷺ؟',
    titleEn: 'How Divine Revelation Descended',
    storyAr: 'وصف النبي ﷺ شدة نزول الوحي حين يأتيه مثل صلصلة الجرس، أو يتمثل له الملك رجلاً فيكلمه فيعي ما يقول.',
    storyEn: 'The Prophet (ﷺ) explained the intensity of revelation—like the ringing of a bell or an angel speaking directly.',
    locationAr: 'مكة المكرمة',
    locationEn: 'Makkah',
  },
  {
    id: 'tl-04-quran-preservation',
    chronologicalOrder: 4,
    hijriYear: -10,
    ceYear: 613,
    dateLabelAr: '١٠ ق.هـ · ٦١٣ م',
    dateLabelEn: '10 BH · 613 CE',
    era: 'makkan_call',
    hadithNumber: 5,
    bookNumber: 1,
    titleAr: 'وعد الله بحفظ القرآن: «لا تحرك به لسانك»',
    titleEn: 'Divine Promise of Preserving the Quran',
    storyAr: 'كان النبي ﷺ يحرك شفتيه حرصاً على حفظ الوحي، فطمأنه الله تعالى: {إِنَّ عَلَيْنَا جَمْعَهُ وَقُرْآنَهُ} فصار يستمع ثم يقرأ.',
    storyEn: 'Allah reassured the Prophet (ﷺ) that the preservation and recitation of the Quran were guaranteed.',
    locationAr: 'مكة المكرمة',
    locationEn: 'Makkah',
  },
  {
    id: 'tl-05-isra-miraj',
    chronologicalOrder: 5,
    hijriYear: -1,
    ceYear: 621,
    dateLabelAr: '١ ق.هـ · ٦٢١ م',
    dateLabelEn: '1 BH · 621 CE',
    era: 'makkan_call',
    hadithNumber: 349,
    bookNumber: 8,
    titleAr: 'الإسراء والمعراج وفرض الصلوات الخمس',
    titleEn: 'Isra & Miraj — The Five Daily Prayers',
    storyAr: 'رحلة الإسراء والمعراج المباركة التي فُرضت فيها الصلوات الخمس رحمةً وتخفيفاً على الأمة.',
    storyEn: 'The miraculous Night Journey and Ascension during which the five daily prayers were prescribed.',
    locationAr: 'مكة ➔ بيت المقدس',
    locationEn: 'Makkah → Jerusalem',
  },
  {
    id: 'tl-06-intentions-hijrah',
    chronologicalOrder: 6,
    hijriYear: 1,
    ceYear: 622,
    dateLabelAr: '١ هـ · ٦٢٢ م',
    dateLabelEn: '1 AH · 622 CE',
    era: 'hijrah_madinah',
    hadithNumber: 1,
    bookNumber: 1,
    titleAr: '«إنما الأعمال بالنيات» — روح الهجرة',
    titleEn: '"Actions Are by Intentions" — Spirit of Hijrah',
    storyAr: 'خطبة عظيمة أسّست ميزان الإخلاص في الهجرة إلى المدينة المنورة وكل أعمال المسلم.',
    storyEn: 'The foundational teaching on sincerity spoken in the context of the migration (Hijrah) to Madinah.',
    locationAr: 'المدينة المنورة',
    locationEn: 'Madinah',
  },
  {
    id: 'tl-07-hijrah-journey',
    chronologicalOrder: 7,
    hijriYear: 1,
    ceYear: 622,
    dateLabelAr: '١ هـ · ٦٢٢ م',
    dateLabelEn: '1 AH · 622 CE',
    era: 'hijrah_madinah',
    hadithNumber: 3906,
    bookNumber: 63,
    titleAr: 'رحلة الهجرة وبناء المسجد النبوي',
    titleEn: 'Arrival in Madinah & Building the Masjid',
    storyAr: 'تفاصيل رحلة الهجرة مع أبي بكر الصديق، واستقبال الأنصار وبناء المسجد النبوي الشريف.',
    storyEn: 'The historic journey with Abu Bakr, the warm welcome of the Ansar, and building the Prophet’s Mosque.',
    locationAr: 'قباء · المدينة المنورة',
    locationEn: 'Quba · Madinah',
  },
  {
    id: 'tl-08-adhan',
    chronologicalOrder: 8,
    hijriYear: 1,
    ceYear: 622,
    dateLabelAr: '١ هـ · ٦٢٢ م',
    dateLabelEn: '1 AH · 622 CE',
    era: 'hijrah_madinah',
    hadithNumber: 604,
    bookNumber: 10,
    titleAr: 'بداية الأذان للصلاة في المدينة',
    titleEn: 'Institution of the Adhan (Call to Prayer)',
    storyAr: 'تشاور الصحابة في وسيلة لنداء الصلاة، فأُمر بلال رضي الله عنه أن يشفع الأذان ويوتر الإقامة.',
    storyEn: 'The companions consulted on how to gather for prayer, and Bilal was instructed to call the Adhan.',
    locationAr: 'المسجد النبوي',
    locationEn: 'Al-Masjid an-Nabawi',
  },
  {
    id: 'tl-09-qiblah',
    chronologicalOrder: 9,
    hijriYear: 2,
    ceYear: 624,
    dateLabelAr: '٢ هـ · ٦٢٤ م',
    dateLabelEn: '2 AH · 624 CE',
    era: 'consolidation',
    hadithNumber: 399,
    bookNumber: 8,
    titleAr: 'تحويل القبلة إلى الكعبة المشرفة',
    titleEn: 'Change of the Qiblah to the Kaabah',
    storyAr: 'بعد ستة عشر شهراً من الصلاة نحو بيت المقدس، نزل الأمر بتحويل القبلة نحو المسجد الحرام.',
    storyEn: 'After sixteen months facing Jerusalem, the Qiblah was directed toward the Sacred Mosque in Makkah.',
    locationAr: 'المدينة المنورة',
    locationEn: 'Madinah',
  },
  {
    id: 'tl-10-badr',
    chronologicalOrder: 10,
    hijriYear: 2,
    ceYear: 624,
    dateLabelAr: '٢ هـ · ٦٢٤ م',
    dateLabelEn: '2 AH · 624 CE',
    era: 'consolidation',
    hadithNumber: 3951,
    bookNumber: 64,
    titleAr: 'غزوة بدر الكبرى',
    titleEn: 'The Battle of Badr',
    storyAr: 'يوم الفرقان الذي أعزّ الله فيه الإسلام وأهله رغم قلة العدد والعتاد.',
    storyEn: 'The decisive turning point in early Islamic history at Badr.',
    locationAr: 'بدر',
    locationEn: 'Badr',
  },
  {
    id: 'tl-11-uhud-trench',
    chronologicalOrder: 11,
    hijriYear: 5,
    ceYear: 627,
    dateLabelAr: '٣ – ٥ هـ · ٦٢٥ – ٦٢٧ م',
    dateLabelEn: '3–5 AH · 625–627 CE',
    era: 'consolidation',
    hadithNumber: 4102,
    bookNumber: 64,
    titleAr: 'حفر الخندق وثبات المدينة',
    titleEn: 'Digging the Trench & Steadfastness',
    storyAr: 'مشاركة النبي ﷺ لأصحابه في حفر الخندق وهم يرتجزون ويبشّرهم بالفتح.',
    storyEn: 'The Prophet (ﷺ) worked side by side with the companions digging the trench around Madinah.',
    locationAr: 'المدينة المنورة',
    locationEn: 'Madinah',
  },
  {
    id: 'tl-12-hudaybiyyah',
    chronologicalOrder: 12,
    hijriYear: 6,
    ceYear: 628,
    dateLabelAr: '٦ هـ · ٦٢٨ م',
    dateLabelEn: '6 AH · 628 CE',
    era: 'hudaybiyyah_letters',
    hadithNumber: 2731,
    bookNumber: 54,
    titleAr: 'صلح الحديبية والفتح المبين',
    titleEn: 'The Treaty of Hudaybiyyah',
    storyAr: 'الصلح الحكيم الذي فتح أبواب الدعوة السلمية وسماه الله تعالى فتحاً مبيناً.',
    storyEn: 'The historic peace treaty that opened the doors of peaceful outreach across Arabia.',
    locationAr: 'الحديبية',
    locationEn: 'Al-Hudaybiyyah',
  },
  {
    id: 'tl-13-heraclius',
    chronologicalOrder: 13,
    hijriYear: 7,
    ceYear: 628,
    dateLabelAr: '٦ – ٧ هـ · ٦٢٨ م',
    dateLabelEn: '6–7 AH · 628 CE',
    era: 'hudaybiyyah_letters',
    hadithNumber: 7,
    bookNumber: 1,
    titleAr: 'رسالة النبي ﷺ إلى هرقل وحوار أبي سفيان',
    titleEn: 'Letter to Heraclius & Dialogue with Abu Sufyan',
    storyAr: 'أثناء هدنة الحديبية، سأل هرقل أبا سفيان في الشام عن نسب النبي ﷺ وصدقه وما يأمر به من توحيد وصدق وعفاف وصلة.',
    storyEn: 'During the Hudaybiyyah truce, Emperor Heraclius questioned Abu Sufyan in Syria about the Prophet’s character and message.',
    locationAr: 'الشام · إيلياء',
    locationEn: 'Syria · Jerusalem',
  },
  {
    id: 'tl-14-conquest-makkah',
    chronologicalOrder: 14,
    hijriYear: 8,
    ceYear: 630,
    dateLabelAr: '٨ هـ · ٦٣٠ م',
    dateLabelEn: '8 AH · 630 CE',
    era: 'conquest_makkah',
    hadithNumber: 4287,
    bookNumber: 64,
    titleAr: 'فتح مكة الأعظم والعفو الشامل',
    titleEn: 'The Peaceful Conquest of Makkah',
    storyAr: 'دخول النبي ﷺ مكة متواضعاً شاكراً لله، وتطهير الكعبة المشرفة وإعلان العفو العام.',
    storyEn: 'The Prophet (ﷺ) entered Makkah in humility, purified the Kaabah, and granted general amnesty.',
    locationAr: 'مكة المكرمة',
    locationEn: 'Makkah',
  },
  {
    id: 'tl-15-final-ramadan',
    chronologicalOrder: 15,
    hijriYear: 10,
    ceYear: 632,
    dateLabelAr: '١٠ هـ · ٦٣٢ م',
    dateLabelEn: '10 AH · 632 CE',
    era: 'farewell_completion',
    hadithNumber: 6,
    bookNumber: 1,
    titleAr: 'جود النبي ﷺ ومدارسة جبريل للقرآن في رمضان',
    titleEn: 'Prophetic Generosity & Ramadan Quran Review',
    storyAr: 'كان النبي ﷺ أجود الناس، ويزداد جوده في رمضان حين يلقاه جبريل كل ليلة يدارسه القرآن الكريم.',
    storyEn: 'The Prophet (ﷺ) was the most generous of people, especially during Ramadan when Gabriel reviewed the Quran with him every night.',
    locationAr: 'المدينة المنورة',
    locationEn: 'Madinah',
  },
  {
    id: 'tl-16-farewell-hajj',
    chronologicalOrder: 16,
    hijriYear: 10,
    ceYear: 632,
    dateLabelAr: '١٠ هـ · ٦٣٢ م',
    dateLabelEn: '10 AH · 632 CE',
    era: 'farewell_completion',
    hadithNumber: 1739,
    bookNumber: 25,
    titleAr: 'حجة الوداع وخطبة يوم النحر وعرفة',
    titleEn: 'The Farewell Pilgrimage & Sermon',
    storyAr: 'الوصية الخالدة في حرمة الدماء والأموال والأعراض وإتمام الدين والنعمة.',
    storyEn: 'The timeless sermon affirming the sanctity of life, property, and human dignity.',
    locationAr: 'عرفات ومنى · مكة',
    locationEn: 'Arafat & Mina · Makkah',
  },
  {
    id: 'tl-17-passing',
    chronologicalOrder: 17,
    hijriYear: 11,
    ceYear: 632,
    dateLabelAr: '١١ هـ · ٦٣٢ م',
    dateLabelEn: '11 AH · 632 CE',
    era: 'farewell_completion',
    hadithNumber: 4459,
    bookNumber: 64,
    titleAr: 'المرض الأخير ووفاة النبي ﷺ',
    titleEn: 'Final Illness & Passing of the Prophet (ﷺ)',
    storyAr: 'أيامه الأخيرة ﷺ ووصيته بالصلاة وحسن الظن بالله واختياره الرفيق الأعلى.',
    storyEn: 'The final days of the Prophet (ﷺ), his reminder about prayer, and choosing the Highest Companion.',
    locationAr: 'المدينة المنورة',
    locationEn: 'Madinah',
  },
] as const;

export interface RankedTimelineHadith {
  event: BukhariTimelineEvent;
  eraMeta: TimelineEraMeta;
  hadith: BukhariHadith | null;
}

const ERA_BY_ID = new Map<TimelineEraId, TimelineEraMeta>(
  TIMELINE_ERAS.map((era) => [era.id, era])
);

const TIMELINE_ORDER_BY_HADITH = new Map<number, number>(
  BUKHARI_TIMELINE_EVENTS.map((e) => [e.hadithNumber, e.chronologicalOrder])
);

/**
 * Returns the complete chronological Sahih al-Bukhari storyline hydrated with
 * locally available hadith texts (Book 1 works 100% offline immediately; full archive unlocks all 17 landmarks).
 */
export function buildChronologicalStoryline(
  hadithByNumber: ReadonlyMap<number, BukhariHadith>,
  filterEra: TimelineEraId | 'all' = 'all'
): RankedTimelineHadith[] {
  const sorted = [...BUKHARI_TIMELINE_EVENTS]
    .filter((e) => filterEra === 'all' || e.era === filterEra)
    .sort((a, b) => a.chronologicalOrder - b.chronologicalOrder);

  return sorted.map((event) => ({
    event,
    eraMeta: ERA_BY_ID.get(event.era) || TIMELINE_ERAS[0],
    hadith: hadithByNumber.get(event.hadithNumber) ?? null,
  }));
}

/**
 * Sorts any array of BukhariHadiths into accurate chronological timeline order:
 * known dated storyline hadiths come first in strict chronologicalOrder, followed by
 * remaining hadiths in their canonical hadithNumber order.
 */
export function sortHadithsByTimeline(hadiths: readonly BukhariHadith[]): BukhariHadith[] {
  return [...hadiths].sort((a, b) => {
    const orderA = TIMELINE_ORDER_BY_HADITH.get(a.hadithNumber);
    const orderB = TIMELINE_ORDER_BY_HADITH.get(b.hadithNumber);
    if (orderA !== undefined && orderB !== undefined) {
      return orderA - orderB;
    }
    if (orderA !== undefined) return -1;
    if (orderB !== undefined) return 1;
    return a.hadithNumber - b.hadithNumber;
  });
}
