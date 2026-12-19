# Remedy Tracker

Remedy Tracker lets astrologers manage Saved Methods and follow Users' progress on assignments. It also has a documented relationship to remedies prescribed during services. These diagrams use §3.17 of the [836-line Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md) and related entries in that file.

## Diagrams

Open the HTML in a browser. The matching JSON is the editable Archify source.

- [Remedy Tracker screens and sources](diagrams/architecture.html) · architecture. Read the rows left to right. Solid arrows show confirmed links. Each dashed arrow marks one open item. Select a box for its details and sources.
- [Saved method states](diagrams/saved-method-status.html) · lifecycle. See Draft, Active and Archived, and read the cards for restore and deletion rules.
- [Remedy assignment states](diagrams/assignment-status.html) · lifecycle. Follow documented outcomes of User completion or stopping. The details also show the rule for cancelling before start and the labels used in Overview.
- [User progress, Needs Attention and History](diagrams/progress-and-history.html) · data flow. Read from the User update or assignment information to the resulting Tracker view. Open the cards for the Needs Attention reasons and thresholds.

## What this covers

| Area | How it works |
|---|---|
| Overview, Saved Methods and History | Overview has four summary cards and Remedy Performance. Saved Methods and History are tabs in the summary-card row (AD-174). |
| Assignments and Needs Attention | Open these screens from Active assignments and Need attention. Only Active Saved Methods can be assigned (AD-174, AD-175, AD-176). |
| Prescribed remedies | Remedies in Text Question answers, including Dispute Answers, reach the User Remedy Tracker. Appointment records stay linked to the User and originating consultation (AD-22, AD-39, AD-44, AD-102, AD-163, X-08, X-23). AP-17-02 covers where the service records appear in the Astrologer App. |
| User progress | Only the User reports Completed or Skipped for a day and submits final completion. Without an update, a day stays Pending / No Update (AD-177). |
| History | Holds completed, stopped and cancelled assignments, with progress, photos and activity. Archived methods can be restored from History (AD-178). |

## Decisions

| ID | Meaning |
|---|---|
| AD-163 | After a call, appointment notes, remedies, recommendations and reports stay linked to the User and original record. Their Remedy Tracker screen location still needs confirmation under AP-17-02. |
| AD-174 | Remedy Tracker has five screens. Overview has the summary cards and remedy performance. Use the card row for Saved Methods and History and the cards for Assignments and Needs Attention. |
| AD-175 | Read-only Platform Templates can be copied. Save a method as Draft or Active, archive and restore it, or delete it if never assigned. Assign only Active methods. |
| AD-176 | Assign an Active Saved Method with a service reference, dates and duration. Keep its snapshot. Manage follow-up, edits, stopping or cancellation by the documented rules. |
| AD-177 | The User reports daily status and final completion. Missing days stay Pending / No Update. Final completion moves the assignment to History. |
| AD-178 | Needs Attention uses the listed reasons and thresholds. History retains completed, stopped and cancelled assignments and archived methods. |

AD-198 resolves AP-17-03. User uploads may be JPEG, PNG or PDF up to 10 MB. A missing or removed upload shows **File not available**. X-08 and X-23 are aligned, with User App remedy fields still open. X-23 also records P-16-05 as resolved.

## Pending discussion

| ID | Meaning |
|---|---|
| AP-17-01 | Confirm how Platform Admin maintains templates, whether updates reach copies, and how Users view assignments and send updates. |
| AP-17-02 | Confirm where Text Question, Dispute Answer and appointment remedy records appear in the Astrologer App after removal from Overview, or whether AD-163 changes. |
| AP-GL-02 | The review list is missing the placement of Remedy Tracker under the five bottom tabs. |
| P-16-01 | User App remedy fields remain open under X-08 and X-23. |

## Glossary

- **Saved Method** — a remedy the astrologer can save as Active or Draft. Only Active methods can be assigned.
- **Platform Template** — a read-only template that the astrologer can copy and edit as their own.
- **Assignment** — a remedy given to a User with its own ID and a snapshot of the method.
- **Pending / No Update** — a day without a progress update from the User.
- **Pariharam** — the remedy mentioned in the appointment decision.
- **AD** — a confirmed Astrologer App decision.
- **AP** — an Astrologer App review question.
- **X** — a cross-app conflict or dependency.
- **Pending discussion** — an item awaiting a decision or missing documentation.
