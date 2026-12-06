# Languages Track Vertical Scroll

## Sub-features
- Selecting **الإنجليزية واللغات** enters the Languages workspace (`TopScoreboardBar` + `PathView`).
- Full vertical scrolling across the learning path on both mobile touch viewports (`390x844`) and desktop (`1440x900`) with zero horizontal overflow.

## How to get to it (user POV)
- From `FocusPickerModal`, tap/click the **الإنجليزية واللغات** hero card (`[data-testid="focus-card-english"]`).

## Driving it with Playwright
- Click `[data-testid="focus-card-english"]`.
- Wait for `[data-testid="top-scoreboard-hud"]` and `[data-testid="hud-level-pill"]`.
- Locate the active vertical scroll container (`document.scrollingElement` or visible scrollable `main` / `overflow-y-auto` container with `scrollHeight > clientHeight + 24`), increment `scrollTop`, and assert `after > before` and `scrollWidth <= innerWidth + 1`.

## Gotchas
- `PathView` is lazy-loaded via `lazyWithRetry`, so allow the HUD to render and the route chunk to settle before measuring `scrollHeight`.
