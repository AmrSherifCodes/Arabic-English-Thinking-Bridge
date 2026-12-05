# AGENTS.md — Thinking Bridge ("اقرأ — جسر التفكير", tb-eg.vercel.app)

> **Token-Saving Map for AI Agents:** Read this file first instead of scanning the repo. All active app code lives under `src/`, `public/`, `android/`, and `api/`.

---

## 1. Product & Audience
- **What it is:** 100% free, ad-free, **offline-first** Arabic & English PWA + Capacitor Android app for everyday learners and families worldwide (Arabic-first RTL, seamless English LTR).
- **Two Hero Pillars (must work 100% offline on Android & iOS):**
  1. **Quran Sanctuary (`src/features/quran/`)** — 604-page Madani Mushaf, offline surah JSONs (`public/data/quran/1..114.json`), self-hosted `amiri-quran` fonts, Hifz highlights, 3-mirror audio failover + per-Surah/Juz download manager.
  2. **Language Learning (`src/features/languages/`, `src/progression/`)** — Cognitive structure-first lessons, SM-2 review, pre-baked Egyptian Arabic (Salma & Shakir) + English neural MP3s (`public/audio/`), Word Bank, Story/Comms practice.
- **Zero-Server Principle:** All user progress lives locally (`localStorage` / `IndexedDB`). Never add mandatory sign-up walls, tracking SDKs, or blocking server calls.

---

## 2. Architecture Map (Where Things Live)

| Area | Key Paths | Purpose |
|---|---|---|
| **Entry & Shell** | `index.html`, `src/main.tsx`, `src/App.tsx` | Bootstraps React 19, Capacitor StatusBar, PWA SW (`virtual:pwa-register`), and view routing |
| **Home & Module Entry** | `src/app/ModuleEntry.tsx`, `src/app/modules.ts`, `src/app/useAppNavigation.ts`, `src/app/ShellChrome.tsx` | Modular launcher (`HomeHeroBlock` with 1-tap Languages + Quran CTAs, Offline Ready pill, iOS/Android install pills) and tab dock |
| **Onboarding** | `src/components/Onboarding/V14OnboardingFlow.tsx`, `src/utils/ageProfile.ts` | Family-safe age selector (Child / Youth / Adult) + 3-card plain-language intro |
| **Quran** | `src/features/quran/QuranSanctuaryView.tsx`, `MadaniMushafPageView.tsx`, `hifzEngine.ts`, `quranDownloadManager.ts`, `src/native/quranAudioBridge.ts` | Madani Mushaf, Hifz tracking, iOS `playsInline` audio reuse + Android native `QuranAudioPlugin.java` |
| **Languages & Progression** | `src/features/languages/`, `src/components/progression/PathView.tsx`, `LessonRunner.tsx`, `ProfileView.tsx`, `src/progression/` | Cognitive path, lessons, SM-2 spaced repetition, local backup/restore |
| **Other Modules** | `src/features/hadith/`, `src/features/nahw/`, `src/features/literacy/`, `src/features/science/`, `src/features/commsTimeline/` | Lazy-loaded modules (never pulled into initial shell chunk) |
| **Offline Audio & Storage** | `src/utils/offlineTts.ts`, `src/utils/speechEngine.ts`, `src/utils/storage.ts`, `src/hooks/usePWAInstall.ts` | Neural MP3 playback, Web Speech fallback, local persistence |
| **PWA / Headers / Build** | `vite.config.ts`, `vercel.json`, `public/manifest.webmanifest` | Workbox precache (`amiri-quran` fonts + core shell) + `CacheFirst` runtime caches for `/data/quran/`, `/audio/`, `/fonts/` |
| **Android Wrapper** | `android/` (`com.amrsherif.thinkingenglish`), `capacitor.config.ts` | Capacitor 8 Android shell + native `QuranAudioPlugin`, `LocalTranslatorPlugin`, `AppUpdaterPlugin` |
| **Optional Serverless** | `api/` | Optional Vercel functions (must degrade gracefully when offline) |

---

## 3. Hard Rules for Future Agents (Low-Token & Sustainable)

1. **Local-First Edits — NO Google Colab MCP for Web/App Code:**
   - Do **NOT** use Google Colab MCP for React, Vite, TypeScript, CSS, config edits, or builds. Keep all code edits 100% local in tight, targeted passes.
   - **ONLY** offload to Google Colab (`google-colab` MCP) for GPU compute, Python ML/TTS generation, or heavy batch audio/data processing.
2. **Do Not Scan Unrelated Files:** Check this map first, read only the exact files you need, and avoid broad repo-wide refactors.
3. **Protect Runtime Assets:** Never delete `public/audio/*`, `public/data/quran/*`, `public/fonts/*`, `public/dictionary.json`, or PWA icons/manifest.
4. **Mobile (Android + iOS) Quality Bar:**
   - Keep touch targets `>= 44–48px` (`min-h-[48px]`), respect `env(safe-area-inset-bottom)`, keep `<audio playsInline>` for iOS Safari, and never add iOS-incompatible headers (`COEP: credentialless`).
   - Keep copy jargon-free and family-friendly in both Arabic (RTL) and English (LTR).
5. **Adding New Features Cleanly:**
   - Put new modules under `src/features/<featureName>/` and lazy-load them via `lazyWithRetry()` so initial mobile bundle stays fast.
   - Keep generated outputs (`dist/`, `www/`, `*.apk`, `*.zip`, `test-results/`) out of git.
6. **Licensing:** Code is GNU AGPLv3 (`AGPL-3.0-or-later`), educational content is CC BY-NC-SA 4.0, brand names/logos reserved by Amr Sherif Abdelaal.

---

## 4. Essential Commands (PowerShell 5.1 Safe)

- **Typecheck + Build (primary verification gate):**
  ```powershell
  npx tsc --noEmit; if ($LASTEXITCODE -eq 0) { npm run build }
  ```
- **Run unit tests:** `npm test`
- **Android Capacitor build:** `npm run build:android`
- **Dev server:** `npm run dev`
