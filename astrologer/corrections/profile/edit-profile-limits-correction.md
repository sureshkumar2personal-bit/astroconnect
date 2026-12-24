# AS-09 · Edit Profile: document size and character limits

- **Status:** Completed (2026-12-24)
- **Section:** Edit Profile
- **Source:** Corrections requested in chat (not on the sheet yet)
- **Branch:** `astrologer-side`

## 1. Problem and fix

**Problem:** Document uploads had no size limit and the description boxes had no length limit.

**Fix:** Documents are limited to 5120 KB (5 MB) with a hint and an error message; About Me / Bio is limited to 300 characters and Experience to 200, each with a counter.

## 2. Analysis (what the app already has)

- Limits are settings in `src/data/mockProfile.js` (`MAX_DOC_MB`, `MAX_CHARS`).
- Used in `src/components/profile/ProfileEdit.jsx` and `src/components/profile/VerificationCard.jsx`.

## 3. Correction checklist

2 of 4 done.

- [x] 5120 KB document limit
- [x] Bio 300 / Experience 200 character limits
- [ ] Decide allowed file types (PDF, JPG, PNG?)
- [ ] Team check of the verification re-upload limit (not on the current page)
