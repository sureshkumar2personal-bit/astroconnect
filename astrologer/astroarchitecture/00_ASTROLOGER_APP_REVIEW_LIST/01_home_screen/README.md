# Home Screen

Home is the default dashboard for checking availability, work, earnings and recent activity. Start with the screen and section map. The decisions below come from §3.1 of the [Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md).

## Diagrams

Open any HTML file in a browser. The matching JSON is the editable Archify source.

- [Screen and section map](diagrams/architecture.html) · architecture. Read each row from left to right. Solid arrows show confirmed relationships. A dashed arrow marks one open question or dependency. Select a box for its source and details.
- [Turning on Planned Unavailability](diagrams/dnd.html) · workflow. Follow the actions in order. The source ID beside each action or arrow identifies the rule.
- [Online, Offline and DND](diagrams/availability.html) · lifecycle. Follow the arrows between named states. Read each arrow for the event that changes state.
- [How Home gets peak demand](diagrams/peak-demand.html) · dataflow. Follow the data or money from its source to where it is used. Arrow labels name what moves.

## What this covers

- **Home Dashboard → Welcome & Profile**. Shows (AD-02).
- **Home Dashboard → Availability**. Shows (AD-02).
- **Home Dashboard → Earnings & Peak Demand**. Shows (AD-02).

## Decisions

| ID | Meaning |
|---|---|
| AD-01 | Home Screen design direction is a Balanced Dashboard. |
| AD-02 | Home shows Welcome & Profile, Availability, Today’s Earnings, Peak Demand Hours, Today’s Work, Recent Activity and Quick Actions. |
| AD-03 | Bottom navigation has exactly five tabs: Home, My Work, Live, Earnings, Profile. |
| AD-04 | Online: services can be available, subject to the individual Instant Call and Instant Chat switches. |
| AD-05 | Offline: Text-Based Questions and Appointments can still arrive. |
| AD-06 | Only Instant Call and Instant Chat have individual ON/OFF switches. |
| AD-07 | DND blocks all new services. Existing confirmed appointments stay valid. |
| AD-08 | After turning off DND, select Online or Offline separately. |
| AD-09 | Planned Unavailability: the astrologer can specify a future unavailable period (for example, 10 days), and can edit or cancel it. |
| AD-12 | New requests resume when DND is turned OFF or the unavailable period ends, subject to other rules. |
| AD-13 | Availability Schedule and timings belong to the Appointment Module, not to Home or Text-Based Questions. |
| AD-14 | Home shows today’s expected net earnings after commission. Refund details and settlement belong in Wallet. |
| AD-15 | Earnings display: Today's Earnings shown prominently, with This Week and This Month. |
| AD-16 | The Peak Demand chart compares four IST time ranges using the last seven days of questions and bookings. |
| AD-17 | Today's Work shows Appointments and Text-Based Questions. |
| AD-18 | Today's Work shows Text-Based Question counts: Received, Answered, Pending. |
| AD-19 | Daily Answer Goal: the default goal is 10; the astrologer can select 5, 10, or 15 questions per day and can change it later. |
| AD-20 | Recent Activity shows the four latest activities and a View All action, which opens the dedicated Recent Activity tab. |
| AD-21 | The four shortcuts are Campaign Questions, Go Live, Content Creation and Remedy Tracker. |
| AD-22 | Remedy Tracker (astrologer view): the astrologer sees only remedies prescribed by them and their completion status. |
| AD-23 | Live, Earnings, and Profile are separate modules to be discussed later. |
| AD-63 | The app opens to the Home Dashboard by default. |
| AD-64 | Home displays daily counts only. |
| AD-65 | Subscription benefit questions are shown separately from additional normal paid questions asked by subscribers. |
| AD-66 | Notifications: the notification bell opens the Notifications section. |
| AD-67 | The Home visual compares received questions and critical questions with the selected Daily Answer Goal. |
| AD-68 | Disputes on Home are shown separately. |
| AD-164 | Offline vs DND: Offline means the astrologer is not accepting that instant service; DND means the astrologer is unavailable for new services across the platform. |
| AD-165 | DND confirmation and indicator: turning DND on first shows a confirmation, and DND takes effect only when the astrologer confirms. |
| AD-166 | Live Activity ticker: Home shows a single-line ticker between the greeting and Today's Work. |
| AD-167 | Selecting a compact question row opens its details and, where applicable, the inline answer editor. Mobile stacks the detail card. |
| AD-168 | Appointment History filters records by appointment month across past statuses. |
| AD-169 | Live History saves completed or ended sessions and shows details such as duration, audience and comments. No replay is available. |
| AD-170 | Live Settings controls the default audience, comment access and available moderation tools for the next Live. |
| AD-171 | Create Live previews and validates a scheduled or immediate session. The form is disabled once the month’s Live is used or scheduled. |

## Decisions owned here and registered elsewhere

| ID | Meaning |
|---|---|
| AD-189 | Astrology Feed: Home shows an Astrology Feed card as the last card, after Quick Actions; the seven sections of AD-02 are unchanged. |

## PENDING DISCUSSION

| ID | Meaning |
|---|---|
| AP-GL-02 | **Navigation placement**. Under which of the five main tabs (AD-03) are Audience, Ratings & Reviews, Analytics, Content Management, Settings, Help & Support, and the Remedy Tracker placed? Finalized per the product owner but not present in the repository. Wallet is associated with Earnings only through the existing "Earnings/Wallet section" wording of AD-14; its exact placement inside the Earnings tab is not documented. |
| AP-01-15 | **Planned Unavailability limits**. Planned Unavailability limits: maximum duration, minimum notice period, or any other limit. Not confirmed; none may be invented. |
| AP-01-16 | **Meaning of Flowers**. Flowers received today was requested for the Home Live Activity ticker (AD-166), but "Flowers" is not defined in any repository source: what a Flower is, who sends it, where it is received, and whether it affects earnings. PENDING DISCUSSION. |
| AP-01-17 | **Booked versus scheduled today**. The ticker was requested to show "Appointments booked today". Appointment records have no booking date in the current data, so the prototype counts appointments scheduled for today (same rule as Today's Work). Confirm whether the message means booked today or scheduled today. PENDING DISCUSSION. |
| AP-02-26 | **Question details fields**. The question details pane no longer has User profile or Campaign & payment sections (product-owner request 2026-11-24, AD-167). AD-34 lists user details, amount paid and slots, and received date/time in the question workspace. Confirm whether AD-34 should be amended, or whether these details stay visible elsewhere (the question row already shows campaign, type, answer-by date, and payment). PENDING DISCUSSION. |
| AP-05-05 | **One shared unavailability record**. Planned unavailability in two places: Home has a single Planned Unavailability period (AD-09), while the Appointment Schedule keeps its own list of planned-unavailability ranges. The two are not linked yet. Confirm whether they are the same record (one list shown in both places). PENDING DISCUSSION. |
| X-14 | **Subscription terms on hold**. Aligned so far: benefit questions Silver 1, Gold 3, Platinum 4, shown separately and following the 7-day slot validity (User App D-31; P-14-06 resolved); Follow free / Subscribe paid and auto-follows; auto-renewal optional and off by default (D-36; P-14-01 resolved). On hold: subscription price, duration/term options, detailed renewal rules, and cancellation/refund rules (User App P-14-02 – P-14-05). |

## Resolved User App references

- X-08 · Only the User marks a remedy Completed and may upload a file; remedies from Dispute Answers appear in the User Remedy Tracker. Aligned 2026-11-19: User App D-11 amended, D-29 added; P-16-02 retired. Remedy fields stay open in the User App (P-16-01).
- X-09 · "New Follower" activity. Aligned 2026-11-19: Follow is free and never subscribes; Subscribe is paid and automatically follows (User App D-36; P-14-01 resolved).
- X-17 · DND and confirmed appointments (ruling C2; AP-01-14): DND blocks new services; confirmed appointments remain valid; date closure offers reschedule or full Wallet refund. Aligned 2026-11-20: User App D-30 amended; D-41 added.
- X-23 · Appointment records in the Remedy Tracker with a link to the originating consultation. Aligned 2026-11-20: User App D-51 added; P-16-05 resolved. Remedy fields (P-16-01) still open.

## Glossary

- **DND / Planned Unavailability** — blocks new services while keeping confirmed appointments valid.
- **Offline** — blocks Instant Call and Chat. Text-Based Questions and Appointments can still arrive.
- **Peak Demand Hours** — the busiest time range based on the last seven days of incoming questions and appointment bookings.
- **Net earnings** — earnings after platform commission.

- **AD** — a confirmed decision in the review list.
- **AP** — an open Astrologer App question.
- **PA** — a pending Platform Admin dependency.
- **X** — a User App conflict or dependency.
- **Pending discussion** — an item that needs a decision or source information.
