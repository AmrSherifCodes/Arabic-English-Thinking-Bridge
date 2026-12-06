# Thinking Bridge Verification Feature Map

User-facing flows verified by `verify-thinking-bridge` across mobile (`390x844`) and desktop (`1440x900`) viewports:

1. [Focus Picker & Update Banner Guard](focus-picker.md) — First-run track selector (`FocusPickerModal`) and suppression of the native-only APK update toast (`UpdateAvailableBanner`) on web browsers.
2. [Languages Track Vertical Scroll](languages-track.md) — Entering the primary English & Languages track (`PathView`) and verifying smooth vertical scrolling without horizontal overflow.
3. [Placement Test Result & CTA](placement-test.md) — Opening the adaptive placement test from `LevelSwitcherSheet`, completing diagnostic items, scrolling the result breakdown, and verifying the bottom start CTA is unclipped.
