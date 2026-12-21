// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).
// Streams real Wiktionary (Kaikki.org) dumps to populate flagship German (DACH/Swiss),
// Dutch, and Hebrew dictionaries with 15,000-20,000 real entries each.

import fs from 'node:fs';
import https from 'node:https';
import readline from 'node:readline';
import zlib from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const CACHE_DIR = path.join(ROOT_DIR, '.cache', 'dictionaries');
const OUT_DIR = path.join(ROOT_DIR, 'src', 'data', 'dictionaries');

fs.mkdirSync(CACHE_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

// Curated Swiss / DACH + University & Relocation German essentials (prepended at top of German dict)
const CURATED_SWISS_DACH_GERMAN = [
  { word: 'Grüezi', translation: 'hello (Swiss German polite greeting)', arabicTranslation: 'أهلاً / مرحباً (تحية سويسرية رسمية)', partOfSpeech: 'phrase', cognitiveHint: 'Standard polite greeting across German-speaking Switzerland (Zürich, Basel, Bern).' },
  { word: 'Grüezi wohl', translation: 'hello / greetings (formal Swiss)', arabicTranslation: 'أهلاً وسهلاً (سويسري مهذب)', partOfSpeech: 'phrase' },
  { word: 'Ade', translation: 'goodbye (Swiss/Southern German)', arabicTranslation: 'مع السلامة (سويسري)', partOfSpeech: 'phrase' },
  { word: 'Merci', translation: 'thank you (everyday Swiss German)', arabicTranslation: 'شكراً (مستخدم يومياً في سويسرا)', partOfSpeech: 'phrase' },
  { word: 'Velo', translation: 'bicycle (Swiss German for Fahrrad)', arabicTranslation: 'دراجة / عجلة (سويسري)', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Billet', translation: 'ticket (Swiss German for Fahrkarte)', arabicTranslation: 'تذكرة قطار أو ترام (سويسري)', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Spital', translation: 'hospital (Swiss/Austrian for Krankenhaus)', arabicTranslation: 'مستشفى (سويسري)', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Znüni', translation: 'morning snack around 9 a.m. (Swiss)', arabicTranslation: 'سناك الساعة ٩ صباحاً (سويسري)', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Zvieri', translation: 'afternoon snack around 4 p.m. (Swiss)', arabicTranslation: 'سناك العصر الساعة ٤ (سويسري)', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Trottoir', translation: 'sidewalk / pavement (Swiss German)', arabicTranslation: 'رصيف المشاة (سويسري)', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Natel', translation: 'mobile phone (Swiss German for Handy)', arabicTranslation: 'موبايل / هاتف محمول (سويسري)', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Kanton', translation: 'canton / Swiss federal state', arabicTranslation: 'كانتون / مقاطعة سويسرية', partOfSpeech: 'noun', gender: 'm' },
  { word: 'Halbtax', translation: 'Swiss Half Fare Travelcard (SBB 50% off)', arabicTranslation: 'بطاقة نصف الأجرة للقطارات السويسرية', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Tram', translation: 'tram / streetcar (Swiss/Southern)', arabicTranslation: 'ترام', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Bahnhof', translation: 'train station', arabicTranslation: 'محطة القطار', partOfSpeech: 'noun', gender: 'm' },
  { word: 'Aufenthaltsbewilligung', translation: 'residence permit (Swiss B/L/C permit)', arabicTranslation: 'تصريح إقامة (في سويسرا)', partOfSpeech: 'noun', gender: 'f' },
  { word: 'Anmeldung', translation: 'registration (city / university)', arabicTranslation: 'تسجيل العنوان أو الجامعة', partOfSpeech: 'noun', gender: 'f' },
  { word: 'Krankenkasse', translation: 'health insurance fund', arabicTranslation: 'التأمين الصحي', partOfSpeech: 'noun', gender: 'f' },
  { word: 'Wohnung', translation: 'apartment / flat', arabicTranslation: 'شقة سكنية', partOfSpeech: 'noun', gender: 'f' },
  { word: 'Miete', translation: 'rent', arabicTranslation: 'إيجار', partOfSpeech: 'noun', gender: 'f' },
  { word: 'Universität', translation: 'university', arabicTranslation: 'جامعة', partOfSpeech: 'noun', gender: 'f' },
  { word: 'Forschung', translation: 'research', arabicTranslation: 'بحث علمي', partOfSpeech: 'noun', gender: 'f' },
  { word: 'Labor', translation: 'laboratory', arabicTranslation: 'معمل / مختبر', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Chemie', translation: 'chemistry', arabicTranslation: 'كيمياء', partOfSpeech: 'noun', gender: 'f' },
  { word: 'Vorlesung', translation: 'university lecture', arabicTranslation: 'محاضرة جامعية', partOfSpeech: 'noun', gender: 'f' },
  { word: 'Prüfung', translation: 'exam / test', arabicTranslation: 'امتحان', partOfSpeech: 'noun', gender: 'f' },
  { word: 'Stipendium', translation: 'scholarship / fellowship', arabicTranslation: 'منحة دراسية', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Praktikum', translation: 'internship', arabicTranslation: 'تدريب عملي', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Bewerbung', translation: 'job or university application', arabicTranslation: 'طلب تقديم لوظيفة أو منحة', partOfSpeech: 'noun', gender: 'f' },
  { word: 'Lebenslauf', translation: 'CV / résumé', arabicTranslation: 'السيرة الذاتية', partOfSpeech: 'noun', gender: 'm' },
  { word: 'Konto', translation: 'bank account', arabicTranslation: 'حساب بنكي', partOfSpeech: 'noun', gender: 'n' },
  { word: 'Franken', translation: 'Swiss Franc (CHF)', arabicTranslation: 'فرنك سويسري', partOfSpeech: 'noun', gender: 'm' },
  { word: 'Rappen', translation: 'Swiss cent (1/100 Franc)', arabicTranslation: 'سنت سويسري (رابن)', partOfSpeech: 'noun', gender: 'm' },
  { word: 'Kasse', translation: 'cash register / checkout', arabicTranslation: 'الكاشير / الخزينة', partOfSpeech: 'noun', gender: 'f' },
  { word: 'Sack', translation: 'bag (Swiss German for Tüte)', arabicTranslation: 'كيس / شنطة (سويسري)', partOfSpeech: 'noun', gender: 'm' },
  { word: 'gluschtig', translation: 'appetizing / tempting (Swiss)', arabicTranslation: 'شهي / يفتح النفس (سويسري)', partOfSpeech: 'adj' },
];

const CURATED_DUTCH_STARTER = [
  { word: 'goedemorgen', arabicTranslation: 'صباح الخير', englishTranslation: 'good morning', translation: 'good morning', phoneticAr: 'خوديمورخين', partOfSpeech: 'phrase' },
  { word: 'goedenavond', arabicTranslation: 'مساء الخير', englishTranslation: 'good evening', translation: 'good evening', phoneticAr: 'خودينآفوند', partOfSpeech: 'phrase' },
  { word: 'welkom', arabicTranslation: 'أهلاً وسهلاً', englishTranslation: 'welcome', translation: 'welcome', phoneticAr: 'فيلكوم', partOfSpeech: 'phrase' },
  { word: 'tot ziens', arabicTranslation: 'إلى اللقاء / مع السلامة', englishTranslation: 'goodbye / see you', translation: 'goodbye / see you', phoneticAr: 'توت زينس', partOfSpeech: 'phrase' },
  { word: 'ja', arabicTranslation: 'نعم / أيوا', englishTranslation: 'yes', translation: 'yes', phoneticAr: 'يا', partOfSpeech: 'particle' },
  { word: 'nee', arabicTranslation: 'لا', englishTranslation: 'no', translation: 'no', phoneticAr: 'ني', partOfSpeech: 'particle' },
  { word: 'alsjeblieft', arabicTranslation: 'من فضلك / تفضل', englishTranslation: 'please / here you go', translation: 'please / here you go', phoneticAr: 'ألس يوبليفت', partOfSpeech: 'phrase' },
  { word: 'dank je wel', arabicTranslation: 'شكراً جزيلاً', englishTranslation: 'thank you very much', translation: 'thank you very much', phoneticAr: 'دانك يي فيل', partOfSpeech: 'phrase' },
  { word: 'een', arabicTranslation: 'واحد', englishTranslation: 'one', translation: 'one', phoneticAr: 'إين', partOfSpeech: 'number' },
  { word: 'twee', arabicTranslation: 'اثنين', englishTranslation: 'two', translation: 'two', phoneticAr: 'تفي', partOfSpeech: 'number' },
  { word: 'drie', arabicTranslation: 'ثلاثة', englishTranslation: 'three', translation: 'three', phoneticAr: 'دري', partOfSpeech: 'number' },
  { word: 'vier', arabicTranslation: 'أربعة', englishTranslation: 'four', translation: 'four', phoneticAr: 'فير', partOfSpeech: 'number' },
  { word: 'vijf', arabicTranslation: 'خمسة', englishTranslation: 'five', translation: 'five', phoneticAr: 'فايف', partOfSpeech: 'number' },
  { word: 'station', arabicTranslation: 'محطة', englishTranslation: 'station', translation: 'station', phoneticAr: 'ستاشيون', partOfSpeech: 'noun' },
  { word: 'trein', arabicTranslation: 'قطار', englishTranslation: 'train', translation: 'train', phoneticAr: 'تراين', partOfSpeech: 'noun' },
  { word: 'fiets', arabicTranslation: 'دراجة', englishTranslation: 'bicycle', translation: 'bicycle', phoneticAr: 'فيتس', partOfSpeech: 'noun' },
  { word: 'luchthaven', arabicTranslation: 'مطار', englishTranslation: 'airport', translation: 'airport', phoneticAr: 'لوخت هافن', partOfSpeech: 'noun' },
  { word: 'links', arabicTranslation: 'يسار / شمال', englishTranslation: 'left', translation: 'left', phoneticAr: 'لينكس', partOfSpeech: 'adverb' },
  { word: 'rechts', arabicTranslation: 'يمين', englishTranslation: 'right', translation: 'right', phoneticAr: 'ريختس', partOfSpeech: 'adverb' },
  { word: 'werk', arabicTranslation: 'عمل / شغل', englishTranslation: 'work', translation: 'work', phoneticAr: 'فيرك', partOfSpeech: 'noun' },
  { word: 'school', arabicTranslation: 'مدرسة', englishTranslation: 'school', translation: 'school', phoneticAr: 'سخول', partOfSpeech: 'noun' },
  { word: 'student', arabicTranslation: 'طالب', englishTranslation: 'student', translation: 'student', phoneticAr: 'ستودنت', partOfSpeech: 'noun' },
  { word: 'universiteit', arabicTranslation: 'جامعة', englishTranslation: 'university', translation: 'university', phoneticAr: 'أونيفرسيتيت', partOfSpeech: 'noun' },
  { word: 'appel', arabicTranslation: 'تفاحة', englishTranslation: 'apple', translation: 'apple', phoneticAr: 'أبل', partOfSpeech: 'noun', cognitiveHint: "Very similar to English 'apple'" },
  { word: 'boek', arabicTranslation: 'كتاب', englishTranslation: 'book', translation: 'book', phoneticAr: 'بوك', partOfSpeech: 'noun', cognitiveHint: "Similar to English 'book' or German 'Buch'" },
  { word: 'huis', arabicTranslation: 'منزل / بيت', englishTranslation: 'house', translation: 'house', phoneticAr: 'هاوس', partOfSpeech: 'noun', cognitiveHint: "Similar to English 'house' or German 'Haus'" },
  { word: 'man', arabicTranslation: 'رجل', englishTranslation: 'man', translation: 'man', phoneticAr: 'مان', partOfSpeech: 'noun', cognitiveHint: "Exact match with English 'man' or German 'Mann'" },
  { word: 'melk', arabicTranslation: 'حليب / لبن', englishTranslation: 'milk', translation: 'milk', phoneticAr: 'ميلك', partOfSpeech: 'noun', cognitiveHint: "Similar to English 'milk' or German 'Milch'" },
];

const CURATED_HEBREW_STARTER = [
  { word: 'שלום', translation: 'hello / peace', arabicTranslation: 'سلام / أهلاً / مرحباً', englishTranslation: 'hello / peace', phonetic: 'شالوم (Shalom)', partOfSpeech: 'phrase', cognitiveHint: 'التحية الأساسية وتعني الحرفي "سلام" (تطابق سلام بالعربية).' },
  { word: 'להתראות', translation: 'goodbye / see you', arabicTranslation: 'مع السلامة / إلى اللقاء', englishTranslation: 'goodbye / see you', phonetic: 'ليهتراؤوت (Lehitraot)', partOfSpeech: 'phrase' },
  { word: 'כן', translation: 'yes', arabicTranslation: 'نعم / إيوه', englishTranslation: 'yes', phonetic: 'كين (Ken)', partOfSpeech: 'particle' },
  { word: 'לא', translation: 'no', arabicTranslation: 'لا / كلاً', englishTranslation: 'no', phonetic: 'لو (Lo)', partOfSpeech: 'particle', cognitiveHint: 'تطابق "لا" في العربية تماماً.' },
  { word: 'תודה', translation: 'thank you / thanks', arabicTranslation: 'شكراً / عفوًا', englishTranslation: 'thank you / thanks', phonetic: 'توداه (Todah)', partOfSpeech: 'phrase' },
  { word: 'בבקשה', translation: 'please / you are welcome', arabicTranslation: 'من فضلك / عفواً', englishTranslation: 'please / you are welcome', phonetic: 'بيفاكاشاه (Bevakasha)', partOfSpeech: 'phrase' },
  { word: 'סליחה', translation: 'excuse me / sorry', arabicTranslation: 'عفواً / آسف', englishTranslation: 'excuse me / sorry', phonetic: 'سليخاه (Slicha)', partOfSpeech: 'phrase' },
  { word: 'מים', translation: 'water', arabicTranslation: 'ماء / مية', englishTranslation: 'water', phonetic: 'مايم (Mayim)', partOfSpeech: 'noun', cognitiveHint: 'نفس الجذر السامي لـ "ماء / مية".' },
  { word: 'בית', translation: 'house / home', arabicTranslation: 'بيت / منزل', englishTranslation: 'house / home', phonetic: 'بايت (Bayit)', partOfSpeech: 'noun', cognitiveHint: 'نفس كلمة "بيت" العربية.' },
  { word: 'ספר', translation: 'book', arabicTranslation: 'كتاب / سِفر', englishTranslation: 'book', phonetic: 'سيفير (Sefer)', partOfSpeech: 'noun', cognitiveHint: 'نفس كلمة "سِفر" العربية.' },
];

function getPosWeight(pos) {
  if (!pos) return 8;
  const p = pos.toLowerCase();
  if (['pron', 'conj', 'prep', 'det', 'particle', 'article', 'pronoun', 'preposition', 'conjunction'].includes(p)) return 1;
  if (['num', 'adv', 'numeral', 'adverb'].includes(p)) return 2;
  if (['adj', 'verb', 'adjective'].includes(p)) return 3;
  if (['noun'].includes(p)) return 4;
  if (['intj', 'phrase', 'interjection'].includes(p)) return 5;
  return 8;
}

function sanitizeGloss(rawGloss) {
  if (!rawGloss) return null;
  const text = rawGloss.replace(/\([^)]+\)/g, '').replace(/\s+/g, ' ').trim();
  if (text.length < 2 || text.length > 130) return null;
  if (/^(inflection of|alternative form of|alternative spelling of|misspelling of|obsolete form of|archaic form of|dated form of|plural of|past participle of|present participle of|comparative degree of|superlative degree of|genitive of|dative of|accusative of|diminutive of|feminine of|masculine of|first-person|second-person|third-person|see |surname|given name|male given name|female given name)/i.test(text)) {
    return null;
  }
  return text;
}

function extractGender(data) {
  const tags = new Set();
  if (Array.isArray(data.tags)) data.tags.forEach((t) => tags.add(String(t).toLowerCase()));
  if (Array.isArray(data.head_templates)) {
    for (const ht of data.head_templates) {
      const exp = String(ht.expansion || '').toLowerCase();
      if (/\bm\b|masculine/.test(exp)) tags.add('masculine');
      if (/\bf\b|feminine/.test(exp)) tags.add('feminine');
      if (/\bn\b|neuter/.test(exp)) tags.add('neuter');
    }
  }
  if (Array.isArray(data.senses)) {
    for (const s of data.senses) {
      if (Array.isArray(s.tags)) s.tags.forEach((t) => tags.add(String(t).toLowerCase()));
    }
  }
  if (tags.has('masculine')) return 'm';
  if (tags.has('feminine')) return 'f';
  if (tags.has('neuter')) return 'n';
  return undefined;
}

function downloadKaikkiJsonl(dirName, fileName, destPath) {
  return new Promise((resolve, reject) => {
    const reqPath = `/dictionary/${dirName}/kaikki.org-dictionary-${fileName}.jsonl`;
    const req = https.get(
      {
        hostname: 'kaikki.org',
        path: reqPath,
        headers: {
          'User-Agent': 'ThinkingBridge-DictPipeline/2.0',
          'Accept-Encoding': 'gzip, deflate',
        },
      },
      (res) => {
        if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode} for ${reqPath}`));
          return;
        }
        const file = fs.createWriteStream(destPath);
        const stream = res.headers['content-encoding'] === 'gzip' ? res.pipe(zlib.createGunzip()) : res;
        stream.pipe(file);
        file.on('finish', () => file.close(resolve));
        file.on('error', reject);
      }
    );
    req.on('error', reject);
  });
}

async function ingestLanguage({ key, dirName, fileName, constName, maxEntries, starterEntries, includeGender, tsHeader }) {
  const cacheFile = path.join(CACHE_DIR, `kaikki-${key}.jsonl`);
  if (!fs.existsSync(cacheFile) || fs.statSync(cacheFile).size < 50000) {
    console.log(`[expand-dicts] Downloading ${fileName} from Kaikki.org...`);
    await downloadKaikkiJsonl(dirName, fileName, cacheFile);
    const mb = (fs.statSync(cacheFile).size / (1024 * 1024)).toFixed(1);
    console.log(`[expand-dicts] Downloaded ${fileName} (${mb} MB)`);
  } else {
    const mb = (fs.statSync(cacheFile).size / (1024 * 1024)).toFixed(1);
    console.log(`[expand-dicts] Using cached ${fileName} (${mb} MB)`);
  }

  const entriesMap = new Map();
  const starterWords = new Set(starterEntries.map((e) => e.word.toLowerCase()));

  const rl = readline.createInterface({
    input: fs.createReadStream(cacheFile, { encoding: 'utf8' }),
    crlfDelay: Infinity,
  });

  for await (const line of rl) {
    if (!line || !line.trim()) continue;
    let data;
    try {
      data = JSON.parse(line);
    } catch {
      continue;
    }
    const word = typeof data.word === 'string' ? data.word.trim() : '';
    if (!word || word.length < 2 || word.length > 36) continue;
    if (word.startsWith('-') || word.endsWith('-') || word.includes(' ') || /\d/.test(word)) continue;
    if (starterWords.has(word.toLowerCase())) continue;

    // Skip proper nouns so dictionary is packed with real learnable vocabulary
    const pos = String(data.pos || '').toLowerCase();
    if (pos === 'name' || pos === 'proper noun') continue;

    let validGloss = null;
    if (Array.isArray(data.senses)) {
      for (const sense of data.senses) {
        // Skip purely form-of / inflection-of senses
        if (Array.isArray(sense.form_of) && sense.form_of.length > 0) continue;
        if (Array.isArray(sense.tags) && sense.tags.includes('form-of')) continue;
        if (Array.isArray(sense.glosses)) {
          for (const g of sense.glosses) {
            const cleaned = sanitizeGloss(g);
            if (cleaned) {
              validGloss = cleaned;
              break;
            }
          }
        }
        if (validGloss) break;
      }
    }
    if (!validGloss) continue;

    const posWeight = getPosWeight(pos);
    const gender = includeGender && pos === 'noun' ? extractGender(data) : undefined;

    if (entriesMap.has(word)) {
      const existing = entriesMap.get(word);
      if (!existing.translation.includes(validGloss) && existing.senseCount < 2) {
        existing.translation += `; ${validGloss}`;
        existing.senseCount += 1;
      }
      if (posWeight < existing.posWeight) existing.posWeight = posWeight;
      if (!existing.gender && gender) existing.gender = gender;
    } else {
      entriesMap.set(word, {
        word,
        translation: validGloss,
        partOfSpeech: pos || undefined,
        gender,
        posWeight,
        senseCount: 1,
      });
    }
  }

  let ranked = Array.from(entriesMap.values());
  ranked.sort((a, b) => {
    if (a.posWeight !== b.posWeight) return a.posWeight - b.posWeight;
    if (a.senseCount !== b.senseCount) return b.senseCount - a.senseCount;
    return a.word.length - b.word.length;
  });

  const capped = ranked.slice(0, maxEntries - starterEntries.length).map((e) => {
    const out = { word: e.word, translation: e.translation };
    if (e.partOfSpeech) out.partOfSpeech = e.partOfSpeech;
    if (e.gender) out.gender = e.gender;
    return out;
  });

  const finalEntries = [...starterEntries, ...capped];
  const outPath = path.join(OUT_DIR, `${key}Dictionary.ts`);
  const content = `${tsHeader}export const ${constName} = ${JSON.stringify(finalEntries)};\n`;
  fs.writeFileSync(outPath, content, 'utf8');
  const sizeMB = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
  console.log(`[expand-dicts] Wrote ${key}Dictionary.ts: ${finalEntries.length} real entries (${sizeMB} MB)`);
}

async function main() {
  await ingestLanguage({
    key: 'german',
    dirName: 'German',
    fileName: 'German',
    constName: 'GERMAN_DICTIONARY',
    maxEntries: 20000,
    starterEntries: CURATED_SWISS_DACH_GERMAN,
    includeGender: true,
    tsHeader: `// Real Wiktionary (Kaikki.org CC-BY-SA) + Curated Swiss/DACH German Dictionary\n`,
  });

  await ingestLanguage({
    key: 'dutch',
    dirName: 'Dutch',
    fileName: 'Dutch',
    constName: 'DUTCH_DICTIONARY',
    maxEntries: 18000,
    starterEntries: CURATED_DUTCH_STARTER,
    includeGender: false,
    tsHeader: `// Real Wiktionary (Kaikki.org CC-BY-SA) + Curated Starter Dutch Dictionary\n`,
  });

  await ingestLanguage({
    key: 'hebrew',
    dirName: 'Hebrew',
    fileName: 'Hebrew',
    constName: 'HEBREW_DICTIONARY',
    maxEntries: 15000,
    starterEntries: CURATED_HEBREW_STARTER,
    includeGender: false,
    tsHeader: `// Real Wiktionary (Kaikki.org CC-BY-SA) + Curated Semitic-Bridge Hebrew Dictionary\n`,
  });

  console.log('[expand-dicts] All 3 flagship dictionaries expanded successfully!');
}

main().catch((err) => {
  console.error('[expand-dicts] Fatal error:', err);
  process.exit(1);
});
