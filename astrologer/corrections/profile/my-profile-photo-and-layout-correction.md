# AS-07 · My Profile: single card, avatar photo menu

- **Status:** Completed (2026-12-24)
- **Section:** My Profile
- **Source:** Corrections requested in chat (not on the sheet yet)
- **Branch:** `astrologer-side`

## 1. Problem and fix

**Problem:** My Profile had several cards, a Profile Completion block, a Profile Photo row and an Introduction Video upload.

**Fix:** One unified card (identity on the left, sections on the right) with a single Edit button. The avatar is the photo control: View Photo, Add Photo, Delete Photo (View / Delete disabled when there is no photo). The photo row, Introduction Video and "On file" labels are removed.

## 2. Analysis (what the app already has)

- `src/components/profile/ProfileOverview.jsx`, `src/components/profile/ProfilePhoto.jsx`.
- Photo is saved with the profile (`profileActions.setPhoto` in `src/hooks/useProfile.js`) and shown in My Profile, the header avatar and Profile Preview.

## 3. Correction checklist

3 of 5 done.

- [x] Single card, one Edit button
- [x] Photo menu with View / Add / Delete
- [x] Photo row and Introduction Video removed
- [ ] Decide whether a photo change needs Platform Admin approval
- [ ] Team check
