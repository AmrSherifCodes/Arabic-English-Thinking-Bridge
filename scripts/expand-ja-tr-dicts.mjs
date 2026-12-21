// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).
// Streams real Wiktionary (Kaikki.org) dumps to replace synthetic/padded entries in
// Japanese (japaneseDictionary.ts + public/packs/dict-ja.json) and Turkish (trDictionary.ts)
// with 18,000 real entries each, preserving all curated starter/bridge entries.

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
const PACKS_DIR = path.join(ROOT_DIR, 'public', 'packs');

fs.mkdirSync(CACHE_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(PACKS_DIR, { recursive: true });

const CURATED_JAPANESE_STARTER = [
  { id: 'ja-1', word: '私', kanji: '私', readingFurigana: 'わたし', romaji: 'watashi', translation: 'I / me', englishTranslation: 'I / me', arabicTranslation: 'أنا', partOfSpeech: 'pron', cefrLevel: 'A0' },
  { id: 'ja-2', word: 'こんにちは', kanji: 'こんにちは', readingFurigana: 'こんにちは', romaji: 'konnichiwa', translation: 'hello / good afternoon', englishTranslation: 'hello / good afternoon', arabicTranslation: 'مرحباً / أهلاً', partOfSpeech: 'phrase', cefrLevel: 'A0' },
  { id: 'ja-3', word: 'ありがとう', kanji: 'ありがとう', readingFurigana: 'ありがとう', romaji: 'arigatou', translation: 'thank you', englishTranslation: 'thank you', arabicTranslation: 'شكراً', partOfSpeech: 'phrase', cefrLevel: 'A0' },
  { id: 'ja-4', word: 'はい', kanji: 'はい', readingFurigana: 'はい', romaji: 'hai', translation: 'yes', englishTranslation: 'yes', arabicTranslation: 'نعم', partOfSpeech: 'intj', cefrLevel: 'A0' },
  { id: 'ja-5', word: 'いいえ', kanji: 'いいえ', readingFurigana: 'いいえ', romaji: 'iie', translation: 'no', englishTranslation: 'no', arabicTranslation: 'لا', partOfSpeech: 'intj', cefrLevel: 'A0' },
  { id: 'ja-6', word: '水', kanji: '水', readingFurigana: 'みず', romaji: 'mizu', translation: 'water', englishTranslation: 'water', arabicTranslation: 'ماء', partOfSpeech: 'noun', cefrLevel: 'A0' },
  { id: 'ja-7', word: '本', kanji: '本', readingFurigana: 'ほん', romaji: 'hon', translation: 'book', englishTranslation: 'book', arabicTranslation: 'كتاب', partOfSpeech: 'noun', cefrLevel: 'A0' },
  { id: 'ja-8', word: '学生', kanji: '学生', readingFurigana: 'がくせい', romaji: 'gakusei', translation: 'student', englishTranslation: 'student', arabicTranslation: 'طالب', partOfSpeech: 'noun', cefrLevel: 'A0' },
  { id: 'ja-9', word: '先生', kanji: '先生', readingFurigana: 'せんせい', romaji: 'sensei', translation: 'teacher / master', englishTranslation: 'teacher / master', arabicTranslation: 'أستاذ / معلم', partOfSpeech: 'noun', cefrLevel: 'A0' },
  { id: 'ja-10', word: '日本', kanji: '日本', readingFurigana: 'にほん', romaji: 'nihon', translation: 'Japan', englishTranslation: 'Japan', arabicTranslation: 'اليابان', partOfSpeech: 'noun', cefrLevel: 'A0' },
  { id: 'ja-11', word: '食べる', kanji: '食べる', readingFurigana: 'たべる', romaji: 'taberu', translation: 'to eat', englishTranslation: 'to eat', arabicTranslation: 'يأكل', partOfSpeech: 'verb', cefrLevel: 'A0' },
  { id: 'ja-12', word: '飲む', kanji: '飲む', readingFurigana: 'のむ', romaji: 'nomu', translation: 'to drink', englishTranslation: 'to drink', arabicTranslation: 'يشرب', partOfSpeech: 'verb', cefrLevel: 'A0' },
  { id: 'ja-13', word: '行く', kanji: '行く', readingFurigana: 'いく', romaji: 'iku', translation: 'to go', englishTranslation: 'to go', arabicTranslation: 'يذهب', partOfSpeech: 'verb', cefrLevel: 'A0' },
  { id: 'ja-14', word: '来る', kanji: '来る', readingFurigana: 'くる', romaji: 'kuru', translation: 'to come', englishTranslation: 'to come', arabicTranslation: 'يأتي', partOfSpeech: 'verb', cefrLevel: 'A0' },
  { id: 'ja-15', word: '見る', kanji: '見る', readingFurigana: 'みる', romaji: 'miru', translation: 'to see / to watch', englishTranslation: 'to see / to watch', arabicTranslation: 'يرى / يشاهد', partOfSpeech: 'verb', cefrLevel: 'A0' },
  { id: 'ja-16', word: '聞く', kanji: '聞く', readingFurigana: 'きく', romaji: 'kiku', translation: 'to listen / to ask', englishTranslation: 'to listen / to ask', arabicTranslation: 'يسمع / يسأل', partOfSpeech: 'verb', cefrLevel: 'A0' },
  { id: 'ja-17', word: '話す', kanji: '話す', readingFurigana: 'はなす', romaji: 'hanasu', translation: 'to speak / to talk', englishTranslation: 'to speak / to talk', arabicTranslation: 'يتحدث / يتكلم', partOfSpeech: 'verb', cefrLevel: 'A0' },
  { id: 'ja-18', word: '勉強', kanji: '勉強', readingFurigana: 'べんきょう', romaji: 'benkyou', translation: 'study', englishTranslation: 'study', arabicTranslation: 'مذاكرة / دراسة', partOfSpeech: 'noun', cefrLevel: 'A0' },
  { id: 'ja-19', word: '友達', kanji: '友達', readingFurigana: 'ともだち', romaji: 'tomodachi', translation: 'friend', englishTranslation: 'friend', arabicTranslation: 'صديق', partOfSpeech: 'noun', cefrLevel: 'A0' },
  { id: 'ja-20', word: '家族', kanji: '家族', readingFurigana: 'かぞく', romaji: 'kazoku', translation: 'family', englishTranslation: 'family', arabicTranslation: 'عائلة / أسرة', partOfSpeech: 'noun', cefrLevel: 'A0' },
];

function getPosWeight(pos) {
  if (!pos) return 8;
  const p = pos.toLowerCase();
  if (['pron', 'conj', 'prep', 'det', 'particle', 'article', 'pronoun', 'preposition', 'conjunction', 'postposition'].includes(p)) return 1;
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
  if (/^(inflection of|alternative form of|alternative spelling of|misspelling of|obsolete form of|archaic form of|dated form of|plural of|past participle of|present participle of|comparative degree of|superlative degree of|genitive of|dative of|accusative of|diminutive of|feminine of|masculine of|first-person|second-person|third-person|see |surname|given name|male given name|female given name|short for |clipping of |kyūjitai form of|shinjitai form of)/i.test(text)) {
    return null;
  }
  return text;
}

function extractJapaneseReadingAndRomaji(data) {
  let readingFurigana;
  let romaji;
  if (Array.isArray(data.forms)) {
    for (const f of data.forms) {
      if (!f || typeof f.form !== 'string') continue;
      const tags = Array.isArray(f.tags) ? f.tags : [];
      if (!romaji && tags.includes('romanization')) {
        romaji = f.form.trim();
      }
      if (!readingFurigana && (tags.includes('canonical') || tags.includes('hiragana') || tags.includes('katakana'))) {
        if (/^[\u3040-\u30ffー・]+$/.test(f.form.trim())) {
          readingFurigana = f.form.trim();
        }
      }
      if (!readingFurigana && typeof f.ruby === 'object' && Array.isArray(f.ruby)) {
        const kana = f.ruby.map((pair) => (Array.isArray(pair) ? (pair[1] || pair[0]) : '')).join('').trim();
        if (kana && /^[\u3040-\u30ffー・]+$/.test(kana)) {
          readingFurigana = kana;
        }
      }
    }
  }
  if (!readingFurigana && /^[\u3040-\u30ffー]+$/.test(data.word || '')) {
    readingFurigana = data.word;
  }
  return { readingFurigana, romaji };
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

async function ingestJapanese(maxEntries = 18000) {
  const cacheFile = path.join(CACHE_DIR, 'kaikki-ja.jsonl');
  if (!fs.existsSync(cacheFile) || fs.statSync(cacheFile).size < 50000) {
    console.log('[expand-ja-tr] Downloading Japanese from Kaikki.org...');
    await downloadKaikkiJsonl('Japanese', 'Japanese', cacheFile);
    console.log(`[expand-ja-tr] Downloaded Japanese (${(fs.statSync(cacheFile).size / (1024 * 1024)).toFixed(1)} MB)`);
  }

  const entriesMap = new Map();
  const starterWords = new Set(CURATED_JAPANESE_STARTER.map((e) => e.word));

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
    // Allow 1-char kanji/kana words, skip punctuation/latin-only/digits/spaces
    if (!word || word.length < 1 || word.length > 20) continue;
    if (/[\s\d\-a-zA-Z]/.test(word)) continue;
    if (!/[\u3040-\u30ff\u4e00-\u9fff]/.test(word)) continue;
    if (starterWords.has(word)) continue;

    const pos = String(data.pos || '').toLowerCase();
    if (pos === 'name' || pos === 'proper noun' || pos === 'character' || pos === 'kanji' || pos === 'syllable') continue;

    let validGloss = null;
    if (Array.isArray(data.senses)) {
      for (const sense of data.senses) {
        if (Array.isArray(sense.form_of) && sense.form_of.length > 0) continue;
        if (Array.isArray(sense.tags) && (sense.tags.includes('form-of') || sense.tags.includes('archaic') || sense.tags.includes('obsolete'))) continue;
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
    const { readingFurigana, romaji } = extractJapaneseReadingAndRomaji(data);

    if (entriesMap.has(word)) {
      const existing = entriesMap.get(word);
      if (!existing.translation.includes(validGloss) && existing.senseCount < 2) {
        existing.translation += `; ${validGloss}`;
        existing.senseCount += 1;
      }
      if (posWeight < existing.posWeight) existing.posWeight = posWeight;
      if (!existing.readingFurigana && readingFurigana) existing.readingFurigana = readingFurigana;
      if (!existing.romaji && romaji) existing.romaji = romaji;
    } else {
      entriesMap.set(word, {
        word,
        kanji: word,
        readingFurigana,
        romaji,
        translation: validGloss,
        partOfSpeech: pos || undefined,
        posWeight,
        senseCount: 1,
      });
    }
  }

  let sorted = Array.from(entriesMap.values());
  sorted.sort((a, b) => {
    // Prefer entries that have both reading/romaji and multiple senses
    const aRich = (a.readingFurigana ? 1 : 0) + (a.romaji ? 1 : 0);
    const bRich = (b.readingFurigana ? 1 : 0) + (b.romaji ? 1 : 0);
    if (a.posWeight !== b.posWeight) return a.posWeight - b.posWeight;
    if (aRich !== bRich) return bRich - aRich;
    if (a.word.length !== b.word.length) return a.word.length - b.word.length;
    if (a.senseCount !== b.senseCount) return b.senseCount - a.senseCount;
    return a.word.localeCompare(b.word);
  });

  const remainingSlots = Math.max(0, maxEntries - CURATED_JAPANESE_STARTER.length);
  const finalEntries = [
    ...CURATED_JAPANESE_STARTER,
    ...sorted.slice(0, remainingSlots).map((item, idx) => {
      const out = {
        id: `ja-${CURATED_JAPANESE_STARTER.length + idx + 1}`,
        word: item.word,
        kanji: item.kanji,
        translation: item.translation,
        englishTranslation: item.translation,
      };
      if (item.readingFurigana) out.readingFurigana = item.readingFurigana;
      if (item.romaji) out.romaji = item.romaji;
      if (item.partOfSpeech) out.partOfSpeech = item.partOfSpeech;
      return out;
    }),
  ];

  const jsonPayload = JSON.stringify(finalEntries);
  const tsOutPath = path.join(OUT_DIR, 'japaneseDictionary.ts');
  const packOutPath = path.join(PACKS_DIR, 'dict-ja.json');

  const tsContent = `// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Source: Wiktionary (CC BY-SA 4.0) via Kaikki.org + Curated JLPT N5 Starter Bridge.
import { JapaneseDictionaryEntry } from './types';

export const JAPANESE_DICTIONARY: JapaneseDictionaryEntry[] = ${jsonPayload};
`;

  fs.writeFileSync(tsOutPath, tsContent, 'utf8');
  fs.writeFileSync(packOutPath, jsonPayload, 'utf8');
  console.log(`[expand-ja-tr] Wrote japaneseDictionary.ts + public/packs/dict-ja.json (${finalEntries.length} entries, ${(Buffer.byteLength(jsonPayload, 'utf8') / (1024 * 1024)).toFixed(2)} MB)`);
}

async function ingestTurkish(maxEntries = 18000) {
  // Preserve the exact TURKISH_VOWEL_HARMONY_NOTE and curated 41 baseTrEntries from existing trDictionary.ts
  const trFilePath = path.join(OUT_DIR, 'trDictionary.ts');
  const existingSrc = fs.readFileSync(trFilePath, 'utf8');
  const splitMarker = '// Programmatically generate additional entries';
  const markerIdx = existingSrc.indexOf(splitMarker);
  if (markerIdx === -1) {
    throw new Error('Could not find split marker in trDictionary.ts to preserve baseTrEntries');
  }
  const preservedHeader = existingSrc.slice(0, markerIdx).trimEnd();

  // Extract existing baseTrEntries words so we don't duplicate them
  const starterWords = new Set();
  for (const m of preservedHeader.matchAll(/word:\s*'([^']+)'/g)) {
    starterWords.add(m[1].toLowerCase());
  }

  const cacheFile = path.join(CACHE_DIR, 'kaikki-tr.jsonl');
  if (!fs.existsSync(cacheFile) || fs.statSync(cacheFile).size < 50000) {
    console.log('[expand-ja-tr] Downloading Turkish from Kaikki.org...');
    await downloadKaikkiJsonl('Turkish', 'Turkish', cacheFile);
    console.log(`[expand-ja-tr] Downloaded Turkish (${(fs.statSync(cacheFile).size / (1024 * 1024)).toFixed(1)} MB)`);
  }

  const entriesMap = new Map();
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
    if (!word || word.length < 2 || word.length > 34) continue;
    if (word.startsWith('-') || word.endsWith('-') || word.includes(' ') || /\d/.test(word)) continue;
    if (starterWords.has(word.toLowerCase())) continue;

    const pos = String(data.pos || '').toLowerCase();
    if (pos === 'name' || pos === 'proper noun') continue;

    let validGloss = null;
    if (Array.isArray(data.senses)) {
      for (const sense of data.senses) {
        if (Array.isArray(sense.form_of) && sense.form_of.length > 0) continue;
        if (Array.isArray(sense.tags) && (sense.tags.includes('form-of') || sense.tags.includes('archaic') || sense.tags.includes('obsolete'))) continue;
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
    if (entriesMap.has(word)) {
      const existing = entriesMap.get(word);
      if (!existing.translation.includes(validGloss) && existing.senseCount < 2) {
        existing.translation += `; ${validGloss}`;
        existing.senseCount += 1;
      }
      if (posWeight < existing.posWeight) existing.posWeight = posWeight;
    } else {
      entriesMap.set(word, {
        word,
        translation: validGloss,
        partOfSpeech: pos || undefined,
        posWeight,
        senseCount: 1,
      });
    }
  }

  let sorted = Array.from(entriesMap.values());
  sorted.sort((a, b) => {
    if (a.posWeight !== b.posWeight) return a.posWeight - b.posWeight;
    if (a.word.length !== b.word.length) return a.word.length - b.word.length;
    if (a.senseCount !== b.senseCount) return b.senseCount - a.senseCount;
    return a.word.localeCompare(b.word);
  });

  const remainingSlots = Math.max(0, maxEntries - starterWords.size);
  const wiktionaryTrEntries = sorted.slice(0, remainingSlots).map((item) => {
    const out = { word: item.word, translation: item.translation };
    if (item.partOfSpeech) out.partOfSpeech = item.partOfSpeech;
    return out;
  });

  const tsContent = `${preservedHeader}

// Real Wiktionary (CC BY-SA 4.0) via Kaikki.org — replaces legacy synthetic padding
const wiktionaryTrEntries: DictWordEntry[] = ${JSON.stringify(wiktionaryTrEntries)};

export const trDictionary: DictWordEntry[] = [...baseTrEntries, ...wiktionaryTrEntries];
`;

  fs.writeFileSync(trFilePath, tsContent, 'utf8');
  console.log(`[expand-ja-tr] Wrote trDictionary.ts (${starterWords.size} curated + ${wiktionaryTrEntries.length} Wiktionary = ${starterWords.size + wiktionaryTrEntries.length} entries, ${(Buffer.byteLength(tsContent, 'utf8') / (1024 * 1024)).toFixed(2)} MB)`);
}

async function run() {
  await ingestJapanese(18000);
  await ingestTurkish(18000);
  console.log('[expand-ja-tr] All done!');
}

run().catch((err) => {
  console.error('[expand-ja-tr] FATAL:', err);
  process.exit(1);
});
