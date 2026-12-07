import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  isCleanDictionaryEntry,
  normalizeDictEntry,
  sanitizeDictionaryTranslation,
  searchTargetDictionaryAsync,
} from './index';

describe('Talking Dictionary integrity & secondary entry guards', () => {
  it('keeps Arabic and English fields properly oriented for Arabic-keyed English dictionary entries', () => {
    const normalized = normalizeDictEntry(
      { word: 'مطار', translation: 'airport, airfield' },
      'en',
      10
    );
    assert.equal(normalized.arabicWord, 'مطار');
    assert.equal(normalized.englishTranslation, 'airport, airfield');
    assert.equal(normalized.phonetic, '');
  });

  it('strips Wiktionary meta-clauses instead of rewriting them into broken fragments', () => {
    assert.equal(
      sanitizeDictionaryTranslation('to thank, to be grateful; verbal noun of شَكَرَ'),
      'to thank, to be grateful'
    );
    assert.equal(
      sanitizeDictionaryTranslation('verbal noun of نَدِيَ'),
      ''
    );
  });

  it('rejects malformed, mixed-script, and corrupt-glyph entries via isCleanDictionaryEntry', () => {
    assert.equal(isCleanDictionaryEntry({ word: '', translation: 'water' }, 'en'), false);
    assert.equal(isCleanDictionaryEntry({ word: 'water', translation: 'water' }, 'en'), false);
    assert.equal(isCleanDictionaryEntry({ word: 'test\uFFFD', translation: 'اختبار' }, 'en'), false);
    assert.equal(isCleanDictionaryEntry({ word: 'كتيب', translation: 'small كِتَاب : booklet' }, 'en'), false);
    assert.equal(isCleanDictionaryEntry({ word: 'مرسي', translation: 'restiform; thanks' }, 'en'), false);
    assert.equal(isCleanDictionaryEntry({ word: 'مطار', translation: 'airport, airfield' }, 'en'), true);
  });

  it('returns clean, uncorrupted results for common Talking Dictionary queries', async () => {
    for (const q of ['hello', 'water', 'airport', 'meeting', 'time', 'thank', 'book']) {
      const results = await searchTargetDictionaryAsync(q, 'en', 'ar', 15);
      assert.ok(results.length > 0, `Expected results for query "${q}"`);
      for (const entry of results) {
        const w = String(entry.word || '');
        const t = String(entry.translation || '');
        const p = String(entry.phonetic || '');
        assert.ok(w.length > 0 && t.length > 0, `Empty word/translation for "${q}"`);
        assert.equal(/[\uFFFD\u0000-\u001F\u007F-\u009F\uE000-\uF8FF]/.test(w + t + p), false);
        assert.equal(/\b(?:act\/noun|restiform|anseriform|place whither)\b/i.test(t), false, `Corrupt gloss leaked: ${t}`);
        assert.equal(/^\[.*\]$/.test(p), false, `Bracketed self-phonetic leaked: ${p}`);
      }
    }
  });
});
