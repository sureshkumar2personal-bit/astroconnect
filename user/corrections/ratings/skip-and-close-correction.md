# Ratings & Reviews: Skip and Close (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/answer` and `/user/session`.
- **Branch:** `user-side`
- **Correction list item:** 26

## 1. The problem

The rating window opened by itself after an answer or an instant session and had no way out: the user had to give stars to continue.

## 2. Reason for the rule change

Correction US-26 asks for Skip and Close options "instead of making them compulsory". Decisions **D-10** (consultations) and **D-17** (Text Questions) said the rating was mandatory, so both were amended on 2026-12-22 with the user's approval. The old wording is kept in the decision text.

## 3. The change

1. **Skip for now** closes the window and stops it opening by itself for that answer or session.
2. **Close (✕)** closes the window. For an answer, it opens again the next time the user views that answer.
3. The **Rate** button stays after either one, so the user can rate later. "(required)" is removed from it.
4. **Submit rating** without stars shows "Choose a star rating, or tap Skip for now".
5. Not changed: a submitted review cannot be edited or deleted, and a rating does not block a dispute.

## 4. Files changed

- Code (`user/src/`): `context/AppContext.jsx`, `components/Dialog/Dialog.jsx`, `pages/AnswerDetail/AnswerDetail.jsx`, `pages/Session/Session.jsx`
- Documents (`docs/01-user-app/`): `00` (D-10, D-17, P-07-10, review log), `05`, `06`, `07`, `08`, `09`

## 5. Test results

Clicks were driven by a script in the page. The ended session was set up from demo data, which was restored afterwards.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Answer: Close, then open it again | Window closes; opens again |
| Answer: Skip, then open it again | Window closes; stays closed |
| Answer: rate later with 4 stars | Saved; "Your rating" shown |
| Submit without stars | Message shown, nothing saved |
| Session at 390 px: Skip, open again | Stays closed; Rate button still there; no sideways scrolling |
| Session: Close, then rate 5 stars | Saved; Rate button gone |

Not tested: a full live session from start to end, rating from Appointments, dark mode.

## 6. Still open

- The Astrologer App decisions AD-40 and AD-129 (and AP-10-01, X-18) still say the rating is mandatory. The Astrologer team needs to agree and update them.
- `CONTEXT.md` (shared file) still says "mandatory" in the Review definition and in the D-10 and D-17 titles.
- The rating windows on the question page, Instant history and sample appointments could already be closed, so they were not changed.
