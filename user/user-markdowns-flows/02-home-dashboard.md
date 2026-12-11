# 2. Home dashboard
**Route(s):** `/user/` → `/` · **Main code:** `user/src/pages/Home/Home.jsx`, `user/src/pages/Home/homeData.js`, `user/src/context/AppContext.jsx` (`homeActions`, `homeUpcoming`, `homeRemedies`, `homeAvail`, `homeTicker`, `homeRel`, `homeFollow`)

## What it is for
The first screen after login. It greets the user, shows today's Panchang, a scrolling updates strip, the few things that need action now, astrology posts, the four ways to get guidance and astrologers who are online.

## Where the user comes from
- Successful User login (gateway redirects to `/user/`).
- Navbar "Home" button or the ASTROCONNECT logo.
- Any unknown User App route redirects to `/`.

## Screens and sections
- **Hero card:** greeting by hour, user name with 🙏, fixed line "Today's insight · Leo" and "A calm Moon favours steady decisions about work and money."
- **Today's Astrology:** weekday · date, then Tithi, Nakshatra, Nalla Neram, Rahu Kalam, Yamagandam.
- **Updates ticker:** "Updates" label and a looping strip of clickable items.
- **Needs Your Attention:** up to 3 expandable rows.
- **Astrology Updates:** 3 post rows and "View All →".
- **Get Guidance Your Way:** 4 cards (Ask an Astrologer, Appointment, Instant Call & Chat, Live).
- **Astrologers Available Now:** up to 3 astrologer cards, "See All →" and "See All Astrologers →".

## Step-by-step flow
1. Greeting: 5:00–11:59 "Good morning", 12:00–16:59 "Good afternoon", else "Good evening".
2. Panchang is computed from today's date at 6:00 AM (approximate moon/sun formula). Rahu Kalam, Yamagandam and Nalla Neram come from a fixed table per weekday.
3. Ticker items are built in this order:
   1. Answers received in the last 7 days and not yet read (max 3, newest first) → Activity, Questions tab, row focused.
   2. Unanswered questions (max 2): "is being answered" or "was sent and is waiting to be opened".
   3. Appointments starting within 1 hour ("starts in N min"), or later today ("Today … · Audio Call with …").
   4. Answers not yet rated (max 2).
   5. Appointments tomorrow.
   6. Unread notifications not about Appointments or Questions (max 2) → opens the notification.
   7. Offers still valid (sample end times) → `/perks`.
   8. Featured live session (if live and within 40 min of page load) and upcoming lives in the next 24 h → `/services/live`.
   9. Tip with today's Rahu Kalam → scrolls to Today's Astrology.
   The strip pauses on hover or focus; on touch it holds and resumes 2.5 s after the finger lifts. Speed: max(60 s, items × 11 s) per loop.
4. Needs Your Attention list is built in this priority order, then cut to the first 3:
   1. Today's remedies (first 2) – "Mark as Completed" or "Add photo proof" (final day needing proof), plus "View remedy".
   2. Appointments starting within 2 days – "View appointment".
   3. Unused Text Question slot (earliest expiring) – "Submit question" → `/text/purchased`.
   4. Newest answer not reviewed and not disputed – "Read answer and rate".
   5. Fill-ins: later appointments, more remedies, active subscriptions ending within 7 days ("View my plans" → `/perks/plans`), bought question benefits with questions left ("Ask your question" → `/perks/benefits`), support tickets "Waiting for User" ("Open ticket" → `/help/<id>`).
5. Clicking a row opens it in place; the other rows hide and the list keeps its height. Clicking again closes it.
6. Astrology Updates: posts are scored by age, boosted for subscribed (+36 h) or followed (+12 h) astrologers; top 3 shown. Exclusive posts from unlinked astrologers are never shown. Click → `/perks/contents?post=<id>`.
7. Get Guidance cards: Ask Question → `/text/new`; Book Appointment → Appointment service; Connect Now → `/services/call`; Watch Live → `/services/live`.
8. Astrologers Available Now: online, not in Do Not Disturb, not "busy", first 3. Card opens profile; "+ Follow" follows; "Call"/"Chat" start the instant details form (`useInstant().begin`).

## Flow diagram
```text
Home
 ├─ Ticker item ─────────> Activity (focus row) / Perks / Live / Today's Astrology
 ├─ Needs Your Attention ─> expand row ─> action
 │      remedy ─> mark day done | photo proof | /remedy/:id
 │      appointment ─> Activity › Appointments
 │      slot ─> /text/purchased     answer ─> Activity › Questions
 │      renew ─> /perks/plans  benefit ─> /perks/benefits  ticket ─> /help/:id
 ├─ Astrology Updates ──> /perks/contents?post=id
 ├─ Guidance cards ─────> /text/new | Appointment | /services/call | /services/live
 └─ Available astrologer ─> profile | + Follow | Call/Chat ─> /services/instant/details
```

## Rules and limits
| Item | Rule |
| --- | --- |
| Attention items | Max 3; empty state if none |
| "Soon" appointment | Starts within 2 days (else used as fill-in) |
| Appointment shown | Status Upcoming (shown as "Booked") or In progress, and not yet ended |
| Remedy shown | Not "Successfully Completed" and has a due day |
| Subscription renewal | Active, ends within 7 days; badge "N days left" (min 1) |
| Benefit | Kind question, not expired, questions left > 0 |
| Astrology Updates | 3 rows; locked if visibility not met |
| Available astrologers | Max 3, online, not busy, not DND |
| Prices on card | "Call ₹X · Chat ₹Y /5 min" (5-minute package price) |
| Ticker text | Question titles cut to 44 chars with "…" |

Post visibility badge: `Followers`, `Subscribers`, `Silver members`, `Gold members`, `Platinum members`; public posts show their category without " Predictions".

## Messages shown to the user
| Type | When it shows | Exact text |
| --- | --- | --- |
| Info/Indicator | Hero | Today's insight · Leo / A calm Moon favours steady decisions about work and money. |
| Empty state | No attention items | You're all caught up. Nothing needs your attention right now. |
| Empty state | No available astrologers | No astrologers are available right now. See All lists every astrologer. |
| Badge/Status label | Appointment row | Booked / In progress |
| Badge/Status label | Remedy row | Day N – Due Today |
| Badge/Status label | Slot row | Action required |
| Badge/Status label | Answer row | Review pending |
| Badge/Status label | Renewal row | N days left |
| Badge/Status label | Benefit row | N left |
| Badge/Status label | Ticket row | Waiting for you |
| Info/Indicator | Locked followers post | Follow {name} to read this |
| Info/Indicator | Locked subscriber post | Subscription required |
| Badge/Status label | Astrologer card | Subscribed / Following / ● Online |
| Toast | "+ Follow" | Following {name} |
| Toast | Mark remedy day done | Day N marked as completed / Remedy successfully completed |
| Toast | Final day without proof | Add your photo proof to complete the final day |
| Toast | Day not due | This day was skipped and stays marked as skipped / This day has not started yet |
| Info/Indicator | Ticker | {who} answered your question: "{title}" |
| Info/Indicator | Ticker | Your question to {who} is being answered / was sent and is waiting to be opened |
| Info/Indicator | Ticker | Appointment with {who} starts in N min |
| Info/Indicator | Ticker | Today {time} · Audio Call with {who} |
| Info/Indicator | Ticker | Rate the answer from {who} |
| Info/Indicator | Ticker | Tomorrow {time} · {who} |
| Info/Indicator | Ticker | Offer: {title} ₹{price} · ends in N hr / N days |
| Info/Indicator | Ticker | Live now: {name} · {topic} |
| Info/Indicator | Ticker | Live today: {name} · {topic} ({time}) |
| Info/Indicator | Ticker | Astrology tip: Rahu Kalam today is {time}, avoid starting new work then |
| Placeholder/Helper text | Ticker (screen reader) | Scrolling updates, hover or focus to pause |

## Links to other flows
[Navbar](03-navbar-and-navigation.md) · [Explore](04-explore-astrologers.md) · [Astrologer profile](05-astrologer-profile.md) · [Text questions](06-text-questions.md) · [Appointments](07-appointments.md) · [Instant call](08-instant-call.md) · [Instant chat](09-instant-chat.md) · [Live](11-live-sessions.md) · [Perks](13-perks-and-benefits.md) · [Remedy tracker](15-remedy-tracker.md) · [Activity](16-activity-and-notifications.md) · [Help](19-help-and-support.md)

## Demo / not connected yet
- Panchang is an approximation from the date, not a real almanac. The "Leo" insight line is fixed text.
- Offers and live ticker items use sample data with end times counted from page load.
- Astrologers, posts, appointments, remedies, perks and tickets are sample data kept in the browser.
