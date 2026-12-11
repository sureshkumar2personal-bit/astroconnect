# 7. Appointments

**Route(s):** `/appt`, `/appt/my`, `/appt/book` · **Main code:** `user/src/pages/Appointment/Appointment.jsx` (screens, rules, dialogs), `user/src/pages/Appointment/appointmentData.js` (sample appointments, availability, helpers), `user/src/pages/Appointment/AppointmentSession.jsx` (the call), `user/src/pages/Instant/InstantSession.jsx` (call panel reused with `apt`), `user/src/context/AppContext.jsx` (shared appointment records, reminders, no-show, Activity reschedule/cancel dialog, rating), `user/src/components/Dialog/Dialog.jsx`, `user/src/data/mockData.js` (`APPT_PRICE`)

## What it is for
The user books a scheduled voice (audio) consultation with an astrologer they subscribe to.
They can see upcoming and past appointments, join the call, reschedule once, cancel, handle an astrologer cancellation, and rate the astrologer.

## Where the user comes from
- Services page: "Appointment" card ("Book a scheduled voice consultation.") opens `/appt`.
- Perks and Benefits: "Book now" opens `/appt/book` (opens on the booking tab).
- Notifications with category Appointments open `/appt/my`.
- Activity empty state: "Book an appointment".
- Activity appointment cards (AppContext): Join, "Reschedule or cancel" dialog, astrologer-cancelled choice, rating.
- Back button: "← Services" (on the list and on step 1 when not rescheduling).

## Screens and sections
- Tabs: **Appointments** (history) and **Book an Appointment**.
- **Appointments** toolbar: Calendar / List switch, status filter, "Also show" filter, Month / Week / Day (calendar only), count.
- **Calendar view**: period nav (Previous, Next, Today), colour legend (Booked, Completed, Cancelled, Rescheduled, Under Review), month grid with dots or week rows with chips. Picking a date lists its appointments. Gold outline marks today.
- **List view**: "Upcoming Appointments" (soonest first) and "Past Appointments" (newest first, month headings, 5 at a time, "Show more (N more)").
- **Appointment card**: astrologer, status badge, date & time, duration, "Audio Call", ID, "Paid ₹X" or "No extra charge", note line, awaiting-decision box, join line, relative day (Today / Tomorrow / In N days), buttons (Reschedule, Rate astrologer, Book again).
- **Expanded card**: details list; Voice call box; Cancel appointment box; Reschedule history; Cancellation and refund; Linked appointment; for Completed: Consultation Notes, Remedies / Guidance, Attachments (View / Download).
- **Booking**: 4 steps "Select astrologer", "Date & time", "Your details", "Review & pay"; success screen; subscription placeholder screen.
- **Call**: full call panel, then "Call ended" dialog.
- Dialogs: cancel, refund, reschedule confirm, rating.

## Step-by-step flow

### A. Browse appointments
1. Open `/appt`. List view is default.
2. Status filter: All, Upcoming, Completed, Cancelled, Missed / No-show, Under Review (each with count).
3. "Also show" filter: None, Rescheduled, Refund (extra details; counts can overlap).
4. Calendar: choose Month, Week or Day. Tap a date to see its cards. Without a date: "Select a date to see its appointments."
5. Tap a card header to expand or collapse details.

### B. Book an appointment
1. **Step 1 – Select Astrologer**: search by name, sort (Recommended, Highest Rated, Most Experienced, Price: Low to High, Price: High to Low).
   - Group **Available to Book** (subscribed): button "Select astrologer" / "Selected" / "Keep this astrologer".
   - Group **Subscribe to Book** (not subscribed): button "Subscribe to book" opens the subscription screen.
   - Card shows Subscribed / Not Subscribed / Subscription Expired, Following / Not Following, rating and reviews, years, durations with prices, "N Slots Available" or "Currently Unavailable".
2. **Subscription screen**: "Subscribe to <name>" with a placeholder. "Complete subscription" marks subscribed and goes to Step 2 with the astrologer selected. "Not now" goes back.
3. **Step 2 – Date & Time**:
   - Duration: 15 min or 30 min, each with price. Changing duration keeps the date if it still has slots, else picks the first date with slots.
   - Date: 7-day window, Previous / Next 7 days, each day shows "N slots" or "None" (disabled). Bookable up to 90 days.
   - Time: slot buttons (Available, Selected, Unavailable). Several slots can be picked on one day.
   - Daily limit: 4 slots per day including ones already booked that day; 4 boxes show usage.
   - Footer: summary and "Continue".
4. **Step 3 – Your Details**: one "Person N – Slot N" form per selected slot.
   - Optional "Saved horoscope" select (or "Enter details manually").
   - Required: Full name, Date of birth, Consultation purpose (Career, Marriage & relationships, Finance, Health, Education, Family, Other).
   - Optional: time of birth (or "I don't know my exact birth time"), place of birth (list), horoscope upload (image or PDF), "What would you like to discuss?".
   - "Save these details to my birth profiles" (enabled only when time or unknown is set and place is from the list).
   - "Continue and Review & Pay" shows errors if a person is incomplete.
5. **Step 4 – Review & Pay**: astrologer, date, times, duration, slots, type "Audio / Voice Call", people, price per slot, "Pay with Wallet · balance ₹X", "Final payable amount". Each section has Edit.
   - Low balance: warning and "Add ₹X to wallet" (adds the short amount).
   - "Confirm & Pay ₹X". Slots are re-checked. If missing details, it returns to Step 3.
6. **Booking confirmed**: astrologer, date & time, duration (× N), people, mode, paid amount, booking ID(s), status Booked. "View My Appointments" opens the list with the new card expanded. If details were saved: toast.

### C. Join the call
1. Join opens from 5 minutes before the start until 5 minutes after the start.
2. Card shows "Join call". Tapping opens the call panel (voice only, fixed length, no Extend, no charges).
3. Before the start time it shows "Waiting for the consultation to start". The countdown runs from the scheduled start to the scheduled end.
4. Ending: the user ends it (confirm "End this appointment call?"), time runs out, or the call cannot reconnect within 5 minutes.
5. "Call ended" dialog shows astrologer, appointment ID, time on call. "Back to appointments".

### D. Reschedule (user, once)
1. "Reschedule" shows on upcoming, not-yet-rescheduled cards when the join window is not open. After one reschedule: "Already rescheduled once".
2. Screen "Reschedule appointment": same astrologer and duration; pick one new slot.
3. "Review reschedule" opens "Confirm reschedule" with Previous / New / Duration and optional reason. "Confirm reschedule" moves the date; history records "Rescheduled by You".

### E. Cancel (user)
1. Expanded upcoming card → "Cancel appointment" box with the 12-hour policy text.
2. Dialog "Cancel this appointment?" with optional reason. "Yes, cancel appointment".
3. Status becomes Cancelled; refund recorded as "Refund to be confirmed" (Pending).
4. In Activity (AppContext dialog "Reschedule or cancel"): more than 12 hours left → free cancel, full refund to Wallet; less than 12 hours → cancel button disabled. Reschedule there is allowed once.

### F. Astrologer cancelled (awaiting decision)
1. Card shows the awaiting box with "Refund to Wallet" and "Reschedule".
2. **Refund**: dialog "Refund to your Wallet?" → "Refund to Wallet". Refund becomes Refunded with a WLT reference.
3. **Reschedule**: "Choose a new time" screen; only the next 7 days; same astrologer; no charge. "Confirm new time" creates a new linked appointment ("Replaces …") and the old one shows "Rescheduled to …".

### G. Astrologer no-show and other automatic changes (AppContext)
- 5 minutes after start, if the astrologer is offline: status "Astrologer no-show · refunded", full refund to Wallet. If online but nobody joined: "No-show".
- In progress and past the end: Completed; a remedy, recommendation, note and report are added.
- Reminders before the start: 3 days, 2 days, 1 day, 1 hour, 15 minutes.

### H. Rating
- Completed and not rated: "Rate astrologer". For shared records it opens the app rating dialog (required 1–5 stars, optional review). For screen-only records it opens "Rate <name>" with stars; toast after submit.

## Flow diagram
```text
Book tab -> Step 1 astrologer --(not subscribed)--> Subscribe screen -> Complete subscription
         -> Step 2 duration/date/slot(s) (max 4/day) -> Step 3 details -> Step 4 Review & Pay
         -> [wallet short] Add money -> Confirm & Pay -> Booking confirmed -> View My Appointments

Status lifecycle (Appointments page):
Confirmed (booked) --join window (-5 to +5 min)--> call --> Completed --> Rate
   | --reschedule once--> Confirmed (note "Rescheduled by You")
   | --user cancels--> Cancelled (Refund to be confirmed)
   | --astrologer cancels--> Cancelled (awaiting) --Refund--> Cancelled · Refunded
   |                                              '--Reschedule (7 days)--> new Confirmed (Replaces …, No extra charge)
   '--no astrologer 5 min after start--> Missed / No-show (refund)
Under Review: sample status shown as a badge only
```

## Rules and limits
| Rule | Value (from code) |
|---|---|
| Durations / prices | 15 min ₹199, 30 min ₹349 (`APPT_PRICE`) |
| Booking window | today up to 90 days; dates shown 7 at a time |
| Same-day slots | only slots more than 30 minutes from now |
| Daily limit | 4 slots per day (including already booked) |
| Who can be booked | only subscribed astrologers; following does not unlock |
| Join window | 5 min before start to 5 min after start |
| Reconnect | up to 5 minutes; remaining time kept |
| Reschedule (user) | once |
| Reschedule after astrologer cancel | next 7 days, no extra charge |
| Cancel policy | 12 hours before; later charges not decided |
| No-show | astrologer offline 5 min after start → full refund to Wallet |
| Reminders | 3 d, 2 d, 1 d, 1 h, 15 min before |
| Payment | Wallet only on this page (balance starts ₹700) |
| Past list | 5 shown, +5 per "Show more" |

| Label | Meaning |
|---|---|
| Confirmed | Booked and upcoming |
| Under Review | Booked, marked under review (sample) |
| Completed | Call done |
| Cancelled | Cancelled by you or the astrologer |
| Missed / No-show | Astrologer no-show |
| Booked | Status on the success screen |
| Refund labels | Refunded · Refund processing · Refund available · Refund to be confirmed · No refund · Refund information not recorded |

Calendar colours: blue booked, green completed, red cancelled / missed, purple rescheduled, amber under review.

## Messages shown to the user
| Type | When it shows | Exact text |
|---|---|---|
| Info/Indicator | Step 1 note | Appointments can be booked only with astrologers you have subscribed to. Following an astrologer does not unlock booking. |
| Info/Indicator | Step 1 legend | Following and subscription are separate. Prices and durations shown are each astrologer's own. |
| Empty state | No search match | No astrologers match your search. |
| Badge/Status label | Astrologer card | Subscribed · Not Subscribed · Subscription Expired · Following · Not Following · N Slots Available · Currently Unavailable |
| Placeholder/Helper text | Search | Search astrologer by name |
| Info/Indicator | Date range | 7-day window · bookable up to <date> (90 days) |
| Info/Indicator | Astrologer-cancel range | Choose a time within the next 7 days (up to <date>). No extra charge. |
| Info/Indicator | Astrologer-cancel banner | Your astrologer cancelled this appointment. Choose another time with <name> within the next 7 days. There is no extra charge. |
| Warning | Time section | You can book a maximum of 4 slots per day. |
| Info/Indicator | Quota | <n> of 4 slots used on <date> (<n> already booked) · Daily limit reached |
| Placeholder/Helper text | Slot note | Slots for <name> · <dur> min · <date> / Select an available date. |
| Empty state | No slots | No time slots on this date for this duration. Pick another date or duration. |
| Placeholder/Helper text | Footer | Select a date and time slot |
| Validation error | Details | Enter a name. · Enter a date of birth. · Select one purpose. |
| Warning | Details incomplete | Please complete: Person N. Each person needs a name, date of birth and one consultation purpose. |
| Placeholder/Helper text | Save details | To save, add the time of birth (or mark it unknown) and choose the place from the list. |
| Placeholder/Helper text | More fields | + Add birth time, place or horoscope (optional) / Hide birth time, place and horoscope |
| Info/Indicator | Horoscope | Attached: <name> |
| Warning | Wallet short | Your wallet balance is short by ₹X. |
| Placeholder/Helper text | Pay hint | Add money to your wallet to pay. / Slot availability is re-checked when you confirm. |
| Error | Pay | A selected slot is no longer available. · You can book a maximum of 4 slots per day. |
| Success | Booking | Booking confirmed · Your audio consultation is booked. |
| Toast | Details saved | Birth details saved to your birth profiles |
| Info/Indicator | Subscription screen | Existing subscription page · reused as is · The existing subscription plans, pricing and payment appear here. · After subscribing you return to your booking with <name> still selected. |
| Empty state | Calendar | Select a date to see its appointments. · No appointments on this date. / No appointments on this date for this status. · No appointments |
| Empty state | List no match | No appointments match. · Try another status or clear the date. |
| Info/Indicator | Join line | Voice call connects at <time>. You can join from <time>. · Voice call connects at <time>. Joining opens at <time>. · The join window has closed. · Your voice call is ready. Join now. |
| Info/Indicator | Card note | Rescheduled by <who> · Replaces <id> · No extra charge · Previously rescheduled · Astrologer no-show · <refund> · Cancelled by <who> · <refund> · Cancelled by Astrologer · Refund or reschedule: your choice · Cancelled by <who> · Rescheduled to <id> on <date> |
| Info/Indicator | Awaiting box | Your astrologer cancelled this appointment. You can choose a refund or select another convenient time with the same astrologer. |
| Info/Indicator | Cancel box | Cancellation policy: 12 hours before the appointment. Charges for later cancellations are not decided yet, so none are shown here. |
| Info/Indicator | Reschedule hint | Already rescheduled once |
| Warning | Missing refund data | No refund information is recorded for this appointment. This looks like missing data, not a refund decision. |
| Empty state | Completed details | No consultation notes were shared for this appointment. · No remedies or guidance were shared for this appointment. · No attachments were shared for this appointment. |
| Info/Indicator | Notes | Notes, remedies and guidance shared by your astrologer. Only you can see them. |
| Info/Indicator | Rated | You rated <n> out of 5 |
| Confirmation dialog | Cancel | Cancel this appointment? · Refund, if applicable, follows the existing cancellation policy. · Reason for cancelling (optional) · Keep appointment / Yes, cancel appointment |
| Confirmation dialog | Refund | Refund to your Wallet? · The full amount goes back to your Wallet. This appointment stays in your history. · Not now / Refund to Wallet |
| Confirmation dialog | Reschedule | Confirm reschedule · Your astrologer is notified of the new time. · Reason for rescheduling (optional) · Go back / Confirm reschedule |
| Confirmation dialog | New time after astrologer cancel | Confirm your new time · No extra charge. Your original payment covers the new appointment, and the cancelled one stays in your history, linked to it. · Confirm new time |
| Toast | Results | Appointment cancelled. · ₹X refunded to your Wallet. · New time confirmed with no extra charge. · Appointment rescheduled. · Thanks for rating <name>. |
| Confirmation dialog | Activity "Reschedule or cancel" | Free cancellation applies: more than 12 hours remain (<h> h). The full amount is refunded to your Wallet. / Less than 12 hours remain, so this is a late cancellation. A percentage deduction applies, but the percentage is not decided yet, so cancelling is not available. · You have already rescheduled this appointment once. |
| Toast | Activity actions | Cancelled - full refund credited to your Wallet · Full refund credited to your Wallet · Joined the consultation |
| Info/Indicator | Activity appt info | Voice consultation · <dur> min · booked price ₹<price> · you can join from 5 minutes before the start, with a 5-minute grace period after it |
| Confirmation dialog | Rating (shared) | Rate this consultation · A rating of 1–5 stars is required after every consultation; written feedback is optional. |
| Info/Indicator | Call panel | Appointment voice call · Waiting for the consultation to start · Waiting to start · <time> · Reconnecting… · Appointment call, <n> min |
| Confirmation dialog | End call | End this appointment call? · <mm:ss> of the appointment time is left. |
| Info/Indicator | Call ended | Call ended · You ended the call. / The appointment time is over. / The call could not reconnect within 5 minutes. · 0:00 (not started) · Your astrologer shares notes and guidance after the consultation. The appointment is marked Completed then. |
| Toast | Simulation (AppContext) | Astrologer no-show - full refund to your Wallet · Marked as no-show. |
| Notification | AppContext | Reminder: your appointment with <who> is in <3 days/2 days/1 day/1 hour/15 minutes> (<date> IST). · The astrologer did not join. Full refund credited to your Wallet. · Appointment with <who> cancelled. ₹<price> refunded to your Wallet. · Appointment with <who> rescheduled to <date> IST. · <who> cancelled your appointment. Choose a new time or a full refund to your Wallet. |

## Links to other flows
[Home](02-home-dashboard.md) · [Astrologer profile](05-astrologer-profile.md) · [Instant call](08-instant-call.md) · [Wallet](12-wallet.md) · [Perks and Benefits](13-perks-and-benefits.md) · [My Astrologers](14-my-astrologers.md) · [Remedy Tracker](15-remedy-tracker.md) · [Activity and notifications](16-activity-and-notifications.md) · [Kundli and birth profiles](17-kundli-birth-profiles.md)

## Demo / not connected yet
- Astrologer availability is generated: fixed weekdays and hours per astrologer, about 32% of slots marked taken by a hash.
- 7 extra sample appointments (AC-APT-2021 to 2027) exist only on this page, including one ready to join about 3 minutes after opening and one "Under Review".
- The page keeps its own wallet (starts ₹700) and its own subscription flags; "Add ₹X to wallet" just adds money locally. Payments are not real and do not touch the shared Wallet.
- The subscription screen is a placeholder ("Complete subscription" just sets a flag).
- New bookings, cancels, refunds and reschedules on this page live in component state and are lost on reload; they do not update the shared Activity records.
- User cancel on this page does not check the 12-hour rule; refund is recorded as "to be confirmed". The 12-hour check exists only in the Activity dialog (AppContext).
- The call is simulated; there is no real audio. The reconnect pause exists in code but no control triggers it.
- Completed notes, remedies and attachments are empty unless the "layout preview" option is on.
