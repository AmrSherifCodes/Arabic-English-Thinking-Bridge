// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Generates compact lazy-loadable JSON dictionary packs for optional expansion languages
// so Android base APK/AAB stays lean while preserving 100% offline expansion capability.

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'packs');

const OPTIONAL_LANGS = [
  { code: 'ru', file: 'src/data/dictionaries/russianDictionary.ts', exportName: 'RUSSIAN_DICTIONARY', nameAr: 'الروسية', nameEn: 'Russian' },
  { code: 'el', file: 'src/data/dictionaries/greekDictionary.ts', exportName: 'GREEK_DICTIONARY', nameAr: 'اليونانية', nameEn: 'Greek' },
  { code: 'hi', file: 'src/data/dictionaries/hindiDictionary.ts', exportName: 'HINDI_DICTIONARY', nameAr: 'الهندية', nameEn: 'Hindi' },
  { code: 'pt', file: 'src/data/dictionaries/portugueseDictionary.ts', exportName: 'PORTUGUESE_DICTIONARY', nameAr: 'البرتغالية', nameEn: 'Portuguese' },
  { code: 'zh', file: 'src/data/dictionaries/chineseDictionary.ts', exportName: 'CHINESE_DICTIONARY', nameAr: 'الصينية', nameEn: 'Chinese' },
  { code: 'ja', file: 'src/data/dictionaries/japaneseDictionary.ts', exportName: 'JAPANESE_DICTIONARY', nameAr: 'اليابانية', nameEn: 'Japanese' },
];

fs.mkdirSync(OUT_DIR, { recursive: true });

const manifest = {};

for (const lang of OPTIONAL_LANGS) {
  const modUrl = pathToFileURL(path.join(ROOT, lang.file)).href;
  const mod = await import(modUrl);
  const raw = mod[lang.exportName];
  if (!Array.isArray(raw)) {
    throw new Error(`Missing array export ${lang.exportName} in ${lang.file}`);
  }
  const outPath = path.join(OUT_DIR, `dict-${lang.code}.json`);
  const payload = JSON.stringify(raw);
  fs.writeFileSync(outPath, payload, 'utf8');
  const bytes = Buffer.byteLength(payload, 'utf8');
  manifest[lang.code] = {
    code: lang.code,
    nameAr: lang.nameAr,
    nameEn: lang.nameEn,
    entries: raw.length,
    bytes,
    sizeMb: Number((bytes / (1024 * 1024)).toFixed(2)),
    url: `/packs/dict-${lang.code}.json`,
  };
  console.log(`Generated ${path.relative(ROOT, outPath)}: ${raw.length} entries (${manifest[lang.code].sizeMb} MB)`);
}

const manifestPath = path.join(OUT_DIR, 'dict-manifest.json');
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
console.log(`Wrote ${path.relative(ROOT, manifestPath)}`);
