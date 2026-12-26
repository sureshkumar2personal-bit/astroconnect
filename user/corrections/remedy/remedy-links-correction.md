# Remedy Tracker: correct links from alerts and to the consultation (User App)

- **Status:** Done (2026-12-26)
- **Branch:** `user-side`
- **Correction list item:** none (extra change, requested by the user)

## 1. The problem

"View consultation" on a remedy opened the old answer page, or only the top of a list. The calls and chats behind remedies were not in History. "Remedy reminder" opened the remedy at the top, not at the day that is due.

## 2. The change

1. "View consultation" opens the exact record, highlighted (D-51): the question in Text Questions > My Questions, the appointment in My Appointments, or the call or chat in History. Notes and reports in the Remedy Tracker use the same link.
2. Call History and Chat History also list the calls and chats the user finishes in the app, with their own chat messages for 24 hours. A review given there is saved on the same record as the one on the session page.
3. The two sample remedies from a call and a chat now have their History records.
4. The sample question behind Lakshmi Varma's remedy is now answered, on the morning the remedy starts. Saved demo data is updated too.
5. "Remedy reminder" scrolls to the day that is due and highlights it. The other remedy alerts open the remedy at the top.
6. The button is hidden when the question has no answer to show.
7. Finished calls and chats are also in Activity > My Activity. A call or chat row there opens that record in History, highlighted.
8. The seven-day sample remedy from Arvind Nair belongs to the completed appointment with them, not to an upcoming or missed one. Saved demo data is updated too.

## 3. Files (under `user/src/`)

- `context/AppContext.jsx`
- `data/notifications.js`
- `pages/Remedy/Remedy.jsx`
- `pages/Activity/activityData.js`, `MyActivityTab.jsx`
- `pages/Instant/InstantHistory.jsx`, `instantHistoryData.js`

## 4. Test results (separate copy of the demo data)

| Test | Result |
| --- | --- |
| `npm run build` in `user/`; check for undefined names | Passed; none |
| "View consultation" on every sample remedy, with saved and with new demo data | Opens the right record |
| A note in the Remedy Tracker; Back from a question | Correct |
| Remedy reminder from the bell and from Activity > Notifications; New remedy; Remedy completed | Correct |
| Finished call and chat: History, own messages, review | Correct |
| Finished call and chat in My Activity; opening the row; the rating under Reviews | Correct |
| 1240 px and 390 px | No sideways scroll |

The finished call and chat were tested with added demo records, not by running a full session. Not tested: tablet width, a screen reader.
