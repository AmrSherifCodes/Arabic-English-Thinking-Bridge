// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { VercelRequest, VercelResponse } from '@vercel/node';

const GITHUB_RELEASES_URL =
  'https://api.github.com/repos/AmrSherifCodes/Arabic-English-Thinking-Bridge/releases?per_page=100';

const EDGE_CACHE_HEADER = 'public, s-maxage=600, stale-while-revalidate=3600';

const ALLOWED_CORS_ORIGINS = new Set([
  'https://tb-eg.vercel.app',
  'https://tb-amr.vercel.app',
  'https://fekr-eg.vercel.app',
  'https://thinkingbridge.vercel.app',
  'https://arabicenglishthinkingbridge.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
  'capacitor://localhost',
  'https://localhost',
]);

interface GitHubReleaseAsset {
  name?: unknown;
  download_count?: unknown;
}

interface GitHubRelease {
  draft?: unknown;
  prerelease?: unknown;
  assets?: unknown;
}

export interface DownloadStatsPayload {
  totalDownloads: number | null;
  latestReleaseDownloads?: number;
  updatedAt?: string;
}

const PROJECT_PREVIEW_ORIGIN_RE =
  /^https?:\/\/(?:tb-eg|tb-amr|fekr-eg|thinkingbridge|arabic-?english-?thinking-?bridge)(?:-[a-z0-9-]+)?\.vercel\.app$/i;

function isAllowedOrigin(origin: string | undefined): origin is string {
  if (!origin) return false;
  if (ALLOWED_CORS_ORIGINS.has(origin)) return true;
  if (/^https?:\/\/localhost(:\d+)?$/i.test(origin)) return true;
  if (PROJECT_PREVIEW_ORIGIN_RE.test(origin)) return true;
  return false;
}

function sendJson(res: VercelResponse, statusCode: number, payload: unknown): void {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(statusCode).json(payload);
    return;
  }
  res.statusCode = statusCode;
  if (typeof res.setHeader === 'function') {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
  }
  res.end(JSON.stringify(payload));
}

function sendEmpty(res: VercelResponse, statusCode: number): void {
  if (typeof res.status === 'function') {
    res.status(statusCode).end();
    return;
  }
  res.statusCode = statusCode;
  res.end();
}

function sumReleaseApkDownloads(release: GitHubRelease): number {
  if (!Array.isArray(release.assets)) return 0;
  let sum = 0;
  for (const rawAsset of release.assets) {
    if (!rawAsset || typeof rawAsset !== 'object') continue;
    const asset = rawAsset as GitHubReleaseAsset;
    if (typeof asset.name !== 'string' || !asset.name.toLowerCase().endsWith('.apk')) {
      continue;
    }
    const count = Number(asset.download_count);
    if (Number.isFinite(count) && count > 0) {
      sum += Math.floor(count);
    }
  }
  return sum;
}

export function aggregateApkDownloads(releases: unknown): {
  totalDownloads: number;
  latestReleaseDownloads: number;
} | null {
  if (!Array.isArray(releases)) return null;

  const published = releases.filter(
    (item): item is GitHubRelease =>
      Boolean(item) && typeof item === 'object' && (item as GitHubRelease).draft !== true
  );

  let totalDownloads = 0;
  for (const release of published) {
    totalDownloads += sumReleaseApkDownloads(release);
  }

  const latestStable =
    published.find((release) => release.prerelease !== true) ?? published[0];
  const latestReleaseDownloads = latestStable ? sumReleaseApkDownloads(latestStable) : 0;

  return { totalDownloads, latestReleaseDownloads };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const origin = typeof req?.headers?.origin === 'string' ? req.headers.origin : undefined;
  if (typeof res.setHeader === 'function') {
    if (isAllowedOrigin(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    } else {
      res.setHeader('Access-Control-Allow-Origin', '*');
    }
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('X-Content-Type-Options', 'nosniff');
  }

  const method = req?.method || 'GET';

  if (method === 'OPTIONS') {
    if (typeof res.setHeader === 'function') {
      res.setHeader('Cache-Control', 'no-store');
    }
    sendEmpty(res, 204);
    return;
  }

  if (method !== 'GET' && method !== 'HEAD') {
    if (typeof res.setHeader === 'function') {
      res.setHeader('Allow', 'GET, HEAD, OPTIONS');
      res.setHeader('Cache-Control', 'no-store');
    }
    sendJson(res, 405, { totalDownloads: null });
    return;
  }

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'ThinkingBridge',
  };
  const githubToken = process.env.GITHUB_TOKEN?.trim();
  if (githubToken) {
    headers.Authorization = `Bearer ${githubToken}`;
  }

  try {
    const response = await fetch(GITHUB_RELEASES_URL, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      if (typeof res.setHeader === 'function') {
        res.setHeader('Cache-Control', 'no-store');
      }
      if (method === 'HEAD') {
        sendEmpty(res, 200);
        return;
      }
      sendJson(res, 200, { totalDownloads: null });
      return;
    }

    const data: unknown = await response.json().catch(() => null);
    const aggregated = aggregateApkDownloads(data);

    if (!aggregated) {
      if (typeof res.setHeader === 'function') {
        res.setHeader('Cache-Control', 'no-store');
      }
      if (method === 'HEAD') {
        sendEmpty(res, 200);
        return;
      }
      sendJson(res, 200, { totalDownloads: null });
      return;
    }

    if (typeof res.setHeader === 'function') {
      res.setHeader('Cache-Control', EDGE_CACHE_HEADER);
    }

    if (method === 'HEAD') {
      sendEmpty(res, 200);
      return;
    }

    const payload: DownloadStatsPayload = {
      totalDownloads: aggregated.totalDownloads,
      latestReleaseDownloads: aggregated.latestReleaseDownloads,
      updatedAt: new Date().toISOString(),
    };
    sendJson(res, 200, payload);
  } catch {
    if (typeof res.setHeader === 'function') {
      res.setHeader('Cache-Control', 'no-store');
    }
    if (method === 'HEAD') {
      sendEmpty(res, 200);
      return;
    }
    sendJson(res, 200, { totalDownloads: null });
  }
}
