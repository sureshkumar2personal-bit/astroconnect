# Subscriptions: one list for all pages (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, reported by the user)

## 1. The problem

A plan renewed in My Plans did not show in Explore. My Plans, the rest of the app and Appointments each kept their own subscription list. Subscribing during a booking also took no payment and was forgotten.

## 2. The change

1. My Plans (`src/data/perkStore.js`) is the only record. Explore, the astrologer profile, My Astrologers, Home and Appointments show the same plans.
2. Subscribe, renew, upgrade, cancel and expiry in one place show on every page.
3. Subscribing on an astrologer's profile appears in My Plans. My Plans now supports every astrologer, not only three.
4. A new subscription also follows the astrologer in the whole app; Follow in Perks & Benefits does too.
5. Subscribing during a booking opens the normal Subscribe window, is paid from the Wallet, and then the booking continues.

## 3. Files (under `user/src/`)

- `data/perkStore.js`
- `context/AppContext.jsx`
- `pages/Perks/Perks.jsx`, `pages/Perks/perksData.js`
- `pages/Appointment/Appointment.jsx`, `Appointment.css`
- `components/WalletPay/WalletPay.jsx` (keeps the booking and the Subscribe window at the same time while recharging)

## 4. Test results

| Test (clicks driven by a script; demo data restored) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| The user's own renewal (Arvind Nair, Gold) | Shows in Explore, My Astrologers and Appointments |
| Renew, upgrade and cancel in My Plans | Explore changes at once |
| Subscribe on a profile, double tap | Charged once; in My Plans with its price and dates; can be upgraded there |
| Subscribe during a booking with a low balance | Recharge, back to the Subscribe window, paid, booking continues at Date & Time |
| A plan runs out while the app is open | Removed everywhere, with a notification |

Not tested: Follow from a post in Perks & Benefits, auto-renew, phone width, screen reader.

## 5. Known limits

- Text Questions uses other sample astrologers, so its subscriptions are separate.
- Demo subscriptions bought on a profile before this change are not in My Plans, so they no longer count.
