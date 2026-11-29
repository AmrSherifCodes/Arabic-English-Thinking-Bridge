#!/usr/bin/env node
// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

/**
 * Fetch or mark fixed user-submitted auto-detected bug reports from the server.
 *
 * Usage:
 *   ADMIN_API_SECRET=... node scripts/fetch-bug-reports.mjs
 *   ADMIN_API_SECRET=... node scripts/fetch-bug-reports.mjs --status all
 *   ADMIN_API_SECRET=... node scripts/fetch-bug-reports.mjs --fix bug_abc123 --note "Fixed in v12.0.1"
 *   ADMIN_API_SECRET=... node scripts/fetch-bug-reports.mjs --fix-all --note "Batch resolved"
 */

const args = process.argv.slice(2);
const baseUrl = (process.env.BUG_SERVER_URL || 'https://tb-eg.vercel.app').replace(/\/+$/, '');
const secret = (process.env.ADMIN_API_SECRET || '').trim();

if (!secret) {
  console.error('Error: ADMIN_API_SECRET environment variable is required.');
  process.exit(1);
}

function getArg(flag, fallback = '') {
  const idx = args.indexOf(flag);
  if (idx >= 0 && args[idx + 1]) return args[idx + 1];
  return fallback;
}

const fixIdsArg = getArg('--fix');
const fixAll = args.includes('--fix-all');
const fixNote = getArg('--note');
const status = getArg('--status', 'open');

async function main() {
  if (fixAll || fixIdsArg) {
    const reportIds = fixIdsArg
      ? fixIdsArg.split(',').map((s) => s.trim()).filter(Boolean)
      : [];
    const res = await fetch(`${baseUrl}/api/admin/bugs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${secret}`,
      },
      body: JSON.stringify({
        markAllFixed: fixAll,
        reportIds,
        fixNote,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data?.ok) {
      console.error('Failed to mark bugs fixed:', data);
      process.exit(1);
    }
    console.log(`Marked ${data.updatedCount} report(s) as fixed.`);
    return;
  }

  const res = await fetch(`${baseUrl}/api/admin/bugs?status=${encodeURIComponent(status)}`, {
    headers: {
      Authorization: `Bearer ${secret}`,
    },
  });
  const data = await res.json();
  if (!res.ok || !data?.ok) {
    console.error('Failed to fetch bug reports:', data);
    process.exit(1);
  }

  const reports = Array.isArray(data.reports) ? data.reports : [];
  console.log(`# Thinking Bridge Bug Inbox (${status}: ${reports.length})\n`);
  if (reports.length === 0) {
    console.log('No bug reports found.');
    return;
  }

  for (const r of reports) {
    console.log(`## [${r.status.toUpperCase()}] ${r.id} (v${r.appVersion} · ${r.platform} · ${r.viewportWidth}px)`);
    console.log(`- Route: ${r.route} | Received: ${r.receivedAt}`);
    if (r.hunterName) console.log(`- Bug Hunter: ${r.hunterName}`);
    if (r.fixNote) console.log(`- Fix Note: ${r.fixNote}`);
    for (const err of r.errors || []) {
      console.log(`- [${err.source}] ${err.message}`);
      if (err.stack) console.log(`  Stack: ${err.stack.split('\n')[0]}`);
    }
    console.log('');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
