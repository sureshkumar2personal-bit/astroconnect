# Add money steps and saved cards (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser at `http://localhost:5170/user/wallet`.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, requested by the user)

## 1. The problem

The small Add money window added the amount at once, without asking how to pay. Payment screens showed a fixed "Saved card · Visa ending 2290", but no page let the user add or remove a card.

## 2. The change

1. **Add money** (small window and Wallet page): choose the amount and UPI or a card, approve, processing, then "added". The balance goes up only at the end; cancelling adds nothing.
2. The approve step stands in for the UPI app or the bank's page. The UPI PIN and card OTP belong there, so AstroConnect has **no box for a PIN, OTP or CVV**.
3. **Wallet → Saved Cards:** add or remove a card. The number, name and expiry are checked. Only the card type, last 4 digits, expiry and name are kept (`ac-cards-v1` in the browser).
4. Offers, subscriptions, appointments and Instant Call/Chat list the user's own cards, with **+ Add a card**.
5. Later the same day, at the user's request: the line under Saved Cards is removed, and the card form's hint is only "Try 4111 1111 1111 1111".
6. The sample card (Visa 2290) is still there at first and can be removed.

## 3. Files (under `user/src/`)

- `data/cardStore.js` (new)
- `components/TopUpModal/TopUpModal.jsx`, `TopUpModal.css`
- `context/AppContext.jsx`
- `pages/Wallet/Wallet.jsx`, `Wallet.css`
- `pages/Instant/instantUtils.js`, `InstantPay.jsx`, `InstantRefund.jsx`
- `pages/Perks/Perks.jsx`, `Perks.css`
- `pages/Appointment/Appointment.jsx`

## 4. Test results

Clicks and typing were driven by a script; the demo data was restored.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Wrong number, wrong month, expired card, same card twice | Each blocked with its own message |
| Add and remove a card | Works; the full number is not stored |
| Wallet page: add ₹500 by card, approve clicked twice | ₹1,000 became ₹1,500 once, after processing |
| Small window: add ₹500 by UPI, approve clicked twice | ₹100 became ₹600 once |
| Cancel the payment | Balance unchanged, message shown |
| Pay by a new card: offer, appointment, Instant Call | Works; Wallet unchanged |
| Phone (390 px, dark) | No sideways scrolling |

Not tested: Instant Chat payment, refund page text, withdrawal after this change, screen reader.

Known limits: demo only, no real gateway. The approve step is shown for adding money, not yet when paying for a service by UPI or card. Money added in the small window is not listed in the Wallet page's transaction list, which is sample data.
