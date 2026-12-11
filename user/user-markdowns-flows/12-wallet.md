# 12. Wallet

**Route(s):** `/wallet` · **Main code:** `user/src/pages/Wallet/Wallet.jsx`, `user/src/pages/Wallet/walletData.js`, `user/src/components/TopUpModal/TopUpModal.jsx`, `user/src/context/AppContext.jsx` (`charge`, `confirmDirect`, `instantPay`, `instantRefund`, `payNow`, `withdraw`, refunds), `user/src/components/Dialog/Dialog.jsx` (Pay directly dialog)

## What it is for
The user sees their balance, withdraws money to a bank account or UPI ID, manages payout methods and reads their transaction history.
Across the app, every purchase is paid one way: from the Wallet balance or directly by UPI / bank. If the Wallet is short, an "Add money" pop-up opens.

## Where the user comes from
- Navbar **Wallet** button (`app.goWallet`).
- Profile menu item **Wallet**.
- Notifications in the "Wallet / Payments" category (they open `/wallet`, some with `?focus=` to jump to one transaction, e.g. `w-recharge-500`, `w-refund-349`).
- The Add money pop-up (TopUpModal) opens on any page when a Wallet payment is short.

## Screens and sections
- **Wallet title** and **Available Balance** card (`₹` + amount).
- **Withdraw** button (the only action button on the balance card).
- **Payment Methods** card: saved bank accounts and UPI IDs, with `Default` and `Verified` badges and a `⋮` menu (Set as default payout, Edit, Remove).
- **Transaction History** card: type buttons (All / Credit / Debit), search box, Status select, Date range select, custom From/To dates, list of 3 rows per page, Previous / Next pager.
- **Bottom sheets (dialogs):** Withdraw (form → confirm → processing → done), Add Money (same steps; see "Demo" below), Add/Edit Bank Account, Add/Edit UPI ID, Transaction details.
- **Toast** at the bottom of the page.
- **Global pop-ups (from AppContext):** "Add money" TopUpModal and the "Pay directly" dialog.

## Step-by-step flow

### Balance and on-hold amount
1. The Wallet page starts with a balance of ₹2,500.00 (sample).
2. On-hold amount = sum of all **Appointment** transactions with status **Pending** (seed: ₹500 for Meenakshi Iyer, "held until the appointment").
3. Withdrawable = Balance − On-hold − ₹500 minimum (never below ₹0).
4. The on-hold amount is not shown as its own line. It only lowers "Withdrawable" in the Withdraw sheet.

### Withdraw to bank / UPI
1. Tap **Withdraw**. The sheet shows "Available" and "Withdrawable" amounts and the ₹500 rule.
2. Payout method defaults to the default method (or the first saved one).
3. Enter an amount (only digits and dot are kept) or tap **Withdraw all** (fills the withdrawable amount).
4. If no method is saved: "Add a bank account or UPI ID to receive withdrawals." with **Add Bank Account** / **Add UPI ID** buttons.
5. Tap **Continue**. Checks, in order: amount > 0, payout method chosen, amount ≥ ₹100, amount ≤ withdrawable.
6. Confirm step: Amount, Send to, Balance after. **Back** or **Confirm Withdrawal**.
7. "Processing…" for about 0.9 s.
8. Done step: "Withdrawal requested", amount to method, Ref, status **Pending**. A new Debit row "Withdrawal" is added, status Pending. Balance drops at once.
9. About 5 s later the row turns **Successful** and a toast shows "Withdrawal of ₹X completed".

### Add money (Wallet page sheet)
1. The sheet code exists (Current balance, amount, quick chips ₹500 / ₹1,000 / ₹2,000 / ₹5,000, limits ₹100–₹50,000, confirm "Pay with Payment gateway", "Confirm & Add", done "₹X added to wallet", "New balance ₹Y").
2. There is **no button on the page that opens it** (`openAdd` is never called). So on the Wallet page the user cannot add money today.

### Add money (global TopUpModal)
1. Opens when a Wallet payment is short (see "One payment path") or via `openTop`.
2. Title "Add money", chips ₹100 / ₹250 / ₹500 / ₹1000. When opened because of a shortfall, the amount is pre-set to the shortfall rounded up to the next ₹100 (minimum ₹100).
3. **Pay ₹X** adds X to the AppContext Wallet, adds a "Money added" record, shows toast "₹X added to wallet". **Cancel** closes it.

### One payment path (AppContext `charge`)
Used by appointments, text question slots, subscriptions from the astrologer profile, instant call/chat start and extension.
1. Pay mode is chosen with chips **Wallet (₹balance)** or **UPI / bank (direct)**. Default is Wallet.
2. **Wallet mode:** if balance < price → TopUpModal opens and a toast shows (default "Add money to continue", or a flow-specific text, e.g. "Add money to extend"). Nothing is charged. If enough → balance goes down, a debit record is added, the success toast shows.
3. **Direct mode:** the "Pay directly" dialog opens: label, "Amount: ₹X", chips **UPI** / **Bank / card**, UPI ID field (UPI) or "You would be taken to your bank or card page here." (bank/card), note "This payment does not use your Wallet.", **Pay ₹X** / **Cancel**.
4. UPI ID must look like `name@bank`. On success a record "<label> · paid directly (UPI | bank/card)" is added; the Wallet balance is not changed.
5. If the item is gone before paying (e.g. hold expired), nothing is charged and a toast says so.

### Refunds (AppContext)
Refunds credit the AppContext Wallet and add a "Refund · …" record:
- Appointment cancelled by the user (reschedule/cancel dialog): "Refund · appointment cancelled · <name>".
- Astrologer cancelled → user picks refund: "Refund · astrologer cancelled · <name>".
- Astrologer no-show: "Refund · astrologer no-show · <name>".
- Text question not answered in 30 days: "Refund · unanswered question · <name>".
- Correction request not answered before the deadline: "Refund · correction not answered · <name>".
- Campaign cancelled with unused slots: "Refund · campaign cancelled · <campaign> (N slot(s))".
- Instant call/chat paid from Wallet and then not started: `instantRefund` credits the Wallet.
- No refund for: ending an instant session early, expired question slots, deleted campaigns.

### Bank account
1. From the Withdraw sheet (**Add Bank Account**) or `⋮ → Edit` on a saved bank.
2. Fields: Account holder name, Bank name, Account number (digits only), IFSC code (uppercase letters/digits, max 11).
3. When editing, the account number can be left blank to keep the old one.
4. **Save Bank Account** validates, saves, and shows "Bank account added" / "Bank account updated". The first saved method becomes default and payout method.

### UPI ID
1. From the Withdraw sheet (**Add UPI ID**) or `⋮ → Edit`.
2. Type the UPI ID, tap **Verify**. Bad format → error text. Good format → "Verifying…" for 1 s → "✓ Verified".
3. **Save UPI ID** is disabled until verified. Duplicate IDs are refused.

### Payment method menu
- **Set as default payout** (only when not default) → toast.
- **Edit** → opens the bank or UPI sheet.
- **Remove** → inline "Remove this method?" with **Yes, remove** / **Keep**. If the removed one was default/payout, the next saved method takes over.

### Transactions list
1. Rows are sorted newest first.
2. Filters: Type (All / Credit = amount > 0 / Debit = amount < 0), Status (All statuses / Successful / Pending / Failed / Refunded), Date range (All dates / This month / Last month / Custom range with From/To), search over title, reference, party and purpose.
3. Changing any filter goes back to page 1.
4. 3 rows per page. Footer "Showing a–b of n" and, when more than one page, "Page x of y" with **Previous** / **Next**.
5. Each row: icon, title, signed amount (+ for credit, − for debit), "To/From <party> · <purpose>", date-time · reference, status badge.

### Transaction detail
1. Tap a row → "Transaction details" sheet.
2. Shows icon, title, signed amount, status badge, then: Added from / Sent to / Refunded by / Paid to (by kind), Purpose, Payment method, Date and time, Reference, and "Refund for" (the original reference) for refunds.
3. **Close**, Escape key, or tapping outside closes it.

## Flow diagram
```text
Navbar "Wallet" ──> /wallet
   ├─ Withdraw ─> amount + payout method ─> Continue ─(checks)─> Confirm ─> Processing ─> Done (Pending)
   │                     │                                                        └─ 5 s ─> Successful + toast
   │                     └─ no method ─> Add Bank Account / Add UPI ID ─> Save
   ├─ Payment Methods ⋮ ─> Set default | Edit | Remove ─> "Remove this method?" ─> Yes / Keep
   └─ Transaction History ─> filters / search ─> 3 per page ─> tap row ─> Transaction details

Any purchase ─> charge()
   ├─ Wallet mode ─ balance ok? ─ yes ─> debit + toast
   │                             └ no ─> TopUpModal "Add money" ─> Pay ₹X ─> try again
   └─ Direct mode ─> "Pay directly" dialog (UPI | Bank / card) ─> Pay ₹X (Wallet untouched)
```

## Rules and limits
| Rule | Value |
|---|---|
| Starting balance (Wallet page) | ₹2,500.00 (sample) |
| Starting balance (AppContext, used for purchases) | ₹500 (sample) |
| Minimum balance kept after a withdrawal | ₹500 (`MIN_BALANCE`) |
| Withdrawable | Balance − on-hold (pending appointment payments) − ₹500, not below 0 |
| Minimum withdrawal | ₹100 |
| Add money (Wallet sheet) | Min ₹100, max ₹50,000 per recharge |
| TopUpModal chips | ₹100, ₹250, ₹500, ₹1000 |
| Shortfall top-up amount | shortfall rounded up to next ₹100, min ₹100 |
| Rows per page | 3 |
| Account number | 9 to 18 digits |
| IFSC | 4 letters + `0` + 6 letters/digits (e.g. HDFC0001234) |
| Account holder | starts with a letter, at least 3 characters, letters / space / . ' - |
| UPI ID | `name@bank` pattern, must be verified before saving |
| Withdrawal processing (demo) | Pending, then Successful after ~5 s |

| Status | Meaning |
|---|---|
| Successful | Money moved. |
| Pending | Not final yet (appointment money held until the appointment, or a new withdrawal). |
| Failed | Payment not completed (seed recharge). Shown with "fail" style. |
| Refunded | The payment was returned (original appointment row and its refund row). |

## Messages shown to the user
| Type | When it shows | Exact text |
|---|---|---|
| Info/Indicator | Balance card label | Available Balance |
| Info/Indicator | Payment methods safety note | Never share your UPI PIN, banking password or OTP. We never ask for them. |
| Badge/Status label | Default method | Default |
| Badge/Status label | UPI method | Verified |
| Info/Indicator | Saved UPI row subtitle | UPI ID |
| Confirmation dialog | Remove method | Remove this method? · Yes, remove · Keep |
| Toast | Method removed | Bank account removed / UPI ID removed |
| Toast | Default changed | Bank account set as default payout / UPI ID set as default payout |
| Info/Indicator | Withdraw sheet | Available ₹X · Withdrawable ₹Y |
| Info/Indicator | Withdraw sheet | The Wallet must keep at least ₹500 after a withdrawal. |
| Info/Indicator | Add sheet | Current balance ₹X |
| Placeholder/Helper text | Amount field | 0.00 |
| Info/Indicator | No saved method in Withdraw | Add a bank account or UPI ID to receive withdrawals. |
| Error | Amount empty / 0 | Enter an amount to continue. |
| Error | Add below ₹100 | Minimum amount is ₹100. |
| Error | Add above ₹50,000 | Maximum per recharge is ₹50,000. |
| Error | No payout method | Select a payout method to continue. |
| Error | Withdraw below ₹100 | Minimum withdrawal is ₹100. |
| Error | Above withdrawable | Amount exceeds your withdrawable balance of ₹X. The Wallet must keep at least ₹500. |
| Info/Indicator | Confirm step | Please review before you confirm. |
| Info/Indicator | Processing | Processing… / Please wait a moment. |
| Success | Add done | ₹X added to wallet · New balance ₹Y |
| Success | Withdraw done | Withdrawal requested · ₹X to <method> · Ref <ref> |
| Toast | Withdrawal finished (~5 s) | Withdrawal of ₹X completed |
| Error | Bank: holder name | Enter the account holder name as on the bank record. |
| Error | Bank: name | Enter the bank name. |
| Error | Bank: account | Account number should be 9 to 18 digits. |
| Error | Bank: IFSC | IFSC should look like HDFC0001234. |
| Error | Bank: duplicate | This account number is already saved. |
| Placeholder/Helper text | Account number (new / edit) | Enter account number / •••• 1234 (leave blank to keep) |
| Placeholder/Helper text | Account number help | Only the last 4 digits are shown after saving. |
| Placeholder/Helper text | IFSC | e.g. HDFC0001234 |
| Toast | Bank saved | Bank account added / Bank account updated |
| Placeholder/Helper text | UPI field | name@bank |
| Info/Indicator | UPI status idle | Enter your UPI ID and tap Verify |
| Info/Indicator | UPI checking | Verifying… |
| Success | UPI ok | ✓ Verified |
| Error | UPI bad format | Enter a valid UPI ID, like name@bank |
| Info/Indicator | UPI sheet | We never ask for your UPI PIN or OTP. |
| Error | Save before verify | Verify the UPI ID before saving. |
| Error | UPI duplicate | This UPI ID is already saved. |
| Toast | UPI saved | UPI ID added / UPI ID updated |
| Placeholder/Helper text | Search | Search title or reference ID |
| Empty state | No rows match | No transactions found · Try changing the filters or search. · Clear filters |
| Info/Indicator | List footer | Showing a–b of n / Showing 0 of 0 / Page x of y |
| Badge/Status label | Row / detail status | Successful / Pending / Failed / Refunded |
| Info/Indicator | Detail labels | Added from / Sent to / Refunded by / Paid to · Purpose · Payment method · Date and time · Reference · Refund for |
| Toast | Shortfall in Wallet mode | Add money to continue (or the flow's own text, e.g. Add money to extend) |
| Toast | TopUpModal paid | ₹X added to wallet |
| Info/Indicator | Pay mode chips | Wallet (₹X) / UPI / bank (direct) |
| Info/Indicator | Pay mode text | Paying from your Wallet / Direct payment: UPI or bank, your Wallet is not used |
| Info/Indicator | Pay directly dialog | Amount: ₹X · This payment does not use your Wallet. |
| Info/Indicator | Pay directly, Bank / card | You would be taken to your bank or card page here. |
| Error | Pay directly, bad UPI | Enter a valid UPI ID, for example name@bank |
| Toast | Item gone (direct) | This purchase is no longer available - you were not charged |
| Toast | Item gone (Wallet) | This purchase is no longer available |
| Toast | Astrologer cancelled → refund | Full refund credited to your Wallet |
| Toast | User cancels appointment | Cancelled - full refund credited to your Wallet |
| Toast | No-show | Astrologer no-show - full refund to your Wallet |
| Toast | 30-day refund | Not answered in 30 days - question cancelled and refunded to your Wallet |
| Toast | Correction refund | No reply to the correction request before the original deadline - question cancelled and refunded to your Wallet |
| Toast | Campaign cancelled | Campaign cancelled - ₹X refunded to your Wallet / Campaign cancelled |
| Toast | Early end of instant session | Session ended early - no refund for early termination |
| Toast | Statement (unreachable, see Demo) | Statement downloaded |

## Links to other flows
- [Navbar and navigation](03-navbar-and-navigation.md)
- [Appointments](07-appointments.md) (on-hold money, cancel refunds)
- [Text questions](06-text-questions.md) (slot payments, 30-day refunds)
- [Instant call](08-instant-call.md), [Instant chat](09-instant-chat.md) (pay, extend, refund)
- [Astrologer profile](05-astrologer-profile.md) (subscribe payment)
- [Perks and benefits](13-perks-and-benefits.md) (offer and plan payments use "UPI ••42", not the Wallet)
- [Activity and notifications](16-activity-and-notifications.md)

## Demo / not connected yet
- Everything is prototype data. Nothing is charged, sent or verified. UPI "verify" is a 1-second timer.
- **Two separate balances:** the Wallet page keeps its own balance (₹2,500) and its own seed transactions (`SEED_TXNS`). Purchases, refunds and the TopUpModal use the AppContext balance (₹500) and a separate `txns` list. They are not linked, so a purchase does not show in the Wallet page history and a withdrawal does not change the balance used for purchases.
- The Wallet page state (balance, banks, UPI, new transactions) is not saved; it resets when the page reloads or is left.
- The Wallet page **Add Money** sheet has no button that opens it.
- The **PDF statement** panel (This Month / Last Month / Custom Range, "Download PDF Statement", "Preparing statement…", "<file> is ready.") is coded but `pdfOpen` is never set to true, so it never shows. No real PDF is made.
- AppContext also has an older `withdraw` handler (₹500 rule, toast "₹X withdrawn to your bank account") that the Wallet page does not use.
- Seed dates are shifted so the newest sample is near today.
- Perks & Benefits purchases show "Pay with UPI ••42" and do not touch either Wallet.
