# Astrologer App architecture

This Architecture diagram introduces the Astrologer App using all 836 lines of the [Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md).

## Open it

Open `astrologer-app-architecture.html` directly in a browser. No install is needed.

## How to read it

- The centre is the **Astrologer App**.
- The navigation layer shows the five bottom tabs from AD-03: Home, My Work, Live, Earnings, Profile.
- The module layer shows tracker modules 01–21. Each module card includes its number, plain-English name, owning document filename, and tracker status.
- Use the colour legend and the Navigation and groups card to find related modules. Service Management is in sidebar More and phone All sections. The review log places My Assistants in sidebar More. Both have unresolved placement under the five main tabs.
- Solid arrows are confirmed decisions (`AD-xx`). Dashed arrows or pending entries mean **PENDING DISCUSSION**.
- The legend maps colour to group. The User App and Platform Admin sit at the edges. Platform Admin relationships are dashed because its documentation has not started.

## Module table

| No. | Module | Owning document | Status | Tab / group |
|---:|---|---|---|---|
| 01 | Home Screen | `01_HOME_SCREEN.md` | Draft | Home / Home |
| 02 | Text-Based Questions | `02_TEXT_BASED_QUESTIONS.md` | Draft | My Work / Work / Services |
| 03 | Global Navigation | `03_GLOBAL_NAVIGATION.md` | Draft | Across the app / Global Navigation |
| 04 | Profile and Verification | `04_PROFILE_AND_VERIFICATION.md` | Draft | Profile / Profile & Trust |
| 05 | Appointments | `05_APPOINTMENTS.md` | Draft | My Work / Work / Services |
| 06 | Instant Call and Instant Chat | `06_INSTANT_CALL_AND_CHAT.md` | Draft | Work / Services |
| 07 | Live Sessions | `07_LIVE_SESSIONS.md` | Draft | Live / Work / Services |
| 08 | Wallet and Earnings | `08_WALLET_AND_EARNINGS.md` | Draft | Associated with Earnings (AD-14) / Money. Exact placement pending (AP-GL-02). |
| 09 | Offers and Earnings Calculations | `09_OFFERS_AND_EARNINGS_CALCULATIONS.md` | Draft | Money. Tab placement unspecified. |
| 10 | Ratings and Reviews | `10_RATINGS_AND_REVIEWS.md` | Draft | Pending placement AP-GL-02 / Profile & Trust |
| 11 | Audience | `11_AUDIENCE.md` | Draft | Pending placement AP-GL-02 / Audience & Content |
| 12 | Content Management | `12_CONTENT_MANAGEMENT.md` | Draft | Pending placement AP-GL-02 / Audience & Content |
| 13 | Analytics and Performance | `13_ANALYTICS_AND_PERFORMANCE.md` | Draft | Pending placement AP-GL-02 / Insights & Notifications |
| 14 | Notifications and Reminders | `14_NOTIFICATIONS_AND_REMINDERS.md` | Draft | Notification bell (AD-66) / Insights & Notifications |
| 15 | Settings and Preferences | `15_SETTINGS_AND_PREFERENCES.md` | Draft | Pending placement AP-GL-02 / Account & Support |
| 16 | Help and Support | `16_HELP_AND_SUPPORT.md` | Draft | Pending placement AP-GL-02 / Account & Support |
| 17 | Remedy Tracker | `17_REMEDY_TRACKER.md` | Draft | Pending placement AP-GL-02 / Work / Services |
| 18 | Pending decisions report (snapshot 2026-11-20) | `18_PENDING_DECISIONS_REPORT.md` | Draft / Reference | Reports / Reference |
| 19 | Service Management | `19_SERVICE_MANAGEMENT.md` | Draft | More / All sections / Work / Services |
| 20 | My Assistants | `20_ASSISTANTS.md` | Draft | Sidebar More (§9) / Team |
| 21 | Recommendations for open questions (2026-12-11; not decisions) | `21_OPEN_QUESTION_RECOMMENDATIONS.md` | Draft / Reference | Reports / Reference |

## PENDING DISCUSSION items shown

The diagram uses a dashed connection for the 39 open AP items and another for the 11 Platform Admin dependencies. Each register lists the individual IDs. X-14 has its own dashed connection from the User App.

| ID | Meaning |
|---|---|
| AP-GL-02 | Placement of Audience, Ratings & Reviews, Analytics, Content Management, Settings, Help & Support, Remedy Tracker, and exact Wallet placement. |
| AP-01-15 | Planned Unavailability limits. |
| AP-01-16 | What “Flowers received today” means. |
| AP-01-17 | Whether the Home ticker says appointments booked today or scheduled today. |
| AP-02-24 | Whether deleting a campaign refunds purchased unused slots. |
| AP-02-26 | Whether removed question-workspace details stay visible elsewhere or amend AD-34. |
| AP-02-27 | Rules for campaign Draft status. |
| AP-02-28 | Rules for scheduled campaign publishing. |
| AP-02-29 | Campaign editor locks and slot/price rules shown in the reference. |
| AP-02-30 | Which offer selector rule applies. |
| AP-04-01 | KYC, identity, and certificate verification steps and statuses. |
| AP-04-02 | Which profile changes need Platform Admin approval. |
| AP-05-01 | User late-cancellation percentage and calculation. |
| AP-05-02 | Whether Appointment Schedule still needs a Day view. |
| AP-05-03 | Minimum booking notice and defaults. |
| AP-05-04 | Allowed buffer values. |
| AP-05-05 | Whether planned unavailability in Home and Appointment Schedule is one record. |
| AP-06-01 | Refund or remaining-balance handling after permanent reconnection failure. |
| AP-08-01 | Definition of Pending Balance. |
| AP-08-02 | Text Questions commission rate. |
| AP-08-03 | Instant Call and Instant Chat settlement eligibility period. |
| AP-08-04 | Earnings & Wallet services, real commission, and settlement rules. |
| AP-08-05 | Where Held Balance, Total Withdrawn, Recent Transactions, and withdrawals appear. |
| AP-08-06 | Payout verification states and edit flow. |
| AP-08-07 | Scope of filters for the PDF statement. |
| AP-08-08 | Rules for multiple saved bank accounts and UPI IDs. |
| AP-10-01 | How mandatory rating is enforced. |
| AP-12-01 | Real offer/benefit rules and platform-fee calculation. |
| AP-12-02 | Whether a post may have several audiences. |
| AP-15-01 | Whether changing the time zone affects display only. |
| AP-16-01 | Whether suggested support-ticket statuses are final. |
| AP-16-02 | When a support ticket may be reopened. |
| AP-17-01 | Ownership and lifecycle of remedy templates and User updates. |
| AP-17-02 | Whether consultation remedies/records appear in Remedy Tracker or elsewhere. |
| AP-19-01 | Which Service Management settings are authoritative when settings differ. |
| AP-20-01 | Real assistant access-control definitions and Editor access. |
| AP-20-03 | Seven-day versus 24-hour assistant invitation link expiry. |
| AP-20-04 | Assistant password policy. |
| AP-20-05 | Whether modules need tools, resources, dependencies, or setup steps. |

| ID | Meaning |
|---|---|
| X-14 | Subscription price, term, renewal and cancellation/refund rules are on hold. |
| PA-01 | Text Question disputes escalate to Admin Review. |
| PA-02 | Investigate Platform Complaints, including calls and chats. |
| PA-03 | Moderate reviews and replies. |
| PA-04 | Verify profiles and approve selected changes. |
| PA-05 | Verify payouts and run settlements. |
| PA-06 | Review appointment failures and record no-shows. |
| PA-07 | Allocate question quota and handle reductions and suspension. |
| PA-08 | Approve account deactivation and deletion. |
| PA-09 | Review requests to block users. |
| PA-10 | Handle support tickets, announcements and updates. |
| PA-11 | Apply service commission rates. |

## Glossary

- **AD** — confirmed Astrologer App decision.
- **AP** — open question owned by an Astrologer App module, or `AP-GL` for a cross-cutting question.
- **PA** — dependency on Platform Admin; the source says Platform Admin documentation has not started.
- **X** — cross-app conflict or dependency with the User App.
- **DND / Planned Unavailability** — the same feature; while active, no new services can be purchased, booked, submitted, or started, while existing confirmed appointments remain valid.
- **Live** — Live Session.
- **Wallet** — the Astrologer App earnings area with balances, transactions, withdrawals, and settlement information described by the source.
- **User App** — the other app referenced by the cross-app register.
- **Platform Admin** — the external admin dependency named by PA-01–PA-11; its documentation is not started.
- **Draft** — one of the tracker status values used for the module specifications.
- **Verified** — a status used by the source for Live eligibility; the verification details are a pending Platform Admin dependency (PA-04).

## Source scope note

This diagram intentionally does not read or summarize source code, other documents, `astro-textbased`, or `astro-platform-admin`. It presents the review list’s confirmed decisions, open questions, cross-app register, and Platform Admin dependency register only.
