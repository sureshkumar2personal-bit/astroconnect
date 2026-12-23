# Services are paid only from the Wallet (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, requested by the user). Decision D-33 is amended.

## 1. The problem

Payment screens also offered UPI and saved cards. The user wants one payment source: the Wallet. UPI, cards and bank are only for recharging it.

## 2. The change

1. Text Questions, Appointments, Instant Call and Chat (also Extend), offers, subscriptions, upgrades, renewals, Subscribe on the astrologer profile and the old `/session` page show only **AstroConnect Wallet** and its balance.
2. When the balance is low, Pay is off and the screen says "Not enough balance. You need ₹X more. **Recharge now**".
3. Recharge now opens Add Money on the Wallet page with the missing amount (at least ₹100). The old Add money pop-up is removed.
4. Add Money accepts UPI, a saved card or a bank (Net banking, new).
5. **Back to payment** returns to the same screen with the choices kept.
6. AstroConnect Plus AutoPay says it is taken from the Wallet.
7. The question timeline says refunds go to the Wallet (D-32).
8. Found in the test and fixed: a fast double tap on Subscribe on the astrologer profile charged twice and could take the balance below zero.

This replaces the payment choice described in `subscriptions/offer-payment-method-correction.md` and in the appointment, add money and text question notes.

## 3. Files (under `user/src/`)

- `components/WalletPay/WalletPay.jsx`, `WalletPay.css` (new)
- `components/TopUpModal/TopUpModal.jsx`, `TopUpModal.css`, `components/Dialog/Dialog.jsx`
- `context/AppContext.jsx`, `data/cardStore.js`
- `pages/TextQuestion/TextQuestion.jsx`, `askEngine.js`, `AskAstrologer.css`
- `pages/Appointment/Appointment.jsx`, `Appointment.css`
- `pages/Instant/InstantPay.jsx`, `InstantSession.jsx`, `Instant.css`
- `pages/Perks/Perks.jsx`, `Perks.css`
- `pages/Session/Session.jsx`, `pages/Wallet/Wallet.jsx`

Documents: `docs/01-user-app/00`, `06`, `07`, `08`, `09`, `10`.

## 4. Test results

| Test (clicks driven by a script; demo data restored) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Low balance on every payment above | Pay off, right missing amount, only the Wallet shown |
| Recharge now, pay, Back to payment: Text Questions (slots and Subscribe), offer, subscription, renewal, appointment for 2 people, Instant Call, astrologer profile, `/session` | Choices kept, then paid |
| Recharge by UPI, new saved card, bank | Added once each on a double tap, listed in Transaction History |
| Cancel a recharge | Nothing added |
| Double tap on Pay | One charge each (astrologer profile after the fix) |
| Phone width: offer, appointment, Instant Chat | No sideways scrolling |
| Light and dark look | Page snapshots of Text Questions, offer and Instant Chat looked right |

Also checked: an upgrade is charged once; the waiting-list "Recharge now" link opens the Wallet page with the missing amount.

Not tested: returning from the waiting-list recharge, a tablet, screen reader.

## 5. Known limits

- After Extend, the user opens Extend again themselves when back from the Wallet page.
- Reloading the Wallet page while recharging loses the kept choices.
- AstroConnect Plus AutoPay is demo text; no monthly amount is really taken.
