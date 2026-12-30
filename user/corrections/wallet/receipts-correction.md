# Receipts for every payment

> **Removed on 2026-12-30.** The user asked to remove the whole receipts idea because it looks funny. The printer window, the Receipts button and pages, View receipt in Transaction details and the `framer-motion` package are gone. D-54 is withdrawn and P-10-07 is open again. Old `/wallet/receipts` links open the Wallet. Transaction History still shows every payment with its amount, date, method and reference. The text below is history.

**Date:** 2026-12-26
**Decision:** D-54 (P-10-07 Resolved)

## What changed
- After a payment, a small printer prints the receipt. The user pulls the paper or presses Tear off, then Done. Close and Esc work at any time. With reduced motion there is no printing animation.
- It covers text question slots, appointments, subscriptions, renewals, offers and Add Money.
- Instant Call, Instant Chat and extensions show no popup, because the paid time is running. Their receipt is saved.
- **Receipts** (`/wallet/receipts`, opened from the Wallet) shows every service with its number of receipts. Choose a service, then a receipt.
- Transaction details has View receipt. Refunds, withdrawals and failed payments have none.
- Receipts are read from the Wallet's own payment record, so the amount and reference always match. Payments made before this change show only what was recorded then.
- Text Questions, new appointments and new instant sessions now show the Wallet's reference instead of a separate ID or none.
- No tip or tax is shown: the app has no tips, and tax is still open (P-10-08).

## Files
- New: `src/components/ReceiptPrinter/ReceiptPrinter.jsx`, `ReceiptPrinter.css`, `ReceiptWindow.jsx`; `src/pages/Receipts/Receipts.jsx`, `Receipts.css`
- Changed: `src/context/AppContext.jsx`, `src/App.jsx`, `src/pages/Wallet/Wallet.jsx`, `Wallet.css`, `walletData.js`, `src/pages/TextQuestion/TextQuestion.jsx`, `askEngine.js`, `src/pages/Appointment/Appointment.jsx`, `src/pages/Instant/InstantContext.jsx`

## Checked
In Firefox on a copy of the data: text questions, a two-slot appointment, a subscription, an offer, Add Money, a withdrawal (no receipt) and an instant call (saved, no popup); pulling, Tear off, Esc, View all, reduced motion, and 390 px in dark.

Not tested: a plan renewal, an instant chat and an extension (they use the same payment functions), a real phone's touch, screen readers.
