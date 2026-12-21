// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

export interface DailyBridgeItem {
  id: string;
  lang: 'de' | 'en' | 'fr' | 'it' | 'ar';
  contextAr: string;
  contextEn: string;
  literalTrap: string;
  nativePhrase: string;
  phoneticAr?: string;
  meaningAr: string;
  meaningEn: string;
  amrTipAr: string;
  amrTipEn: string;
  isSwissPack?: boolean;
  isCustom?: boolean;
}

export const TTS_LOCALE_BY_LANG: Record<string, string> = {
  en: 'en-US',
  de: 'de-DE',
  fr: 'fr-FR',
  it: 'it-IT',
  es: 'es-ES',
  tr: 'tr-TR',
  ar: 'ar-SA',
};

export const SWISS_SURVIVAL_BRIDGES: readonly DailyBridgeItem[] = [
  {
    id: 'de-1',
    lang: 'de',
    isSwissPack: true,
    contextAr: 'سويسرا · الكافيه والمخبز',
    contextEn: 'Switzerland · Café & Bakery',
    literalTrap: 'Ich will einen Kaffee (مباشرة زيادة عن اللزوم)',
    nativePhrase: 'Ich hätte gern einen Kaffee, bitte.',
    phoneticAr: 'إيش هيتّه جيرن آينن كافيه، بيتّه',
    meaningAr: 'ممكن قهوة لو سمحت؟ (أسلوب راقي ويومي في زيورخ وبازل)',
    meaningEn: 'I would like a coffee, please (polite everyday Swiss/German phrasing)',
    amrTipAr: 'في سويسرا وألمانيا "Ich hätte gern" هي المفتاح السحري في أي كافيه أو مخبز — بتفتحلك الأبواب بابتسامة.',
    amrTipEn: 'In Switzerland and Germany, "Ich hätte gern" is your daily polite superpower at every café and bakery.',
  },
  {
    id: 'de-2',
    lang: 'de',
    isSwissPack: true,
    contextAr: 'سويسرا · التحية المحلية',
    contextEn: 'Switzerland · Local Greeting',
    literalTrap: 'Hallo (تعمل، لكن التحية السويسرية أجمل)',
    nativePhrase: 'Grüezi! Wie geht es Ihnen?',
    phoneticAr: 'جرويتسي! في جيت إس إينِن؟',
    meaningAr: 'أهلاً بحضرتك! أخبارك إيه؟ (التحية السويسرية المحترمة)',
    meaningEn: 'Hello! How are you? (Classic polite Swiss-German greeting)',
    amrTipAr: 'قول "Grüezi" أول ما تدخل أي محل أو تقابل حد جديد في سويسرا الألمانية — هتلاقي ترحيب واحترام فوري.',
    amrTipEn: 'Say "Grüezi" when walking into a shop or meeting someone in German-speaking Switzerland — instant warmth.',
  },
  {
    id: 'de-3',
    lang: 'de',
    isSwissPack: true,
    contextAr: 'المعمل والشغل · أول يوم تدريب',
    contextEn: 'Lab & Workplace · First Day',
    literalTrap: 'Ich warte auf die Arbeit',
    nativePhrase: 'Ich freue mich auf die Zusammenarbeit.',
    phoneticAr: 'إيش فرويه ميش أوف دي تسوزامن-أربايت',
    meaningAr: 'متحمس جداً للشغل والتعاون معكم.',
    meaningEn: 'I am really looking forward to working together.',
    amrTipAr: 'عبارة ذهبية في أول يوم تدريب أو مقابلة — بتوصل ثقة واحترافية عالية جداً.',
    amrTipEn: 'A golden line for your first day at an internship or lab — warm, confident, and completely natural.',
  },
  {
    id: 'de-4',
    lang: 'de',
    isSwissPack: true,
    contextAr: 'القطارات والمواصلات (SBB)',
    contextEn: 'Trains & Commute (SBB)',
    literalTrap: 'Wo ist Zug Bahnhof?',
    nativePhrase: 'Entschuldigung, wie komme ich zum Bahnhof?',
    phoneticAr: 'إنتشولديجونج، في كومّه إيش تسوم بانهوف؟',
    meaningAr: 'بعد إذنك، أروح محطة القطار إزاي؟',
    meaningEn: 'Excuse me, how do I get to the train station?',
    amrTipAr: 'السؤال بـ "wie komme ich zu..." بينفع لأي مكان — بدّل "Bahnhof" باسم الجامعة أو الشارع.',
    amrTipEn: 'Use "wie komme ich zu..." for any destination in town — swap "Bahnhof" for your lab, street, or stop.',
  },
  {
    id: 'de-5',
    lang: 'de',
    isSwissPack: true,
    contextAr: 'السوبرماركت · Migros & Coop',
    contextEn: 'Supermarket · Migros & Coop',
    literalTrap: 'Ich bezahle mit Karte, keine Tasche',
    nativePhrase: 'Mit Karte, bitte. Ich brauche keine Tüte.',
    phoneticAr: 'ميت كارتِه، بيتّه. إيش براوخِه كاينِه توتِه',
    meaningAr: 'بالكارت لو سمحت، ومش محتاج كيس.',
    meaningEn: 'By card, please. I do not need a bag.',
    amrTipAr: 'في سويسرا الكاشير دايماً بيسألك عن الكيس والفاتورة — الجملة دي هتستخدمها كل يوم في Migros و Coop.',
    amrTipEn: 'At Migros and Coop you will hear bag/receipt questions daily — this one line handles checkout smoothly.',
  },
  {
    id: 'de-6',
    lang: 'de',
    isSwissPack: true,
    contextAr: 'الشكر والوداع بلمسة سويسرية',
    contextEn: 'Swiss Thank You & Goodbye',
    literalTrap: 'Danke viel, auf Wiedersehen',
    nativePhrase: 'Merci vielmal! Uf Wiederluege!',
    phoneticAr: 'ميرسي فيل-مال! أوف فيدر-لويجِه!',
    meaningAr: 'شكراً جزيلاً! أشوفك على خير! (تعبير سويسري أصيل)',
    meaningEn: 'Thank you very much! See you again! (Authentic Swiss-German)',
    amrTipAr: 'في سويسرا الألمانية بيستخدموا "Merci vielmal" يومياً بدل Danke schön — بتخلي الناس تبتسم فوراً.',
    amrTipEn: 'German-speaking Swiss locals say "Merci vielmal" constantly — using it earns an immediate smile.',
  },
  {
    id: 'de-7',
    lang: 'de',
    isSwissPack: true,
    contextAr: 'لما الكلام يكون سريع',
    contextEn: 'When Speech Is Too Fast',
    literalTrap: 'Sprechen Sie langsam bitte',
    nativePhrase: 'Könnten Sie das bitte etwas langsamer sagen?',
    phoneticAr: 'كونتِن زي داس بيتّه إتفاس لانج-زامر زاجِن؟',
    meaningAr: 'ممكن حضرتك تقول ده أبطأ شوية لو سمحت؟',
    meaningEn: 'Could you please say that a bit more slowly?',
    amrTipAr: 'أهم جملة في أول شهر في بلد جديد — مهذبة جداً وبتخلي اللي قدامك يتحول للألماني الفصيح الواضح.',
    amrTipEn: 'Your most useful sentence in month one — polite and prompts locals to switch to clear High German.',
  },
  {
    id: 'de-8',
    lang: 'de',
    isSwissPack: true,
    contextAr: 'التعريف بنفسك · التدريب في سويسرا',
    contextEn: 'Introducing Yourself · Internship',
    literalTrap: 'Ich bin Student aus Ägypten für Arbeit',
    nativePhrase: 'Ich komme aus Ägypten und mache hier ein Praktikum.',
    phoneticAr: 'إيش كومّه أوس إيجيبتِن أوند ماخِه هير آين براكتيكوم',
    meaningAr: 'أنا من مصر وبعمل تدريب عملي هنا.',
    meaningEn: 'I am from Egypt and I am doing an internship here.',
    amrTipAr: 'قدّم نفسك بيها لجيران السكن (WG) أو زمايل المعمل — قصيرة وواضحة وبتفتح حوار حلو.',
    amrTipEn: 'Great icebreaker for flatmates (WG) and lab colleagues — concise, clear, and invites conversation.',
  },
  {
    id: 'de-9',
    lang: 'de',
    isSwissPack: true,
    contextAr: 'الموافقة اليومية الطبيعية',
    contextEn: 'Natural Everyday Agreement',
    literalTrap: 'Das ist richtig wahr',
    nativePhrase: 'Stimmt genau! Kein Problem.',
    phoneticAr: 'شتيمت جيناو! كاين بروبليم',
    meaningAr: 'مظبوط بالظبط! ولا يهمك.',
    meaningEn: 'Exactly right! No problem at all.',
    amrTipAr: 'كلمتين صغيرتين هيخلوا كلامك يبان طبيعي جداً في المحادثات السريعة.',
    amrTipEn: 'Two short phrases that make you sound immediately comfortable in fast everyday conversations.',
  },
  {
    id: 'de-10',
    lang: 'de',
    isSwissPack: true,
    contextAr: 'الاستئذان وطلب المساعدة',
    contextEn: 'Polite Help & Directions',
    literalTrap: 'Hilf mir jetzt bitte',
    nativePhrase: 'Entschuldigung, könnten Sie mir kurz helfen?',
    phoneticAr: 'إنتشولديجونج، كونتِن زي مير كورتس هيلفِن؟',
    meaningAr: 'بعد إذنك، ممكن تساعدني دقيقة؟',
    meaningEn: 'Excuse me, could you help me for a moment?',
    amrTipAr: 'كلمة "kurz" (دقيقة/بسرعة) بتخلي طلبك خفيف جداً على أي حد في الشارع أو المحطة.',
    amrTipEn: 'Adding "kurz" (briefly) makes your request sound light and polite to anyone on the street or platform.',
  },
];

export const DAILY_BRIDGES: Record<string, readonly DailyBridgeItem[]> = {
  de: SWISS_SURVIVAL_BRIDGES,
  en: [
    {
      id: 'en-1',
      lang: 'en',
      contextAr: 'المحادثة اليومية · طلب بأدب',
      contextEn: 'Daily Conversation · Polite Requests',
      literalTrap: 'Give me a minute / I want a coffee',
      nativePhrase: 'Could I have a quick minute?',
      phoneticAr: 'كود آي هاف أ كويك مينِت؟',
      meaningAr: 'ممكن دقيقة من وقتك لو سمحت؟',
      meaningEn: 'Polite, natural way to ask for someone’s attention',
      amrTipAr: 'استبدال "I want" بـ "Could I have..." بيحول جملتك من ترجمة حرفية لإنجليزي واثق ومهذب في ثانية.',
      amrTipEn: 'Swapping "I want" for "Could I have..." instantly turns a direct translation into warm, confident English.',
    },
    {
      id: 'en-2',
      lang: 'en',
      contextAr: 'التفكير والشغل · التعبير عن الفهم',
      contextEn: 'Work & Study · Expressing Clarity',
      literalTrap: 'This has a meaning / I got it in my head',
      nativePhrase: 'That makes total sense.',
      phoneticAr: 'ذات ميكس توتال سينس',
      meaningAr: 'الكلام ده منطقي جداً ومفهوم ١٠٠٪.',
      meaningEn: 'Used constantly in teams, lectures, and everyday chats',
      amrTipAr: 'بدل ما تقول "I understand" كل مرة، قول "That makes total sense" — دي اللي أهل اللغة بيستخدموها فعلاً.',
      amrTipEn: 'Instead of repeating "I understand," drop "That makes total sense" — it is what native speakers actually say.',
    },
    {
      id: 'en-3',
      lang: 'en',
      contextAr: 'بدون ضغط · معاملة لطيفة',
      contextEn: 'Warmth & Patience · Zero Pressure',
      literalTrap: 'Take your comfort / Do not hurry',
      nativePhrase: 'No rush at all, take your time.',
      phoneticAr: 'نو راش أت أول، تيك يور تايم',
      meaningAr: 'براحتك خالص، مفيش أي استعجال.',
      meaningEn: 'Friendly way to put a colleague, friend, or student at ease',
      amrTipAr: 'لو بتعلم حد أو بتشتغل مع فريق، الجملة دي بتشيل التوتر فوراً وتخلي اللي قدامك يرتاح.',
      amrTipEn: 'Whether you are teaching someone or collaborating internationally, this line puts people at ease right away.',
    },
    {
      id: 'en-4',
      lang: 'en',
      contextAr: 'التشوق لموعد أو فرصة',
      contextEn: 'Looking Ahead · Opportunities',
      literalTrap: 'I am waiting to meet you',
      nativePhrase: 'I am really looking forward to it.',
      phoneticAr: 'آي أم ريلي لوكينج فوروارد تو إت',
      meaningAr: 'متحمس جداً ومستنيها بفارغ الصبر.',
      meaningEn: 'Natural sign-off for emails, interviews, and plans',
      amrTipAr: 'دايماً بعد "looking forward to" بيجي اسم أو فعل آخره ing — مثلاً: looking forward to meeting you.',
      amrTipEn: 'Remember: "looking forward to" is followed by a noun or -ing verb — e.g. "looking forward to meeting you."',
    },
  ],
  fr: [
    {
      id: 'fr-1',
      lang: 'fr',
      contextAr: 'فرنسا وسويسرا الروماندية · الطلب بأدب',
      contextEn: 'France & French Switzerland · Polite Ordering',
      literalTrap: 'Je veux un café',
      nativePhrase: "Je voudrais un café, s'il vous plaît.",
      phoneticAr: 'جو فودريه أون كافيه، سيل فو بليه',
      meaningAr: 'ممكن قهوة لو سمحت؟',
      meaningEn: 'I would like a coffee, please.',
      amrTipAr: 'في جنيف ولوزان وباريس، "Bonjour" قبل أي كلام و"Je voudrais" هما أساس الذوق اليومي.',
      amrTipEn: 'In Geneva, Lausanne, and Paris, always lead with "Bonjour" and "Je voudrais" for effortless politeness.',
    },
    {
      id: 'fr-2',
      lang: 'fr',
      contextAr: 'الاتفاق اليومي السريع',
      contextEn: 'Everyday Agreement',
      literalTrap: 'Cela travaille bien',
      nativePhrase: 'Ça marche ! Merci beaucoup.',
      phoneticAr: 'سا مارش! ميرسي بوكو',
      meaningAr: 'تمام واتفقنا! شكراً جزيلاً.',
      meaningEn: 'Sounds good / works for me! Thank you very much.',
      amrTipAr: '"Ça marche" حرفياً معناها "بيمشي"، لكنها بالظبط زي "ماشي / تمام" بالمصري!',
      amrTipEn: '"Ça marche" literally means "it walks," just like Egyptian Arabic "ماشي" — an instant mental bridge!',
    },
  ],
  it: [
    {
      id: 'it-1',
      lang: 'it',
      contextAr: 'إيطاليا وتيتشينو · الكافيه واليومي',
      contextEn: 'Italy & Ticino · Everyday Café',
      literalTrap: 'Voglio un caffè',
      nativePhrase: 'Vorrei un caffè, per favore.',
      phoneticAr: 'فورّي أون كافيه، بير فافوريه',
      meaningAr: 'ممكن قهوة لو سمحت؟',
      meaningEn: 'I would like a coffee, please.',
      amrTipAr: '"Vorrei" أرق وألطف بكتير من "Voglio" في أي مكان في إيطاليا أو جنوب سويسرا.',
      amrTipEn: '"Vorrei" is much warmer and more natural than "Voglio" everywhere in Italy and Ticino.',
    },
  ],
};

const CUSTOM_BRIDGES_KEY = 'tb.amrCustomBridges.v1';
export const CUSTOM_BRIDGES_EVENT = 'tb:custom-bridges-changed';

export function loadCustomBridges(): DailyBridgeItem[] {
  try {
    const raw = localStorage.getItem(CUSTOM_BRIDGES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DailyBridgeItem[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomBridges(items: DailyBridgeItem[]): void {
  try {
    localStorage.setItem(CUSTOM_BRIDGES_KEY, JSON.stringify(items));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent(CUSTOM_BRIDGES_EVENT));
    }
  } catch {
    // Ignore storage errors
  }
}

export function addCustomBridge(item: Omit<DailyBridgeItem, 'id' | 'isCustom'>): DailyBridgeItem {
  const created: DailyBridgeItem = {
    ...item,
    id: `custom-${Date.now()}`,
    isCustom: true,
  };
  const existing = loadCustomBridges();
  saveCustomBridges([created, ...existing].slice(0, 100));
  return created;
}

export function deleteCustomBridge(id: string): DailyBridgeItem[] {
  const next = loadCustomBridges().filter((b) => b.id !== id);
  saveCustomBridges(next);
  return next;
}

export function formatBridgeShareText(item: DailyBridgeItem, isArabic: boolean): string {
  const trapLine = item.literalTrap.trim()
    ? (isArabic ? `❌ بلاش الترجمة الحرفية: ${item.literalTrap}\n` : `❌ Skip the literal trap: ${item.literalTrap}\n`)
    : '';
  const phoneticLine = isArabic && item.phoneticAr?.trim() ? `🗣️ النطق: ${item.phoneticAr}\n` : '';
  const tip = isArabic ? item.amrTipAr : item.amrTipEn;
  const tipLine = tip.trim() ? (isArabic ? `📌 نصيحة عمرو: ${tip}\n` : `📌 Amr's Tip: ${tip}\n`) : '';

  return isArabic
    ? `🌉 جسر التفكير اليومي — من عمرو شريف\n\n${trapLine}✅ قولها طبيعي: ${item.nativePhrase}\n${phoneticLine}💡 المعنى: ${item.meaningAr}\n${tipLine}\nجرّب التطبيق مجاناً: https://tb-eg.vercel.app`
    : `🌉 Daily Thinking Bridge — by Amr Sherif\n\n${trapLine}✅ Say it naturally: ${item.nativePhrase}\n💡 Meaning: ${item.meaningEn}\n${tipLine}\nTry Thinking Bridge free: https://tb-eg.vercel.app`;
}
