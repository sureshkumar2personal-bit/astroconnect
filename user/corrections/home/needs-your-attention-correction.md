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

## 6. Update (2026-12-23): an answer opens in My Questions

**Reason:** the user does not want the separate answer page from here. Home and My Questions used two different sample lists, so the answers on Home were not in My Questions.

1. Tapping an "Answer from ..." row goes straight to My Questions, on the right page of the list, with that question open. The row does not expand on Home first; its arrow points right.
2. The app's answered questions are now also listed in My Questions. Rating is optional ("Share your experience"). A rating or a dispute given there is saved and removes the row from Home.
3. A row shows only while the answer can still be rated (7 days), as in My Questions.
4. One sample answer was added (Arvind Nair, "Which month is better to start my own consultancy work?").

Files (`user/src/`): `pages/Home/Home.jsx`, `Home.css`, `pages/TextQuestion/TextQuestion.jsx`, `askEngine.js`, `AskAstrologer.css`, `context/AppContext.jsx`, `data/mockData.js`.

Tested in the browser (demo data restored): both rows open the right question (page 1 and page 2 of the list), Back returns to Home, Submit tapped twice saves one rating, a dispute, reload, dark mode, 390 px. `npm run build` passed.

Not changed: the bell, My Activity and a remedy's "View consultation" still open the separate answer page.

## 7. Update (2026-12-23): remedies row and highlighted rows

**Reason:** the user does not want one remedy shown with "+3 more today"; and after a tap, the right row should be easy to find on the next page.

1. One remedy due today: Home shows only that one, with **Mark as Completed** (or **Add photo proof**) and **View**.
2. Two or more: one row, "3 remedies due today", with the astrologers' names. A tap opens the Remedies page with only those, the most followed first, and **Show all remedies**. This replaces point 3 in section 2.
3. A due remedy card on the Remedies page has **Mark as Completed**, or **Add photo proof** on a final day that needs a photo.
4. The "due today" number on the Remedies page now also counts remedies not started yet, as Home does.
5. The row the user came for is scrolled into view and glows for about 3 seconds: the question in My Questions, the appointment in My Appointments, the plan in My Plans and the benefit in My Benefits. It uses the same highlight as notifications.

Files (`user/src/`): `pages/Home/Home.jsx`, `Home.css`, `pages/Remedy/Remedy.jsx`, `Remedy.css`, `pages/TextQuestion/askEngine.js`, `AskAstrologer.css`, `pages/Perks/Perks.jsx`, `components/FocusRow/focusRow.js`, `context/AppContext.jsx`.

Tested in the browser (demo data restored): 3, 2, 1 and 0 due, completed one at a time with a double tap; the photo day; two questions, two appointments and two benefits with the same name each highlight the right row; 390 px. `npm run build` passed.

Not tested: smooth scrolling (the test tab draws no animation, so positions were checked with instant scrolling), and the plan row (no plan ends within 7 days).

## 8. Update (2026-12-23): "Submit your question" opens the paid slot

**Reason:** the button opened Purchased Slots, but the slot was not in that list, so the question could not be sent.

1. One tap opens Purchased Slots with that slot open and highlighted. **Ask now** opens the question form.
2. The app's paid slots are now listed in Purchased Slots, sorted by purchase date with the others.
3. When the question is sent, the slot becomes Used, the question is in My Questions and the row leaves Home. This stays after a reload.

Files (`user/src/`): `pages/Home/Home.jsx`, `context/AppContext.jsx`, `pages/TextQuestion/TextQuestion.jsx`, `askEngine.js`, `AskAstrologer.css`.

Tested in the browser (demo data restored): open, send with a double tap (one question, one slot used), reload, Back, 390 px. `npm run build` passed. Not tested: a slot that expires while the page is open, a personal-question slot.

Known limit: the sample slot has no transaction ID, so it shows "Not recorded".

## 9. Update (2026-12-24): only remedies, renewals and text questions

**Reason:** the user wants only these here, not support replies, answers to rate and similar rows. This replaces the order in section 2 and the answer row in section 6.

1. Shown: remedies due today; a subscription ending within 7 days; a paid text question not asked yet; a question pack ending within 7 days. The last three show the days left.
2. A subscription with auto-renew on is not shown, because it renews by itself.
3. Removed from this section only: upcoming appointments, support replies, answers to rate and question correction requests.
4. Kept as a rare extra: an appointment cancelled by the astrologer, because the new time or refund is chosen only here (section 5).
5. Order: cancelled appointment, remedies, then whichever ends first.

Files (`user/src/`): `pages/Home/Home.jsx`, `context/AppContext.jsx`.

Tested on a separate copy of the demo data: a plan ending in 5 days, today and 9 days (not shown), auto-renew on (not shown); a pack ending in 2 and 10 days (not shown); each row opens its page; a cancelled appointment with the refund tapped twice (refunded once); 390 px. `npm run build` passed.

## 10. Update (2026-12-24): always three rows

**Reason:** the user strictly wants three rows. Section 9 could leave only one or two. This replaces its points 2 and 5, and "View all" in section 2.

1. Fixed order: remedies, subscription, text question. A row with nothing due stays and opens its page: "No remedies due today", "No active subscription" (Explore), "No question waiting" (Ask New).
2. A plan that is not ending soon shows its days left in a quiet grey label. With auto-renew on it shows "Renews in ... days".
3. Two or more plans or questions share one row with the nearest days left. If paid slots and question packs are both waiting, the row opens to choose one, because they are on two pages.
4. The heading number counts only what is due. Each question left in a pack counts.
5. An appointment cancelled by the astrologer is a temporary extra row on top, until a new time or refund is chosen.
6. An opened row still fills the section until it is closed.

Files (`user/src/`): `pages/Home/Home.jsx`, `Home.css`.

Tested on a separate copy of the demo data: nothing due, one and several of each kind, auto-renew, slot and pack together, cancelled and refunded, light and dark mode, 390 px. `npm run build` passed.
