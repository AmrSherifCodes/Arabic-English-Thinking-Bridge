# AGENTS.md — Thinking Bridge (`اقرأ — جسر التفكير`, `tb-eg.vercel.app`)

> Active repo: `C:\Users\MSI\Arabic-English-Thinking-Bridge` · `v20.0.2` (`versionCode 20002`) · Android `com.amrsherif.thinkingbridge` · React 19 / Vite 8 / Capacitor 8 / Tailwind 4 / TS 7 / `oxlint`.

## 1. Non-Negotiable Product Rules
- **100% Free, Ad-Free, Offline-First:** Zero mandatory logins, zero API-key prompts, zero tracking SDKs. All learner data stays local (`localStorage`, Cache API, IndexedDB, Capacitor `Directory.Data`).
- **Preserve `v20.0.2` Look & All Languages:** Never inflate global fonts or remove/hide any language inside the Languages module.
- **Module Visibility (`src/app/modules.ts`):** New users default to **Languages**; **Quran** is the other unlocked core module. **Literacy** and **Science** unlock after completing 3 Languages levels (or via Advanced Settings toggle). **Hadith** and **Nahw** stay hidden from pickers/launchers without deleting underlying code.
- **Protected `public/` Assets:** Never delete `public/data/quran/1..114.json`, `public/audio/*`, `public/fonts/amiri-quran-*.woff2`, or `public/dictionary.json`.
- **Stray Folder:** Never stage or touch the stray `Microsoft/` directory in repo root.

## 2. Architecture & Lazy-Loading Contract
- **Routing (`src/app/useAppNavigation.ts`):** Module registry in `src/app/modules.ts` stays pure storage-only (zero React/UI imports). Lazy-load features via `lazyWithRetry()`.
- **Offline Caching (`vite.config.ts` & `vercel.json`):** Keep Workbox caches (`quran-surahs-cache`, `neural-audio-cache`, `local-fonts-cache`). Never add `COEP: credentialless` / `require-corp` (breaks iOS Safari audio & Quran CDNs).
- **Analytics Foundation (`src/lib/mistakeBank.ts`, `src/lib/mistakeTelemetry.ts`):** Local aggregate counters (`tb_mistake_stats.v1`) + zero-PII optional telemetry (silent no-op unless online and `VITE_MISTAKE_TELEMETRY_URL` is set).

## 3. UI/UX, Theming & Accessibility Bar
- **CSS-Token-Only Theming (`src/styles/tokens.css`, `src/index.css`):** Use `var(--bg)`, `var(--surface)`, `var(--surface-2)`, `var(--border)`, `var(--ink)`, `var(--ink-muted)`, `var(--accent)`, `var(--accent-ink)`, `var(--fever)`, `var(--gold)`, `var(--gold-ink)`. Never hardcode dark-only Tailwind colors (`text-slate-*`, `bg-[#...]`) that break `warm-daylight`, `warm-parchment`, or `alexandria-sea-breeze` WCAG 2.1 AA (`>= 4.5:1`).
- **Touch & Viewport:** Every interactive control MUST be `>= 48x48px` (`min-h-[48px]`). Zero horizontal clipping/overflow on `361px` mobile at both `100%` and `150%` `font_scale` in RTL (`ar`) and LTR (`en`).
- **Family-Safe Copy:** Plain, warm Arabic & English—never expose internal jargon (`CEFR`, `SM-2`, `theta`) in UI.

## 4. Workflow & Token Discipline
- Read only targeted files; never scan `node_modules/`, `dist/`, `www/`, or `public/audio/`.
- **PowerShell 5.1 Only:** Always chain commands with `;` (never `&&`). Never run `git commit`, `git push`, or `adb install -d` unless explicitly asked.

## 5. Verification Commands (PowerShell 5.1)
```powershell
# Lint + Typecheck + Unit Tests
npm run lint; npx tsc --noEmit; npm test

# Production Web Build
npm run build

# Android Play Debug Build & Honor 400 Live CDP Verify
npm run build; npx cap sync android; cd android; .\gradlew.bat installPlayDebug; cd ..; npm run verify:device
```
