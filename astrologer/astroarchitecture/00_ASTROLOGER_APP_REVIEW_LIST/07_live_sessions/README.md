# Live Sessions

Live Sessions lets Verified Astrologers start or schedule a free Live for a selected audience. Start with the screen and module map. The decisions below come from §3.7 of the [Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md).

## Diagrams

Open the HTML files in a browser. The matching JSON files in `source/` are the editable Archify sources.

- [Screen and module map](diagrams/architecture.html) · architecture. Read each row left to right. Dashed arrows identify pending items.
- [Create and confirm a Live](diagrams/create-live.html) · workflow. Follow the eligibility check, setup, preview, and the Schedule Live or Start Now result.
- [Schedule, pause and end a Live](diagrams/live-lifecycle.html) · lifecycle. Follow the main scheduled path or the pause and cancellation branches.

## What this covers

- **Live Settings → Create Live** prefills the default audience for the next session (AD-170).
- **Create Live → Preview → Schedule Live or Start Now** checks the session before confirmation (AD-114, AD-171).
- **Live screen → Post-Live summary and Live History** gives session metrics and details, with no replay (AD-117, AD-119, AD-169).

## Decisions

| ID | Meaning |
|---|---|
| AD-112 | A Verified Astrologer can start one Live per calendar month without Admin approval. Cancelling a scheduled Live frees that month to schedule another. |
| AD-113 | Live is free. There is no current paid Live payment or earnings workflow. |
| AD-114 | Choose Schedule Live or Start Now. Topic is required, while description and thumbnail are optional. Choose Public, Followers, Subscribers or specific subscription tiers. Only the selected audience receives Live notifications. |
| AD-115 | Preview or test before starting. Comments are available only to the selected audience. Answering comments is optional, and astrologers can mute or remove users. |
| AD-116 | A paused Live must resume within five minutes or it ends automatically. |
| AD-117 | Live sessions have no recording or replay. |
| AD-118 | The selected audience gets schedule, reminder, start, cancellation and no-show notices as applicable. A technical interruption triggers an attempt to resume, and if the session cannot continue the interruption is recorded and users are notified. |
| AD-119 | The post-Live summary shows duration, participants and comments. There are no participant-capacity limits or account-based participant tiers. |

## Related decisions registered elsewhere

| ID | Meaning |
|---|---|
| AD-169 | Live History automatically saves completed and ended Lives. Search by topic, filter by month, or open View details for session and comment information. Saved sessions have no replay. |
| AD-170 | Live Settings controls the next Live’s default audience, commenting access, comment order and available moderation tools. The audience prefills Create Live. |
| AD-171 | Create Live previews and validates the session before Schedule Live or Start Now. The form is disabled when a Live is scheduled or the month’s Live has been used. Paid Live is disabled. |
| AD-196 | Remove affects the current Live only. Block prevents joining and commenting in future Lives from that astrologer. A muted viewer can still watch. |

## PENDING DISCUSSION

| ID | Meaning |
|---|---|
| AP-04-01 | The steps and possible approval statuses for KYC, identity and certificate verification are unconfirmed. Live eligibility uses Verified status, as confirmed in AD-112. |
| PA-04 | Platform Admin verification supplies the Verified status used by Live eligibility. Verified astrologers do not need approval for each Live. |
| P-14-07 | X-22 records the User App alignment as resolved but explicitly leaves the placement of Live and posts open. |

AP-07-01 is resolved by AD-196. Live remains free under AD-113.

## Resolved User App reference

- X-22 — User-side Live Sessions and posts are aligned. The register still marks where users find them as open (P-14-07).

## Glossary

- **Verified astrologer** — the eligibility named by AD-112 for starting a Live without Admin approval.
- **Selected audience** — Public, Followers, Subscribers or specific subscription tiers chosen for the Live.
- **Preview / Test** — the check before scheduling or starting the session.
- **AD** — confirmed decision.
- **AP** — Astrologer App question.
- **PA** — Platform Admin dependency.
- **X** — User App conflict or dependency.
- **P** — User App question referenced by the register.
