# Alerts and Needs Your Attention: open the exact item, highlighted (User App)

- **Status:** Done (2026-12-26)
- **Branch:** `user-side`
- **Correction list item:** none (extra change, requested by the user)

## 1. The problem

"Question slot expiring", "New remedy assigned", "Remedy completed", "New login", "Mobile number verified" and "Instant Call and Chat prices" opened a page without showing the item. The two sample wallet alerts highlighted a payment with a different amount.

## 2. The change

1. Every alert opens its page and highlights the item: the slot (also expanded), the remedy, the device, the mobile number, or the astrologer list with prices.
2. "Remedy reminder" still opens the day that is due.
3. The two sample wallet alerts now match real Wallet records: 1,000 rupees added and 500 rupees refunded. Saved demo data follows too.
4. Subscription alerts and appointment alerts logged by the app highlight that plan or appointment.
5. Needs Your Attention: one item due opens and highlights that item; several items of one kind are all highlighted.
6. An alert also works when its page is already open, with a filter set, or when the same alert is opened again.

Quiet rows in Needs Your Attention ("No remedies due today") have no item, so nothing is highlighted.

## 3. Files (under `user/src/`)

- `App.jsx`, `components/FocusRow/focusRow.js`
- `context/AppContext.jsx`, `data/notifications.js`
- `pages/Home/Home.jsx`, `pages/Remedy/Remedy.jsx`, `pages/InstantList/InstantList.jsx`
- `pages/Profile/Security.jsx`, `ui.jsx`

## 4. Test results (separate copy of the demo data)

| Test | Result |
| --- | --- |
| `npm run build` in `user/`; check for undefined names | Passed; none |
| Links of all alerts, plus added samples for a subscription started, a subscription ended and an appointment moved | All highlight the right item |
| Needs Your Attention with one and with several items | Correct |
| Same alert twice; alert while its page is open with a filter | Correct |
| 1240 px and 390 px | No sideways scroll |

Not tested: Live and campaign alerts, which no screen creates now; a screen reader.
