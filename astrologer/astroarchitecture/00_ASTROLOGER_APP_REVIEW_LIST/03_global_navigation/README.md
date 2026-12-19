# Global Navigation

Global Navigation shows where the main tabs, header controls and menus lead. Start with the architecture map. The decisions below come from §3.3 of the [Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md).

## Diagrams

Open the HTML files in a browser. The matching JSON files in `source/` are the editable Archify sources.

- [Navigation map](diagrams/architecture.html) · architecture. Read each row left to right. A dashed arrow identifies one pending item.
- [Open a record and go Back](diagrams/record-navigation.html) · workflow. Follow the exact-record path or the inline appointment branch.

## What this covers

- **Bottom tabs** — Home, My Work, Live, Earnings and Profile (AD-03). The app starts on Home (AD-63).
- **My Work** — Total Work, Text Questions and Appointments (AD-46). The Appointments entry opens Appointment Schedule (AD-187).
- **Header** — the bell opens Notifications (AD-66, AD-75). The theme toggle shares the Settings preference, and the profile menu offers View Profile and Logout (AD-191).
- **More and All sections** — Service Management is reachable from sidebar More and phone All sections (AD-172). The review log records My Assistants under sidebar More (AD-173 and §9).

## Decisions

| ID | Meaning |
|---|---|
| AD-75 | My Work is the main work-management page. The notification bell is available, and the app opens on Home. |
| AD-76 | A record action opens the matching details using the exact record ID and deep link. |
| AD-77 | Back returns to the exact previous page with its applicable filters, search, sorting and selected tabs intact. |
| AD-78 | Each record type has a defined destination. An appointment list or history row expands inline, with one row open at a time. |

## Record destinations

| From | Target (AD-78) |
|---|---|
| Text Question dispute | Dispute Details for that exact question |
| Appointment list or history row | Expand that row in place. Only one row stays open at a time. |
| Appointment link from Home or Calendar | Appointment Details page for that appointment |
| Call/Chat history row | Consultation Details for that session |
| Wallet transaction | Transaction Details for that transaction |
| Audience user | User Profile for that exact user |
| Review | Details for that review |
| Content post | Content Details/Edit for that post |

## PENDING DISCUSSION

| ID | Meaning |
|---|---|
| AP-GL-02 | The register does not show which tabs contain Audience, Ratings & Reviews, Analytics, Content Management, Settings, Help & Support or Remedy Tracker. Wallet is associated with Earnings, but its exact location within Earnings is undocumented. |

AP-03-01 is resolved by AD-191. The PA register lists no dependency for the navigation rules in AD-75–AD-78.

## Related User App navigation reference

- **X-23 (resolved) / AD-163** — A Remedy Tracker appointment record links back to the exact appointment or consultation it came from.

## Glossary

- **Record ID** — the identifier for the exact item being opened.
- **Deep link** — a link to the matching details for a record.
- **Inline details** — details that expand inside the appointment list or history row.
- **AD** — confirmed decision.
- **AP** — Astrologer App question.
- **PA** — Platform Admin dependency.
- **X** — User App conflict or dependency.
