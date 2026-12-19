# Appointments

Appointments are scheduled voice consultations. Start with the screen map, then follow how a booking is confirmed, how its status changes and what happens when it cannot go ahead. The decisions below come from §3.5 of the [Astrologer App Documentation Review List](../../../../docs/02-astrologer-app/00_ASTROLOGER_APP_REVIEW_LIST.md).

## Diagrams

Open the HTML files in a browser. The matching JSON files in `source/` are the editable Archify sources.

- [Screen and module map](diagrams/architecture.html) · architecture. Read each row left to right. Dashed arrows identify pending items.
- [Booking a voice appointment](diagrams/booking.html) · sequence. Read top to bottom from slot choice through payment and reminders.
- [Appointment statuses](diagrams/appointment-status.html) · lifecycle. Follow the named states and the events that change them.
- [Cancellation, no-show and date closure](diagrams/appointment-exceptions.html) · workflow. Read each row as a separate outcome, including technical disconnection.

## What this covers

- **My Work → Appointments** opens Appointment Schedule (AD-187). Appointment History is under My Work → History (AD-168).
- **Successful payment → Confirmed** happens immediately within the slot lock (AD-88, AD-95).
- **End Call → Post-call submission → Completed** requires the attachment and any required remedy (AD-89, AD-102).

## Decisions

| ID | Meaning |
|---|---|
| AD-88 | Appointments are voice-only. The User chooses an astrologer and a slot, then pays. Successful payment confirms the booking immediately. |
| AD-89 | The appointment statuses are Confirmed, Under Review, Completed, Cancelled and Missed / No-show. Payment settlement has its own status. |
| AD-90 | Appointments last 15 or 30 minutes with separate prices. A confirmed booking keeps its original price. |
| AD-91 | The astrologer earns nothing on an appointment they cancel. |
| AD-92 | Recurring weekly hours apply within a rolling 90-day booking horizon. Overrides do not edit the recurring schedule. Day view remains open under AP-05-02. |
| AD-93 | Buffers are 5 or 10 minutes under this decision. Breaks and closed dates affect slot availability. AP-05-04 records the proposed alternative buffer options. |
| AD-94 | Closing a date with confirmed appointments offers rescheduling once or a full User Wallet refund. If users cannot be told in advance, appointments are automatically cancelled and refunded. |
| AD-95 | The chosen slot is locked for 10 minutes during payment. Failure or expiry releases it, and atomic validation prevents double booking. |
| AD-96 | Both parties can join five minutes early. A five-minute grace period applies after the scheduled time. |
| AD-97 | After a technical disconnection, the platform tries to reconnect for five minutes and preserves remaining time. If the call cannot continue, the platform reviews it and the User gets a reschedule option. |
| AD-98 | If the astrologer cancels, the User chooses one reschedule or a full Wallet refund. If the astrologer misses the call, the User gets a full refund. |
| AD-99 | The User cancellation policy is 12 hours before the appointment. Late cancellations and User no-shows follow the same deduction policy. The percentage remains open. |
| AD-100 | Both parties receive confirmation, reminders at the stated intervals, and immediate cancellation or rescheduling notices. One reminder is sent per interval. |
| AD-101 | Appointment Details shows booking, payment and consultation context. Shared birth details require consent and astrologer preparation notes are private. |
| AD-102 | End the call and submit an attachment and any required remedy before marking the appointment Completed. Save both against the Appointment ID. |
| AD-187 | My Work → Appointments opens Appointment Schedule. The page manages duration-specific schedules, week/month calendars, exceptions, previews and publication. |

## Related decisions registered elsewhere

| ID | Meaning |
|---|---|
| AD-78 | Appointment list and history rows expand inline. Home and Calendar links can open the exact Appointment Details page. |
| AD-168 | Appointment History filters by appointment month across past statuses. |
| AD-192 | The Refund card counts refunded appointments and shows the total amount refunded. It resolves AP-05-06. |

## PENDING DISCUSSION

| ID | Meaning |
|---|---|
| AP-05-01 | The percentage deduction and exact calculation are missing. |
| AP-05-02 | AD-92 lists Daily, Weekly and Monthly views. AD-187 lists Month and Week. Whether Day view is still required is open. |
| AP-05-03 | The minimum notice rule and defaults are open. The prototype settings are not confirmed rules. |
| AP-05-04 | AD-93 lists 5 or 10 minutes. The reference proposes different options, which are open. |
| AP-05-05 | It is open whether Home and Appointment Schedule planned unavailability use the same record. |
| PA-06 | Platform Admin dependency for technical-failure review and recording and warning on repeated astrologer no-shows. |
| PA-05 | Platform Admin dependency for the Tuesday/Friday releases used for eligible appointment earnings. |
| PA-11 | Platform Admin dependency for consistently applying the confirmed appointment commission. |

## Resolved User App references

- X-17 — DND blocks new bookings and preserves confirmed appointments. Date closure handles existing bookings separately (AD-09, AD-94).
- X-18 — Rating and review rules apply to completed appointments (AD-129–AD-134).
- X-19 — User App appointment rules are aligned. The late-cancellation percentage remains open as AP-05-01.
- X-23 — Remedy Tracker records link to their original appointment or consultation (AD-102, AD-163).

## Glossary

- **Slot lock** — the 10-minute hold on the chosen appointment slot during payment.
- **Under Review** — the appointment status once the astrologer opens the booking details or reviews its purpose.
- **Date closure** — manually closing a date. It has a separate rule for existing confirmed bookings.
- **User Wallet** — where the specified full refunds go. Appointment earnings are handled separately.
- **AD** — confirmed decision.
- **AP** — open Astrologer App question.
- **PA** — Platform Admin dependency.
- **X** — User App conflict or dependency.
