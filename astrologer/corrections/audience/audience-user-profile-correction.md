# AS-12 · Audience → User Profile redesign

- **Status:** Completed (2026-12-24)
- **Section:** Audience
- **Source:** Corrections requested in chat (not on the sheet yet)
- **Branch:** `astrologer-side`

## 1. Problem and fix

**Problem:** The User Profile page had a summary strip, a Customer Information card, explanation texts and a large block request panel.

**Fix:** Header with name, User ID and badges and a ⋮ menu with Block / Unblock (both send a request to Platform Admin through Help & Support). Only Subscription details, Subscription history and Activity history remain.

## 2. Analysis (what the app already has)

- `src/components/audience/CustomerProfile.jsx`, styles "User Profile v3" in `src/styles/common/sections.css`.
- Block is enabled when the user is not blocked and has no open request; Unblock only when blocked.

## 3. Correction checklist

3 of 5 done.

- [x] Summary strip, Customer Information and explanation texts removed
- [x] ⋮ Block / Unblock menu
- [x] Three sections in a balanced layout
- [ ] Test Unblock with a blocked user (none in the sample data)
- [ ] Decide a proper Unblock flow with Platform Admin
