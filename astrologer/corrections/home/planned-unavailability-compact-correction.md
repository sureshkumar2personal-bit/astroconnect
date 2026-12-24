# AS-03 · Planned Unavailability: compact modal, no time fields

- **Status:** Completed (2026-12-24)
- **Section:** Home
- **Source:** Corrections requested in chat (not on the sheet yet)
- **Branch:** `astrologer-side`

## 1. Problem and fix

**Problem:** The modal opened as a large card and had All day and From / To time controls that were not needed.

**Fix:** All day and all time fields removed; the modal is 400px wide with single-line day rows and smaller padding and buttons.

## 2. Analysis (what the app already has)

- Styles: compact rules at the end of `src/styles/common/home.css` (`.tq-dialog:has(.pu-form)`).
- On phones every dialog in the app opens as a bottom sheet, so this one does too.

## 3. Correction checklist

2 of 3 done.

- [x] All day and time fields removed
- [x] Modal 400px wide, compact rows
- [ ] Team check on phone
