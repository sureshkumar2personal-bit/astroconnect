# Analytics and Performance

Analytics shows how the astrologer's profile, services, Live sessions, posts and earnings are doing. These diagrams use §3.13 of the [836-line Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md) and related entries in the same file.

## Diagrams

Open the HTML in a browser. The matching JSON is the editable Archify source.

- [Where Analytics gets its numbers](diagrams/analytics-data-flow.html) · data flow. Follow each solid arrow from its source area to its metric group. Select a box for the full list of metrics. The dashed arrow flags the pending commission dependency.
- [Using the Analytics dashboard](diagrams/analytics-dashboard.html) · workflow. Choose a date range and read the dashboard. Follow the branches to compare with the previous period or open a service's details. The dashed arrow marks the open navigation question.

## What this covers

| Area | Metrics in Analytics |
|---|---|
| Profile and audience | Profile Views, Followers Growth, Subscribers Growth |
| Text Questions | Received, Answered/Completed, Pending |
| Appointments | Bookings, Completed, Cancelled, Missed |
| Instant Call and Chat | Requests, Accepted, Declined, Completed Sessions, Usage |
| Live | Live Sessions, Participants, Comments |
| Content | Per-post Views, Likes, Comments, Audience Type, Engagement |
| Growth and Trends | Daily, weekly and monthly graphs |
| Earnings | Service-wise earnings summary. Detailed financial transactions stay in Wallet. |

AD-145 gives no Ratings and Reviews metric or source link. AD-146 describes opening service details. The review list gives no dashboard shortcut to Wallet.

## Decisions

| ID | Meaning |
|---|---|
| AD-145 | Keep the listed metrics simple, count Answered/Completed as one Text Questions metric and show only a service-wise earnings summary in Analytics. |
| AD-146 | Show KPI cards and graphs with Daily, Weekly, Monthly and Custom Date Range filters. Compare with the previous period or select a service to open its details. |
| AD-147 | Use the correct source data, keep statuses distinct, count each event once and keep calculations consistent with the relevant module and Wallet. |

AD-51 explains why the Answered Questions tab contains questions with the Completed status. AP-13-01 is resolved by the amendment to AD-145. AD-121 lists the service-wise earnings in Wallet. AD-124 and PA-11 concern service commission consistency. The cross-app register lists no Analytics metric or dashboard dependency.

## Pending discussion

| ID | Meaning |
|---|---|
| AP-GL-02 | The review list is missing the placement of Analytics under the five bottom tabs. |
| PA-11 | Platform Admin documentation for applying standard service commission rates consistently is pending. This relates to keeping Analytics earnings consistent with Wallet. |

## Glossary

- **KPI card** — a dashboard card that shows a key metric.
- **Previous Period Comparison** — the dashboard option to compare with the previous period.
- **Answered/Completed** — one metric for a completed Text Question. Answered is a tab name.
- **Earnings summary** — an overview of earnings by service.
- **Wallet** — the area that holds detailed financial transactions.
- **AD** — a confirmed Astrologer App decision.
- **AP** — an Astrologer App review question.
- **PA** — a Platform Admin dependency.
- **Pending discussion** — an open question or dependency that needs a decision or documentation.
