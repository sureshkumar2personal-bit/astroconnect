# Service Management

Service Management gives astrologers a page for each service. Open it from **More** in the sidebar or **All sections** on a phone. These diagrams use §3.18 of the [836-line Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md) and related entries in the same file.

## Diagrams

Open the HTML in a browser. The matching JSON is the editable Archify source.

- [Service Management and service settings](diagrams/architecture.html) · architecture. Follow the rows from left to right. Solid arrows identify confirmed entry points, links or related rules. Each dashed arrow marks one open question or pending dependency.
- [Managing Text-Based Question categories](diagrams/question-categories.html) · workflow. Read the lanes for platform categories, the astrologer's own categories, and pricing and guidelines. Add, rename, turn off and delete are available actions on the astrologer's own categories.

## What this covers

| Service page | What the astrologer can configure or open |
|---|---|
| Text-Based Questions | Turn platform categories On/Off. Add, rename, turn off or delete own categories. Names must be unique. Set one General and one Personal price above ₹0 for each enabled category. Add guidelines that appear after the platform's guidelines. |
| Appointments | Choose at least one duration from 15 or 30 minutes, with a price for each chosen duration. Set weekdays and time ranges of at least 15 minutes without overlap. The 90-day rolling window is shown 7 days at a time. Fixed reminders and appointment booking policies apply. |
| Instant Call | Set a per-minute rate above ₹0. The 5-minute minimum prepaid duration, 30-second accept time and waiting list limit of 3 are platform rules. |
| Instant Chat | Set a per-minute rate above ₹0. The same platform rules apply. |
| Live Sessions | View read-only rules. Open Create Live, Live History and Live Settings. |

Text-Based Question limits are 1,000 characters for Users and 1,500 for answers. The shared quota is 1,000 questions per month, resetting on the 1st at 12:00 AM IST. Purchased slots and campaigns stay in Campaign Management. Service-wide On/Off stays on the Home Dashboard (AD-172).

## Decisions

| ID | Meaning |
|---|---|
| AD-172 | Defines the entry points, five service pages, editable settings and platform rules. Prototype Save keeps changes on this page only. |

AD-24 describes the shared question quota. AD-90 and AD-100 cover appointment duration, prices and reminders. AD-187 names the current Appointment Schedule page. AD-106 confirms prepaid packages for Instant Call and Instant Chat. X-19 and X-20 record User App alignment on appointment and instant-service rules. Those entries leave the separate Service Management storage and precedence question under AP-19-01.

## Pending discussion

| ID | Meaning |
|---|---|
| AP-19-01 | Confirm where the service settings are stored and which value wins when Service Management and the existing service sections differ. |
| AP-GL-02 | Main-tab placement is still open as recorded in the Service Management change log. More and All sections are confirmed entry points. |
| PA-07 | Platform Admin documentation for quota allocation, quota reduction and service suspension is pending. |

## Glossary

- **More / All sections** — the Service Management entry points in the sidebar and on a phone.
- **Enabled category** — a question category that is On and has a General and a Personal price.
- **Shared quota** — one monthly capacity across Campaign Questions and Open Questions.
- **Prepaid package** — an Instant Call or Chat package paid in full before the session starts.
- **AD** — a confirmed Astrologer App decision.
- **AP** — an Astrologer App review question.
- **PA** — a Platform Admin dependency.
- **X** — a cross-app conflict or dependency.
- **Pending discussion** — an item awaiting a decision or missing documentation.
