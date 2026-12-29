// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * Deterministic 100-Level CEFR Curriculum Engine & Zero-Blank Synthesizer.
 *
 * Maps every language track (en, ar, de, fr, es, it, tr) into 5 clean 20-level
 * CEFR bands:
 *   - A1: Levels 1–20
 *   - A2: Levels 21–40
 *   - B1: Levels 41–60
 *   - B2: Levels 61–80
 *   - C1: Levels 81–100
 *
 * Preserves every hand-crafted flagship level verbatim at the opening of its
 * matching CEFR band, and lazily hydrates + memoizes the remaining levels per
 * band directly from the repository's real graded lessons, B2/C1 flagship
 * banks, travel dialogues, daily bridges, and curated lexicons.
 */

import type {
  BossRecallPrompt,
  CefrBandKey,
  CognitiveLevelDefinition,
  DialogueTurn,
  FlashcardDrillItem,
  LightningMatchPair,
  MentalModelContrastCard,
  SentenceRearrangeDrill,
  SupportedCognitiveLang,
} from './types';
import { PHASES_DATA } from '../../../data/lessons';
import { getCuratedB2C1Exercises } from '../../../data/b2c1FlagshipModules';
import { GERMAN_PROGRESSION_LEVELS } from '../../../data/germanProgressionLevels';
import { GERMAN_BRIDGE_LEXICON } from '../../../data/germanBridgeLexicon';
import { getGermanPhases } from '../../../data/curriculum/germanCurriculum';
import { getFrenchPhases } from '../../../data/curriculum/frenchCurriculum';
import { getItalianPhases } from '../../../data/curriculum/italianCurriculum';
import { getSpanishPhases } from '../../../data/curriculum/spanishCurriculum';
import { getTurkishPhases } from '../../../data/curriculum/turkishCurriculum';
import { TRAVEL_SCENARIOS, type ScenarioLang } from '../../../data/travelScenariosData';
import { TRAVEL_SPRINT_DAYS } from '../../../data/travelSprintData';
import { DAILY_BRIDGES } from '../../../data/dailyBridges';
import { ARAB_TOP_5_LEXICON } from '../../../data/arabTop5CuratedLexicon';
import { getTargetDictionary } from '../../../data/dictionaries';
import type { Phase } from '../../../types';

export interface CefrBandDefinition {
  key: CefrBandKey;
  badge: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  startLevel: number;
  endLevel: number;
  titleAr: string;
  titleEn: string;
  bgVar: string;
  borderVar: string;
  accentVar: string;
}

export const CEFR_BAND_DEFINITIONS: readonly CefrBandDefinition[] = [
  {
    key: 'a1',
    badge: 'A1',
    startLevel: 1,
    endLevel: 20,
    titleAr: 'التأسيس وبناء الجملة',
    titleEn: 'Core Foundations',
    bgVar: 'var(--cefr-a1-bg)',
    borderVar: 'var(--cefr-a1-border)',
    accentVar: 'var(--cefr-a1-accent)',
  },
  {
    key: 'a2',
    badge: 'A2',
    startLevel: 21,
    endLevel: 40,
    titleAr: 'الحياة اليومية والمحادثة',
    titleEn: 'Daily Life & Conversation',
    bgVar: 'var(--cefr-a2-bg)',
    borderVar: 'var(--cefr-a2-border)',
    accentVar: 'var(--cefr-a2-accent)',
  },
  {
    key: 'b1',
    badge: 'B1',
    startLevel: 41,
    endLevel: 60,
    titleAr: 'السفر والزمن والتواصل',
    titleEn: 'Travel, Tenses & Expression',
    bgVar: 'var(--cefr-b1-bg)',
    borderVar: 'var(--cefr-b1-border)',
    accentVar: 'var(--cefr-b1-accent)',
  },
  {
    key: 'b2',
    badge: 'B2',
    startLevel: 61,
    endLevel: 80,
    titleAr: 'بيئة العمل والنقاش الواثق',
    titleEn: 'Workplace & Confident Debate',
    bgVar: 'var(--cefr-b2-bg)',
    borderVar: 'var(--cefr-b2-border)',
    accentVar: 'var(--cefr-b2-accent)',
  },
  {
    key: 'c1',
    badge: 'C1',
    startLevel: 81,
    endLevel: 100,
    titleAr: 'الطلاقة الكاملة والإتقان',
    titleEn: 'Fluency & Mastery',
    bgVar: 'var(--cefr-c1-bg)',
    borderVar: 'var(--cefr-c1-border)',
    accentVar: 'var(--cefr-c1-accent)',
  },
];

export const TOTAL_CEFR_LEVELS = 100;
export const LEVELS_PER_BAND = 20;

export function getCefrBandForLevelNumber(levelNumber: number): CefrBandKey {
  if (levelNumber <= 20) return 'a1';
  if (levelNumber <= 40) return 'a2';
  if (levelNumber <= 60) return 'b1';
  if (levelNumber <= 80) return 'b2';
  return 'c1';
}

export function getBandDefinition(band: CefrBandKey): CefrBandDefinition {
  return CEFR_BAND_DEFINITIONS.find((b) => b.key === band) || CEFR_BAND_DEFINITIONS[0];
}

/**
 * Maps legacy 1..10 hand-crafted flagship level numbers onto their true
 * 100-level CEFR band anchors so every band opens with hand-crafted flagships
 * while keeping levels 1..4 at exact positions 1..4.
 */
const LEGACY_HANDCRAFTED_SLOT_MAP: Readonly<Record<number, number>> = {
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 21, // A2 opener
  6: 41, // B1 opener
  7: 42, // B1+ flagship
  8: 61, // B2 opener
  9: 81, // C1 opener
  10: 82, // C1+ flagship
};

interface GradedSeedItem {
  target: string;
  ar: string;
  en: string;
  phonetic?: string;
  literalTrap: string;
  tipAr: string;
  tipEn: string;
  band: CefrBandKey;
  acceptedAnswers?: string[];
}

interface LevelTopicBlueprint {
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  cefr: CognitiveLevelDefinition['cefr'];
}

const BAND_TOPICS: Record<CefrBandKey, readonly LevelTopicBlueprint[]> = {
  a1: [
    { cefr: 'Pre-A0', titleAr: 'التحية والتعارف الأول', titleEn: 'First Greetings & Introductions', subtitleAr: 'ابدأ أول محادثة طبيعية بثقة ووضوح', subtitleEn: 'Start your first natural conversation with confidence' },
    { cefr: 'A0', titleAr: 'المقهى والطلبات البسيطة', titleEn: 'Café & Simple Orders', subtitleAr: 'اطلب مشروبك وطعامك بأسلوب لطيف', subtitleEn: 'Order drinks and snacks politely' },
    { cefr: 'A1', titleAr: 'هيكل الجملة الأساسي', titleEn: 'Core Sentence Skeleton', subtitleAr: 'تدرّب على ترتيب الفاعل والفعل الطبيعي', subtitleEn: 'Build clean subject-verb sentence order' },
    { cefr: 'A1+', titleAr: 'الأفعال اليومية والنفي', titleEn: 'Daily Verbs & Clean Negation', subtitleAr: 'عبّر عن أفعالك اليومية وانفِ الجمل بدقة', subtitleEn: 'Use everyday verbs and natural negation' },
    { cefr: 'A1', titleAr: 'الأرقام والأسعار', titleEn: 'Numbers & Everyday Prices', subtitleAr: 'اسأل عن السعر وافهم الأرقام بسرعة', subtitleEn: 'Ask prices and recognize everyday numbers' },
    { cefr: 'A1', titleAr: 'العائلة والأصدقاء', titleEn: 'Family & Close Friends', subtitleAr: 'تحدث عن أسرتك ومن تحب بسلاسة', subtitleEn: 'Talk warmly about family and friends' },
    { cefr: 'A1', titleAr: 'الروتين الصباحي واليومي', titleEn: 'Morning & Daily Routine', subtitleAr: 'صف يومك من الاستيقاظ حتى المساء', subtitleEn: 'Describe your day from morning to night' },
    { cefr: 'A1', titleAr: 'البيت والغرف والأشياء', titleEn: 'Home, Rooms & Objects', subtitleAr: 'سمِّ الأشياء حولك وصف مكانها بدقة', subtitleEn: 'Name everyday home items and where they are' },
    { cefr: 'A1', titleAr: 'الساعة والمواعيد', titleEn: 'Telling Time & Schedules', subtitleAr: 'حدّد المواعيد واسأل عن الوقت بسهولة', subtitleEn: 'Tell time and coordinate simple schedules' },
    { cefr: 'A1', titleAr: 'أيام الأسبوع والطقس', titleEn: 'Days of the Week & Weather', subtitleAr: 'تحدث عن الجو وخطط الأسبوع القريب', subtitleEn: 'Chat naturally about weather and weekdays' },
    { cefr: 'A1', titleAr: 'السؤال عن الاتجاهات', titleEn: 'Asking Simple Directions', subtitleAr: 'اعرف طريقك في الشارع والمحطة بثقة', subtitleEn: 'Find your way around town and stations' },
    { cefr: 'A1', titleAr: 'أساسيات التسوق', titleEn: 'Shopping Essentials', subtitleAr: 'اشترِ ما تحتاج واسأل عن المقاس والسعر', subtitleEn: 'Shop comfortably for everyday items' },
    { cefr: 'A1', titleAr: 'الألوان والصفات اليومية', titleEn: 'Colors & Everyday Adjectives', subtitleAr: 'صف الأشياء والأشخاص بصفات واضحة', subtitleEn: 'Describe people and things clearly' },
    { cefr: 'A1', titleAr: 'التفضيلات وما تحب', titleEn: 'Likes, Dislikes & Preferences', subtitleAr: 'عبّر عمّا يعجبك وما تفضّله بحرية', subtitleEn: 'Share what you enjoy and prefer' },
    { cefr: 'A1', titleAr: 'المواصلات والتنقل', titleEn: 'Getting Around Town', subtitleAr: 'اركب القطار والحافلة وتنقل بسلاسة', subtitleEn: 'Use buses, trains, and taxis smoothly' },
    { cefr: 'A1', titleAr: 'الصحة والاحتياجات الأساسية', titleEn: 'Health & Basic Needs', subtitleAr: 'عبّر عمّا تشعر به وما تحتاجه فوراً', subtitleEn: 'Express how you feel and what you need' },
    { cefr: 'A1', titleAr: 'الهوايات ووقت الفراغ', titleEn: 'Hobbies & Free Time', subtitleAr: 'تحدث عن هواياتك في عطلة الأسبوع', subtitleEn: 'Talk about hobbies and weekend activities' },
    { cefr: 'A1', titleAr: 'المكالمات والرسائل القصيرة', titleEn: 'Quick Calls & Messages', subtitleAr: 'أرسل رسائل قصيرة ورد على الهاتف', subtitleEn: 'Send brief messages and handle simple calls' },
    { cefr: 'A1+', titleAr: 'الطلبات المهذبة واللطف', titleEn: 'Polite Requests & Courtesy', subtitleAr: 'اطلب المساعدة بأدب ولباقة فطرية', subtitleEn: 'Make warm, polite everyday requests' },
    { cefr: 'A1+', titleAr: 'تتويج التأسيس A1', titleEn: 'A1 Foundation Synthesis', subtitleAr: 'اجمع مهارات A1 في حوار يومي متكامل', subtitleEn: 'Combine core A1 skills in realistic exchanges' },
  ],
  a2: [
    { cefr: 'A2', titleAr: 'حكي الماضي وحروف الجر', titleEn: 'Past Narration & Prepositions', subtitleAr: 'احكِ ما حدث أمس بثقة وبترتيب طبيعي', subtitleEn: 'Narrate past events naturally with core prepositions' },
    { cefr: 'A2', titleAr: 'قصص عطلة الأسبوع', titleEn: 'Weekend Stories', subtitleAr: 'شارك أصدقاءك تفاصيل عطلتك الماضية', subtitleEn: 'Share highlights from your recent weekend' },
    { cefr: 'A2', titleAr: 'المطار وبوابة الصعود', titleEn: 'Airport & Boarding Gate', subtitleAr: 'تجاوز إجراءات المطار والرحلات بسلاسة', subtitleEn: 'Handle check-in, gates, and boarding smoothly' },
    { cefr: 'A2', titleAr: 'تسجيل الدخول في الفندق', titleEn: 'Hotel Check-In & Requests', subtitleAr: 'أكد حجزك واطلب خدمات الغرفة بثقة', subtitleEn: 'Confirm bookings and ask for hotel services' },
    { cefr: 'A2', titleAr: 'في المطعم وقائمة الطعام', titleEn: 'Dining Out & Menus', subtitleAr: 'اطلب وجبتك وناقش المكونات والحساب', subtitleEn: 'Order full meals, ask ingredients, and pay' },
    { cefr: 'A2', titleAr: 'السوبرماركت والمشتريات', titleEn: 'Supermarket & Groceries', subtitleAr: 'تسوّق بذكاء وقارن المنتجات والكميات', subtitleEn: 'Shop for groceries and compare options' },
    { cefr: 'A2', titleAr: 'في العيادة والصيدلية', titleEn: 'At the Clinic & Pharmacy', subtitleAr: 'صف الأعراض البسيطة وافهم التعليمات', subtitleEn: 'Explain symptoms and understand simple advice' },
    { cefr: 'A2', titleAr: 'تذاكر المترو والقطارات', titleEn: 'Metro, Trains & Transit', subtitleAr: 'اشترِ التذاكر واسأل عن الخطوط والمحطات', subtitleEn: 'Buy tickets and navigate public transit lines' },
    { cefr: 'A2', titleAr: 'وصف الأشخاص والطباع', titleEn: 'Describing People & Traits', subtitleAr: 'صف المظهر والشخصية بعبارات طبيعية', subtitleEn: 'Describe appearance and personality clearly' },
    { cefr: 'A2', titleAr: 'المقارنات والاختيار', titleEn: 'Comparisons & Choices', subtitleAr: 'قارن بين خيارين واختر الأنسب لك', subtitleEn: 'Compare alternatives and explain your choice' },
    { cefr: 'A2', titleAr: 'خطط المستقبل القريب', titleEn: 'Near-Future Plans', subtitleAr: 'تحدث عن خططك للأسبوع والشهر القادم', subtitleEn: 'Talk about upcoming plans and intentions' },
    { cefr: 'A2', titleAr: 'الدعوات والمناسبات', titleEn: 'Invitations & Socializing', subtitleAr: 'ادعُ أصدقاءك واقبل أو اعتذر بلطف', subtitleEn: 'Invite friends and accept or decline warmly' },
    { cefr: 'A2', titleAr: 'أساسيات الدراسة والعمل', titleEn: 'Study & Workplace Basics', subtitleAr: 'تحدث عن مهامك ومواعيدك اليومية', subtitleEn: 'Discuss everyday tasks and study schedules' },
    { cefr: 'A2', titleAr: 'طلب المساعدة وتوضيح الموقف', titleEn: 'Asking for Help Clearly', subtitleAr: 'اطلب العون واشرح ما تحتاجه بهدوء', subtitleEn: 'Ask for assistance and explain what you need' },
    { cefr: 'A2', titleAr: 'المفقودات وحل المواقف', titleEn: 'Lost & Found Situations', subtitleAr: 'بلّغ عن غرض مفقود وصفه بدقة', subtitleEn: 'Report and describe missing belongings' },
    { cefr: 'A2', titleAr: 'تقديم النصائح البسيطة', titleEn: 'Giving Friendly Advice', subtitleAr: 'اقترح حلولاً مفيدة لأصدقائك', subtitleEn: 'Offer helpful everyday suggestions' },
    { cefr: 'A2', titleAr: 'وصف المدن والأماكن', titleEn: 'Describing Cities & Places', subtitleAr: 'احكِ عن مدينتك وأجمل معالمها', subtitleEn: 'Describe your hometown and favorite places' },
    { cefr: 'A2', titleAr: 'التقنية والتطبيقات اليومية', titleEn: 'Phones, Wi-Fi & Everyday Tech', subtitleAr: 'تعامل مع الإنترنت والأجهزة بسلاسة', subtitleEn: 'Talk about Wi-Fi, apps, and daily devices' },
    { cefr: 'A2', titleAr: 'مواقف الطوارئ والأمان', titleEn: 'Safety & Urgent Requests', subtitleAr: 'تصرف بهدوء واطلب المساعدة العاجلة', subtitleEn: 'Stay calm and handle urgent situations' },
    { cefr: 'A2', titleAr: 'تتويج التواصل A2', titleEn: 'A2 Everyday Mastery Review', subtitleAr: 'اختبر قدرتك على إدارة يوم كامل باللغة', subtitleEn: 'Verify full A2 everyday communication readiness' },
  ],
  b1: [
    { cefr: 'B1', titleAr: 'ربط الأزمنة والخبرات', titleEn: 'Time Bridges & Experience', subtitleAr: 'تحدث عن تجاربك وخططك اليومية بسلاسة', subtitleEn: 'Connect timelines, habits, and life experiences' },
    { cefr: 'B1+', titleAr: 'الروابط والجمل المركبة', titleEn: 'Complex Clauses & Connectors', subtitleAr: 'اربط أفكارك بوضوح باستخدام الروابط الذكية', subtitleEn: 'Link ideas smoothly with natural connectors' },
    { cefr: 'B1', titleAr: 'تنظيم الرحلات والحجوزات', titleEn: 'Travel Planning & Changes', subtitleAr: 'عدّل الحجز وتفاوض بثقة أثناء السفر', subtitleEn: 'Modify bookings and negotiate travel changes' },
    { cefr: 'B1', titleAr: 'التعبير عن الرأي بوضوح', titleEn: 'Expressing Clear Opinions', subtitleAr: 'قدّم وجهة نظرك مع سبب مقنع', subtitleEn: 'Share your viewpoint with clear reasoning' },
    { cefr: 'B1', titleAr: 'مقابلات العمل والتعريف المهني', titleEn: 'Job Interviews & Self-Pitch', subtitleAr: 'تحدث عن مهاراتك وخبراتك بثقة', subtitleEn: 'Present your skills and background clearly' },
    { cefr: 'B1', titleAr: 'حل المشكلات اليومية', titleEn: 'Practical Problem Solving', subtitleAr: 'اشرح المشكلة واقترح خطوات عملية للحل', subtitleEn: 'Explain an issue and propose practical fixes' },
    { cefr: 'B1', titleAr: 'آداب التعامل والثقافة', titleEn: 'Cultural Etiquette & Politeness', subtitleAr: 'تحدث بذوق يناسب السياق الاجتماعي', subtitleEn: 'Match your tone to social and cultural norms' },
    { cefr: 'B1', titleAr: 'سرد الذكريات والمواقف', titleEn: 'Storytelling & Past Memories', subtitleAr: 'اروِ قصة مترابطة بتفاصيل شيّقة', subtitleEn: 'Tell engaging, connected personal stories' },
    { cefr: 'B1', titleAr: 'الأسباب والنتائج المنطقية', titleEn: 'Causes, Reasons & Results', subtitleAr: 'اربط السبب بالنتيجة بتراكيب طبيعية', subtitleEn: 'Connect causes and consequences naturally' },
    { cefr: 'B1', titleAr: 'العادات الصحية وأسلوب الحياة', titleEn: 'Health, Habits & Lifestyle', subtitleAr: 'ناقش الرياضة والغذاء والتوازن اليومي', subtitleEn: 'Discuss wellness, fitness, and healthy routines' },
    { cefr: 'B1', titleAr: 'الأخبار والإعلام اليومي', titleEn: 'News, Media & Summaries', subtitleAr: 'لخّص خبراً وشارك رأيك فيه بوضوح', subtitleEn: 'Summarize news stories and react thoughtfully' },
    { cefr: 'B1', titleAr: 'البنوك والخدمات الرسمية', titleEn: 'Banking & Public Services', subtitleAr: 'أنجز معاملاتك البنكية والإدارية بثقة', subtitleEn: 'Handle banking, forms, and civic services' },
    { cefr: 'B1', titleAr: 'السكن والإيجار والجيران', titleEn: 'Housing, Renting & Neighbors', subtitleAr: 'ناقش تفاصيل الشقة والعقد والصيانة', subtitleEn: 'Discuss apartments, leases, and maintenance' },
    { cefr: 'B1', titleAr: 'تقديم شكوى بأسلوب راقٍ', titleEn: 'Polite Complaints & Refunds', subtitleAr: 'اطلب تصحيح خطأ باحترام وحزم', subtitleEn: 'Raise service issues politely and firmly' },
    { cefr: 'B1', titleAr: 'التخطيط لمشروع مشترك', titleEn: 'Planning a Team Project', subtitleAr: 'وزّع المهام وحدّد المواعيد مع فريقك', subtitleEn: 'Coordinate tasks and milestones with a team' },
    { cefr: 'B1', titleAr: 'التوصيات والمراجعات', titleEn: 'Recommendations & Reviews', subtitleAr: 'رشّح كتاباً أو مكاناً واشرح مميزاته', subtitleEn: 'Recommend books, films, or places with reasons' },
    { cefr: 'B1+', titleAr: 'مقارنة الثقافات والمدن', titleEn: 'Comparing Cultures & Cities', subtitleAr: 'قارن العادات وأسلوب الحياة بانفتاح', subtitleEn: 'Compare cultural habits and city life' },
    { cefr: 'B1+', titleAr: 'توضيح سوء الفهم بسرعة', titleEn: 'Clarifying Misunderstandings', subtitleAr: 'صحّح المعنى وتأكد من الفهم المتبادل', subtitleEn: 'Clear up confusion smoothly in real time' },
    { cefr: 'B1+', titleAr: 'تعابير يومية شائعة', titleEn: 'Everyday Idiomatic Expressions', subtitleAr: 'استخدم عبارات أهل اللغة في الحوار', subtitleEn: 'Use natural everyday idioms in speech' },
    { cefr: 'B1+', titleAr: 'تتويج الانطلاق B1', titleEn: 'B1 Independent Speaker Capstone', subtitleAr: 'انطلق بثقة في المحادثات المستقلة', subtitleEn: 'Demonstrate independent B1 conversation flow' },
  ],
  b2: [
    { cefr: 'B2', titleAr: 'التفكير الشرطي والنقاش', titleEn: 'Conditionals & Structured Debate', subtitleAr: 'عبّر عن رأيك وناقش الاحتمالات بثقة', subtitleEn: 'Express opinions and hypothetical scenarios clearly' },
    { cefr: 'B2', titleAr: 'الاختلاف المهذب والدبلوماسي', titleEn: 'Diplomatic Disagreement', subtitleAr: 'خالف الرأي باحترافية ولطف دون توتر', subtitleEn: 'Soften disagreement with diplomatic nuance' },
    { cefr: 'B2', titleAr: 'اجتماعات العمل والعروض', titleEn: 'Workplace Meetings & Updates', subtitleAr: 'اعرض تقدمك وناقش الأولويات باحتراف', subtitleEn: 'Lead status updates and workplace discussions' },
    { cefr: 'B2', titleAr: 'عرض الأفكار والإقناع', titleEn: 'Pitching Ideas & Persuasion', subtitleAr: 'قدّم مقترحك بحجج مرتبة ومقنعة', subtitleEn: 'Present proposals with structured persuasion' },
    { cefr: 'B2', titleAr: 'الروابط المتقدمة للنقاش', titleEn: 'Advanced Discourse Connectors', subtitleAr: 'وظّف روابط الاستدراك والنتيجة بدقة', subtitleEn: 'Use contrast and progression markers smoothly' },
    { cefr: 'B2', titleAr: 'تحليل الأسباب والتبعات', titleEn: 'Analyzing Causes & Impact', subtitleAr: 'فكّك المشكلات المعقدة واشرح آثارها', subtitleEn: 'Break down complex causes and outcomes' },
    { cefr: 'B2', titleAr: 'التعبير الدقيق عن المشاعر', titleEn: 'Nuanced Emotions & Empathy', subtitleAr: 'صف الانفعالات بدقة وتعاطف حقيقي', subtitleEn: 'Express subtle feelings and empathy naturally' },
    { cefr: 'B2', titleAr: 'القراءة الأكاديمية والتلخيص', titleEn: 'Academic Reading & Synthesis', subtitleAr: 'استخلص الفكرة الجوهرية من النصوص', subtitleEn: 'Extract and synthesize core arguments' },
    { cefr: 'B2', titleAr: 'التفاوض والوصول لحل وسط', titleEn: 'Negotiation & Compromise', subtitleAr: 'فاوض بهدوء للوصول إلى اتفاق عادل', subtitleEn: 'Negotiate trade-offs and mutual agreements' },
    { cefr: 'B2', titleAr: 'تقديم الملاحظات البناءة', titleEn: 'Constructive Feedback', subtitleAr: 'وجّه نقداً بناءً يشجّع على التطوير', subtitleEn: 'Give and receive constructive feedback gracefully' },
    { cefr: 'B2', titleAr: 'شرح البيانات والنتائج', titleEn: 'Presenting Data & Trends', subtitleAr: 'فسّر الأرقام والاتجاهات بلغة واضحة', subtitleEn: 'Explain metrics, trends, and findings clearly' },
    { cefr: 'B2', titleAr: 'الاحتمالات والسيناريوهات', titleEn: 'Hypothetical Futures & Trade-offs', subtitleAr: 'ناقش البدائل والنتائج المحتملة بمرونة', subtitleEn: 'Weigh hypothetical options and consequences' },
    { cefr: 'B2', titleAr: 'العلوم والابتكار والتقنية', titleEn: 'Science, Innovation & Tech', subtitleAr: 'ناقش التطورات العلمية بلغة دقيقة', subtitleEn: 'Discuss scientific and technical developments' },
    { cefr: 'B2', titleAr: 'التفكير النقدي وتقييم المصادر', titleEn: 'Critical Thinking & Media', subtitleAr: 'قيّم الحجج وميّز الرأي من الدليل', subtitleEn: 'Evaluate claims and separate fact from spin' },
    { cefr: 'B2', titleAr: 'الأفكار المجردة والقيم', titleEn: 'Abstract Concepts & Values', subtitleAr: 'ناقش مفاهيم التعليم والإبداع والمجتمع', subtitleEn: 'Explore abstract themes with clear language' },
    { cefr: 'B2', titleAr: 'الرسائل الرسمية والمقترحات', titleEn: 'Formal Emails & Proposals', subtitleAr: 'اكتب مراسلات مهنية مرتبة وواضحة', subtitleEn: 'Write crisp formal emails and proposals' },
    { cefr: 'B2', titleAr: 'تلطيف النبرة والاحتمال', titleEn: 'Hedging & Subtle Tone', subtitleAr: 'اختر درجة التأكيد المناسبة لكل موقف', subtitleEn: 'Calibrate certainty and tone like a native' },
    { cefr: 'B2', titleAr: 'المتلازمات اللفظية الطبيعية', titleEn: 'High-Value Collocations', subtitleAr: 'تحدث بتركيبات طبيعية يألفها أهل اللغة', subtitleEn: 'Use natural verb-noun collocations effortlessly' },
    { cefr: 'B2', titleAr: 'التواصل بين الثقافات', titleEn: 'Cross-Cultural Communication', subtitleAr: 'تواصل بفاعلية مع فرق من ثقافات متعددة', subtitleEn: 'Navigate international teams with cultural fluency' },
    { cefr: 'B2', titleAr: 'تتويج الإتقان B2', titleEn: 'B2 Upper-Intermediate Capstone', subtitleAr: 'أثبت طلاقتك في النقاش والعمل المهني', subtitleEn: 'Master upper-intermediate debate and workplace fluency' },
  ],
  c1: [
    { cefr: 'C1', titleAr: 'الطلاقة المهنية والأكاديمية', titleEn: 'Academic & Professional Fluency', subtitleAr: 'صياغة احترافية للعروض والعمل والدراسة', subtitleEn: 'Professional precision for work, projects, and study' },
    { cefr: 'C1+', titleAr: 'بلاغة وإتقان القمة', titleEn: 'C1 Rhetoric & Precision', subtitleAr: 'تلخيص الأفكار والربط المتقدم بطلاقة كاملة', subtitleEn: 'Synthesize complex arguments with C1 polish' },
    { cefr: 'C1', titleAr: 'بناء الحجة وتفنيد الاعتراض', titleEn: 'Nuanced Argumentation', subtitleAr: 'قدّم حجة متماسكة ورد على الاعتراضات بهدوء', subtitleEn: 'Build airtight arguments and address counterpoints' },
    { cefr: 'C1', titleAr: 'الملخصات التنفيذية الدقيقة', titleEn: 'Executive Summaries & Briefs', subtitleAr: 'اختصر الأفكار الكبرى في عبارات حاسمة', subtitleEn: 'Distill complex strategies into sharp summaries' },
    { cefr: 'C1', titleAr: 'السخرية اللطيفة وتعدد النبرات', titleEn: 'Subtle Irony & Register Shifts', subtitleAr: 'التقط المعنى الضمني وغيّر النبرة بمهارة', subtitleEn: 'Read between the lines and shift register smoothly' },
    { cefr: 'C1', titleAr: 'الخطاب الرسمي رفيع المستوى', titleEn: 'High-Register Formal Discourse', subtitleAr: 'تحدث واكتب بأسلوب المؤتمرات والأبحاث', subtitleEn: 'Command conference and publication-grade phrasing' },
    { cefr: 'C1', titleAr: 'التركيب والموازنة بين الآراء', titleEn: 'Synthesis & Balanced Counterpoints', subtitleAr: 'وازن بين وجهات نظر متعارضة بموضوعية', subtitleEn: 'Weigh competing perspectives objectively' },
    { cefr: 'C1', titleAr: 'السياسات العامة والأخلاقيات', titleEn: 'Policy, Ethics & Society', subtitleAr: 'ناقش قضايا المجتمع والأخلاق بعمق لغوي', subtitleEn: 'Debate ethics, education, and public policy' },
    { cefr: 'C1', titleAr: 'البحث العلمي والفرضيات', titleEn: 'Research, Evidence & Hypotheses', subtitleAr: 'ناقش المنهجية والنتائج بدقة أكاديمية', subtitleEn: 'Articulate methodology, limits, and evidence' },
    { cefr: 'C1', titleAr: 'الاستعارات والأسلوب الأدبي', titleEn: 'Metaphor & Expressive Style', subtitleAr: 'أضف عمقاً وجمالاً لتعبيرك دون تكلّف', subtitleEn: 'Enrich expression with idiomatic imagery' },
    { cefr: 'C1', titleAr: 'الإقناع الاستراتيجي والقيادة', titleEn: 'Strategic Persuasion & Leadership', subtitleAr: 'حفّز الفرق وقد القرارات بلغة واثقة', subtitleEn: 'Align stakeholders with calm executive clarity' },
    { cefr: 'C1', titleAr: 'إدارة الأزمات والتواصل الحاسم', titleEn: 'Crisis & High-Stakes Communication', subtitleAr: 'تحدث بدقة وهدوء تحت الضغط', subtitleEn: 'Communicate clearly and calmly under pressure' },
    { cefr: 'C1', titleAr: 'الوضوح التعاقدي والإجرائي', titleEn: 'Formal & Procedural Precision', subtitleAr: 'افهم الصياغات الدقيقة وتجنب الغموض', subtitleEn: 'Eliminate ambiguity in formal agreements' },
    { cefr: 'C1', titleAr: 'التأمل الفكري والأسئلة العميقة', titleEn: 'Deep Inquiry & Reflection', subtitleAr: 'عبّر عن أفكار فلسفية وإنسانية بسلاسة', subtitleEn: 'Discuss complex ideas with natural depth' },
    { cefr: 'C1', titleAr: 'فن الإلقاء والخطابة', titleEn: 'Public Speaking & Rhetoric', subtitleAr: 'اجذب انتباه المستمعين بإيقاع لغوي قوي', subtitleEn: 'Deliver memorable talks with rhetorical rhythm' },
    { cefr: 'C1', titleAr: 'تبسيط المصطلحات المتخصصة', titleEn: 'Translating Expert Jargon', subtitleAr: 'اشرح المفاهيم المعقدة لغير المتخصصين ببساطة', subtitleEn: 'Make specialist topics accessible to any audience' },
    { cefr: 'C1+', titleAr: 'البراغماتية والمعاني الضمنية', titleEn: 'Pragmatics & Implied Meaning', subtitleAr: 'افهم الإشارات الدقيقة والاختيارات اللفظية', subtitleEn: 'Master pragmatic subtlety and unspoken cues' },
    { cefr: 'C1+', titleAr: 'التحرير الدقيق وصقل الصياغة', titleEn: 'Precision Editing & Conciseness', subtitleAr: 'حسّن الجمل بإزالة الحشو ورفع القوة التعبيرية', subtitleEn: 'Tighten prose for maximum clarity and impact' },
    { cefr: 'C1+', titleAr: 'الفهم السريع للحديث الطبيعي', titleEn: 'Native-Speed Comprehension', subtitleAr: 'واكب الحديث الطبيعي السريع دون ترجمة ذهنية', subtitleEn: 'Process rapid authentic speech directly' },
    { cefr: 'C1+', titleAr: 'تتويج القمة والأسطورة C1', titleEn: 'C1 Grand Mastery Capstone', subtitleAr: 'فكّر مباشرة باللغة الهدف بطلاقة وثقة تامة', subtitleEn: 'Think directly in your target language with full mastery' },
  ],
};

// Curated Turkish A1-C1 real graded seeds to pair with turkishCurriculum.ts & ARAB_TOP_5_LEXICON
const TURKISH_GRADED_SEEDS: readonly GradedSeedItem[] = [
  // A1
  { band: 'a1', target: 'Merhaba, benim adım Ömer.', ar: 'مرحباً، اسمي عمر.', en: 'Hello, my name is Omar.', phonetic: 'مَرحَبا، بِنيم أدِم أومَر', literalTrap: 'Merhaba isim benim Ömer', tipAr: 'لاحقة الملكية -ım تلتصق بآخر الاسم (adım).', tipEn: 'Possessive suffix -ım attaches to the noun (adım).' },
  { band: 'a1', target: 'Mısır’dan geliyorum ve Türkçe öğreniyorum.', ar: 'أنا من مصر وأتعلم التركية.', en: 'I come from Egypt and I am learning Turkish.', phonetic: 'مِصِر-دان جِليوروم ڤِه توركتشِه أورِنيوروم', literalTrap: 'Ben geliyorum Mısır öğreniyorum', tipAr: 'لاحقة -dan تعني «من» والفعل يأتي في آخر الجملة.', tipEn: '-dan means "from" and the verb sits at the end.' },
  { band: 'a1', target: 'Bir çay ve bir su alabilir miyim?', ar: 'هل يمكنني أخذ شاي وماء؟', en: 'May I have a tea and a water?', phonetic: 'بير تشاي ڤِه بير سو ألابيلير مييم؟', literalTrap: 'Ben almak çay su', tipAr: 'صيغة alabilir miyim مهذبة جداً للطلب في المقهى.', tipEn: 'alabilir miyim is the warm polite way to order.' },
  { band: 'a1', target: 'Bu ekmek çok taze ve lezzetli.', ar: 'هذا الخبز طازج ولذيذ جداً.', en: 'This bread is very fresh and delicious.', phonetic: 'بو إكمِك تشوك تازِه ڤِه لِزِّتلي', literalTrap: 'Ekmek bu taze çok', tipAr: 'اسم الإشارة bu والظرف çok يسبقان الصفة.', tipEn: 'Demonstrative bu and intensifier çok precede the adjective.' },
  { band: 'a1', target: 'Saat kaçta buluşuyoruz?', ar: 'في أي ساعة نلتقي؟', en: 'What time are we meeting?', phonetic: 'ساعات كاتشتا بولوشويوروز؟', literalTrap: 'Ne zaman buluşuyoruz saat?', tipAr: 'كلمة kaçta تعني «في أي ساعة» بلاحقة التواجد -ta.', tipEn: 'kaçta means "at what time".' },
  { band: 'a1', target: 'Evim denize çok yakın.', ar: 'بيتي قريب جداً من البحر.', en: 'My home is very close to the sea.', phonetic: 'إڤيم دِنيزِه تشوك ياكِن', literalTrap: 'Benim ev yakın deniz', tipAr: 'الصفة yakın تأخذ لاحقة التوجه -e مع الاسم (denize).', tipEn: 'yakın pairs with the dative suffix -e (denize).' },
  { band: 'a1', target: 'Bugün hava güneşli ve ılık.', ar: 'الطقس اليوم مشمس ودافئ.', en: 'Today the weather is sunny and mild.', phonetic: 'بوجون هاڤا جونِشلي ڤِه إيلِك', literalTrap: 'Hava bugün sıcak güneş', tipAr: 'الظرف الزماني bugün يأتي عادة في بداية الجملة.', tipEn: 'Time adverbs like bugün naturally open the sentence.' },
  { band: 'a1', target: 'Afedersiniz, metro istasyonu nerede?', ar: 'عفواً، أين محطة المترو؟', en: 'Excuse me, where is the metro station?', phonetic: 'أفِدِرسينيز، مِترو إستاسيونو نِرِدِه؟', literalTrap: 'Nerede istasyon metro?', tipAr: 'في المضاف والمضاف إليه نضيف -u لنهاية istasyonu.', tipEn: 'Compound nouns take the third-person suffix -u (istasyonu).' },
  { band: 'a1', target: 'Her sabah saat yedide uyanıyorum.', ar: 'أستيقظ كل صباح في السابعة.', en: 'I wake up at seven every morning.', phonetic: 'هَر صباح ساعات يِديدِه أويانييوروم', literalTrap: 'Ben uyanıyorum yedi sabah', tipAr: 'الزمن يسبق الفعل، والفعل uyanıyorum في النهاية.', tipEn: 'Time expressions precede the final verb.' },
  { band: 'a1', target: 'Bu gömleğin başka rengi var mı?', ar: 'هل يوجد لون آخر من هذا القميص؟', en: 'Does this shirt come in another color?', phonetic: 'بو جوملِئين باشكا رِنجي ڤار مِ؟', literalTrap: 'Var başka renk gömlek?', tipAr: 'السؤال عن الوجود ينتهي دائماً بـ var mı؟', tipEn: 'Existence questions close with var mı?' },
  { band: 'a1', target: 'Lütfen biraz daha yavaş konuşur musunuz?', ar: 'من فضلك هل يمكنك التحدث أبطأ قليلاً؟', en: 'Could you please speak a little slower?', phonetic: 'لوتفِن بيراز داها ياڤاش كونوشور موسونوز؟', literalTrap: 'Konuş yavaş lütfen', tipAr: 'صيغة -r musunuz طلب مهذب جداً بالتركية.', tipEn: 'Aorist + musunuz makes requests warm and respectful.' },
  { band: 'a1', target: 'Ailemle hafta sonu kahvaltı yapıyoruz.', ar: 'نتناول الإفطار مع عائلتي في عطلة الأسبوع.', en: 'We have breakfast with my family on the weekend.', phonetic: 'أيلِملِه هافتا سونو كاهڤالتِ يابييوروز', literalTrap: 'Biz yapıyoruz kahvaltı ile ailem', tipAr: 'لاحقة -le بمعنى «مع» تلتصق بالاسم مباشرة (ailemle).', tipEn: '-le ("with") attaches directly to ailem.' },
  // A2
  { band: 'a2', target: 'Dün Türkçe çalıştım ve yeni kelimeler öğrendim.', ar: 'أمس ذاكرت التركية وتعلمت كلمات جديدة.', en: 'Yesterday I studied Turkish and learned new words.', phonetic: 'دون توركتشِه تشالِشتِم ڤِه يِني كِليمِلَر أورِنديم', literalTrap: 'Dün çalıştım ben Türkçe', tipAr: 'الماضي الشهودي يأخذ -dı/-ti حسب التوافق الصوتي.', tipEn: 'Past tense -dı/-ti harmonizes with the preceding vowel and consonant.' },
  { band: 'a2', target: 'Arkadaşımla sahilde uzun bir yürüyüş yaptık.', ar: 'مشينا مع صديقي نزهة طويلة على الكورنيش.', en: 'We took a long walk along the shore with my friend.', phonetic: 'أركاداشِملا ساهيلدِه أوزون بير يورويوش يابتِك', literalTrap: 'Biz yaptık yürüyüş sahil', tipAr: 'لاحقة -de تحدد المكان (sahilde = على الساحل).', tipEn: 'Locative -de marks where the action happens (sahilde).' },
  { band: 'a2', target: 'Otel rezervasyonumu onaylamak istiyorum.', ar: 'أريد تأكيد حجز الفندق الخاص بي.', en: 'I would like to confirm my hotel reservation.', phonetic: 'أوتِل رِزِرڤاسيونومو أونايلاماك إستييوروم', literalTrap: 'İstiyorum onaylamak otel', tipAr: 'المصدر onaylamak يسبق istiyorum مباشرة.', tipEn: 'The infinitive onaylamak precedes istiyorum.' },
  { band: 'a2', target: 'Uçağım saat üçte kalkıyor, kapı nerede?', ar: 'طائرتي تقلع الساعة الثالثة، أين البوابة؟', en: 'My flight departs at three, where is the gate?', phonetic: 'أوتشاغِم ساعات أوتشتِه كالكِيور، كابِ نِرِدِه؟', literalTrap: 'Benim uçak kalkıyor üç', tipAr: 'ينقلب حرف k إلى ğ قبل اللواحق الصوتية (uçak -> uçağım).', tipEn: 'Final k softens to ğ before vowel suffixes (uçağım).' },
  { band: 'a2', target: 'Bu çanta diğerinden daha hafif ve kullanışlı.', ar: 'هذه الحقيبة أخف وأكثر عملية من الأخرى.', en: 'This bag is lighter and more practical than the other one.', phonetic: 'بو تشانتا ديئِريندَن داها هافيف ڤِه كولانِشلِ', literalTrap: 'Bu çanta daha hafif diğer', tipAr: 'للمقارنة نضيف -den للمقارن به ثم daha قبل الصفة.', tipEn: 'Add -den to the compared noun followed by daha + adjective.' },
  { band: 'a2', target: 'Haftaya yeni bir kursa başlamayı planlıyorum.', ar: 'أخطط لبدء دورة جديدة الأسبوع القادم.', en: 'I plan to start a new course next week.', phonetic: 'هافتايا يِني بير كورسا باشلامايِ بِلانلِيوروم', literalTrap: 'Planlıyorum başlamak kurs', tipAr: 'فعل planlamak يأخذ المفعول المصدري بلاحقة -mayı.', tipEn: 'planlamak takes a nominalized infinitive with -mayı.' },
  { band: 'a2', target: 'Başım ağrıyor, yakınlarda bir eczane var mı?', ar: 'أشعر بصداع، هل توجد صيدلية قريبة؟', en: 'I have a headache, is there a pharmacy nearby?', phonetic: 'باشِم أغرِيور، ياكِنلاردا بير إجزانِه ڤار مِ؟', literalTrap: 'Var baş ağrı eczane', tipAr: 'عبارة başım ağrıyor تعني حرفياً «رأسي يؤلمني».', tipEn: 'Turkish expresses aches with possessed body part + ağrıyor.' },
  { band: 'a2', target: 'Kartla ödeyebilir miyim yoksa nakit mi gerekiyor?', ar: 'هل يمكنني الدفع بالبطاقة أم يلزم نقداً؟', en: 'Can I pay by card or is cash required?', phonetic: 'كارتلا أودِيِبيليلر مييم يوكسا ناكيت مي جِرِكييور؟', literalTrap: 'Ödemek kart veya nakit?', tipAr: 'أداة yoksa مثالية للاختيار بين بديلين في السؤال.', tipEn: 'yoksa naturally contrasts two alternatives in a question.' },
  { band: 'a2', target: 'Trende cüzdanımı unutmuşum, kime başvurmalıyım?', ar: 'يبدو أنني نسيت محفظتي في القطار، لمن أتقدم؟', en: 'I must have left my wallet on the train, who should I contact?', phonetic: 'تِرِندِه جوزدانِمِ أونوتموشوم، كيمِه باشڤورمالِيِم؟', literalTrap: 'Ben unuttum cüzdan tren', tipAr: 'لاحقة -muş تعبر عن حدث اكتشفته للتو.', tipEn: '-muş expresses something you just realized happened.' },
  { band: 'a2', target: 'Bence önce dinlenmelisin, sonra tekrar dene.', ar: 'في رأيي ينبغي أن ترتاح أولاً ثم تحاول مجدداً.', en: 'In my opinion you should rest first, then try again.', phonetic: 'بِنجِه أونجِه دينلَنمِليسين، سونرا تِكرار دِنِه', literalTrap: 'Benim fikir sen dinlen', tipAr: 'لاحقة -meli تعبّر عن النصيحة الودودة «ينبغي أن».', tipEn: '-malı/-meli gives warm practical advice ("should").' },
  // B1
  { band: 'b1', target: 'Akıcı konuşmak için her gün düzenli pratik yapıyorum.', ar: 'أتدرب بانتظام كل يوم لكي أتحدث بطلاقة.', en: 'I practice regularly every day in order to speak fluently.', phonetic: 'أكِجِ كونوشماك إيتشين هَر جون دوزِنلي براتيك يابييوروم', literalTrap: 'İçin konuşmak pratik yapıyorum', tipAr: 'تأتي için بعد المصدر مباشرة لتحديد الغاية.', tipEn: 'Place için right after the infinitive to express purpose.' },
  { band: 'b1', target: 'İki yıldır İskenderiye’de yaşıyorum ve burayı çok seviyorum.', ar: 'أعيش في الإسكندرية منذ سنتين وأحب هذا المكان كثيراً.', en: 'I have been living in Alexandria for two years and love it here.', phonetic: 'إيكي يِلدِر إسكَندَريِدِه ياشِيوروم ڤِه بورايِ تشوك سِڤييوروم', literalTrap: 'Yaşıyorum için iki yıl', tipAr: 'لاحقة -dır بعد المدة الزمنية تعبر عن الاستمرار حتى الآن.', tipEn: '-dır after a duration pairs with -iyor for ongoing time.' },
  { band: 'b1', target: 'Yağmur yağmasına rağmen yürüyüşe çıktık.', ar: 'رغم هطول المطر، خرجنا للتمشية.', en: 'Despite the rain, we went out for a walk.', phonetic: 'ياغمور ياغماسِنا راغمِن يورويوشِه تشِكتِك', literalTrap: 'Rağmen yağmur biz çıktık', tipAr: 'أداة rağmen تأتي بعد الاسم المصدري المزود بـ -na.', tipEn: 'rağmen follows a dative nominalized clause (-masına).' },
  { band: 'b1', target: 'Bu yöntemin gerçekten çok etkili olduğunu düşünüyorum.', ar: 'أعتقد أن هذه الطريقة فعالة جداً حقاً.', en: 'I think that this method is genuinely very effective.', phonetic: 'بو يونتِمين جَرتشِكتَن تشوك إتكيلي أولدوغونو دوشونويوروم', literalTrap: 'Düşünüyorum bu yöntem etkili', tipAr: 'صيغة -dığını/-duğunu تربط الجملة التابعة بالفعل الرئيسي.', tipEn: 'Turkish uses participle -dığını instead of a "that" clause.' },
  { band: 'b1', target: 'Başlamadan önce hedeflerimizi netleştirelim.', ar: 'قبل أن نبدأ، لنوضح أهدافنا جيداً.', en: 'Before starting, let us clarify our goals.', phonetic: 'باشلامادان أونجِه هَدِفلَريميزي نِتلَشتيرِليم', literalTrap: 'Önce başlamak netleştirelim', tipAr: 'صيغة -madan önce تعني «قبل أن».', tipEn: '-madan/-meden önce translates cleanly as "before doing".' },
  { band: 'b1', target: 'Daha önce İstanbul’da vapura bindin mi?', ar: 'هل ركبت العبارة في إسطنبول من قبل؟', en: 'Have you ever ridden the ferry in Istanbul before?', phonetic: 'داها أونجِه إستانبولدا ڤابورا بيندين مي؟', literalTrap: 'Sen bindin vapur önce?', tipAr: 'عبارة daha önce مع الماضي تسأل عن التجارب الحياتية.', tipEn: 'daha önce + past tense asks about life experience.' },
  { band: 'b1', target: 'Siparişim yanlış geldi, rica etsem değiştirebilir misiniz?', ar: 'طلبي وصل خطأ، هل يمكنك تغييره من فضلك؟', en: 'My order arrived wrong, could you please replace it?', phonetic: 'سيباريشيم يانلِش جَلدي، ريجا إتسَم دِئشتيرِبيليلر ميسينيز؟', literalTrap: 'Sipariş yanlış değiştir lütfen', tipAr: 'عبارة rica etsem تضيف لباقة فورية عند تقديم شكوى.', tipEn: 'rica etsem softens a complaint into polished Turkish.' },
  { band: 'b1', target: 'Proje planını ekiple paylaştım ki herkes hazır olsun.', ar: 'شاركت خطة المشروع مع الفريق لكي يكون الجميع مستعداً.', en: 'I shared the project plan with the team so everyone is ready.', phonetic: 'بروجِه بِلانِنِ إكيبلِه بايلاشتِم كي هَركَس هازِر أولسون', literalTrap: 'Paylaştım plan herkes hazır', tipAr: 'أداة ki متبوعة بصيغة الأمر الغائب olsun تعبر عن الغاية.', tipEn: 'ki + optative/imperative expresses clear intent.' },
  { band: 'b1', target: 'Yanlış anlaşılmasın, sadece zaman kazanmak istiyorum.', ar: 'لا تفهمني خطأ، أريد فقط توفير الوقت.', en: 'Do not get me wrong, I only want to save time.', phonetic: 'يانلِش أنلاشِلماسِن، سادِجِه زامان كازانماك إستييوروم', literalTrap: 'Anlama yanlış ben zaman', tipAr: 'تعبير yanlış anlaşılmasın طبيعي جداً لتوضيح النية.', tipEn: 'yanlış anlaşılmasın is the idiomatic way to clarify intent.' },
  { band: 'b1', target: 'Bu kitabı bitirdikten sonra mutlaka sana ödünç vereceğim.', ar: 'بعد أن أنهي هذا الكتاب سأعيرك إياه بالتأكيد.', en: 'After I finish this book, I will definitely lend it to you.', phonetic: 'بو كيتابِ بيتيرديكتَن سونرا موتلاكا سانا أودونتش ڤِرِجِئيم', literalTrap: 'Sonra bitirmek kitap vereceğim', tipAr: 'صيغة -dikten sonra تعني «بعد أن».', tipEn: '-dikten sonra expresses "after doing something".' },
  // B2
  { band: 'b2', target: 'Daha fazla zamanım olsaydı, daha çok araştırma yapardım.', ar: 'لو كان لدي وقت أكثر، لأجريت أبحاثاً أكثر.', en: 'If I had more time, I would do more research.', phonetic: 'داها فازلا زامانِم أولسايدِ، داها تشوك أراشتِرما ياباردِم', literalTrap: 'Eğer zamanım var yapardım', tipAr: 'الشرط الافتراضي يجمع بين -saydı ولاحقة -rdım.', tipEn: 'Hypothetical conditionals pair -saydı with aorist past -rdım.' },
  { band: 'b2', target: 'Bence düzenli çalışma, kısa süreli hızdan çok daha önemlidir.', ar: 'في رأيي، الاستمرارية أهم بكثير من السرعة المؤقتة.', en: 'In my view, steady practice is far more important than short-term speed.', phonetic: 'بِنجِه دوزِنلي تشالِشما، كِسا سورِلي هِزدان تشوك داها أونَمليدير', literalTrap: 'Benim fikir çalışma hızlı önemli', tipAr: 'لاحقة -dan تقارن بين طرفين وتدعمها daha önemlidir.', tipEn: 'Combine -dan with çok daha for strong B2 comparisons.' },
  { band: 'b2', target: 'Bir yandan sade kalıyor, diğer yandan derinlik sunuyor.', ar: 'من ناحية يظل بسيطاً، ومن ناحية أخرى يقدم عمقاً.', en: 'On one hand it stays simple; on the other it offers depth.', phonetic: 'بير ياندان سادِه كالِيور، ديئَر ياندان دِرينليك سونويور', literalTrap: 'Bir taraf sade diğer derinlik', tipAr: 'استخدم Bir yandan ... diğer yandan للنقاش المتوازن.', tipEn: 'Pair Bir yandan ... diğer yandan for balanced debate.' },
  { band: 'b2', target: 'Açıkçası bu yaklaşımı biraz geliştirirsek çok daha verimli olur.', ar: 'بصراحة، لو طورنا هذا الأسلوب قليلاً سيصبح أكثر كفاءة.', en: 'Honestly, if we refine this approach a bit, it will be far more effective.', phonetic: 'أتشكجاسِ بو ياكلاشِمِ بيراز جِليشتيريرسَك تشوك داها ڤِريملي أولور', literalTrap: 'Açıkça bu yaklaşım verimli', tipAr: 'Açıkçası تلطّف النقد البناء بأسلوب مهني طبيعي.', tipEn: 'Açıkçası ("honestly") softens constructive workplace feedback.' },
  { band: 'b2', target: 'Sonuçlar son üç ayda belirgin bir ilerleme gösteriyor.', ar: 'تُظهر النتائج تقدماً واضحاً خلال الأشهر الثلاثة الأخيرة.', en: 'The results show clear progress over the last three months.', phonetic: 'سونوتشلار سون أوتش أيدا بِليرجين بير إيلَرلَمِه جوستَرييور', literalTrap: 'Sonuçlar gösteriyor ilerleme', tipAr: 'يبقى المفعول به belirgin bir ilerleme قبل الفعل مباشرة.', tipEn: 'Keep the direct object immediately before the final verb.' },
  { band: 'b2', target: 'Hızlı ve anlaşılır bir arayüz tasarlamalıyız.', ar: 'ينبغي أن نصمم واجهة سريعة وواضحة.', en: 'We should design a fast and intuitive interface.', phonetic: 'هِزلِ ڤِه أنلاشِلِر بير أرايوز تاسارلامالِيِز', literalTrap: 'Biz tasarlamalıyız hızlı arayüz', tipAr: 'لاحقة الوجوب -malıyız تعبر عن مسؤولية الفريق.', tipEn: '-malıyız conveys shared team responsibility ("we should").' },
  { band: 'b2', target: 'Proje, tüm ekibin çabasıyla zamanında tamamlandı.', ar: 'تم إنجاز المشروع في موعده بجهود الفريق بأكمله.', en: 'The project was completed on time through the entire team’s effort.', phonetic: 'بروجِه، توم إكيبين تشاباسِيلا زامانِندا تاماملاندِ', literalTrap: 'Proje tamamladı ekip ile', tipAr: 'المبني للمجهول يضيف -n- قبل لاحقة الماضي (tamamlandı).', tipEn: 'Passive stems insert -n-/-l- before the tense suffix.' },
  { band: 'b2', target: 'Maliyeti düşürmek adına yerel çözümlere odaklandık.', ar: 'بهدف خفض التكلفة، ركزنا على الحلول المحلية.', en: 'In order to lower costs, we focused on local solutions.', phonetic: 'ماليِتي دوشورمَك أدِنا يِرَل تشوزوملَرِه أوداكلاندِك', literalTrap: 'İçin maliyet yerel odaklandık', tipAr: 'تعبير ... adına أسلوب مهني رفيع بمعنى «بهدف».', tipEn: 'Infinitive + adına is an elevated formal way to state purpose.' },
  { band: 'b2', target: 'Her iki tarafın da kabul edebileceği ortak bir nokta bulalım.', ar: 'لنجد نقطة مشتركة يقبلها الطرفان.', en: 'Let us find common ground that both sides can accept.', phonetic: 'هَر إيكي تارافِن دا كابول إيدِبيليجِئي أورتاك بير نوكتا بولالِم', literalTrap: 'Bulalım ortak nokta iki taraf', tipAr: 'صيغة kabul edebileceği جملة وصفية تسبق الاسم.', tipEn: 'Relative clauses in Turkish precede the noun they modify.' },
  { band: 'b2', target: 'Verilere bakıldığında bu eğilimin devam edeceği görülüyor.', ar: 'بالنظر إلى البيانات، يبدو أن هذا الاتجاه سيستمر.', en: 'Looking at the data, it appears this trend will continue.', phonetic: 'ڤِريلَرِه باكِلدِغِندا بو إئيليمين دِڤام إيدِجِئي جورولويور', literalTrap: 'Bakınca veriler devam edecek', tipAr: 'صيغة bakıldığında تعبير تحليلي ممتاز للتقارير.', tipEn: 'bakıldığında ("when looking at") elevates analytical writing.' },
  // C1
  { band: 'c1', target: 'Özetle, sadelik kalıcı ve sürdürülebilir öğrenmenin anahtarıdır.', ar: 'باختصار، البساطة هي مفتاح التعلم الدائم والمستدام.', en: 'In summary, simplicity is the key to lasting and sustainable learning.', phonetic: 'أوزَتلِه، سادِليك كالِجِ ڤِه سوردورولِبيليلر أورَنمَنين أناهتارِدِر', literalTrap: 'Özetle sadelik anahtar öğrenme', tipAr: 'سلسلة الإضافة öğrenmenin anahtarı تنتهي بلاحقة التقرير -dır.', tipEn: 'Genitive-possessive chains + -dır convey authoritative C1 tone.' },
  { band: 'c1', target: 'Sadece hızlı değil, aynı zamanda tamamen çevrimdışı çalışıyor.', ar: 'ليس سريعاً فحسب، بل يعمل بدون إنترنت بالكامل أيضاً.', en: 'Not only is it fast, it also works completely offline.', phonetic: 'سادِجِه هِزلِ دِئيل، أينِ زاماندا تامامَن تشِڤريمدِشِ تشالِشيور', literalTrap: 'Sadece hızlı ama çevrimdışı', tipAr: 'الرابط المتقدم Sadece ... değil, aynı zamanda ... يقابل Not only... but also.', tipEn: 'Use Sadece ... değil, aynı zamanda ... for C1 rhetorical emphasis.' },
  { band: 'c1', target: 'Dolayısıyla öğrenciler her gün somut bir özgüven kazanıyor.', ar: 'وبالتالي يكتسب المتعلمون كل يوم ثقة ملموسة.', en: 'Consequently, learners build tangible confidence every day.', phonetic: 'دولايِسِيلا أورَنجيلَر هَر جون سوموت بير أوزجوڤَن كازانِيور', literalTrap: 'Dolayısıyla kazanıyor özgüven', tipAr: 'Dolayısıyla رابط منطقي رسمي يوضح النتيجة الحتمية.', tipEn: 'Dolayısıyla introduces formal conclusions smoothly.' },
  { band: 'c1', target: 'Eleştirel düşünce olmadan teknolojiye aşırı bağımlılık üretkenliği zayıflatır.', ar: 'الاعتماد المفرط على التقنية دون تفكير نقدي يضعف الإنتاجية.', en: 'Over-reliance on technology without critical thinking weakens productivity.', phonetic: 'إلَشتيرَل دوشونجِه أولمادان تِكنولوجييِه أشِرِ باغِملِلِك أورَتكَنليئي زايِفلاتِر', literalTrap: 'Teknoloji bağımlılık zayıflatır', tipAr: 'المضارع الواسع zayıflatır يُستخدم للحقائق العلمية والمبادئ.', tipEn: 'The aorist tense (zayıflatır) states general academic principles.' },
  { band: 'c1', target: 'Ekonomik açıdan bakıldığında açık eğitim en yüksek toplumsal getiriyi sağlar.', ar: 'من منظور اقتصادي، يحقق التعليم المفتوح أعلى عائد مجتمعي.', en: 'From an economic standpoint, open education yields the highest social return.', phonetic: 'إكونوميك أتشِدان باكِلدِغِندا أتشِك إئيتيم أن يوكسَك توبلومسال جِتيرييي ساغلار', literalTrap: 'Ekonomi açıdan eğitim sağlar', tipAr: 'عبارة ... açıdan bakıldığında ركيزة في الخطاب الأكاديمي C1.', tipEn: 'açıdan bakıldığında frames an analytical viewpoint cleanly.' },
  { band: 'c1', target: 'Bu sorunu daha erken fark etseydik, haftalarca süren emeği kurtarırdık.', ar: 'لو كنا اكتشفنا هذه المشكلة مبكراً، لوفرنا أسابيع من الجهد.', en: 'Had we spotted this issue earlier, we would have saved weeks of effort.', phonetic: 'بو سورونو داها أركَن فارك إتسَيديك، هافتالارجا سورَن إمِئي كورتارِردِك', literalTrap: 'Eğer fark ettik kurtardık', tipAr: 'الشرط الماضي المستحيل يجمع بين -seydik و -rdık.', tipEn: 'Counterfactual past conditionals pair -seydik with -rdık.' },
  { band: 'c1', target: 'Koşullar ne olursa olsun, gerçek ustalık doğrudan hedef dilde düşünmekle başlar.', ar: 'مهما كانت الظروف، يبدأ الإتقان الحقيقي بالتفكير مباشرة باللغة الهدف.', en: 'Regardless of circumstances, true mastery begins by thinking directly in the target language.', phonetic: 'كوشوللار نِه أولورسا أولسون، جَرتشَك أوستالِك دوغرودان هَدَف ديلدِه دوشونمَكلِه باشلار', literalTrap: 'Ne olursa ustalık başlar', tipAr: 'تركيب ne olursa olsun يمنح الخطاب قوة بلاغية عالية.', tipEn: 'ne olursa olsun ("no matter what") anchors C1 rhetoric.' },
  { band: 'c1', target: 'Karşı görüşleri dikkate almak, önerimizi çok daha ikna edici hâle getirir.', ar: 'مراعاة الآراء المخالفة تجعل مقترحنا أكثر إقناعاً بكثير.', en: 'Taking counterarguments into account makes our proposal far more compelling.', phonetic: 'كارشِ جوروشلَري ديكاتِه ألماك، أونَريميزي تشوك داها إكنا إيديجي هالِه جِتيرير', literalTrap: 'Karşı görüşler yapar ikna', tipAr: 'تركيب ... hâle getirmek يعني «يجعل الشيء في حالة كذا».', tipEn: 'hâle getirmek is the high-register equivalent of "renders/makes".' },
  { band: 'c1', target: 'Kriz anlarında sakin ve şeffaf bir iletişim güveni korumanın temelidir.', ar: 'في لحظات الأزمات، التواصل الهادئ والشفاف أساس الحفاظ على الثقة.', en: 'In moments of crisis, calm and transparent communication is the foundation of trust.', phonetic: 'كريز أنلارِندا ساكين ڤِه شَفّاف بير إيلِتيشيم جوڤَني كوروما نِن تَمَليدير', literalTrap: 'Kriz anında iletişim temel', tipAr: 'الإضافة التسلسلية güveni korumanın temeli تعطي دقة تنفيذية عالية.', tipEn: 'Layered nominalizations give Turkish C1 executive crispness.' },
  { band: 'c1', target: 'Karmaşık kavramları sade bir dille aktarmak, derin anlayışın en net göstergesidir.', ar: 'نقل المفاهيم المعقدة بلغة بسيطة هو أوضح دليل على الفهم العميق.', en: 'Conveying complex concepts in plain language is the clearest sign of deep understanding.', phonetic: 'كارماشِك كاڤراملارِ سادِه بير ديللِه أكتارماك، دِرين أنلايِشِن أن نَت جوستَرجَسيدير', literalTrap: 'Basit dil göstermek anlayış', tipAr: 'استخدام المصدر aktarmak كفاعل يمنح الجملة رصانة أكاديمية.', tipEn: 'Using an infinitive phrase as subject creates formal C1 elegance.' },
];

// Clean normalization for deduplication inside a level
function normalizeTargetKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,!?;:¡¿"'()[\]«»—–،؛؟-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanSentence(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function isMultiWordSentence(text: string): boolean {
  return cleanSentence(text).split(/\s+/).filter(Boolean).length >= 2;
}

const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;

function buildPhoneticFallback(target: string, lang: SupportedCognitiveLang): string {
  const clean = cleanSentence(target);
  if (!clean) return '—';
  if (lang === 'ar') {
    const arMap: Record<string, string> = {
      ا: 'a', أ: 'a', إ: 'i', آ: 'aa', ب: 'b', ت: 't', ث: 'th', ج: 'g', ح: 'h', خ: 'kh',
      د: 'd', ذ: 'dh', ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's', ض: 'd', ط: 't', ظ: 'z',
      ع: 'a', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'w',
      ي: 'y', ى: 'a', ة: 'a', ء: "'", ئ: 'y', ؤ: 'w',
    };
    const out = clean
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .split('')
      .map((ch) => arMap[ch] ?? ch)
      .join('');
    return out.trim() || clean;
  }
  // Concise spoken-rhythm guide for Latin-script target phrases
  const words = clean.replace(/[.,!?;:¡¿]/g, '').split(/\s+/).filter(Boolean);
  return words.slice(0, 6).join(' · ') || clean;
}

function mapPhaseLevelToBand(levelLabel: string | undefined, phaseIdx: number, totalPhases: number): CefrBandKey {
  const raw = (levelLabel || '').toUpperCase();
  if (raw.includes('C1') || raw.includes('C2')) return 'c1';
  if (raw.includes('B2')) return 'b2';
  if (raw.includes('B1')) return 'b1';
  if (raw.includes('A2')) return 'a2';
  if (raw.includes('A0') || raw.includes('A1')) return 'a1';
  const ratio = totalPhases > 1 ? phaseIdx / (totalPhases - 1) : 0;
  if (ratio < 0.22) return 'a1';
  if (ratio < 0.45) return 'a2';
  if (ratio < 0.68) return 'b1';
  if (ratio < 0.86) return 'b2';
  return 'c1';
}

function mapLexiconCefrToBand(cefr?: string): CefrBandKey {
  switch ((cefr || '').toUpperCase()) {
    case 'A0':
    case 'A1':
    case 'A1+':
      return 'a1';
    case 'A2':
      return 'a2';
    case 'B1':
    case 'B1+':
      return 'b1';
    case 'B2':
      return 'b2';
    case 'C1':
    case 'C1+':
      return 'c1';
    default:
      return 'a1';
  }
}

function buildLiteralTrap(target: string, lang: SupportedCognitiveLang): string {
  const words = cleanSentence(target).replace(/[.,!?;:¡¿؟،]/g, '').split(/\s+/).filter(Boolean);
  if (words.length >= 3) {
    // Swap first two tokens to create a realistic word-order distractor trap
    return [words[1], words[0], ...words.slice(2)].join(' ');
  }
  if (words.length === 2) {
    return `${words[1]} ${words[0]}`;
  }
  return lang === 'ar' ? `${cleanSentence(target)} (ترتيب حرفي)` : `${cleanSentence(target)} (literal)`;
}

function harvestPhases(
  phases: readonly Phase[],
  lang: SupportedCognitiveLang,
  out: GradedSeedItem[],
  reverseArabicTarget = false
): void {
  const total = phases.length;
  phases.forEach((phase, pIdx) => {
    const band = mapPhaseLevelToBand(phase.level, pIdx, total);
    phase.lessons.forEach((lesson) => {
      const lessonTipAr =
        (lesson.transferConceptAr && ARABIC_CHAR_REGEX.test(lesson.transferConceptAr)
          ? lesson.transferConceptAr
          : '') ||
        'ركّز على المعنى وترتيب الجملة الطبيعي بدون ترجمة حرفية.';
      const lessonTipEn =
        lesson.transferConcept && !ARABIC_CHAR_REGEX.test(lesson.transferConcept)
          ? lesson.transferConcept
          : 'Focus on natural sentence structure rather than word-for-word translation.';

      lesson.exercises.forEach((ex) => {
        const rawTarget = reverseArabicTarget
          ? ex.arabicThought || ex.sourceThought || ''
          : ex.targetSentence || ex.englishTarget || '';
        const rawAr = reverseArabicTarget
          ? ex.arabicThought || rawTarget
          : ex.arabicThought || ex.sourceThought || '';
        const rawEn = reverseArabicTarget
          ? ex.englishTarget || ex.targetSentence || rawTarget
          : ex.sourceThought && !ARABIC_CHAR_REGEX.test(ex.sourceThought)
            ? ex.sourceThought
            : ex.englishTarget && lang === 'en'
              ? ex.englishTarget
              : rawTarget;

        const target = cleanSentence(rawTarget);
        const ar = cleanSentence(rawAr);
        const en = cleanSentence(rawEn);
        if (!target || !isMultiWordSentence(target)) return;
        if (!ar) return;

        const tipAr = cleanSentence(
          (ex.explanationAr && ARABIC_CHAR_REGEX.test(ex.explanationAr) ? ex.explanationAr : '') ||
            (ex.habitHintAr && ARABIC_CHAR_REGEX.test(ex.habitHintAr) ? ex.habitHintAr : '') ||
            (ex.habitHint && ARABIC_CHAR_REGEX.test(ex.habitHint) ? ex.habitHint : '') ||
            lessonTipAr
        );
        const tipEn = cleanSentence(
          (ex.explanationEn && !ARABIC_CHAR_REGEX.test(ex.explanationEn) ? ex.explanationEn : '') ||
            (ex.habitHint && !ARABIC_CHAR_REGEX.test(ex.habitHint) ? ex.habitHint : '') ||
            lessonTipEn
        );

        out.push({
          target,
          ar: reverseArabicTarget ? `${en} — ${ar}` : ar,
          en,
          phonetic: ex.romajiTarget || ex.furiganaTarget || undefined,
          literalTrap: buildLiteralTrap(target, lang),
          tipAr,
          tipEn,
          band,
          acceptedAnswers: ex.acceptableAlternatives?.filter(Boolean),
        });
      });
    });
  });
}

function harvestTravelAssets(lang: ScenarioLang, out: GradedSeedItem[]): void {
  // 1. Travel Sprint (21 days x 4 graded phrases = 84 authentic sentences per language)
  for (const day of TRAVEL_SPRINT_DAYS) {
    const band: CefrBandKey =
      day.day <= 5 ? 'a1' : day.day <= 11 ? 'a2' : day.day <= 16 ? 'b1' : day.day <= 19 ? 'b2' : 'c1';
    const phrases = day.phrases[lang] || [];
    for (const item of phrases) {
      const target = cleanSentence(item.target);
      if (!target || !isMultiWordSentence(target)) continue;
      out.push({
        target,
        ar: cleanSentence(item.promptAr),
        en: cleanSentence(item.promptEn),
        literalTrap: buildLiteralTrap(target, lang),
        tipAr: cleanSentence(item.tipAr),
        tipEn: cleanSentence(item.tipEn),
        band,
      });
    }
  }

  // 2. Travel Scenarios (rich real-world dialogues across airport, hotel, café, clinic, police, etc.)
  TRAVEL_SCENARIOS.forEach((scenario, sIdx) => {
    const band: CefrBandKey =
      sIdx < 2 ? 'a1' : sIdx < 5 ? 'a2' : sIdx < 8 ? 'b1' : sIdx < 10 ? 'b2' : 'c1';
    for (const turn of scenario.turns) {
      const strangerTarget = cleanSentence(turn.strangerLine[lang] || '');
      if (strangerTarget && isMultiWordSentence(strangerTarget)) {
        out.push({
          target: strangerTarget,
          ar: cleanSentence(turn.strangerMeaningAr),
          en: cleanSentence(turn.strangerMeaningEn),
          literalTrap: buildLiteralTrap(strangerTarget, lang),
          tipAr: `موقف واقعي (${scenario.titleAr}): استمع ورد بثقة.`,
          tipEn: `Real-life context (${scenario.titleEn}): listen and respond naturally.`,
          band,
        });
      }
      for (const choice of turn.choices) {
        const choiceTarget = cleanSentence(choice.text[lang] || '');
        if (!choiceTarget || !isMultiWordSentence(choiceTarget)) continue;
        const choiceBand: CefrBandKey =
          choice.tone === 'survival'
            ? band === 'c1'
              ? 'b2'
              : band
            : choice.tone === 'polite' && band === 'a1'
              ? 'a2'
              : band;
        out.push({
          target: choiceTarget,
          ar: cleanSentence(choice.meaningAr),
          en: cleanSentence(choice.meaningEn),
          literalTrap: buildLiteralTrap(choiceTarget, lang),
          tipAr: `أسلوب ${choice.tone === 'polite' ? 'مهذب' : choice.tone === 'natural' ? 'طبيعي' : 'مختصر'} في ${scenario.titleAr}.`,
          tipEn: `${choice.tone === 'polite' ? 'Polite' : choice.tone === 'natural' ? 'Natural' : 'Concise'} response for ${scenario.titleEn}.`,
          band: choiceBand,
        });
      }
    }
  });
}

function harvestB2C1Bank(lang: ScenarioLang, out: GradedSeedItem[]): void {
  for (const levelId of ['B2', 'C1'] as const) {
    const band: CefrBandKey = levelId === 'B2' ? 'b2' : 'c1';
    const items = getCuratedB2C1Exercises(lang, levelId, `synth-${lang}-${levelId}`, 6) || [];
    for (const ex of items) {
      const target = cleanSentence(ex.targetSentence);
      if (!target || !isMultiWordSentence(target)) continue;
      out.push({
        target,
        ar: cleanSentence(ex.promptAr),
        en: cleanSentence(ex.promptEn),
        literalTrap: buildLiteralTrap(target, lang),
        tipAr: cleanSentence(ex.explanationAr),
        tipEn: cleanSentence(ex.explanationEn),
        band,
        acceptedAnswers: ex.acceptableAlternatives?.filter(Boolean),
      });
    }
  }
}

function harvestDailyBridges(lang: SupportedCognitiveLang, out: GradedSeedItem[]): void {
  const list = DAILY_BRIDGES[lang] || [];
  list.forEach((b, idx) => {
    const target = cleanSentence(b.nativePhrase);
    if (!target || !isMultiWordSentence(target)) return;
    const band: CefrBandKey = idx % 3 === 0 ? 'b1' : idx % 3 === 1 ? 'b2' : 'a2';
    out.push({
      target,
      ar: cleanSentence(b.meaningAr),
      en: cleanSentence(b.meaningEn),
      phonetic: b.phoneticAr,
      literalTrap: cleanSentence(b.literalTrap || buildLiteralTrap(target, lang)),
      tipAr: cleanSentence(b.amrTipAr),
      tipEn: cleanSentence(b.amrTipEn),
      band,
    });
  });
}

function harvestCuratedLexicon(lang: SupportedCognitiveLang, out: GradedSeedItem[]): void {
  const items = ARAB_TOP_5_LEXICON.filter((entry) => entry.lang === lang);
  for (const entry of items) {
    const target = cleanSentence(entry.targetWord);
    if (!target) continue;
    // Keep sentence/multi-word phrases directly, or turn single high-frequency words into concise phrases
    const phraseTarget = isMultiWordSentence(target)
      ? target
      : lang === 'en'
        ? `I use ${target} every day.`
        : lang === 'de'
          ? `Ich kenne das Wort ${target}.`
          : lang === 'fr'
            ? `J'utilise le mot ${target}.`
            : lang === 'es'
              ? `Uso la palabra ${target} hoy.`
              : lang === 'tr'
                ? `Bugün ${target} kelimesini kullanıyorum.`
                : target;
    const phraseAr = isMultiWordSentence(target)
      ? entry.arabicMeaning
      : `أستخدم كلمة «${entry.arabicMeaning}» في جملة يومية.`;
    const phraseEn = isMultiWordSentence(target)
      ? target
      : `Daily expression using "${target}".`;
    out.push({
      target: phraseTarget,
      ar: cleanSentence(phraseAr),
      en: cleanSentence(phraseEn),
      phonetic: entry.arabicPhonetics,
      literalTrap: buildLiteralTrap(phraseTarget, lang),
      tipAr: cleanSentence(entry.thinkingTipAr.replace(/^💡\s*/, '')),
      tipEn: `Key ${entry.cefr} expression: ${target}.`,
      band: mapLexiconCefrToBand(entry.cefr),
    });
  }
}

function harvestGermanProgressionAssets(out: GradedSeedItem[]): void {
  for (const lvl of GERMAN_PROGRESSION_LEVELS) {
    const band = mapLexiconCefrToBand(lvl.cefr);
    for (const card of lvl.cards) {
      const target = cleanSentence(card.exampleDe || card.backDe);
      if (!target || !isMultiWordSentence(target)) continue;
      out.push({
        target,
        ar: cleanSentence(card.exampleAr || card.frontAr),
        en: cleanSentence(card.englishCognate ? `${card.backDe} (${card.englishCognate})` : card.backDe),
        phonetic: card.arabicPhonetic,
        literalTrap: buildLiteralTrap(target, 'de'),
        tipAr: cleanSentence(card.thinkingHintAr || lvl.descriptionAr),
        tipEn: cleanSentence(lvl.subtitleEn),
        band,
      });
    }
    for (const builder of lvl.sentenceBuilders) {
      const target = cleanSentence(builder.correctTokens.join(' '));
      if (!target || !isMultiWordSentence(target)) continue;
      const firstHint = builder.cognitiveCoachHints
        ? Object.values(builder.cognitiveCoachHints)[0]
        : undefined;
      out.push({
        target,
        ar: cleanSentence(builder.promptAr),
        en: cleanSentence(lvl.subtitleEn),
        literalTrap: buildLiteralTrap(target, 'de'),
        tipAr: cleanSentence(firstHint || lvl.descriptionAr),
        tipEn: cleanSentence(lvl.subtitleEn),
        band,
      });
    }
  }

  for (const lex of GERMAN_BRIDGE_LEXICON) {
    const target = cleanSentence(lex.exampleDe);
    if (!target || !isMultiWordSentence(target)) continue;
    const band: CefrBandKey =
      lex.levelRef <= 3 ? 'a1' : lex.levelRef <= 5 ? 'a2' : lex.levelRef <= 7 ? 'b1' : lex.levelRef <= 8 ? 'b2' : 'c1';
    out.push({
      target,
      ar: cleanSentence(lex.exampleAr || lex.ar),
      en: cleanSentence(lex.englishCognate ? `${lex.de} (${lex.englishCognate})` : lex.de),
      phonetic: lex.phoneticAr,
      literalTrap: buildLiteralTrap(target, 'de'),
      tipAr: cleanSentence(lex.egyptianMeaning ? `${lex.de}: ${lex.egyptianMeaning}` : lex.ar),
      tipEn: cleanSentence(lex.englishCognate ? `Cognate: ${lex.englishCognate}` : lex.de),
      band,
    });
  }
}

function harvestRuntimeDictionaryBonus(lang: SupportedCognitiveLang, out: GradedSeedItem[]): void {
  const entries = getTargetDictionary(lang);
  if (!entries || entries.length === 0) return;
  let harvested = 0;
  for (const entry of entries) {
    if (harvested >= 40) break;
    const exTarget = cleanSentence(entry.exampleTarget || '');
    const exSource = cleanSentence(entry.exampleSource || entry.arabicTranslation || entry.translation || '');
    if (!exTarget || !isMultiWordSentence(exTarget) || !exSource) continue;
    out.push({
      target: exTarget,
      ar: ARABIC_CHAR_REGEX.test(exSource) ? exSource : `${exSource} (${entry.word})`,
      en: cleanSentence(entry.englishTranslation || exSource),
      phonetic: entry.phonetic || entry.phoneticAr,
      literalTrap: buildLiteralTrap(exTarget, lang),
      tipAr: cleanSentence(entry.cognitiveHint || `مفردة مهمة: ${entry.word}`),
      tipEn: cleanSentence(`Practice "${entry.word}" in natural context.`),
      band: mapLexiconCefrToBand(entry.cefrLevel),
    });
    harvested += 1;
  }
}

const seedPoolCache = new Map<SupportedCognitiveLang, Record<CefrBandKey, GradedSeedItem[]>>();

function getGradedSeedPoolsForLang(lang: SupportedCognitiveLang): Record<CefrBandKey, GradedSeedItem[]> {
  const cached = seedPoolCache.get(lang);
  if (cached) return cached;

  const raw: GradedSeedItem[] = [];

  if (lang === 'en') {
    harvestPhases(PHASES_DATA, 'en', raw, false);
    harvestB2C1Bank('en', raw);
    harvestTravelAssets('en', raw);
    harvestDailyBridges('en', raw);
    harvestCuratedLexicon('en', raw);
  } else if (lang === 'ar') {
    harvestPhases(PHASES_DATA, 'ar', raw, true);
    harvestB2C1Bank('ar', raw);
    harvestTravelAssets('ar', raw);
    harvestDailyBridges('ar', raw);
  } else if (lang === 'de') {
    harvestGermanProgressionAssets(raw);
    harvestPhases(getGermanPhases('ar'), 'de', raw, false);
    harvestB2C1Bank('de', raw);
    harvestTravelAssets('de', raw);
    harvestDailyBridges('de', raw);
    harvestCuratedLexicon('de', raw);
  } else if (lang === 'fr') {
    harvestPhases(getFrenchPhases('ar'), 'fr', raw, false);
    harvestB2C1Bank('fr', raw);
    harvestTravelAssets('fr', raw);
    harvestDailyBridges('fr', raw);
    harvestCuratedLexicon('fr', raw);
  } else if (lang === 'es') {
    harvestPhases(getSpanishPhases('ar'), 'es', raw, false);
    harvestB2C1Bank('es', raw);
    harvestTravelAssets('es', raw);
    harvestCuratedLexicon('es', raw);
  } else if (lang === 'it') {
    harvestPhases(getItalianPhases('ar'), 'it', raw, false);
    harvestB2C1Bank('it', raw);
    harvestTravelAssets('it', raw);
    harvestDailyBridges('it', raw);
  } else if (lang === 'tr') {
    raw.push(...TURKISH_GRADED_SEEDS);
    harvestPhases(getTurkishPhases('ar'), 'tr', raw, false);
    harvestCuratedLexicon('tr', raw);
  }

  // Pull any additional dynamic runtime dictionary entries without statically importing 2MB files
  harvestRuntimeDictionaryBonus(lang, raw);

  // Deduplicate globally per language while preserving order and bucketing by CEFR band
  const seenTargets = new Set<string>();
  const byBand: Record<CefrBandKey, GradedSeedItem[]> = {
    a1: [],
    a2: [],
    b1: [],
    b2: [],
    c1: [],
  };

  for (const item of raw) {
    const key = normalizeTargetKey(item.target);
    if (!key || seenTargets.has(key)) continue;
    seenTargets.add(key);
    byBand[item.band].push(item);
  }

  seedPoolCache.set(lang, byBand);
  return byBand;
}

const BAND_ORDER: readonly CefrBandKey[] = ['a1', 'a2', 'b1', 'b2', 'c1'];

/**
 * Deterministically selects `count` strictly unique seeds for `(lang, band, slotInBand)`
 * so zero duplicate sentences ever appear inside any single level.
 */
function selectUniqueSeedsForLevel(
  lang: SupportedCognitiveLang,
  band: CefrBandKey,
  slotIndexInBand: number,
  count: number = 4
): GradedSeedItem[] {
  const pools = getGradedSeedPoolsForLang(lang);
  const bandIdx = BAND_ORDER.indexOf(band);

  // Ordered preference: target band first, then nearest neighboring bands
  const orderedBands: CefrBandKey[] = [band];
  for (let dist = 1; dist < BAND_ORDER.length; dist += 1) {
    if (bandIdx - dist >= 0) orderedBands.push(BAND_ORDER[bandIdx - dist]);
    if (bandIdx + dist < BAND_ORDER.length) orderedBands.push(BAND_ORDER[bandIdx + dist]);
  }

  const chosen: GradedSeedItem[] = [];
  const usedKeys = new Set<string>();

  for (const candidateBand of orderedBands) {
    const pool = pools[candidateBand];
    if (pool.length === 0) continue;
    // Deterministic stride spreads coverage evenly across the entire pool for levels 1..20
    const startOffset = (slotIndexInBand * count + (candidateBand === band ? 0 : slotIndexInBand * 3)) % pool.length;
    for (let step = 0; step < pool.length && chosen.length < count; step += 1) {
      const item = pool[(startOffset + step) % pool.length];
      const key = normalizeTargetKey(item.target);
      if (usedKeys.has(key)) continue;
      usedKeys.add(key);
      chosen.push(item);
    }
    if (chosen.length >= count) break;
  }

  return chosen;
}

function buildDistinctDialogueOptions(
  correctText: string,
  candidates: readonly string[]
): { options: string[]; correctOptionIndex: number } {
  const seen = new Set<string>([normalizeTargetKey(correctText)]);
  const distractors: string[] = [];

  for (const cand of candidates) {
    const clean = cleanSentence(cand);
    const key = normalizeTargetKey(clean);
    if (!clean || !key || seen.has(key)) continue;
    seen.add(key);
    distractors.push(clean);
    if (distractors.length === 2) break;
  }

  while (distractors.length < 2) {
    distractors.push(distractors.length === 0 ? `${correctText} (literal)` : `${correctText} ?`);
  }

  return {
    options: [correctText, distractors[0], distractors[1]],
    correctOptionIndex: 0,
  };
}

function synthesizeLevelForSlot(
  lang: SupportedCognitiveLang,
  levelNumber: number,
  band: CefrBandKey,
  slotIndexInBand: number
): CognitiveLevelDefinition {
  const bp = BAND_TOPICS[band][slotIndexInBand] ?? BAND_TOPICS[band][0];
  const seeds = selectUniqueSeedsForLevel(lang, band, slotIndexInBand, 4);
  const prefix = `${lang}-syn-l${levelNumber}`;

  const contrastSeeds = seeds.slice(0, 3);
  const contrastCards: MentalModelContrastCard[] = contrastSeeds.map((s, i) => ({
    id: `${prefix}-c${i + 1}`,
    arabicThought: s.ar,
    literalTrap: s.literalTrap,
    nativeTarget: s.target,
    noteAr: s.tipAr,
    noteEn: s.tipEn,
  }));

  const flashcards: FlashcardDrillItem[] = seeds.map((s, i) => ({
    id: `${prefix}-f${i + 1}`,
    frontTarget: s.target,
    frontPhonetic: s.phonetic && s.phonetic.trim().length > 0 ? s.phonetic : buildPhoneticFallback(s.target, lang),
    backAr: s.ar,
    backEn: s.en,
    exampleTarget: s.target,
    exampleAr: s.ar,
  }));

  const sentenceDrills: SentenceRearrangeDrill[] = contrastSeeds.map((s, i) => {
    const chips = cleanSentence(s.target).split(/\s+/).filter(Boolean);
    return {
      id: `${prefix}-d${i + 1}`,
      promptAr: s.ar,
      promptEn: s.en,
      targetSentence: s.target,
      chips: chips.length >= 2 ? chips : [s.target, '.'],
      cognitiveCoachHintAr: s.tipAr,
      cognitiveCoachHintEn: s.tipEn,
    };
  });

  const turn2Opt = buildDistinctDialogueOptions(seeds[1].target, [
    seeds[1].literalTrap,
    seeds[2].target,
    seeds[3]?.target ?? seeds[0].literalTrap,
  ]);
  const turn3Opt = buildDistinctDialogueOptions(seeds[2].target, [
    seeds[2].literalTrap,
    seeds[0].literalTrap,
    seeds[3]?.target ?? seeds[1].target,
  ]);
  // Rotate correctOptionIndex on turn 3 so correct answer isn't always slot 0
  const turn3RotatedOptions = [turn3Opt.options[1], turn3Opt.options[0], turn3Opt.options[2]];

  const turns: DialogueTurn[] = [
    {
      id: `${prefix}-t1`,
      speaker: 'guide',
      speakerNameAr: 'المدرّب',
      speakerNameEn: 'Coach',
      targetText: seeds[0].target,
      arabicMeaning: seeds[0].ar,
    },
    {
      id: `${prefix}-t2`,
      speaker: 'learner',
      speakerNameAr: 'أنت',
      speakerNameEn: 'You',
      targetText: seeds[1].target,
      arabicMeaning: seeds[1].ar,
      options: turn2Opt.options,
      correctOptionIndex: turn2Opt.correctOptionIndex,
      coachNoteAr: seeds[1].tipAr,
    },
    {
      id: `${prefix}-t3`,
      speaker: 'learner',
      speakerNameAr: 'أنت',
      speakerNameEn: 'You',
      targetText: seeds[2].target,
      arabicMeaning: seeds[2].ar,
      options: turn3RotatedOptions,
      correctOptionIndex: 1,
      coachNoteAr: seeds[2].tipAr,
    },
  ];

  const lightningPairs: LightningMatchPair[] = seeds.map((s, i) => ({
    id: `${prefix}-p${i + 1}`,
    target: s.target,
    arabic: s.ar,
  }));

  const recallPrompts: BossRecallPrompt[] = contrastSeeds.map((s, i) => ({
    id: `${prefix}-r${i + 1}`,
    promptAr: s.ar,
    promptEn: s.en,
    targetAnswer: s.target,
    acceptedAnswers: s.acceptedAnswers,
    hintAr: s.tipAr,
    hintEn: s.tipEn,
  }));

  return {
    id: `${lang}-lvl-${levelNumber}`,
    levelNumber,
    lang,
    cefr: bp.cefr,
    status: 'ready',
    titleAr: bp.titleAr,
    titleEn: bp.titleEn,
    subtitleAr: bp.subtitleAr,
    subtitleEn: bp.subtitleEn,
    stage1: {
      titleAr: bp.titleAr,
      titleEn: bp.titleEn,
      explanationAr: `${bp.subtitleAr}. ${seeds[0].tipAr}`,
      explanationEn: `${bp.subtitleEn}. ${seeds[0].tipEn}`,
      contrastCards,
    },
    stage2: { flashcards, sentenceDrills },
    stage3: {
      sceneTitleAr: bp.titleAr,
      sceneTitleEn: bp.titleEn,
      sceneSettingAr: `حوار تفاعلي واقعي ضمن مسار ${bp.cefr}.`,
      sceneSettingEn: `Interactive real-life dialogue in ${bp.cefr}.`,
      turns,
    },
    stage4: { lightningPairs, recallPrompts },
  };
}

/**
 * Indexes hand-crafted levels onto their true 1..100 CEFR slot numbers,
 * preserving every single stage and exercise verbatim.
 */
function mapHandCraftedBySlot(
  lang: SupportedCognitiveLang,
  handCrafted: readonly CognitiveLevelDefinition[]
): Map<number, CognitiveLevelDefinition> {
  const map = new Map<number, CognitiveLevelDefinition>();
  for (const lvl of handCrafted) {
    if (lvl.status !== 'ready') continue;
    const mappedNumber =
      handCrafted.length <= 10 && LEGACY_HANDCRAFTED_SLOT_MAP[lvl.levelNumber]
        ? LEGACY_HANDCRAFTED_SLOT_MAP[lvl.levelNumber]
        : lvl.levelNumber;
    if (mappedNumber < 1 || mappedNumber > TOTAL_CEFR_LEVELS) continue;
    map.set(mappedNumber, {
      ...lvl,
      lang,
      levelNumber: mappedNumber,
      id: `${lang}-lvl-${mappedNumber}`,
      status: 'ready',
    });
  }
  return map;
}

const bandCache = new Map<string, readonly CognitiveLevelDefinition[]>();
const full100Cache = new Map<string, readonly CognitiveLevelDefinition[]>();

function makeCacheKey(lang: SupportedCognitiveLang, handCrafted: readonly CognitiveLevelDefinition[], suffix: string): string {
  const firstId = handCrafted[0]?.id ?? 'none';
  return `${lang}:${handCrafted.length}:${firstId}:${suffix}`;
}

/**
 * Lazily synthesizes & memoizes ONLY the 20 levels belonging to `band`
 * (`a1`: 1–20, `a2`: 21–40, `b1`: 41–60, `b2`: 61–80, `c1`: 81–100).
 */
export function getBandLevelsForLanguage(
  lang: SupportedCognitiveLang,
  band: CefrBandKey,
  handCrafted: readonly CognitiveLevelDefinition[]
): readonly CognitiveLevelDefinition[] {
  const cacheKey = makeCacheKey(lang, handCrafted, band);
  const hit = bandCache.get(cacheKey);
  if (hit) return hit;

  const bandDef = getBandDefinition(band);
  const handCraftedBySlot = mapHandCraftedBySlot(lang, handCrafted);
  const levels: CognitiveLevelDefinition[] = [];

  for (let levelNumber = bandDef.startLevel; levelNumber <= bandDef.endLevel; levelNumber += 1) {
    const existing = handCraftedBySlot.get(levelNumber);
    if (existing) {
      levels.push(existing);
    } else {
      const slotIndexInBand = levelNumber - bandDef.startLevel;
      levels.push(synthesizeLevelForSlot(lang, levelNumber, band, slotIndexInBand));
    }
  }

  bandCache.set(cacheKey, levels);
  return levels;
}

/**
 * Returns the complete deterministic 100-level CEFR curriculum (Levels 1–100)
 * for any of the 7 supported languages, composed from memoized 20-level bands.
 */
export function getFull100LevelCurriculum(
  lang: SupportedCognitiveLang,
  handCrafted: readonly CognitiveLevelDefinition[]
): readonly CognitiveLevelDefinition[] {
  const cacheKey = makeCacheKey(lang, handCrafted, 'all100');
  const hit = full100Cache.get(cacheKey);
  if (hit) return hit;

  const all: CognitiveLevelDefinition[] = [];
  for (const band of BAND_ORDER) {
    all.push(...getBandLevelsForLanguage(lang, band, handCrafted));
  }
  full100Cache.set(cacheKey, all);
  return all;
}

export function clearCefrSynthesizerCacheForTests(): void {
  seedPoolCache.clear();
  bandCache.clear();
  full100Cache.clear();
}

// =========================================================================
// Backwards-compatible exports for legacy callers
// =========================================================================
export interface UpperLevelBlueprint {
  levelNumber: number;
  cefr: CognitiveLevelDefinition['cefr'];
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
}

export const CANONICAL_UPPER_BLUEPRINTS: readonly UpperLevelBlueprint[] = [
  { levelNumber: 5, cefr: 'A2', titleAr: 'حكي الماضي وحروف الجر', titleEn: 'Past Narration & Prepositions', subtitleAr: 'احكِ ما حدث أمس بثقة وبترتيب طبيعي', subtitleEn: 'Narrate past events naturally with core prepositions' },
  { levelNumber: 6, cefr: 'B1', titleAr: 'ربط الأزمنة والخبرات', titleEn: 'Time Bridges & Experience', subtitleAr: 'تحدث عن تجاربك وخططك اليومية بسلاسة', subtitleEn: 'Connect timelines, habits, and life experiences' },
  { levelNumber: 7, cefr: 'B1+', titleAr: 'الروابط والجمل المركبة', titleEn: 'Complex Clauses & Connectors', subtitleAr: 'اربط أفكارك بوضوح باستخدام الروابط الذكية', subtitleEn: 'Link ideas smoothly with natural connectors' },
  { levelNumber: 8, cefr: 'B2', titleAr: 'التفكير الشرطي والنقاش', titleEn: 'Conditionals & Structured Debate', subtitleAr: 'عبّر عن رأيك وناقش الاحتمالات بثقة', subtitleEn: 'Express opinions and hypothetical scenarios clearly' },
  { levelNumber: 9, cefr: 'C1', titleAr: 'الطلاقة المهنية والأكاديمية', titleEn: 'Academic & Professional Fluency', subtitleAr: 'صياغة احترافية للعروض والعمل والدراسة', subtitleEn: 'Professional precision for work, projects, and study' },
  { levelNumber: 10, cefr: 'C1+', titleAr: 'بلاغة وإتقان القمة', titleEn: 'C1 Rhetoric & Precision', subtitleAr: 'تلخيص الأفكار والربط المتقدم بطلاقة كاملة', subtitleEn: 'Synthesize complex arguments with C1 polish' },
];

type UpperLang = Exclude<SupportedCognitiveLang, 'en' | 'ar'>;

export function synthesizeUpperCognitiveLevel(
  lang: UpperLang,
  bp: UpperLevelBlueprint
): CognitiveLevelDefinition {
  const band = mapLexiconCefrToBand(bp.cefr);
  const synthesized = synthesizeLevelForSlot(lang, bp.levelNumber, band, bp.levelNumber % LEVELS_PER_BAND);
  return {
    ...synthesized,
    id: `${lang}-lvl-${bp.levelNumber}`,
    levelNumber: bp.levelNumber,
    cefr: bp.cefr,
    titleAr: bp.titleAr,
    titleEn: bp.titleEn,
    subtitleAr: bp.subtitleAr,
    subtitleEn: bp.subtitleEn,
  };
}

export function synthesizeMissingUpperLevels(
  lang: UpperLang,
  existingNumbers: ReadonlySet<number>
): CognitiveLevelDefinition[] {
  return CANONICAL_UPPER_BLUEPRINTS.filter((bp) => !existingNumbers.has(bp.levelNumber)).map((bp) =>
    synthesizeUpperCognitiveLevel(lang, bp)
  );
}
