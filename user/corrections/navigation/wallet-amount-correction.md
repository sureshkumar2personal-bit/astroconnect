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
