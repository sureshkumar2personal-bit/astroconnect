# AS-02 · Planned Unavailability: weekly date selection

- **Status:** Completed (2026-12-24)
- **Section:** Home
- **Source:** Corrections requested in chat (not on the sheet yet)
- **Branch:** `astrologer-side`

## 1. Problem and fix

**Problem:** Planned Unavailability used From and To date fields, so the astrologer could only block one continuous range.

**Fix:** A 7-day list (day name, date, checkbox) with Previous / Next arrows over the next 90 days. Ticked days are Unavailable, unticked are Available; ticks are kept between weeks and come back when the modal is reopened.

## 2. Analysis (what the app already has)

- Modal: `src/components/home/PlannedUnavailability.jsx`; opened from `src/components/home/AvailabilityControls.jsx`.
- Saved value is now `{ dates: [YYYY-MM-DD, …] }` (`src/hooks/useAvailability.js`). Older `{ start, end }` ranges are read as a list (`puDatesOf()`).
- The 90 days start from the app date (Fri 20 Nov 2026), so the last week shows only the remaining days.

## 3. Correction checklist

5 of 7 done.

- [x] From / To fields removed
- [x] 7-day list with checkboxes and Available / Unavailable
- [x] Previous / Next limited to 90 days
- [x] Selections kept between weeks and after reopening
- [x] Save and Cancel period keep working
- [ ] Decide the maximum period and notice rule (AP-01-15, still pending)
- [ ] Team check
