# AS-10 · Edit Profile: compact, consistent layout

- **Status:** Completed (2026-12-24)
- **Section:** Edit Profile
- **Source:** Corrections requested in chat (not on the sheet yet)
- **Branch:** `astrologer-side`

## 1. Problem and fix

**Problem:** Inputs were oversized and spacing was uneven; sections had different widths.

**Fix:** One full-width form with the same two-column grid in every section: 38px inputs, 12px row gap, 16px column gap, 4px label gap, 64px text boxes; Education, Experience and Certifications half width. Approval explanation notes removed.

## 2. Analysis (what the app already has)

- Styles at the end of `src/styles/common/profile.css` ("Edit Profile: one consistent form").
- A side-menu design was tried and reverted at the user's request.

## 3. Correction checklist

3 of 4 done.

- [x] Compact two-column grid
- [x] Education / Experience / Certifications half width
- [x] Approval notes removed
- [ ] Team check on phone
