---
name: verify-thinking-bridge
description: "End-to-end browser verification skill for Thinking Bridge (tb-eg.vercel.app) at mobile Android (390x844) and desktop (1440x900) viewports. Launches on a free port (4173 or next available), verifies FocusPickerModal, Languages track scrolling, Placement Test result screen, and zero console/runtime errors."
---

# Verify Thinking Bridge

Self-verification harness for **Thinking Bridge** (`tb-eg.vercel.app`) across mobile Android (`390x844`) and desktop (`1440x900`) viewports using Playwright against a production `vite preview` build or live URL.

## Launch

Ensure `dist/` is built if running locally, or let the helper script build `dist/` automatically when absent:

```powershell
npm run build; if ($LASTEXITCODE -eq 0) { node .cursor/skills/verify-thinking-bridge/scripts/verify.mjs }
```

How launch works inside `scripts/verify.mjs`:
- Probes TCP ports starting at `4173` on `127.0.0.1` and picks the first free port.
- Serves `dist/` over `http://127.0.0.1:<freePort>` (a valid W3C Secure Context for Service Workers without self-signed SSL warnings).
- Polls `http://127.0.0.1:<freePort>/` until HTTP `200` with `<div id="root">` is returned (up to 30s).
- To verify a live or already-running server instead of spawning preview, pass `--url`:

```powershell
node .cursor/skills/verify-thinking-bridge/scripts/verify.mjs --url https://tb-eg.vercel.app --out .artifacts/verify-live
```

## Doctor

Read-only health check executed automatically before driving the browser (and runnable manually in PowerShell 5.1):

```powershell
$r = Invoke-WebRequest -Uri "http://127.0.0.1:4173/" -UseBasicParsing; if ($r.StatusCode -eq 200 -and $r.Content -match 'id="root"') { "READY" } else { throw "UNHEALTHY" }
```

Checks:
1. Target URL responds with HTTP `200`.
2. HTML contains `<div id="root">`.
3. When local, the spawned `vite preview` process is still alive (has not exited early).

## Drive

For both `mobile` (`390x844`, `hasTouch: true`, `isMobile: true`) and `desktop` (`1440x900`) in fresh incognito contexts (empty `localStorage`):

1. **FocusPickerModal & No Web Update Banner**:
   - Click `[data-testid="workspace-switcher-pill"]` and assert `[data-testid="focus-picker-modal"]` becomes visible.
   - Assert `[data-testid="focus-card-english"]`, `focus-card-quran`, `focus-card-science`, and `focus-card-literacy` are visible.
   - Wait `2200ms` (past the 1800ms update-check timer) and assert `[data-testid="update-available-banner"]` has count `0` and `document.body.innerText` does not include `تحديث جديد متاح`.
   - Assert zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth + 1`).
2. **Languages Track Vertical Scrolling**:
   - Click `[data-testid="focus-card-english"]`.
   - Wait for `[data-testid="top-scoreboard-hud"]` and `[data-testid="hud-level-pill"]`.
   - Scroll the active vertical scroll container (`document.scrollingElement` or visible scrollable container) down by `300px`, verify `scrollTop > 0`, and verify zero horizontal overflow.
3. **Placement Test Result Screen & Unclipped Footer Button**:
   - Click `[data-testid="hud-level-pill"]` to open `[data-testid="level-switcher-sheet"]`.
   - Click the placement test button inside `[data-testid="level-switcher-sheet"]`.
   - Step through `[data-testid="placement-test-modal"]` items by selecting `[data-testid^="placement-option-"]` and clicking `[data-testid="placement-continue-btn"]` until `[data-testid="placement-result-card"]` appears.
   - Scroll `[data-testid="placement-test-modal"] main` vertically if `scrollHeight > clientHeight` and confirm `scrollTop > 0`.
   - Assert `[data-testid="placement-start-journey-btn"]` is visible, unclipped (`y >= 0`, `y + height <= viewport.height + 1`), and meets the touch target minimum (`height >= 48`).
   - Click `[data-testid="placement-start-journey-btn"]` and verify `[data-testid="placement-test-modal"]` closes.
4. **Console & Runtime Integrity**:
   - Assert zero `pageerror` events and zero `console` messages of type `error` across the entire journey.

## Evidence

Proof artifacts are written to `.artifacts/verify-thinking-bridge/` (or `--out <dir>`, both under gitignored `.artifacts/`) and survive teardown:
- `report.json` — structured pass/fail results per viewport and check, plus console/page error arrays and measurements.
- `mobile-focus-picker.png`, `mobile-languages-track.png`, `mobile-placement-result.png`
- `desktop-focus-picker.png`, `desktop-languages-track.png`, `desktop-placement-result.png`

## Cleanup

`scripts/verify.mjs` wraps the entire run in `try / finally` and closes only the local preview server instance it started. Evidence under `.artifacts/` is never deleted by cleanup.

## Helpers

- `scripts/verify.mjs` — self-contained Playwright verification runner:
  ```powershell
  node .cursor/skills/verify-thinking-bridge/scripts/verify.mjs
  node .cursor/skills/verify-thinking-bridge/scripts/verify.mjs --url https://tb-eg.vercel.app --out .artifacts/verify-live
  ```
- Feature map: [`features/README.md`](features/README.md)
