# Wallet: Transaction History shows real payments (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser at `http://localhost:5170/user/wallet`.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, approved by the user)

## 1. The problem

Transaction History showed only 15 fixed samples. Payments, refunds and money added on other pages were missing, and anything added on the Wallet page was lost after a reload. Offers, subscriptions and renewals took Wallet money with no record at all.

## 2. The change

1. Every Wallet change is saved in one list (`txns` in `ac-state-v1`) with a reference and its real time.
2. The Wallet page shows that list with the 15 samples, newest first. Filters, search, details and the PDF statement use it too.
3. Offers, subscriptions and renewals paid from the Wallet are now recorded.
4. A withdrawal turns from Pending to Successful after 5 seconds, also after a reload.
5. The samples now end yesterday, so a sample is never later than a payment made now.
6. A fast double tap on Pay in Offers, Subscribe and Renew no longer charges twice (found in this test).

7. Later the same day: a fast double tap on Confirm Payment (Instant Call and Chat) or on Extend in a live session no longer charges twice.

User's decisions: UPI and card payments are not listed, because they do not change the Wallet; the samples stay.

## 3. Files (under `user/src/`)

- `context/AppContext.jsx`
- `pages/Wallet/Wallet.jsx`, `pages/Wallet/walletData.js`
- `pages/Perks/Perks.jsx`
- `components/TopUpModal/TopUpModal.jsx`
- `pages/Instant/InstantContext.jsx`, `pages/Instant/InstantSession.jsx`

## 4. Test results

| Test (clicks driven by a script; demo data restored) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Add money on the Wallet page and in the small window, double tap | Added once, listed |
| Withdraw, reload while Pending | Taken once; turned Successful |
| Offer, subscription, renewal, text question, appointment, Instant Chat | All listed with the right name and amount |
| Appointment refund, double tap | Refunded once, listed |
| Instant Chat and Instant Call, Confirm Payment tapped three times | One charge and one record each |
| Failed payment, then try again | Nothing charged on the failure, one charge on the retry |
| Extend tapped three times, then Extend again | One extension and one charge each time |
| Instant Chat by UPI | Wallet not changed, no record |
| Start balance plus all records | Equal to the Wallet balance |
| Credit and Debit filters, search by name and reference, details, PDF period | Include the new records |
| Look on phone (light) and desktop (dark) | Page snapshots looked right |

Not tested: automatic refunds after 30 days, screen reader.

## 5. Known limits

- When the Wallet is too low, the Instant payment page chooses UPI and has no "Add money" button.
- Records saved before this change have no time, so they are not shown.
- The samples are made up, so all rows together do not add up to the balance.
