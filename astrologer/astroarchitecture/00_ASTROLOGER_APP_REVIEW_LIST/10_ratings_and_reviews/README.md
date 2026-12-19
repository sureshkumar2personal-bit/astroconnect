# Ratings and Reviews

Users rate completed services, and astrologers can view, publish, hide or reply to incoming reviews. Start with the screen map. The decisions below come from §3.10 of the [Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md).

## Diagrams

Open the HTML files in a browser. The matching JSON files in `source/` are the editable Archify sources.

- [Service and review map](diagrams/architecture.html) · architecture. Read each row left to right. Dashed links identify individual pending items.
- [Publication and reply status](diagrams/review-lifecycle.html) · lifecycle. Read publication and reply as separate tracks.
- [Rating, optional reply and Support](diagrams/rating-and-support.html) · sequence. Read the rating submission and optional follow-up actions from top to bottom. A User can request changes whether or not the astrologer replied.

## What this covers

- **Completed Text Question, Appointment, Instant Call or Instant Chat → rating.** Stars are required; written feedback is optional (AD-129, AD-134).
- **Published reviews → public overall rating.** Only Published reviews count (AD-132).
- **User review change → Platform Support.** The User can request a change through Support (AD-129).
- **Platform Admin moderation → reason notification.** Admin can hide or remove reviews and replies and must notify the astrologer with the reason (AD-133).

## Decisions

| ID | Meaning |
|---|---|
| AD-129 | Completed Text Questions, Appointments, Instant Calls and Instant Chats require a 1–5 star rating. Written feedback is optional. Users request changes through Platform Support. |
| AD-130 | Astrologers see all incoming reviews. They may publish selected reviews, hide reviews and optionally reply. They may edit or delete their own reply. Each review has at most one current astrologer reply. |
| AD-131 | Publication statuses are Pending Publication, Published and Hidden. Reply status is Replied or Not Replied, as applicable. |
| AD-132 | Only Published reviews count toward the public overall rating. Platform monitoring may consider all reviews, including Hidden reviews. |
| AD-133 | Platform Admin can see all reviews and replies, moderate them, investigate flags and monitor patterns. When Admin hides or removes a review or reply, the astrologer is notified with the reason. |
| AD-134 | Ratings and reviews are grouped by Text Questions, Appointments, Instant Call and Instant Chat. |

## PENDING DISCUSSION

| ID | Meaning |
|---|---|
| AP-10-01 | How the mandatory rating is enforced is undecided. No blocking step, repeat prompt or other enforcement behavior is confirmed. |
| PA-03 | Admin permissions are recorded in AD-133. Platform Admin documentation for this dependency is pending. |
| AP-GL-02 | The register does not show under which of the five main tabs Ratings & Reviews is placed. |

## Resolved User App references

- X-04 — Text Question ratings and reviews do not block raising a Dispute (AD-40).
- X-18 — Mandatory stars, optional written feedback, no direct User edit or delete, and public rating and visibility rules are aligned. Rating enforcement remains open under AP-10-01.

## Glossary

- **Rating** — the mandatory 1–5 star score for a completed service.
- **Written feedback** — the optional review the User can leave.
- **Publication status** — Pending Publication, Published or Hidden.
- **Reply status** — Replied or Not Replied, where applicable.
- **AD** — confirmed decision.
- **AP** — Astrologer App question.
- **PA** — Platform Admin dependency.
- **X** — User App conflict or dependency.
