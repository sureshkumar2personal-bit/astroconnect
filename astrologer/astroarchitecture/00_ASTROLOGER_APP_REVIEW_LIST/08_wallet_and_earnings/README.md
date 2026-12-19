# Wallet and Earnings

Wallet and Earnings shows what services earned, what the platform deducted and what is available to withdraw. Start with the screen map, then follow the earnings and withdrawal diagrams. The decisions below come from §3.8 of the [Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md).

## Diagrams

Open the HTML files in a browser. The matching JSON files in `source/` are the editable Archify sources.

- [Wallet screens and service links](diagrams/architecture.html) · architecture. Read each row left to right. A dashed arrow identifies one pending item.
- [From payment to withdrawal](diagrams/earnings-settlement.html) · data flow. Follow commission, incomplete work held in Wallet, completion, eligibility and the next settlement run.
- [Withdrawal statuses](diagrams/withdrawal-lifecycle.html) · lifecycle. Follow Pending, Processing, Paid and the Failed branch that returns funds to Available Balance.

## What this covers

- **Wallet overview → balance fields and recent transactions** gives a quick view of earnings (AD-120).
- **Completed service → eligibility → Tuesday or Friday release** governs settlement (AD-126).
- **Available Balance → withdrawal** requires a minimum of ₹500 and verified payout details before processing (AD-125).

## Decisions

| ID | Meaning |
|---|---|
| AD-120 | Wallet overview shows Available Balance, Pending Balance, Held Balance, Total Earnings, Total Withdrawn and Recent Transactions. Pending Balance has a confirmed display label and an open definition (AP-08-01). |
| AD-121 | Show earnings separately for Text Questions, Appointments, Instant Call and Instant Chat, with applicable gross revenue, commission, net earnings and pending or available amounts. |
| AD-122 | Unified transaction history shows transaction and related record IDs, service/type, date/time, gross, commission, net and status, with filters. |
| AD-123 | Select a month and year to see its summary and full transaction history and to download a monthly PDF Earnings Statement. |
| AD-124 | Instant Call and Instant Chat each have 2% commission. Appointments have 3%. The Text Questions commission rate is open (AP-08-02). |
| AD-125 | Request withdrawals of at least ₹500 at any time, subject to Available Balance. Bank Account and UPI require Platform verification before payout processing. A failed payout returns the amount to Available Balance. |
| AD-126 | Held Balance contains earnings for incomplete services only. After completion and the applicable eligibility period, eligible earnings release on the next Tuesday or Friday. |

## Related decisions registered elsewhere

| ID | Meaning |
|---|---|
| AD-14 | Home shows expected net earnings for the day, while refund details and settlement belong in Wallet. |
| AD-43 | Text Question eligibility is seven days after the answer when there is no dispute, or seven days after the Dispute Answer when disputed. A Platform Complaint does not hold settlement. |
| AD-127 | Commission uses the actual amount paid after an offer discount. |
| AD-128 | Offer performance figures must agree with Wallet & Earnings and avoid double counting. |

## PENDING DISCUSSION

| ID | Meaning |
|---|---|
| AP-08-01 | What Pending Balance represents is undocumented. |
| AP-08-02 | The Text Questions commission rate is undocumented. |
| AP-08-03 | The time from completion to settlement eligibility is undocumented for Instant Call and Instant Chat. |
| AP-08-04 | Whether to show Subscriptions as a service and which commission and settlement rules would apply remain open. The reference design uses placeholders. |
| AP-08-05 | Confirm where Held Balance, Total Withdrawn, Recent Transactions and the withdrawal list appear, or whether to amend the current overview decision. |
| AP-08-06 | The exact verification states and edit flow are open. AD-125 requires verification before payout processing. |
| AP-08-07 | The monthly PDF is confirmed. Whether it also follows service and status filters is open. |
| AP-08-08 | Rules for multiple saved bank accounts or UPI IDs, selection, duplicate handling and edits are open. |
| AP-GL-02 | Wallet is associated with Earnings, but its exact location within the Earnings tab is undocumented. |
| PA-05 | Platform Admin handles payout-account verification, payout processing and Tuesday/Friday settlement release runs. |
| PA-11 | Platform Admin is a dependency for applying service commission rates consistently. |

AP-08-09 was retired. It is excluded from the pending Wallet rules.

## Resolved User App references

- X-02 — User refunds go to the in-app User Wallet. The Astrologer Wallet tracks service earnings and payouts.
- X-06 — A Platform Complaint does not hold settlement under AD-42 and AD-43.
- X-20 — The Instant Call and Instant Chat rules are aligned across apps. Their commission rate is 2% each under AD-124.
- X-21 — The astrologer’s ₹500 minimum withdrawal and the User Wallet’s ₹500 minimum retained balance are distinct rules for different wallets.

## Glossary

- **Gross Revenue** — earnings before commission.
- **Net Earnings** — earnings after commission.
- **Held Balance** — earnings for services that are still incomplete.
- **Pending Balance** — a confirmed overview field with an open definition (AP-08-01).
- **Available Balance** — the balance against which an astrologer may request a withdrawal.
- **Settlement release** — the Tuesday or Friday run that releases eligible earnings.
- **AD** — confirmed decision.
- **AP** — Astrologer App question.
- **PA** — Platform Admin dependency.
- **X** — User App conflict or dependency.
