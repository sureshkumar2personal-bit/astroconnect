# Needs Your Attention (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/`.
- **Branch:** `user-side`
- **Correction list item:** 22
- **Decisions (user, 2026-12-22):** "View all" opens the list on Home, not on a new page; today's remedies are one row, showing only the remedy the user has followed the most.

## 1. The problem

Ten things were waiting but only three were shown, with no count. Remedies always came first, even before an appointment about to start. Two urgent cases were missing, answers already rated could show as "Review pending", and "Read answer and rate" opened My Activity instead of the answer.

## 2. The change

1. The three most urgent rows are shown, and the heading shows the total. **View all** opens the full list on Home; **Show less** goes back. Each remedy counts as one.
2. Order: starting within the hour, cancelled by the astrologer, correction asked, appointment today, today's remedies, anything ending or starting within 2 days, paid question to send, support waiting, answer to rate, then the rest.
3. Only one of today's remedies is shown: the one the user has followed the most (most days completed). It has **Mark as Completed** (or **Add photo proof**) and **View**. "+3 more today →" shows how many others are due and opens the Remedies page. When it is completed, the next one takes its place.
   **Reason:** the user found four remedies from four astrologers too much for Home.
4. New: **the astrologer cancelled**. The user picks one of up to three free times in the next 7 days, at no extra charge, or a full refund to the Wallet (D-41).
5. New: **the astrologer asked for a correction**, with the last date to reply and **Replace question**.
6. Rated or skipped answers no longer show. The button opens the answer itself. "View appointment" opens My Appointments.
7. Opening a row makes it fill the section, as tall as Astrology Updates, and hides the others until it is closed. **Reason:** the user asked for three rows first and only the opened one after a tap. Details are not repeated. On a phone the time left is shown under the text; before, it was hidden.

**Reason:** people could miss a paid question, a refund choice or an appointment, because only three items showed and not in order of urgency.

**Runner or Needs Your Attention?** The runner shows general news and cannot be tapped. This section shows only the user's own tasks, each with an action.

## 3. Files changed (`user/src/`)

- `pages/Home/Home.jsx`, `Home.css`
- `context/AppContext.jsx`

## 4. Test results

Urgent cases were simulated by changing the demo data, which was restored afterwards.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Count, View all, Show less | 10 items in 7 rows; three rows when closed |
| Today's remedy | Lakshmi Varma, 3 days completed, "+3 more today" |
| Mark as Completed | Count 10 to 9; Rahul Menon (2 days completed) is next, "+2 more today" |
| View; arrow | Opens that remedy; opens the Remedies page |
| Appointment in 10 min, cancelled appointment, correction | In this order at the top |
| Cancelled: pick a new time, tapped twice | Moved once; booked again, no charge |
| Cancelled: full refund, tapped twice | Refunded once: ₹500 to ₹699, also in the navbar |
| Replace question | Opens the existing window |
| Read answer and rate | Opens the answer |
| Rated answer | Not shown |
| 390 px, dark mode | Readable; no sideways scroll |

Not tested: renewing a subscription (none ends within 7 days), a remedy that needs a photo, sending the corrected question from here.

## 5. Known limit

The My Appointments page does not yet offer the new time or refund choice for these shared records; the choice is on Home.
