-- Thinking Bridge — Pro+ Anonymized Mistake-Analytics Schema
-- Compatible with Cloudflare D1 (SQLite) and Turso (libSQL).
-- Strictly zero PII: no user IDs, device IDs, or free-form user input.

CREATE TABLE IF NOT EXISTS mistake_aggregates (
  lang TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  item_key TEXT NOT NULL,
  prompt_en TEXT NOT NULL DEFAULT '',
  attempts INTEGER NOT NULL DEFAULT 0,
  misses INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  PRIMARY KEY (lang, lesson_id, item_key)
);

CREATE INDEX IF NOT EXISTS idx_mistake_aggregates_lang_misses
  ON mistake_aggregates (lang, misses DESC, updated_at DESC);

-- Atomic UPSERT for each batched item in POST /api/mistake-telemetry
-- Bind parameters: ?1 = lang, ?2 = lesson_id, ?3 = item_key, ?4 = prompt_en, ?5 = attempts, ?6 = misses
INSERT INTO mistake_aggregates (lang, lesson_id, item_key, prompt_en, attempts, misses, updated_at)
VALUES (?1, ?2, ?3, ?4, ?5, ?6, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
ON CONFLICT (lang, lesson_id, item_key) DO UPDATE SET
  prompt_en = CASE WHEN excluded.prompt_en <> '' THEN excluded.prompt_en ELSE mistake_aggregates.prompt_en END,
  attempts = mistake_aggregates.attempts + excluded.attempts,
  misses = mistake_aggregates.misses + excluded.misses,
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now');

-- Example query: Top 25 hardest items for a language (for Pro+ AI explanation caching / curriculum tuning)
-- SELECT lang, lesson_id, item_key, prompt_en, attempts, misses,
--        ROUND(100.0 * misses / MAX(attempts, 1), 1) AS miss_rate_pct
-- FROM mistake_aggregates
-- WHERE lang = 'english' AND attempts >= 10
-- ORDER BY misses DESC, miss_rate_pct DESC
-- LIMIT 25;

/*
------------------------------------------------------------------------
Lightweight Cloudflare Worker Ingestion Snippet (D1 binding: env.DB)
------------------------------------------------------------------------
export default {
  async fetch(request, env) {
    if (request.method !== 'POST') {
      return new Response('Method Not Allowed', { status: 405 });
    }
    try {
      const body = await request.json();
      if (!body || body.schemaVersion !== 1 || !Array.isArray(body.items) || body.items.length > 100) {
        return new Response('Bad Request', { status: 400 });
      }
      const stmt = env.DB.prepare(
        `INSERT INTO mistake_aggregates (lang, lesson_id, item_key, prompt_en, attempts, misses, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
         ON CONFLICT (lang, lesson_id, item_key) DO UPDATE SET
           prompt_en = CASE WHEN excluded.prompt_en <> '' THEN excluded.prompt_en ELSE mistake_aggregates.prompt_en END,
           attempts = mistake_aggregates.attempts + excluded.attempts,
           misses = mistake_aggregates.misses + excluded.misses,
           updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')`
      );
      const batch = [];
      for (const item of body.items) {
        const attempts = Math.max(0, Math.min(1000, Math.floor(Number(item.attempts) || 0)));
        const misses = Math.max(0, Math.min(attempts, Math.floor(Number(item.misses) || 0)));
        if (!item.lang || !item.itemKey || (attempts === 0 && misses === 0)) continue;
        batch.push(
          stmt.bind(
            String(item.lang).slice(0, 32),
            String(item.lessonId || 'unknown').slice(0, 64),
            String(item.itemKey).slice(0, 160),
            String(item.promptEn || '').slice(0, 200),
            attempts,
            misses
          )
        );
      }
      if (batch.length > 0) await env.DB.batch(batch);
      return new Response(JSON.stringify({ ok: true, ingested: batch.length }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    } catch {
      return new Response('Invalid JSON', { status: 400 });
    }
  },
};
*/
