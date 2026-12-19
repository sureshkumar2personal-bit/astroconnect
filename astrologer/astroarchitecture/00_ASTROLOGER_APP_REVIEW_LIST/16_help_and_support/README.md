# Help and Support

Help & Support is where astrologers raise platform issues. These diagrams use §3.16 of the [836-line Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md) and related entries in the same file.

## Diagrams

Open the HTML in a browser. The matching JSON is the editable Archify source.

- [Where support issues go](diagrams/architecture.html) · architecture. Read each row left to right. Solid arrows show confirmed routing. A dashed arrow marks an open question or pending documentation. Select a box to see its details and sources.
- [Raising a support ticket](diagrams/support-ticket.html) · workflow. Follow the top lane from an astrologer's issue to a support ticket. The dashed lanes flag the suggested statuses and the open reopening conditions.

## What this covers

| Issue | Where it goes |
|---|---|
| An astrologer raises a platform issue | Help & Support (AD-158, AD-162). |
| An astrologer wants a User blocked | Request a block through Help & Support. Platform Admin reviews it (AD-161, AD-185). |
| A User raises a Text Question dispute | The astrologer answers in Text Questions. If unanswered after 3 days, it goes to Admin Review (AD-41, AD-162, X-03). |
| A User has Appointment, Instant Call or Instant Chat feedback | Ratings & Reviews (AD-162). |
| A User raises a Platform Complaint | The platform handles complaints about inappropriate Text Question answers separately, and investigates qualifying early termination complaints (AD-42, AD-108, X-06). |

Support categories (AD-159) are grouped here for reading. Other/General Support is always available.

| Area | Categories |
|---|---|
| Account, customers and offers | Account/Profile/KYC, Subscription/Offers, Audience/Customers |
| Services and tools | Text Questions, Text Question Disputes/Clarifications, Campaigns/Quota, Appointments, Instant Call/Chat, Live Sessions, Content/Posts, Remedies/Reports |
| Money, feedback and app | Wallet/Earnings/Commission/Settlement/Withdrawal, Ratings & Reviews, Rewards/Notifications, App/Technical, Other/General Support |

## Decisions

| ID | Meaning |
|---|---|
| AD-158 | Help & Support is for astrologer-raised issues. The app has no general Astrologer Disputes & Complaints module for User-raised disputes. |
| AD-159 | Use the listed support categories. Other/General Support is always available. |
| AD-160 | A ticket records its category, issue, related ID, attachments, ID, status, replies and history. The status list is suggested. Reopen is available where allowed. |
| AD-161 | Platform Admin reviews User-block requests. The astrologer cannot block a User directly. |
| AD-162 | Answer Text Question disputes in Text Questions. Handle the other listed services' feedback in Ratings & Reviews. Platform Admin handles User-raised disputes. |

X-03 records aligned Text Question dispute handling. X-06 records the aligned separate Platform Complaint route, which does not hold settlement, and leaves the User App support relationship open under P-17-04 and P-17-05.

## Pending discussion

| ID | Meaning |
|---|---|
| AP-16-01 | Confirm the suggested ticket statuses: Open, Under Review, Awaiting Astrologer Response, Resolved and Closed. |
| AP-16-02 | Define when a support ticket can be reopened. |
| AP-GL-02 | The review list is missing the placement of Help & Support under the five main tabs. |
| PA-01 | Platform Admin documentation for dispute escalation and handling User-raised disputes is pending. |
| PA-02 | Platform Admin documentation for investigating Platform Complaints and handling warnings and repeated incidents is pending. |
| PA-09 | Platform Admin documentation for reviewing User-block requests is pending. |
| PA-10 | Platform Admin documentation for support tickets and Platform Replies is pending. |
| P-17-04 | X-06 lists this as an open User App support question about disputes and complaints. |
| P-17-05 | X-06 lists this as a separate open User App support question about disputes and complaints. |

## Glossary

- **Support ticket** — the record for an astrologer-raised issue, with the issue details, replies and history.
- **Dispute** — the User's Text Question issue that the astrologer answers in Text Questions.
- **Admin Review** — the escalation for a Text Question dispute left unanswered by the astrologer.
- **Platform Complaint** — a complaint the platform handles separately from a Text Question dispute.
- **Platform Replies** — replies recorded on the support ticket.
- **AD** — a confirmed Astrologer App decision.
- **AP** — an Astrologer App review question.
- **PA** — a Platform Admin dependency.
- **X** — a cross-app conflict or dependency.
- **Pending discussion** — an item awaiting a decision or missing documentation.
