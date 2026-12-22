# Offers and subscriptions: choose how to pay (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/perks`.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, requested by the user)

## 1. The problem

Buying an offer or a subscription always showed a fixed "Pay with UPI ••42". Renew charged with no payment step. Decision D-33 says users can pay with the Wallet or directly.

## 2. The change

1. **Confirm purchase**, **Subscribe / Upgrade / Downgrade** and the new **Renew plan** window show a "Pay with" list: AstroConnect Wallet, UPI, Saved card (the same methods as Instant Call and Chat).
2. The Wallet is picked first when the balance is enough. If not, it can't be picked, shows "Not enough balance", and **Add money to Wallet** appears.
3. The button says "Pay ₹…". Paying with the Wallet lowers the navbar amount.
4. The success message and Payment details show "Paid with". Older payments have no saved method, so the line is hidden.
5. AstroConnect Plus AutoPay stays on UPI.

## 3. Files changed (under `user/src/`)

- `pages/Perks/Perks.jsx`
- `pages/Perks/Perks.css`
- `data/perkStore.js`

## 4. Test results

Clicks were driven by a script in the page. The demo data was restored afterwards.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Offer paid with Wallet | ₹500 became ₹1 |
| Offer paid with UPI, then card | Purchase works, Wallet unchanged |
| Renew and Upgrade | Payment list shown; paid with UPI |
| Payment details | "Paid with" shown for new payments |
| Low balance | Wallet can't be picked; adding ₹500 makes it the selected method, and paying works |
| Phone width (390 px), dark mode | No sideways scrolling |

Found and fixed while testing: Add money opened behind the payment window.

Not tested: downgrade, paying for a subscription with the Wallet or card, screen reader.

Known limit: the Wallet page's transaction list is sample data, so these payments are not listed there.
