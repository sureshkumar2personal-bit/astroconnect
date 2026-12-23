# Instant Call & Chat: "Complete refund" error, and the refund page removed (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser with a sample refund.
- **Branch:** `user-side`
- **Correction list item:** none (found while testing Explore)

## 1. The problem

`refundDone` in `InstantContext.jsx` writes the time the refund finished with `clock()`, but `clock` was not imported, so the step would stop with an error. It runs only from the "Complete refund" test control (`?dev=1`).

## 2. The change

`clock` is imported from `instantUtils.js`. File: `user/src/pages/Instant/InstantContext.jsx`.

## 3. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/`; check for undefined names in `src/` | Passed; none left |
| "Complete refund" on a sample refund put in by the test | The page changes to "Refund completed", no error |

## 4. The refund page is removed (2026-12-23)

No screen started a refund here: joining the waiting list is free, so leaving it has nothing to refund. The page `/services/instant/refund` only said "No refund in progress". It was old code from when the waiting list was paid, so the user approved removing it, with the code from sections 1 and 2.

Removed: `pages/Instant/InstantRefund.jsx`, its route in `App.jsx`, the refund state and "Complete refund" test control in `InstantContext.jsx`, `clock` in `instantUtils.js`, `methodName` in `data/cardStore.js`, and the page's styles in `Instant.css`. The old address opens Home. Appointment refunds and Transaction History are not changed.

| Test | Result |
| --- | --- |
| `npm run build`; check for undefined names | Passed; none |
| Old address | Opens Home |
| Join the waiting list, reach the front, Pass | Works, nothing charged |
| Instant Chat request and payment | ₹170 taken from the Wallet, chat starts |
| Appointment "Refund to Wallet" | ₹199 back in the Wallet, with a transaction |
