# AS-04 · Header profile menu: avatar only

- **Status:** Completed (2026-12-24)
- **Section:** Header
- **Source:** Corrections requested in chat (not on the sheet yet)
- **Branch:** `astrologer-side`

## 1. Problem and fix

**Problem:** A dropdown arrow sat next to the header avatar.

**Fix:** The arrow is removed; clicking the round avatar opens View Profile and Logout below it. The avatar shows the profile photo when one exists.

## 2. Analysis (what the app already has)

- `src/components/ui/ProfileMenu.jsx` (common header on every page), styles in `src/styles/common/home.css`.

## 3. Correction checklist

3 of 4 done.

- [x] Arrow removed
- [x] Avatar opens View Profile / Logout
- [x] Profile photo shown in the avatar (AS-07)
- [ ] Team check
