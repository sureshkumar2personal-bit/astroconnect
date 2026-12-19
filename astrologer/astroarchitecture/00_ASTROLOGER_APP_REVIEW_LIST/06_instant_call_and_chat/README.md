# Instant Call and Instant Chat

Instant Call and Instant Chat let users choose an available astrologer and use prepaid consultation packages. Start with the screen and module map, then read how requests and sessions work. The decisions below come from §3.6 of the [Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md).

## Diagrams

Open the HTML files in a browser. The matching JSON files in `source/` are the editable Archify sources.

- [Screen and module map](diagrams/architecture.html) · architecture. Read each row left to right. Dashed arrows mark individual pending items.
- [Requests and the shared lock](diagrams/request-lifecycle.html) · lifecycle. Follow a request from submission to acceptance, expiry, decline, cancellation or Busy.
- [Prepaid session, extension and exceptions](diagrams/prepaid-session.html) · sequence. Read the main path from top to bottom, then consider technical disconnection and early termination as separate cases.

## What this covers

- **Profile → prepaid packages** shows the price and duration before the session starts (AD-106).
- **Request popup and strip** show requests for enabled services and support the confirmed selection order. The Call and Chat lock is shared (AD-104, AD-105, AD-194).
- **Call or Chat History → Consultation Details** opens the matching record (AD-78, AD-110, AD-111).

## Decisions

| ID | Meaning |
|---|---|
| AD-103 | The User selects Call or Chat, sees astrologers available for that service and chooses whom to request. No automatic rerouting. |
| AD-104 | Only the corresponding enabled service shows a popup. The astrologer has 30 seconds to accept. They can decline, and the User may cancel before acceptance. |
| AD-105 | Both services share one atomic lock for a pending request or active consultation. A simultaneous second request receives Busy. Decline, expiry and cancellation release the lock, and an accepted session holds it until the session ends. |
| AD-106 | The astrologer sets package duration and price. The User sees packages on the profile and pays in full before the session. The minimum duration is five minutes. |
| AD-107 | The extension offer appears one minute before expiry. Paying for the next package before expiry continues the same session. Either party can end early without a refund, and the billing timer stops at session end. |
| AD-108 | If an astrologer deliberately ends early without answering, the User can submit a complaint or review identifying the astrologer and incident. The Platform investigates, warns on confirmed fault and monitors repeated incidents. No automatic refund applies. |
| AD-109 | A disconnected Call tries to reconnect automatically for five minutes and keeps remaining paid time. Chat messages are available after reconnection. The session ends when package time expires. |
| AD-110 | Call History shows the Consultation ID, astrologer, date/time, duration, package, amount, payment details and any recommended attachments. |
| AD-111 | Both parties can read full Chat History for 24 hours. The astrologer can save it as text during that window. Afterward, messages are inaccessible while the consultation and payment records remain visible. |

## Related decisions registered elsewhere

| ID | Meaning |
|---|---|
| AD-193 | Session details show birth profile and Rasi chart only with booking consent. Otherwise, they show the booking details and the User’s question. |
| AD-194 | A shared incoming-request strip appears on every page. It lists at most three Users, oldest first, and only the oldest request can be accepted. |
| AD-195 | The session window stays open across pages and asks for confirmation before ending. The active service switch cannot be turned off during the session. |

## Chat History’s 24-hour access window

For 24 hours both parties can read the full messages, and the astrologer can save or download them as text. After that, neither party can read the messages in the app. Booking and payment records, consultation date/time and astrologer details remain visible. The source gives the duration without naming a start event (AD-111).

## PENDING DISCUSSION

| ID | Meaning |
|---|---|
| AP-06-01 | The refund or remaining-balance outcome when reconnection permanently fails after the five-minute window is undecided. This is separate from the confirmed no-refund rule for early termination. |
| AP-08-03 | The eligibility period for Instant Call and Instant Chat is undocumented. |
| PA-02 | Platform Admin dependency for investigating complaints, warning on confirmed fault and monitoring repeated incidents. |
| PA-05 | Platform Admin dependency for the scheduled release of eligible earnings. The Instant Call and Chat eligibility period remains open. |
| PA-11 | Platform Admin dependency for applying the confirmed service commission rates consistently. |

AP-06-02–AP-06-04 are resolved by AD-193–AD-195 and are shown as confirmed rules.

## Resolved User App references

- X-12 — DND hides the profile and prevents new calls and chats (AD-74).
- X-18 — A rating is mandatory and written feedback optional after a completed Instant Call or Chat (AD-129).
- X-20 — Instant service rules and 24-hour chat history are aligned across the apps. Permanent reconnection failure handling remains open under AP-06-01.
- X-24 — Users see prepaid call and chat packages on the astrologer’s profile (AD-106).

## Glossary

- **Shared availability lock** — one guard across Call and Chat that allows one pending request or active consultation at a time.
- **Busy** — the outcome for the simultaneous second request when the lock is taken.
- **Prepaid package** — consultation time purchased in full before the session begins.
- **Extension** — another package paid before expiry to continue the same session.
- **AD** — confirmed decision.
- **AP** — open Astrologer App question.
- **PA** — Platform Admin dependency.
- **X** — User App conflict or dependency.
