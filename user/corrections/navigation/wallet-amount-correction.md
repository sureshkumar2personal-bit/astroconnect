# Wallet amount in the navbar (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/`.
- **Branch:** `user-side`
- **Correction list item:** 25 (marked done by the user on 2026-12-22, because of this change)

## 1. The problem

- The Instant Call & Chat page had its own "Wallet ₹500 Recharge" line.
- The navbar only had the word "Wallet", without the amount.
- The app had two wallet amounts: ₹500 for payments and a separate fixed ₹2,500 on the Wallet page.

## 2. The change

1. The Wallet line is removed from Instant Call & Chat. The number of available and busy astrologers stays.
2. The "Wallet" tab in the navbar is replaced by a button with a wallet icon and the amount, such as **₹500**. It opens the Wallet page and is highlighted there.
3. On a phone the button is in the top row beside ⋮. The logo is a little smaller on phones to make room.
4. The Wallet page uses the same balance as the navbar and payments. Adding money, withdrawing or paying changes all of them.

**Reason:** the user wants the amount visible on every page, in one place. The two amounts were joined because the navbar would otherwise show ₹500 and open a page showing ₹2,500.

Not changed: the balance on the payment page and in a live call or chat, where people need it to pay.

## 3. Files changed (`user/src/`)

- `components/Navbar/Navbar.jsx`, `Navbar.css`
- `pages/InstantList/InstantList.jsx`, `InstantList.css`
- `pages/Wallet/Wallet.jsx`
- `context/AppContext.jsx`

## 4. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Tap the amount | Opens the Wallet page; button highlighted; both show ₹500 |
| Add ₹2,000 | Wallet page and navbar both ₹2,500 |
| Withdraw ₹300 | Both ₹2,200 |
| Pay ₹260 for an instant call from the Wallet | Navbar ₹1,940 |
| 390 px, ₹500 and ₹1,25,000 | Logo, amount and ⋮ in one row; no sideways scroll |
| Light and dark mode | Readable |

Not tested: phones narrower than 390 px, tablet width, refunds.

## 5. Known limits

- The Wallet page's transaction history is still sample data: it does not list payments made elsewhere in the app, and does not add up to the balance.
- With ₹500 nothing can be withdrawn until money is added, because ₹500 must stay in the Wallet (D-32).

## Later change: appointment booking uses the same Wallet (2026-12-23)

**Problem:** Appointments had its own fixed ₹700 balance, only took Wallet payment, and forgot new bookings and refunds when the user left the page.

1. Review & Pay shows and charges the same balance as the navbar. A refund for an astrologer-cancelled appointment raises it once.
2. The user chooses AstroConnect Wallet, UPI or Saved card (D-33). The Wallet is picked first when the balance is enough; if not, it can't be picked and **Add money to Wallet** opens the normal window. Refunds always go to the Wallet (D-32).
3. The confirmation page shows "Paid with"; the appointment details show it as "Payment mode".
4. New bookings, refunds, cancellations and new times are saved in the browser (`ac-appts-v1`). A booking whose date has passed moves to Past Appointments and keeps the status Confirmed.

**Files (under `user/src/`):** `pages/Appointment/Appointment.jsx`, `pages/Appointment/Appointment.css`, `data/apptStore.js` (new).

| Test (clicks driven by a script; demo data restored) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Two slots with the Wallet, button clicked twice | ₹1,000 became ₹602; one charge |
| UPI and Saved card | Booked; Wallet unchanged |
| Balance ₹100, add ₹500, pay with the Wallet | ₹600, then ₹401 |
| Refund, button clicked twice | First run refunded twice; fixed; now ₹401 becomes ₹600 |
| Leave the page, reload | Bookings, refund and new time are kept |
| Cancel by the user | Wallet unchanged (refund to be confirmed) |
| Phone (390 px, dark) and desktop (light) | No sideways scrolling on the phone |

Not tested: screen reader, subscribing during a booking.

Known limits: new bookings do not appear on Home or in My Activity, and the Wallet page's transaction list is still sample data. An appointment that also appears on Home, when cancelled or moved here, does not change on Home.

## Later change: no extra layer on the selected Wallet button (2026-12-23)

In the light theme every round top bar button has a white inner line and a soft shadow. On the solid violet of the selected Wallet button they looked like a second layer. The selected button now has neither. Other buttons, and the Wallet button when not selected, are unchanged.

**File:** `user/src/components/Navbar/Navbar.css`.

**Tested (Orca):** build passes; selected and selected with the mouse over it, in light and dark; selected and not selected at 390 px in light. Not tested: tablet width.
