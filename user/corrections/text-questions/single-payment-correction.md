# Text Questions: one payment for Ask Anything and a campaign (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser at `http://localhost:5170/user/text/new`.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, requested by the user)

## 1. The problem

After choosing an astrologer, Ask Anything and the campaign each had their own total and their own "Review and pay" button. It looked like a double payment. The payment window also had no choice of payment method and did not use the Wallet.

## 2. The change

1. One box under both sections shows each question with its source, one total and one **Review and pay** button.
2. Buy only Ask Anything, only a campaign, or both. It is one payment with one transaction ID. "Or pick one campaign" is now "Add a campaign".
3. Ask Anything starts at 0. After paying, the choices are cleared.
4. Purchased Slots still lists Ask Anything and campaign questions separately.
5. The payment window (slots and Subscribe) offers Wallet, UPI or a saved card, with "Add money to Wallet" when the balance is low, and "Add a card".
6. A campaign question expires after 7 days or when the campaign ends, whichever is earlier (D-07).
7. Bought slots, new subscriptions and submitted questions are now kept in the browser (`ac-tq-v1`). Before, they were lost on reload, while the Wallet money stayed spent.

Campaign cards lower on the page keep their own pay button. One campaign per payment.

## 3. Files (under `user/src/pages/TextQuestion/`)

- `askEngine.js`
- `AskAstrologer.css`
- `TextQuestion.jsx`

## 4. Test results

| Test (clicks driven by a script; demo data restored) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Both together by Wallet, Pay tapped three times | Charged ₹398 once (₹5,001 to ₹4,603); one transaction ID, two purchases |
| Only a campaign, by UPI | Wallet not changed |
| Only Ask Anything, by saved card | Slot added |
| Low Wallet: Wallet is off, add money, add a card | Work; the payment window stays open behind |
| Escape with Add money open | Closes only Add money |
| Leave the page while "Processing" | Nothing charged, nothing bought |
| Subscribe by card | Unlocks the astrologer; still subscribed after reload |
| Ask a question, then reload | Question listed, slot shows 0 available |
| Pay from a campaign card lower on the page | Works |
| Campaign ending in 4 days (browser clock moved ahead) | Campaign slot expires on the campaign's end date; Ask Anything slot after 7 days |
| Personal question with a picture, then reload | Question and picture kept |
| Phone (390 px) | No sideways scrolling |
| Light and dark look | Page snapshots looked right on desktop and phone sizes |

Not tested: screen reader.

## 5. Known limits

- Fixed later the same day: Wallet payments are now listed in Transaction History ([note](../navigation/transaction-history-records-correction.md)).
- UPI and card payments here have no approval step yet; only Add money has it.
