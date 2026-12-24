# AS-11 · Profile Preview corrections

- **Status:** Completed (2026-12-24)
- **Section:** Profile Preview
- **Source:** Corrections requested in chat (not on the sheet yet)
- **Branch:** `astrologer-side`

## 1. Problem and fix

**Problem:** Profile Preview showed an Online badge, a "Speaks" label, all specializations at once and qualifications regardless of the switch.

**Fix:** Green online dot on the avatar (same presence as the header), languages without a label, first two specializations plus "+N more", and the Qualifications section follows the Qualification switch.

## 2. Analysis (what the app already has)

- `src/components/profile/ProfilePreview.jsx`, data from `src/lib/publicProfile.js`.

## 3. Correction checklist

4 of 6 done.

- [x] Online dot
- [x] "Speaks" removed
- [x] "+N more" specializations
- [x] Qualifications follow the switch
- [ ] Test the offline case
- [ ] Team check
