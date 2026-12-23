# Wallet: Transaction History fills the page height (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser at `http://localhost:5170/user/wallet`.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, requested by the user)

## 1. The problem

Transaction History always showed 3 rows a page. When Payment Methods and Saved Cards grew, it left a large empty space and many pages.

## 2. The change

1. The number of rows follows the height of the left side: more payment methods or cards give more rows and fewer pages. Never fewer than 3.
2. A row that nearly fits is still shown. A full page of rows shares out the last bit of space, so both sides end level.
3. When the number of rows changes, the page that holds the first visible row stays open.
4. Phones and other one-column widths (900 px or less) keep 3 rows, because the sections are stacked.

## 3. Files (under `user/src/pages/Wallet/`)

- `Wallet.jsx`
- `Wallet.css`

## 4. Test results

| Test (clicks driven by a script; demo data restored) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| No cards / 2 cards / 3 cards | 4 / 5 / 6 rows; 4, 3 and 3 pages of 15 transactions |
| Add a bank account, remove a card | One row more, one row less |
| Next, Previous, Credit filter, Download PDF open and closed | Work; rows adjust |
| Link from a notification (`?focus=w-refund-500`) | Opens the page with the refund |
| Phone (390 px) | 3 rows, no sideways scrolling |

Not tested: dark mode, tablet widths.
