import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

interface SurahJson {
  number: number;
  ayahs: Array<{ numberInSurah: number; textUthmani: string }>;
}

describe('Offline Madani Mushaf text integrity (114 Surahs / 6,236 Ayahs)', () => {
  const quranDir = path.resolve(process.cwd(), 'public/data/quran');

  it('contains all 114 Surahs totaling exactly 6,236 non-empty Uthmani ayahs', () => {
    let totalAyahs = 0;
    for (let s = 1; s <= 114; s += 1) {
      const filePath = path.join(quranDir, `${s}.json`);
      assert.ok(fs.existsSync(filePath), `Missing Surah file ${s}.json`);
      const surah = JSON.parse(fs.readFileSync(filePath, 'utf8')) as SurahJson;
      assert.equal(surah.number, s);
      assert.ok(Array.isArray(surah.ayahs) && surah.ayahs.length > 0);
      for (const ayah of surah.ayahs) {
        assert.ok(
          typeof ayah.textUthmani === 'string' && ayah.textUthmani.trim().length > 0,
          `Empty textUthmani at ${s}:${ayah.numberInSurah}`
        );
        totalAyahs += 1;
      }
    }
    assert.equal(totalAyahs, 6236);
  });

  it('has zero false U+06E2/U+06ED small-meem artifacts in Surah Al-Baqarah 2:17-19 while preserving true Iqlab', () => {
    const s2 = JSON.parse(fs.readFileSync(path.join(quranDir, '2.json'), 'utf8')) as SurahJson;
    const a17 = s2.ayahs[16].textUthmani;
    const a18 = s2.ayahs[17].textUthmani;
    const a19 = s2.ayahs[18].textUthmani;
    const a41 = s2.ayahs[40].textUthmani;

    assert.equal(a17.includes('\u06E2'), false, '2:17 must not contain false U+06E2');
    assert.equal(a17.includes('\u06ED'), false, '2:17 must not contain false U+06ED');
    assert.equal(a18.includes('صُمٌّۢ'), true, '2:18 must preserve true Iqlab on صُمٌّۢ بُكْمٌ');
    assert.equal(a18.includes('\u06ED'), false, '2:18 must not contain false U+06ED on عُمْىٌ');
    assert.equal(a19.includes('مُحِيطٌۢ'), true, '2:19 must preserve true Iqlab on مُحِيطٌۢ بِٱلْكَـٰفِرِينَ');
    assert.equal(a19.includes('\u06ED'), false, '2:19 must not contain false U+06ED on ظُلُمَـٰتٌ وَرَعْدٌ وَبَرْقٌ');
    assert.equal(a41.includes('كَافِرٍۭ'), true, '2:41 must preserve true Iqlab on كَافِرٍۭ بِهِۦ');
  });

  it('ensures every U+06E2 and U+06ED across all 6,236 ayahs is strictly a true Iqlab before ب', () => {
    for (let s = 1; s <= 114; s += 1) {
      const surah = JSON.parse(fs.readFileSync(path.join(quranDir, `${s}.json`), 'utf8')) as SurahJson;
      for (let idx = 0; idx < surah.ayahs.length; idx += 1) {
        const ayah = surah.ayahs[idx];
        const t = ayah.textUthmani;
        for (let i = 0; i < t.length; i += 1) {
          const cp = t.codePointAt(i);
          if (cp !== 0x06e2 && cp !== 0x06ed) continue;
          const rest = t.slice(i + 1);
          const m = rest
            .replace(/^[\u064B-\u065F\u0670\u0640\u06D6-\u06DC\s]*(?:[اى][\u064B-\u065F\u0670\u0640\u06D6-\u06DC\s]*)?/, '')
            .match(/[\u0621-\u063A\u0641-\u064A\u0671]/);
          if (m) {
            assert.equal(
              m[0],
              'ب',
              `Unexpected U+${cp.toString(16).toUpperCase()} before "${m[0]}" at ${s}:${ayah.numberInSurah}`
            );
          } else {
            // End-of-ayah Iqlab: next ayah starts with ب or end-of-surah before بسم الله
            const nextAyah = surah.ayahs[idx + 1]?.textUthmani;
            if (nextAyah) {
              const nextFirst = nextAyah.match(/[\u0621-\u063A\u0641-\u064A\u0671]/)?.[0];
              assert.equal(
                nextFirst,
                'ب',
                `Unexpected end-of-ayah U+${cp.toString(16).toUpperCase()} before "${nextFirst}" at ${s}:${ayah.numberInSurah}`
              );
            }
          }
        }
      }
    }
  });
});
