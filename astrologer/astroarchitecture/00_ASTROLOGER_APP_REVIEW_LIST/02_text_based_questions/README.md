# Text-Based Questions

Astrologers use Text Questions to answer written questions, handle disputes and manage campaigns. Start with the screen and section map. The decisions below come from §3.2 of the [Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md).

## Diagrams

Open any HTML file in a browser. The matching JSON in `source/` is the editable Archify source.

- [Screen and section map](diagrams/architecture.html) · architecture. Read each row left to right. Dashed arrows mark individual pending items.
- [Question statuses](diagrams/question-status.html) · lifecycle. Follow what changes the question’s status.
- [Answer, rating, dispute and settlement](diagrams/answer-to-settlement.html) · workflow. Follow the branches for expiry, rating, dispute and payment.

## What this covers

- **My Work → Text Questions** opens the four main work tabs (AD-46).
- **Text Questions → Campaign Management** opens the tools for managing campaigns and slots (AD-27).
- **Completed work → Wallet & Earnings** follows the eligibility and commission rules for Text Questions (AD-43).

## Decisions

| ID | Meaning |
|---|---|
| AD-10 | DND blocks new Text Question slot purchases and submissions. |
| AD-11 | Purchased slots and submitted-question deadlines keep running during DND. |
| AD-24 | Campaign and Open Questions share a monthly 1,000-slot quota before adjustments. Slots do not carry forward. |
| AD-25 | Create and edit campaigns, change prices and slots, and reallocate unsold slots while protecting purchases. |
| AD-26 | Regular and Special Campaigns share an editor. A Special Campaign needs its label, and question types are selectable. |
| AD-27 | Open Campaign Management from My Work → Text Questions to create, edit, adjust slots, cancel or delete campaigns. |
| AD-28 | Submit by the earlier of seven days after purchase or campaign expiry. |
| AD-29 | Campaign expiry does not affect questions already submitted. |
| AD-30 | An answer is due by the end of the received date plus 30 IST calendar days. Unanswered questions are cancelled and refunded automatically. |
| AD-31 | Cancellation refunds unused purchased slots. Deletion keeps their original validity and no-refund rule pending AP-02-24. |
| AD-32 | Priority 2 covers pending days 1–19. Priority 1 covers days 20–30. |
| AD-33 | Priority is a view. The question stays New / Received until the astrologer opens it. |
| AD-34 | The workspace shows question and user context and offers Request Correction where applicable. AP-02-26 covers removed fields. |
| AD-35 | A Personal Question on a General slot may be replaced by a General Question using the same slot and original deadline. |
| AD-36 | The editor supports text or voice-to-text, drafts, templates, preview, attachments, links and remedies. The answer limit is 1,500 characters. |
| AD-37 | The user can view the answer immediately after submission. The astrologer cannot edit it afterward. |
| AD-38 | Astrologers save, edit, delete and reuse their own answer templates. |
| AD-39 | Prescribed remedies, including those in dispute replies, appear in the User’s Remedy Tracker. |
| AD-40 | After delivery, a 1–5 star rating is mandatory and written review optional. Rating does not gate disputes. |
| AD-41 | Users can dispute once within seven days. The astrologer replies once within three days or the case escalates. |
| AD-42 | A separate Platform Complaint can be raised within seven days of a Dispute Answer and does not hold settlement. |
| AD-43 | Without a dispute, net earnings become eligible after seven days. With a dispute, commission and net credit follow the Dispute Answer after seven days. |
| AD-44 | Dispute replies are text up to 1,500 characters, with an optional remedy and no attachments or templates. |
| AD-45 | General questions allow no user attachments, Personal questions allow two, and astrologer answers allow three under the separate file rules. |
| AD-46 | My Work → Text Questions has four main tabs, Drafts and Expired as secondary views, and urgency filters inside Received Questions. |
| AD-47 | Expired contains unanswered questions automatically cancelled and refunded after the 30-day deadline. Older records remain in History. |
| AD-48 | Cards show identifiers, campaign, question type, timing, priority, attachment indicators, status and actions. |
| AD-49 | Search by User or Question ID and filter by date, month, campaign, type, priority and status. |
| AD-50 | History keeps monthly summaries, older records, search, filters and a question timeline. |
| AD-51 | The main status path is New / Received → Pending → Completed → Settled, with correction, dispute and expiry branches. |
| AD-52 | The normal minimum is 800 answers out of 1,000 slots, with a prorated target for mid-month joins. |
| AD-53 | Personal answers use the User’s horoscope or birth chart. General answers do not. |
| AD-54 | Open Questions use the same quota and optional discounts without needing a campaign title. |
| AD-55 | General and Personal questions are priced independently. |
| AD-56 | The astrologer controls optional discounts separately by type. The maximum is 99% and there is no default. |
| AD-57 | Split campaign capacity between types. Reducing or reallocating slots preserves purchased and submitted work. |
| AD-58 | Campaign extensions apply to unused purchased slots. Reactivation does not restore expired slots. |
| AD-59 | Warn before purchase near campaign expiry and send reminders three, two and one day before expiry. |
| AD-60 | Unused purchased slots expire without refund when the campaign expires. |
| AD-61 | Personal questions may include up to two horoscope or birth-chart attachments. General questions allow none. |
| AD-62 | Neither party can manually cancel a submitted paid question. Deadline expiry triggers automatic cancellation and refund. |
| AD-69 | User question text is limited to 1,000 characters. |
| AD-70 | Consecutive misses reduce the following month’s quota to 900, then 800. Recovery can restore 1,000, and a third miss triggers AD-73. |
| AD-71 | Use IST calendar days for deadlines, priority, disputes, quotas and related daily counts. |
| AD-72 | Show normal questions separately from subscription benefit questions. Silver, Gold and Platinum include one, three and four benefit questions respectively. |
| AD-73 | After three consecutive misses, suspend only this service for three months and reopen after outstanding work is resolved. |
| AD-74 | DND hides the entire profile and blocks new services. It cannot start during an active Instant Call or Chat. |

## Related decisions registered elsewhere

| ID | Meaning |
|---|---|
| AD-21 | The Home Campaign Questions shortcut opens received campaign questions. |
| AD-167 | Selecting a question shows its details and inline answer editor when applicable. The separate Write Answer screen remains available. |
| AD-190 | The answer editor accepts up to three HTTPS links. They do not count toward the answer character limit. |

## PENDING DISCUSSION

| ID | Meaning |
|---|---|
| AP-02-24 | **Refund on deletion**. Should deleting a campaign refund purchased unused slots, as cancellation does? AD-31 retains the existing deletion rule while this is open. |
| AP-02-26 | **Fields removed from the pane**. Should AD-34 change, or should the removed user, payment and received-date details remain visible elsewhere? |
| AP-02-27 | **Campaign draft rules**. Confirm draft fields, slot reservation, visibility and available actions. |
| AP-02-28 | **Scheduled publishing**. Confirm when scheduled campaigns start, reserve quota, can be edited and publish automatically. |
| AP-02-29 | **Editor locks after sale**. Confirm which fields lock once a campaign is running or has sold slots, including a proposed floor that conflicts with AD-57. |
| AP-02-30 | **Offer selector options**. Confirm whether the proposed 5% steps up to 30% replace the current AD-56 selector. |
| AP-08-02 | **Text Question commission rate**. The commission rate for Text Questions is missing. |
| AP-10-01 | **Rating enforcement**. How the mandatory rating is enforced remains open. Rating and review do not block disputes. |
| PA-01 | **Platform Admin escalation**. The platform admin dependency covers escalated Text Question disputes. |
| PA-02 | **Platform Admin handling**. Platform Admin must handle separate complaints. A complaint does not hold settlement. |
| PA-07 | **Platform Admin quota rules**. Platform Admin dependency for quota allocation, quota reductions and service suspension. |
| PA-11 | **Platform Admin commission**. Platform Admin dependency for applying commission rates. The Text Question rate is missing (AP-08-02). |
| X-14 | **User App subscription terms**. Subscription price, term options, renewal details and cancellation/refund rules are on hold. |

AP-02-25 and AP-02-31 are resolved in the register.

## Resolved User App references

- X-01 · Submission deadline is the earlier of purchase + 7 days and campaign expiry; extension applies to unused purchased slots; unused slots expire without refund; campaign cancellation, deletion, or slot reduction does not cancel purchased questions. Aligned 2026-11-19: User App D-07 amended; D-21 and D-26 added. Residual Astrologer question: submission window after cancellation or deletion (AP-02-18).
- X-02 · 30-day deadline with automatic cancellation and refund, and no manual cancellation, are aligned (User App D-18, D-24). Aligned 2026-11-19: all user refunds go to the in-app Wallet (User App D-32; P-10-05 resolved).
- X-03 · One Dispute per question within 7 days; astrologer answers once within 3 days, otherwise Admin Review. Aligned 2026-11-19: User App D-19 added; P-06-09 and P-06-10 retired.
- X-04 · Users can rate and review Text Question answers immediately, without blocking a Dispute. Aligned 2026-11-19: User App D-17 added; P-06-05 retired.
- X-05 · User App decisions (2026-11-19): Preview before final submission, no editing after submission (D-34; P-06-14 resolved); Wallet or direct UPI/bank payment (D-33; P-10-04 resolved); no General-to-Personal conversion or upgrade in the User App (D-34). Resolved 2026-11-19: product owner confirmed that General-to-Personal conversion or upgrade is not supported; AD-35 amended (option (2) removed; replacement with another General Question retained).
- X-06 · Platform Complaint after the Dispute Answer, separate from disputes and not a payment hold. Aligned 2026-11-19: User App D-27 added. How support relates to disputes and complaints stays open in the User App (P-17-04, P-17-05).
- X-07 · General/Personal types, separate prices, optional discounts, original price / discount percentage / final payable price, special label on a normal campaign, protection of purchases on campaign changes. Aligned 2026-11-19: User App D-20, D-21 added; P-06-04 retired. Per-user purchase limit stays open in the User App (P-06-13).
- X-08 · Only the User marks a remedy Completed and may upload a file; remedies from Dispute Answers appear in the User Remedy Tracker. Aligned 2026-11-19: User App D-11 amended, D-29 added; P-16-02 retired. Remedy fields stay open in the User App (P-16-01).
- X-10 · Pre-purchase warning within 3 days of expiry; reminders 3, 2, and 1 day before expiry. Aligned 2026-11-19: User App D-26 added. Full notification event list stays open in the User App (P-15-03).
- X-11 · The astrologer sees User ID, name, photo, user details, and previous questions. Aligned 2026-11-19: birth details and horoscope information are shared only with the user's consent for the relevant paid service (User App D-37). Data retention remains open in the User App (P-GL-03).
- X-12 · Final (2026-11-19): during DND / Planned Unavailability the astrologer's profile is hidden and users cannot purchase or submit Text-Based Questions (AD-10, AD-74). The purchased-slot validity rule — the earlier of purchase + 7 days or campaign expiry (AD-28) — is unchanged: it is not paused, extended, or reset by DND, and no refund is introduced for slots that expire unused. The 30-day answer deadline also continues during DND (AD-11). User App aligned 2026-11-19 (User App D-38: profile hidden; no purchases, submissions, bookings, or calls/chats; slots keep their validity).
- X-13 · User question limit (1,000 characters) and attachment counts are aligned (User App D-22). Aligned 2026-11-19: user horoscope attachments are PDF or JPEG, at most 2 files of 10 MB each, or saved birth details (User App D-35; P-06-06 resolved). Astrologer answer attachment rules (AD-45) are separate.
- X-15 · IST calendar-day counting for all calendar-day rules. Aligned 2026-11-19: User App D-28 added; P-06-17 retired; Astrologer AP-GL-01 retired.
- X-16 · Campaign cancellation (ruling C1): purchased unused slots refunded on cancellation; submitted paid questions still answered. Aligned 2026-11-20: User App D-21 amended. Deletion question open (AP-02-24).
- X-18 · Mandatory rating (ruling C4); optional written feedback; no user edit/delete; hidden reviews not shown; public rating from Published reviews. Aligned 2026-11-20: User App D-10, D-17 amended; D-49 added. Enforcement open (AP-10-01).
- X-25 · Special Campaign label (AP-02-25): mandatory Special Campaign label/type. Aligned 2026-11-20: User App D-20 amended.

## Glossary

- **Campaign Question** — a question submitted through a campaign.
- **Open Question** — a question submitted without selecting a campaign.
- **Priority** — an urgency filter based on pending days.
- **Settled** — the question status when its net amount is eligible for settlement under AD-43 and AD-51.
- **DND / Planned Unavailability** — blocks new service purchases and submissions while existing question deadlines keep running.
- **AD** — confirmed decision.
- **AP** — Astrologer App question.
- **PA** — Platform Admin dependency.
- **X** — User App conflict or dependency.
