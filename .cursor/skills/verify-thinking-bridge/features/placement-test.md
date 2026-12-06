# Placement Test Result & Unclipped Bottom CTA

## Sub-features
- Adaptive placement test launched from `LevelSwitcherSheet` (`اختبار تحديد المستوى (60ث)`).
- Scrollable result breakdown (`placement-result-card`) inside `main` with a fixed bottom CTA (`placement-start-journey-btn`) that remains unclipped on `390x844` Android viewports.

## How to get to it (user POV)
- On the Languages HUD, tap `[data-testid="hud-level-pill"]`, tap `اختبار تحديد المستوى (60ث)`, answer each diagnostic item, then view the result card and tap `ابدأ من مستواك الآن`.

## Driving it with Playwright
- Click `[data-testid="hud-level-pill"]` and wait for `[data-testid="level-switcher-sheet"]`.
- Click the placement test button inside the sheet and wait for `[data-testid="placement-test-modal"]`.
- Loop through items by clicking `[data-testid^="placement-option-"]` and `[data-testid="placement-continue-btn"]` until `[data-testid="placement-result-card"]` is visible.
- Scroll `[data-testid="placement-test-modal"] main` if `scrollHeight > clientHeight`, verify `scrollTop` increases, and assert `[data-testid="placement-start-journey-btn"]` bounding box is within `0 .. viewport.height` with `height >= 48`.
- Click `[data-testid="placement-start-journey-btn"]` and verify the modal closes.

## Gotchas
- `PlacementTestModal` is lazy-loaded and uses `100dvh` with a flex `main` (`min-h-0 overflow-y-auto`) and fixed `footer`; if `min-h-0` or `h-[100dvh]` breaks, the footer CTA gets pushed below the viewport on `390x844`.
