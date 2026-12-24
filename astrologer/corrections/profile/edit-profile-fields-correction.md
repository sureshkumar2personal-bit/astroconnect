# AS-08 · Edit Profile: searchable fields and visibility switches

- **Status:** Completed (2026-12-24)
- **Section:** Edit Profile
- **Source:** Corrections requested in chat (not on the sheet yet)
- **Branch:** `astrologer-side`

## 1. Problem and fix

**Problem:** Edit Profile used plain text inputs for location, education, certifications and specialization, and private details had no visibility control.

**Fix:** One searchable Location field (e.g. "Chennai" → "Chennai, Tamil Nadu, India"); tag fields with suggestions for Education, Certifications and Specialization (Enter or comma adds, duplicates ignored); Visible / Hidden switches for Date of Birth, Gender, Mobile Number and Email (hidden by default); Qualification switch rules (off and disabled until a qualification is saved).

## 2. Analysis (what the app already has)

- Inputs: `src/components/profile/ProfileInputs.jsx`; form: `src/components/profile/ProfileEdit.jsx`.
- Lists: `src/data/locations.js`, `src/data/profileOptions.js`. Visibility defaults: `src/data/mockProfile.js`.
- Public data: `src/lib/publicProfile.js` (private details only when switched on).

## 3. Correction checklist

4 of 6 done.

- [x] Searchable Location
- [x] Tag fields for Education, Certifications, Specialization
- [x] Visibility for Date of Birth, Gender, Mobile, Email
- [x] Qualification switch rules
- [ ] Add more specialization options and keep a "Type to add" hint visible (suggested, not approved yet)
- [ ] Team check
