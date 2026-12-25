# Text Questions: answer notifications open the question (User App)

- **Status:** Done (2026-12-25)
- **Branch:** `user-side`
- **Correction list item:** none (extra change, requested by the user)

## 1. The problem

"Question answered" and "Dispute answered" opened the old "Your question" page (`/answer`) instead of Text Questions. "Question slot expiring" opened My Questions instead of Purchased Slots.

## 2. The change

1. "Question answered" and "Dispute answered", in the bell and in Activity > Notifications, open Text Questions > My Questions with that question expanded and highlighted. This also works when Text Questions is already open.
2. Answered questions and answer ratings in My Activity open the same place.
3. "Question slot expiring" opens Purchased Slots.
4. "Question answered" also opens the optional rating box (D-17) below the answer when it is not rated yet. Closing it counts as Skip: it does not open by itself again, and "Share your experience" stays.
5. Added to an opened question, from the old page: "Raise Platform Complaint" for 7 days after a dispute answer, once per question; and "View remedy" when the answer has a remedy.
6. Notifications and My Activity show the same question number as Text Questions (QTN-2026-000001, before Q-1).

The old page stays in the code: the remedy page's "View consultation" and a few older links still use it.

## 3. Files (under `user/src/`)

- `data/notifications.js` (`questionNo`, `questionLink`)
- `pages/Activity/activityData.js`
- `context/AppContext.jsx`
- `pages/TextQuestion/TextQuestion.jsx`, `askEngine.js`, `AskAstrologer.css`

## 4. Test results (separate copy of the demo data)

| Test | Result |
| --- | --- |
| `npm run build` in `user/`; check for undefined names | Passed; none |
| The three alerts from Activity > Notifications; "Question answered" from the bell | Open the right tab and question |
| Bell while on Ask New; the same alert again after closing the question; Back | Correct |
| Rating box: close, reload, rate 4 stars | Stays closed after Skip; the rating is saved |
| Platform Complaint, View remedy, My Activity | Correct |
| 390 px, dark | No sideways scroll |

The complaint and the remedy were tested with changed demo records, because no demo answer has them now. Not tested: tablet width, a screen reader.
