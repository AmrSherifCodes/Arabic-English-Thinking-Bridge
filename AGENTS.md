# AGENTS.md — Thinking Bridge ("اقرأ — جسر التفكير", `tb-eg.vercel.app`)

> **Engineering Operating Manual (v15.0.0 — The Science Pro Release):** Read this file first instead of scanning the repo. All active app code lives under `src/`, `public/`, `android/`, and `api/`.

---

## 0. Owner Mindset — Think & Ship Like Amr

- **Grill Me Before Building:** Never blindly say yes. If a request hurts offline reliability, bloats the bundle, complicates UX, or uses the wrong tool (e.g., Colab MCP for frontend edits), push back in 2–3 direct sentences with the sharper alternative before writing code.
- **Everyday Family First:** Build for real Arabic/English users (kids, parents, students) on mid-range Android phones and iPhones with weak internet. Prefer 1-tap flows, calm museum-grade typography, and plain human wording over developer jargon or generic AI templates.
- **Zero-BS Repo Hygiene:** Leave the repo cleaner than you found it. Never drop scratch `.md` reports, test dumps, or orphan files in the root. If you replace a component, delete the dead one in the same pass.
- **Honest, Single-Pass Execution:** Batch edits into one tight pass. Never silently drop part of a plan—if something was skipped or deferred, flag it explicitly.
- **0%-Quota Handoff:** End every code task with a short summary (changed files, `tsc` + `vite build` / bundle delta, skipped items if any) plus copy-paste **PowerShell 5.1** commands (`;`, never `&&`) for `git commit` / `git push` or local preview.

---

## 1. Product Identity & Non-Negotiable Invariants

- **What It Is:** 100% free, ad-free, **offline-first** Arabic (RTL) & English (LTR) PWA + Capacitor 8 Android app (`tb-eg.vercel.app`, Android `appId`: `com.amrsherif.thinkingenglish`, `appName`: `Thinking English`).
- **Two Hero Pillars (must work 100% offline on Android & iOS):**
  1. **Quran Sanctuary (`src/features/quran/`)** — 604-page Madani Mushaf, offline Surah JSONs (`public/data/quran/1..114.json`), self-hosted `amiri-quran` fonts, Hifz engine (`hifzEngine.ts`), 3-mirror audio failover (`cdn.islamic.network`, `everyayah.com`, `cdn.alquran.cloud`), and per-Surah/Juz download manager (`quranDownloadManager.ts`).
  2. **Language Learning (`src/features/languages/`, `src/progression/`, `src/components/progression/`)** — Cognitive structure-first lessons, SM-2 spaced repetition, pre-baked Egyptian Arabic (Salma & Shakir) + English neural MP3s (`public/audio/`), Word Bank, Story & Comms practice.
- **Zero-Server Rule:** All learner progress lives locally (`localStorage`, Cache API, Capacitor `Directory.Data`, IndexedDB). Never add mandatory login/sign-up walls, tracking SDKs, or blocking server calls. Optional Vercel functions under `api/` (`/api/gemini`, `/api/tts`, `/api/agent`, `/api/v8`) MUST degrade gracefully offline.
- **Licensing:** Source code is GNU AGPLv3 (`AGPL-3.0-or-later`); educational content is CC BY-NC-SA 4.0; brand names/logos reserved by Amr Sherif Abdelaal.

---

## 2. Exact Routing, Module Registry & Lazy-Loading Contract

### Core Module Registry (`src/app/modules.ts`)
Pure storage-only file (zero React/UI imports so it never pulls module code upfront). Persisted in `tb.selectedModules.v1` (legacy fallback: `tb.preferredDoor`).

| `ModuleId` | Arabic Label | English Label | Route Path | `MainView` |
|---|---|---|---|---|
| `languages` | اللغات | Languages | `/languages` | `{ name: 'shell' }` |
| `quran` | القرآن الكريم | Holy Quran | `/quran` | `{ name: 'quran' }` |
| `hadith` | صحيح البخاري | Sahih al-Bukhari | `/hadith` | `{ name: 'hadith' }` |
| `nahw` | النحو | Grammar | `/nahw` | `{ name: 'nahw' }` |
| `literacy` | محو الأمية وكي جي | Literacy & KG | `/literacy` | `{ name: 'literacy' }` |
| `science` | علوم+ (كيمياء) | Science+ (Chem) | `/science` | `{ name: 'science' }` |

### Entry, View & Tab Unions (`src/app/useAppNavigation.ts`, `src/App.tsx`)
- **Single-Entry Rule (`resolveEntryView`):** `0` saved modules → `'picker'` (`ModulePicker`); `1` → straight into that module (`'languages'` → `'shell'`); `2+` → `'launcher'` (`ModuleLauncher`).
- **`AppTab` (inside `'shell'`):** `'path' | 'arcade' | 'practice' | 'profile'`
- **`MainView`:** `'picker' | 'launcher' | 'shell' | 'quran' | 'hadith' | 'nahw' | 'literacy' | 'science'`
- **Full `AppView` Union (28 views):**
  `picker`, `launcher`, `shell`, `android`, `teacher`, `voice`, `flashcards` (`deckId?`), `corporate`, `clarifying`, `preferences`, `admin`, `admin-console`, `verify` (`code?`), `maintenance`, `pronunciation`, `studio`, `language-game`, `story` (`chapterId?`), `zombie-story` (redirects to `story` when `isChildProfile()`), `hacker-terminal`, `exam`, `dictionary`, `quran`, `hadith`, `nahw`, `literacy`, `science`, `privacy`.
- **Direct URL Routes (`resolveViewFromLocation`):** module paths, `/story`, `/zombie-story` (`/zombiestory`, `/last-crossing`), `/exam`, `/privacy`, `/android`, `/language-game`, `/teacher`, `/admin` (`admin-console`), `/verify/:code`, `?admin=true` (`studio`). Legacy `/app`, `?app`, `?landing`, `?src` are stripped on boot via `history.replaceState`.
- **Android Hardware Back:** Dispatches cancelable `tb:hardware-back` `CustomEvent` first, then unwinds `activeLessonNode` → `launchGateOpen` → sub-view (`goHome`) → multi-module entry (`goEntry`) → `CapApp.exitApp()`.

### Lazy-Loading Contract
- **New Features:** Place under `src/features/<featureName>/` and lazy-load via `lazyWithRetry()` (`src/utils/lazyWithRetry.ts`). Never import feature modules eagerly into `src/App.tsx` or `src/app/modules.ts`. This includes the lazy-loaded 3D Molecular Lab (`Molecule3DLabView` / `Molecule3DCanvas` under `src/features/science/`).
- **Shell Isolation:** The Languages workspace (`PathView`, `PracticeHubView`, `ProfileView`, `ShellChrome`, `TopScoreboardBar`, `LevelSwitcherSheet`, `DialectModePopover`, `ThemeShopModal`, `CommsMissionRunner`) is lazy-loaded so Quran/Hadith/Nahw/Literacy-only learners never download it. Sibling tabs (`PracticeHubView`, `ProfileView`) prefetch via `requestIdleCallback` once `'shell'` mounts. Standalone pages (`AndroidLandingPage`, `AdminConsoleView`, `CertificateVerifyView`) and `src/app/LazyRouteOverlays.tsx` are also lazy-loaded.
- **Manual Chunks (`vite.config.ts`):** `react-vendor`, `gemini-sdk`, `capacitor-vendor`, `icons-vendor`, and per-language `dict-*` chunks (`dict-arabic-core`, `dict-arabic-dialects`, `dict-german`, `dict-japanese`, `dict-spanish`, `dict-french`, `dict-chinese`, `dict-hindi`, `dict-greek`, `dict-russian`, `dict-italian`, `dict-portuguese`, `dict-other`).

---

## 3. Data, Persistence & Runtime Asset Map (DO NOT BREAK)

### Exact `localStorage` Keys
| Source File | Keys & Persistence Rules |
|---|---|
| `src/utils/storage.ts` | `thinking_english_progress_v1` (primary, FNV-1a `computeVaultChecksum`, `sanitizeUserProgress`, in-memory fallback), `thinking_english_progress_backup_v1` (dual-buffered redundant backup, `APP_STORAGE_VERSION = '4.3.0'`), `thinking_english_mentor_q_v1`, `thinking_english_broadcasts_v2`, `thinking_english_teacher_pin_v2` |
| `src/app/modules.ts` | `tb.selectedModules.v1` (`ModuleId[]`), `tb.preferredDoor` (legacy prefill) |
| `src/App.tsx` | `tb.progressionState`, `tb.onboardingComplete`, `tb.activeProfileConfig`, `tb.placementBand`, `hide_download_banner`; data reset preserves `ECONOMY_STORAGE_KEY`, `THEME_STORAGE_KEY`, `PERF_MODE_STORAGE_KEY` |
| `src/features/quran/quranDownloadManager.ts` | `tb.quranDownloads.v1` (JSON index keyed by `${sheikhId}:${bitrate}:${surahNumber}`) |

### Cache API, Native Filesystem & IndexedDB
- **Quran Downloaded Audio (`src/features/quran/quranDownloadManager.ts`):**
  - **Web / PWA:** Cache API store `tb-quran-audio-v1` using synthetic keys `https://tb-quran-offline.local/quran/${sheikhId}/${bitrate}/${surahNumber}/${ayahNumber}.mp3` (played via `URL.createObjectURL`, revoked after use).
  - **Native Android:** Capacitor `Filesystem` `Directory.Data` at `quran/${sheikhId}/${bitrate}/${surahNumber}/${ayahNumber}.mp3`, resolved via `Capacitor.convertFileSrc(stat.uri)`.
- **IndexedDB:** `dexie` is installed for client-side structured stores where needed. Always guard `localStorage`, `caches`, and `IndexedDB` calls with `try/catch` so strict private browsing or quota exhaustion never crashes the UI.

### Protected `public/` Runtime Assets (NEVER DELETE)
- `public/data/quran/1..114.json` — Offline Surah text & Ayah metadata
- `public/audio/*` — Pre-baked Egyptian Arabic (Salma & Shakir) + English neural `.mp3`/`.ogg`/`.wav`
- `public/fonts/amiri-quran-arabic-400.woff2`, `public/fonts/amiri-quran-latin-400.woff2` — Self-hosted Mushaf fonts
- `public/dictionary.json` — Offline dictionary payload
- PWA shell & icons: `favicon.ico`, `apple-touch-icon-180x180.png`, `pwa-64x64.png`, `pwa-192x192.png`, `pwa-512x512.png`, `maskable-icon-512x512.png`, `manifest.webmanifest`, `theme-init.js`, `landing-interactions.js`

### Workbox Precache & Runtime Caching (`vite.config.ts`)
- **SW Settings:** `registerType: 'autoUpdate'`, `skipWaiting: true`, `clientsClaim: true`, `cleanupOutdatedCaches: true`, `maximumFileSizeToCacheInBytes: 35MB`, `navigateFallback: ${BASE}index.html` (denylist: `/^\/apk/`, `/^\/download/`, `/^\/api/`).
- **Precache (`manifestTransforms`):** Core shell (`index.html`, `theme-init.js`, `landing-interactions.js`, `manifest.webmanifest`, icons, `fonts/amiri-quran-*.woff2`) + `/^assets\/(index|react-vendor|rolldown-runtime|icons-vendor)-.*\.(js|css)$/`.

| Cache Name | URL Pattern | Strategy | Expiration |
|---|---|---|---|
| `quran-surahs-cache` | `/^\/data\/quran\/.*\.json$/` (same-origin) | `CacheFirst` | 120 entries, 365d |
| `neural-audio-cache` | `/^\/audio\/.*\.(mp3\|ogg\|wav)$/` (same-origin) | `CacheFirst` | 950 entries, 90d |
| `local-fonts-cache` | `/^\/fonts\/.*\.woff2$/` (same-origin) | `CacheFirst` | 30 entries, 365d |
| `app-chunks-cache` | `/^\/assets\/.*\.(js\|css)$/` (same-origin) | `CacheFirst` | 120 entries, 30d |
| `dictionaries` | `/\/assets\/dict-.*\.js$/` | `CacheFirst` | 20 entries, 30d |
| `pyodide-runtime` / `wasm-runtime` | `/\/pyodide\/.*/` & `/\.wasm$/` | `CacheFirst` | 50 / 10 entries, 30d |
| `google-fonts-cache` | `fonts.googleapis.com` / `fonts.gstatic.com` | `CacheFirst` | 10 entries, 365d |
| `dictionary-runtime-cache` | `assets/curriculum-data-` / `assets/app-data-` | `StaleWhileRevalidate` | 30 entries, 30d |
| *(none)* | `generativelanguage.googleapis.com` | `NetworkOnly` | — |

---

## 4. Platform Hardening: iOS Safari, Android Capacitor & Vercel Headers

### Android Capacitor (`capacitor.config.ts`, `android/`)
- `webDir: 'dist'`, `server.androidScheme: 'https'`, `StatusBar` (`overlaysWebView: false`, `style: 'DARK'`, `backgroundColor: '#06101c'` / `#0B1120` in `App.tsx`). `vite.config.ts` sets `BASE = './'` when `CAPACITOR_BUILD=true`.
- **Native Android Plugins & TS Bridges** (always guard with `Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android'`):
  - `QuranAudioPlugin` (`registerPlugin('QuranAudio')`) → `src/native/quranAudioBridge.ts` (`isNativeQuranAudioAvailable`, `requestQuranNotificationPermission`, `nativeQuranPlay`/`Pause`/`Resume`/`Stop`/`Next`/`Previous`, `nativeQuranSetOptions`, `nativeQuranGetState`, `addNativeQuranStateListener`).
  - `LocalTranslatorPlugin` & `AppUpdaterPlugin` → native Android plugins in `android/` with TS bridges under `src/native/`.

### iOS Safari & Vercel Header Rules (`vercel.json`)
- **Audio:** Reuse a single `<audio playsInline>` element across Ayah/word playback so iOS Safari preserves gesture-unlocked audio.
- **Safe Areas & Keyboard:** Respect `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` (`pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))]`); on iOS Capacitor set `Keyboard.setResizeMode({ mode: KeyboardResize.Body })`.
- **NO `COEP: credentialless` / `require-corp`:** Never add `Cross-Origin-Embedder-Policy` — it breaks iOS Safari media/audio and third-party Quran CDNs. Keep `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Resource-Policy: same-origin`.
- **Required CSP (`vercel.json`):** Keep `script-src 'self' 'wasm-unsafe-eval'` (ONNX/Pyodide/WASM), `worker-src 'self' blob:`, `Permissions-Policy: microphone=(self)`, `X-Frame-Options: DENY`, and `media-src`/`connect-src` allowlists for `cdn.islamic.network`, `cdn.alquran.cloud`, `everyayah.com`, `api.alquran.cloud`, `generativelanguage.googleapis.com`, `capacitor:`.
- **Rewrites & Cache-Control (`vercel.json`):** `/download` & `/apk` → `/download.html`; `/api/admin/*`, `/api/backup/:action`, `/api/certificates/:action`, `/api/report-error`, `/api/bug-hunters` → `/api/v8`; SPA fallback → `/index.html`. HTML, `/sw.js`, `/registerSW.js`, `/manifest.webmanifest`, `/version.json` use `no-cache, no-store, must-revalidate`; `/assets/*`, `/fonts/*`, `/audio/*` use `public, max-age=31536000, immutable`; `/api/*` uses `no-store` (except `/api/tts`: `max-age=86400`).
- **PWA Add-to-Home-Screen Progress Safety:** iOS standalone PWA uses an isolated storage partition from Safari; keep JSON backup export/import (`exportUserProgressJson`, `importUserProgressJson`, `downloadProgressBackup` in `src/utils/storage.ts`) accessible so learners never lose progress.

---

## 5. UI/UX, RTL & Family-Safe Copy Bar

- **Touch & Viewport:** Every interactive button/link MUST be `>= 48px` (`min-h-[48px]`). Layouts must stay clean on `360px–430px` screens and at `150%` font scaling with **zero horizontal overflow** (`max-w-[100vw] overflow-x-clip`, `min-w-0`, `break-words`).
- **RTL / LTR Parity:** Default Arabic RTL (`dir="rtl" lang="ar"`) with seamless English LTR (`dir="ltr" lang="en"`) synced via `syncGuideDocumentDirection(guideMode)`.
- **Family-Safe, Jargon-Free Copy:** Use warm, plain Arabic & English. Never show internal/academic jargon (e.g., "CEFR", "L1-aware coaching", "SM-2", "theta") in user-facing UI. Respect `isChildProfile()` / `isUnder13` (enforces `leagueOptOut: true` and redirects `zombie-story` → `story`).

---

## 6. Agent Execution, Token-Saving & Compute Routing Rules

1. **Local-Only Web/App Work:** Perform all React, TypeScript, Vite, CSS, config, test, and build work 100% locally.
2. **Google Colab MCP (`google-colab`):** Use **ONLY** for GPU compute, Python ML/TTS synthesis, or heavy batch audio/data processing — **NEVER** for web/app code or Vite builds.
3. **Token Discipline:** Never scan `node_modules/`, `dist/`, `www/`, or `public/audio/`. Read only the exact files needed, batch related edits into one pass, and avoid unrelated refactors.
4. **Git Safety:** Never run `git commit` or `git push` unless explicitly requested by the user. Keep build/test outputs (`dist/`, `www/`, `*.apk`, `*.zip`, `test-results/`) out of git.
5. **Deeper Reference:** Consult `ARCHITECTURE.md` only when deeper subsystem diagrams or historical design context are needed.

---

## 7. Regression Guardrails ("Already Fixed — Do Not Reintroduce")

- **Offline Quran/Audio/Fonts:** Never remove `quran-surahs-cache`, `neural-audio-cache`, `local-fonts-cache`, or `amiri-quran-*.woff2` precache entries in `vite.config.ts`.
- **iOS CSP/COEP:** Never re-add `COEP: credentialless` or strip `'wasm-unsafe-eval'` / Quran audio CDN domains from `vercel.json`.
- **Install Banners:** Keep the 7-day dismiss cooldown and bottom-nav clearance on `PwaInstallBanner`, and preserve the `hide_download_banner` guard on the Android APK banner.
- **iOS Audio Reuse:** Never spawn a new `Audio()` instance per Ayah/clip on iOS; reuse the unlocked `<audio playsInline>` element.
- **Dead Code & Legacy Landing Purge:** Do not reintroduce retired marketing landing views (`/app`, `?landing=true`) or unrelated side-project code; `/` always resolves via `resolveEntryView`.

---

## 8. Verified PowerShell 5.1 Commands

> Windows PowerShell 5.1 does **not** support `&&` or `||` — always chain with `;` and check `$LASTEXITCODE`.

```powershell
# Primary verification gate (typecheck + production build)
npx tsc --noEmit; if ($LASTEXITCODE -eq 0) { npm run build }

# Local dev server (HTTPS, port 3000) & production preview
npm run dev
npm run preview

# Unit, progression, exam & E2E tests
npm test
npm run test:progression
npm run test:exam
npm run e2e

# Capacitor Android builds (sets CAPACITOR_BUILD=true -> BASE='./')
npm run build:android
npm run build:play
npm run build:direct
```
