# 10 — Wallet and Payments

| Field | Value |
|-------|-------|
| Application | User App |
| Status | Draft |
| Owned decisions | D-32, D-33, D-54 |
| Review list | [`00_USER_APP_REVIEW_LIST.md`](00_USER_APP_REVIEW_LIST.md) |
| Shared context | [`CONTEXT.md`](../../CONTEXT.md) |

---

## 1. Purpose

Defines the User App wallet and how users pay for services and receive
refunds.

## 2. Scope / Out of scope

**In scope**
- Wallet balance, top-up, and transaction history.
- Payment for services.
- Refund destination and withdrawals.
- Invoices, receipts, and tax display.

**Out of scope**
- Service-specific refund eligibility → owning service file
  ([06](06_TEXT_QUESTION_SERVICE.md), [07](07_APPOINTMENT_SERVICE.md), [08](08_INSTANT_CALL.md), [09](09_INSTANT_CHAT.md), [14](14_FOLLOWING_AND_SUBSCRIPTIONS.md)).

## 3. Entry points

`PENDING DISCUSSION` (P-01-01).

## 4. Confirmed decisions

**Owned by this module** (verbatim from the decision register)

| ID | Decision |
|----|----------|
| D-32 | **Refunds and withdrawals:** all user refunds go to the user's in-app **Wallet**. Users may withdraw wallet funds to their bank account, but the wallet must keep a minimum balance of **₹500** after withdrawal: only the amount above ₹500 can be withdrawn, and a withdrawal that would leave less than ₹500 is not allowed. |
| D-33 | **Payment methods:** every service is paid only from the user's **Wallet**. UPI, saved cards and bank payment are used only on the Wallet page, to recharge the Wallet. If the balance is not enough, the payment screen shows how much is missing and a **"Recharge now"** link to the Wallet page. *(Amended 2026-12-23; before, users could also pay a service directly by UPI or bank.)* |
| D-54 | **Payment receipts:** every payment made from the Wallet, and every Wallet recharge, gets a receipt. It is shown right after the payment, except for Instant Call, Instant Chat, and their extensions, where the paid time is already running. All receipts are stored in one place, **Receipts** on the Wallet page: the user chooses a service, sees its receipts, and opens one. A receipt can also be opened from Transaction details. It shows the reference, date and time, astrologer, what was bought, the total, and the payment method. Refunds and withdrawals have no receipt; they stay in Transaction History. Tax and tips are not shown (tax is open in P-10-08). |

**Referenced decisions**

| ID | Topic | Owning file |
|----|-------|-------------|
| D-05 | Purchasing question slots from campaigns | [06](06_TEXT_QUESTION_SERVICE.md) |
| D-07 | Question slot expiry (includes the no-refund rule for expired slots) | [06](06_TEXT_QUESTION_SERVICE.md) |
| D-15 | Critical notifications (includes payment/wallet alerts) | [15](15_NOTIFICATIONS.md) |
| D-18 | Refund when a Text Question is not answered within 30 days | [06](06_TEXT_QUESTION_SERVICE.md) |
| D-20 | Price display: original price, discount percentage, final payable price | [06](06_TEXT_QUESTION_SERVICE.md) |
| D-28 | IST calendar-day counting | [06](06_TEXT_QUESTION_SERVICE.md) |
| D-21 | Refund of purchased unused slots when a campaign is cancelled | [06](06_TEXT_QUESTION_SERVICE.md) |
| D-30 | Astrologer DND: confirmed appointments remain valid | [07](07_APPOINTMENT_SERVICE.md) |
| D-41 | Appointment refunds (astrologer cancellation, date closure, astrologer no-show) | [07](07_APPOINTMENT_SERVICE.md) |
| D-45 | Prepaid Instant Call/Chat packages; no refund for early termination | [08](08_INSTANT_CALL.md), [09](09_INSTANT_CHAT.md) |

## 5. User flows

- Pay for a service from the Wallet (D-33).
- Balance not enough: "Recharge now" opens the Wallet page; the user recharges by UPI, saved card or bank and returns to the payment (D-33).
- See the receipt after a payment, and open any earlier receipt from Receipts: choose a service, then a receipt (D-54).
- Receive a refund: all refunds go to the Wallet (D-32).
- Withdraw to a bank account: only the amount above a ₹500 minimum balance (D-32).

`PENDING DISCUSSION`:
- Top up the wallet (P-10-02, P-10-03).
- View transaction history (P-10-09).

## 6. Screens and content

- Receipts: the services with their number of receipts, then the receipts of one service, newest first (D-54).

`PENDING DISCUSSION` (P-10-01, P-10-08, P-10-09).

## 7. Business rules and validations

Owned rules: D-32, D-33 and D-54 (listed below).

Referenced rules that affect payments:
- Refund for an unanswered Text Question: D-18 → [06](06_TEXT_QUESTION_SERVICE.md).
- Full Wallet refund for appointments cancelled by the astrologer, closed dates, or astrologer no-shows: D-41 → [07](07_APPOINTMENT_SERVICE.md). Confirmed appointments remain valid during astrologer DND: D-30 → [07](07_APPOINTMENT_SERVICE.md).
- Refund of purchased unused slots when a campaign is cancelled: D-21 → [06](06_TEXT_QUESTION_SERVICE.md).
- Instant Call/Chat packages are paid in full before the session; no refund for early termination: D-45 → [08](08_INSTANT_CALL.md), [09](09_INSTANT_CHAT.md).
- Price display (original price, discount percentage, final payable price): D-20 → [06](06_TEXT_QUESTION_SERVICE.md).
- Where refunds go: the user's Wallet (D-32).
- Withdrawals: allowed only for the amount above ₹500; a withdrawal that would leave less than ₹500 is not allowed (D-32).
- Payment: services are paid only from the Wallet; UPI, cards and bank only recharge it, on the Wallet page (D-33).
- Question slot purchase: D-05 → [06](06_TEXT_QUESTION_SERVICE.md).
- No refund for expired unused question slots: D-07 → [06](06_TEXT_QUESTION_SERVICE.md).

## 8. States and edge cases

`PENDING DISCUSSION` — payment failure, insufficient balance, and pending
refunds depend on P-10-02, P-08-02, P-09-02.

| Case | Behaviour |
|------|-----------|
| Withdrawal would leave less than ₹500 | Not allowed (D-32) |
| Wallet balance is ₹500 or less | Nothing can be withdrawn (D-32) |
| Refund issued | Credited to the Wallet (D-32) |
| Wallet balance is less than the price | The service cannot be paid; the missing amount and "Recharge now" are shown (D-33) |

## 9. Notifications triggered

| Notification | Category | Rule |
|--------------|----------|------|
| Payment and wallet alerts | Critical (payment/wallet) | D-15 → [15](15_NOTIFICATIONS.md) |

Exact events: `PENDING DISCUSSION` (P-15-03).

## 10. Dependencies on other modules

- [06](06_TEXT_QUESTION_SERVICE.md), [07](07_APPOINTMENT_SERVICE.md), [08](08_INSTANT_CALL.md), [09](09_INSTANT_CHAT.md), [14](14_FOLLOWING_AND_SUBSCRIPTIONS.md) — services that require payment.
- [11](11_ACTIVITY_AND_SERVICE_HISTORY.md) — relationship between transaction history and Activity (P-10-09).
- [15](15_NOTIFICATIONS.md) — payment/wallet alerts.

## 11. PENDING DISCUSSION

Full wording in [`00_USER_APP_REVIEW_LIST.md` §4](00_USER_APP_REVIEW_LIST.md#4-pending-discussion-register).

**Owned by this module**

| ID | Topic |
|----|-------|
| P-10-01 | Currency |
| P-10-02 | Top-up methods and gateway |
| P-10-03 | Top-up limits |
| P-10-04 | Paying without the wallet — **Resolved** (D-33) |
| P-10-05 | Refund destination — **Resolved** (D-32) |
| P-10-06 | Withdrawal — **Resolved** (D-32) |
| P-10-07 | Invoices and receipts — **Resolved** (D-54) |
| P-10-08 | Tax handling |
| P-10-09 | Wallet transaction history |

**Related (owned elsewhere)**

| ID | Topic |
|----|-------|
| P-01-01 | Wallet entry point |
| P-07-05 | Appointment refunds |
| P-08-02 | Minimum balance for Instant Call |
| P-08-04 | Instant Call refunds |
| P-09-02 | Minimum balance for Instant Chat |
| P-14-05 | Subscription cancellation and refund |

## 12. Acceptance criteria

- [ ] No refund is issued for an expired unused question slot (D-07 → [06](06_TEXT_QUESTION_SERVICE.md)).
- [ ] Payment and wallet alerts are handled as critical notifications under D-15 (→ [15](15_NOTIFICATIONS.md)).

- [ ] All refunds are credited to the Wallet; withdrawals leave at least ₹500 in the Wallet (D-32).
- [ ] Every service payment uses only the Wallet; UPI, cards and bank appear only on the Wallet page (D-33).
- [ ] When the balance is not enough, "Recharge now" opens the Wallet page (D-33).
- [ ] Every payment has one receipt under its service in Receipts, with the same reference and amount as Transaction History (D-54).
- [ ] Refunds, withdrawals, and failed payments have no receipt (D-54).

## 13. Change log

| Date | Change |
|------|--------|
| 2026-11-17 | Initial draft created. |
| 2026-11-19 | Referenced D-18, D-20, D-28, D-30 (refund cases and price display). |
| 2026-11-19 | D-32 (refunds to Wallet; withdrawal above ₹500) and D-33 (Wallet or direct payment) added. P-10-04, P-10-05, P-10-06 Resolved. |
| 2026-11-20 | Referenced D-21 (amended), D-30 (amended), D-41, D-45 (Astrologer App alignment). |
| 2026-12-23 | D-33 amended — services are paid only from the Wallet; UPI, cards and bank only recharge it. |
| 2026-12-26 | D-54 (payment receipts) added; P-10-07 Resolved. |
