// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export interface KgLetterCard {
  id: string;
  lang: 'ar' | 'en';
  letter: string;
  spokenName: string;
  phonicsHint: string;
  anchorWord: string;
  anchorMeaning: string;
  emoji: string;
}

export const KG_ARABIC_LETTERS: readonly KgLetterCard[] = [
  { id: 'kg-ar-1', lang: 'ar', letter: 'أ', spokenName: 'ألف، أَ أَسَد', phonicsHint: 'أَ — فتحة خفيفة', anchorWord: 'أَسَد', anchorMeaning: 'Lion', emoji: '🦁' },
  { id: 'kg-ar-2', lang: 'ar', letter: 'ب', spokenName: 'باء، بَ بَطَّة', phonicsHint: 'بَ — نقطة من تحت', anchorWord: 'بَطَّة', anchorMeaning: 'Duck', emoji: '🦆' },
  { id: 'kg-ar-3', lang: 'ar', letter: 'ت', spokenName: 'تاء، تَ تُفَّاح', phonicsHint: 'تَ — نقطتين فوق', anchorWord: 'تُفَّاح', anchorMeaning: 'Apple', emoji: '🍎' },
  { id: 'kg-ar-4', lang: 'ar', letter: 'ث', spokenName: 'ثاء، ثَ ثَعْلَب', phonicsHint: 'ثَ — ثلاث نقط', anchorWord: 'ثَعْلَب', anchorMeaning: 'Fox', emoji: '🦊' },
  { id: 'kg-ar-5', lang: 'ar', letter: 'ج', spokenName: 'جيم، جَ جَمَل', phonicsHint: 'جَ — نقطة في البطن', anchorWord: 'جَمَل', anchorMeaning: 'Camel', emoji: '🐪' },
  { id: 'kg-ar-6', lang: 'ar', letter: 'ح', spokenName: 'حاء، حَ حِصَان', phonicsHint: 'حَ — بدون نقط', anchorWord: 'حِصَان', anchorMeaning: 'Horse', emoji: '🐴' },
  { id: 'kg-ar-7', lang: 'ar', letter: 'خ', spokenName: 'خاء، خَ خَرُوف', phonicsHint: 'خَ — نقطة فوق', anchorWord: 'خَرُوف', anchorMeaning: 'Sheep', emoji: '🐑' },
  { id: 'kg-ar-8', lang: 'ar', letter: 'د', spokenName: 'دال، دَ دُبّ', phonicsHint: 'دَ — خط منحني', anchorWord: 'دُبّ', anchorMeaning: 'Bear', emoji: '🐻' },
  { id: 'kg-ar-9', lang: 'ar', letter: 'ذ', spokenName: 'ذال، ذَ ذُرَة', phonicsHint: 'ذَ — نقطة فوق الدال', anchorWord: 'ذُرَة', anchorMeaning: 'Corn', emoji: '🌽' },
  { id: 'kg-ar-10', lang: 'ar', letter: 'ر', spokenName: 'راء، رَ رُمَّان', phonicsHint: 'رَ — ينزلق للأسفل', anchorWord: 'رُمَّان', anchorMeaning: 'Pomegranate', emoji: '🫐' },
  { id: 'kg-ar-11', lang: 'ar', letter: 'ز', spokenName: 'زاي، زَ زَرَافَة', phonicsHint: 'زَ — نقطة فوق الراء', anchorWord: 'زَرَافَة', anchorMeaning: 'Giraffe', emoji: '🦒' },
  { id: 'kg-ar-12', lang: 'ar', letter: 'س', spokenName: 'سين، سَ سَمَكَة', phonicsHint: 'سَ — ثلاث سنون', anchorWord: 'سَمَكَة', anchorMeaning: 'Fish', emoji: '🐟' },
  { id: 'kg-ar-13', lang: 'ar', letter: 'ش', spokenName: 'شين، شَ شَمْس', phonicsHint: 'شَ — ثلاث نقط', anchorWord: 'شَمْس', anchorMeaning: 'Sun', emoji: '☀️' },
  { id: 'kg-ar-14', lang: 'ar', letter: 'ص', spokenName: 'صاد، صَ صَقْر', phonicsHint: 'صَ — صوت مفخم', anchorWord: 'صَقْر', anchorMeaning: 'Falcon', emoji: '🦅' },
  { id: 'kg-ar-15', lang: 'ar', letter: 'ض', spokenName: 'ضاد، ضَ ضِفْدَع', phonicsHint: 'ضَ — نقطة فوق الصاد', anchorWord: 'ضِفْدَع', anchorMeaning: 'Frog', emoji: '🐸' },
  { id: 'kg-ar-16', lang: 'ar', letter: 'ط', spokenName: 'طاء، طَ طَائِرَة', phonicsHint: 'طَ — عصا للأعلى', anchorWord: 'طَائِرَة', anchorMeaning: 'Plane', emoji: '✈️' },
  { id: 'kg-ar-17', lang: 'ar', letter: 'ظ', spokenName: 'ظاء، ظَ ظَرْف', phonicsHint: 'ظَ — نقطة فوق الطاء', anchorWord: 'ظَرْف', anchorMeaning: 'Envelope', emoji: '✉️' },
  { id: 'kg-ar-18', lang: 'ar', letter: 'ع', spokenName: 'عين، عَ عُصْفُور', phonicsHint: 'عَ — نصف دائرة', anchorWord: 'عُصْفُور', anchorMeaning: 'Bird', emoji: '🐦' },
  { id: 'kg-ar-19', lang: 'ar', letter: 'غ', spokenName: 'غين، غَ غَزَال', phonicsHint: 'غَ — نقطة فوق العين', anchorWord: 'غَزَال', anchorMeaning: 'Gazelle', emoji: '🦌' },
  { id: 'kg-ar-20', lang: 'ar', letter: 'ف', spokenName: 'فاء، فَ فِيل', phonicsHint: 'فَ — نقطة واحدة', anchorWord: 'فِيل', anchorMeaning: 'Elephant', emoji: '🐘' },
  { id: 'kg-ar-21', lang: 'ar', letter: 'ق', spokenName: 'قاف، قَ قَمَر', phonicsHint: 'قَ — نقطتين فوق', anchorWord: 'قَمَر', anchorMeaning: 'Moon', emoji: '🌙' },
  { id: 'kg-ar-22', lang: 'ar', letter: 'ك', spokenName: 'كاف، كَ كِتَاب', phonicsHint: 'كَ — همزة صغيرة بالداخل', anchorWord: 'كِتَاب', anchorMeaning: 'Book', emoji: '📖' },
  { id: 'kg-ar-23', lang: 'ar', letter: 'ل', spokenName: 'لام، لَ لَيْمُون', phonicsHint: 'لَ — عصا طويلة', anchorWord: 'لَيْمُون', anchorMeaning: 'Lemon', emoji: '🍋' },
  { id: 'kg-ar-24', lang: 'ar', letter: 'م', spokenName: 'ميم، مَ مَوْز', phonicsHint: 'مَ — دائرة صغيرة', anchorWord: 'مَوْز', anchorMeaning: 'Banana', emoji: '🍌' },
  { id: 'kg-ar-25', lang: 'ar', letter: 'ن', spokenName: 'نون، نَ نَحْلَة', phonicsHint: 'نَ — نقطة بالطبق', anchorWord: 'نَحْلَة', anchorMeaning: 'Bee', emoji: '🐝' },
  { id: 'kg-ar-26', lang: 'ar', letter: 'ه', spokenName: 'هاء، هَ هِلَال', phonicsHint: 'هَ — هواء ناعم', anchorWord: 'هِلَال', anchorMeaning: 'Crescent', emoji: '🌙' },
  { id: 'kg-ar-27', lang: 'ar', letter: 'و', spokenName: 'واو، وَ وَرْدَة', phonicsHint: 'وَ — شفايف مضمومة', anchorWord: 'وَرْدَة', anchorMeaning: 'Flower', emoji: '🌹' },
  { id: 'kg-ar-28', lang: 'ar', letter: 'ي', spokenName: 'ياء، يَ يَد', phonicsHint: 'يَ — نقطتين تحت', anchorWord: 'يَد', anchorMeaning: 'Hand', emoji: '✋' },
];

export const KG_ENGLISH_LETTERS: readonly KgLetterCard[] = [
  { id: 'kg-en-A', lang: 'en', letter: 'A', spokenName: 'A, ah, Apple', phonicsHint: '/æ/ — آبل', anchorWord: 'Apple', anchorMeaning: 'تفاحة', emoji: '🍎' },
  { id: 'kg-en-B', lang: 'en', letter: 'B', spokenName: 'B, buh, Ball', phonicsHint: '/b/ — بول', anchorWord: 'Ball', anchorMeaning: 'كرة', emoji: '⚽' },
  { id: 'kg-en-C', lang: 'en', letter: 'C', spokenName: 'C, kuh, Cat', phonicsHint: '/k/ — كات', anchorWord: 'Cat', anchorMeaning: 'قطة', emoji: '🐱' },
  { id: 'kg-en-D', lang: 'en', letter: 'D', spokenName: 'D, duh, Duck', phonicsHint: '/d/ — دَك', anchorWord: 'Duck', anchorMeaning: 'بطة', emoji: '🦆' },
  { id: 'kg-en-E', lang: 'en', letter: 'E', spokenName: 'E, eh, Egg', phonicsHint: '/ɛ/ — إيج', anchorWord: 'Egg', anchorMeaning: 'بيضة', emoji: '🥚' },
  { id: 'kg-en-F', lang: 'en', letter: 'F', spokenName: 'F, fff, Fish', phonicsHint: '/f/ — فيش', anchorWord: 'Fish', anchorMeaning: 'سمكة', emoji: '🐟' },
  { id: 'kg-en-G', lang: 'en', letter: 'G', spokenName: 'G, guh, Goat', phonicsHint: '/g/ — جوت', anchorWord: 'Goat', anchorMeaning: 'معزة', emoji: '🐐' },
  { id: 'kg-en-H', lang: 'en', letter: 'H', spokenName: 'H, huh, Hat', phonicsHint: '/h/ — هات', anchorWord: 'Hat', anchorMeaning: 'قبعة', emoji: '👒' },
  { id: 'kg-en-I', lang: 'en', letter: 'I', spokenName: 'I, ih, Igloo', phonicsHint: '/ɪ/ — إجلو', anchorWord: 'Igloo', anchorMeaning: 'بيت ثلجي', emoji: '🧊' },
  { id: 'kg-en-J', lang: 'en', letter: 'J', spokenName: 'J, juh, Jam', phonicsHint: '/dʒ/ — جام', anchorWord: 'Jam', anchorMeaning: 'مربى', emoji: '🍓' },
  { id: 'kg-en-K', lang: 'en', letter: 'K', spokenName: 'K, kuh, Kite', phonicsHint: '/k/ — كايت', anchorWord: 'Kite', anchorMeaning: 'طائرة ورقية', emoji: '🪁' },
  { id: 'kg-en-L', lang: 'en', letter: 'L', spokenName: 'L, lll, Lion', phonicsHint: '/l/ — لايون', anchorWord: 'Lion', anchorMeaning: 'أسد', emoji: '🦁' },
  { id: 'kg-en-M', lang: 'en', letter: 'M', spokenName: 'M, mmm, Moon', phonicsHint: '/m/ — مون', anchorWord: 'Moon', anchorMeaning: 'قمر', emoji: '🌙' },
  { id: 'kg-en-N', lang: 'en', letter: 'N', spokenName: 'N, nnn, Nest', phonicsHint: '/n/ — نيست', anchorWord: 'Nest', anchorMeaning: 'عش', emoji: '🪺' },
  { id: 'kg-en-O', lang: 'en', letter: 'O', spokenName: 'O, oh, Orange', phonicsHint: '/ɒ/ — أورنج', anchorWord: 'Orange', anchorMeaning: 'برتقالة', emoji: '🍊' },
  { id: 'kg-en-P', lang: 'en', letter: 'P', spokenName: 'P, puh, Pen', phonicsHint: '/p/ — هواء خفيف', anchorWord: 'Pen', anchorMeaning: 'قلم', emoji: '🖊️' },
  { id: 'kg-en-Q', lang: 'en', letter: 'Q', spokenName: 'Q, kwuh, Queen', phonicsHint: '/kw/ — كوين', anchorWord: 'Queen', anchorMeaning: 'ملكة', emoji: '👑' },
  { id: 'kg-en-R', lang: 'en', letter: 'R', spokenName: 'R, rrr, Rabbit', phonicsHint: '/r/ — رابيت', anchorWord: 'Rabbit', anchorMeaning: 'أرنب', emoji: '🐰' },
  { id: 'kg-en-S', lang: 'en', letter: 'S', spokenName: 'S, sss, Sun', phonicsHint: '/s/ — صن', anchorWord: 'Sun', anchorMeaning: 'شمس', emoji: '☀️' },
  { id: 'kg-en-T', lang: 'en', letter: 'T', spokenName: 'T, tuh, Tree', phonicsHint: '/t/ — تري', anchorWord: 'Tree', anchorMeaning: 'شجرة', emoji: '🌳' },
  { id: 'kg-en-U', lang: 'en', letter: 'U', spokenName: 'U, uh, Umbrella', phonicsHint: '/ʌ/ — أمبريلا', anchorWord: 'Umbrella', anchorMeaning: 'مظلة', emoji: '☂️' },
  { id: 'kg-en-V', lang: 'en', letter: 'V', spokenName: 'V, vvv, Van', phonicsHint: '/v/ — اهتزاز الشفة', anchorWord: 'Van', anchorMeaning: 'شاحنة صغيرة', emoji: '🚐' },
  { id: 'kg-en-W', lang: 'en', letter: 'W', spokenName: 'W, wuh, Water', phonicsHint: '/w/ — ووتر', anchorWord: 'Water', anchorMeaning: 'ماء', emoji: '💧' },
  { id: 'kg-en-X', lang: 'en', letter: 'X', spokenName: 'X, ks, Box', phonicsHint: '/ks/ — بوكس', anchorWord: 'Box', anchorMeaning: 'صندوق', emoji: '📦' },
  { id: 'kg-en-Y', lang: 'en', letter: 'Y', spokenName: 'Y, yuh, Yellow', phonicsHint: '/j/ — يلو', anchorWord: 'Yellow', anchorMeaning: 'أصفر', emoji: '💛' },
  { id: 'kg-en-Z', lang: 'en', letter: 'Z', spokenName: 'Z, zzz, Zebra', phonicsHint: '/z/ — زيبرا', anchorWord: 'Zebra', anchorMeaning: 'حمار وحشي', emoji: '🦓' },
];
