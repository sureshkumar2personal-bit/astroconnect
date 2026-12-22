# My Activity: one row per service (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/activity`.
- **Branch:** `user-side`
- **Correction list item:** 14

## 1. The problem

No record was saved twice, but every step of a service had its own row: "question sent", "answered" and "you rated". The list showed 71 rows for 47 services. Two bookings with the same astrologer also looked the same.

## 2. The change

1. Each service has one row, showing its latest step and that step's date. The earlier dates are inside the row.
2. The rating and feedback are inside the row of the call, chat, question or appointment. Choosing **Reviews** under "Activity type" still lists all ratings.
3. Appointment rows show the appointment's date and time.
4. A cancelled question now says "was cancelled", with the date 30 days after it was sent (D-18). Before, it said "Question sent".

**Reason:** the same service appeared up to three times, so the list looked duplicated.

The date filter uses the latest step's date. Notifications are not changed.

## 3. Files changed (`user/src/pages/`)

- `Activity/activityData.js`, `Activity/MyActivityTab.jsx`
- `Profile/DeleteAccount.jsx` (separate small fix: the wallet balance there was a fixed ₹240.00; it now shows the real balance)

## 4. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| All rows opened, desktop and 390 px | 47 rows, 47 different services, 13 with a rating (71 rows before) |
| Activity type filter | Questions 6, Appointments 8, Calls 12, Chats 12, Subscriptions 3, Remedies 6, Reviews 13 |
| Search "Q-7", clear, last 7 days | 1 row; back to 47; 22 rows |
| Open an answered question from its row | Opens the right answer |
| Light and dark mode, 390 px | Readable; no sideways scroll |
| Delete Account → Review account impact | Wallet balance ₹500.00, same as the navbar |

Not tested: a rescheduled appointment, the custom date range, Delete Account with an empty wallet.
