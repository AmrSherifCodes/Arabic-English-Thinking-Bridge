# Focus Picker & Update Banner Guard

## Sub-features
- Editorial hero card for **الإنجليزية واللغات** (`english`) with `"المسار الأساسي"` pill badge and 1-tap start arrow.
- Compact 3-track row (`quran`, `science`, `literacy`) stacked on mobile (`390x844`) and 3-column on desktop (`1440x900`).
- Web & modal guard ensuring `UpdateAvailableBanner` (`تحديث جديد متاح`) never renders on web browsers or while `FocusPickerModal` is open.

## How to get to it (user POV)
- Open the app on the primary Languages workspace and tap the **تغيير الوضع** (`Switch Mode`) pill in the top bar (`[data-testid="workspace-switcher-pill"]`).

## Driving it with Playwright
- Wait for `[data-testid="workspace-switcher-pill"]` and click it.
- Wait for `[data-testid="focus-picker-modal"]`.
- Assert `[data-testid="focus-card-english"]`, `focus-card-quran`, `focus-card-science`, and `focus-card-literacy` are visible.
- Wait `2200ms` (longer than the 1800ms update-check timer) and assert `[data-testid="update-available-banner"]` has count `0` and page text does not contain `تحديث جديد متاح`.
- Verify `document.documentElement.scrollWidth <= window.innerWidth + 1`.

## Gotchas
- `UpdateAvailableBanner` schedules `checkForAppUpdate()` after 1800ms; waiting `< 1800ms` would miss a regression on web builds.
