# 11. Live Sessions

**Route(s):** `/services/live`, `/services/live/watch?id=<id>` · **Main code:** `user/src/pages/Live/Live.jsx`, `user/src/pages/Live/LiveWatch.jsx`, `user/src/pages/Live/liveData.js`

## What it is for
"Astrologer Live" shows astrologers who are live now and lives that are scheduled. The user sees who can watch each live (audience) and whether they are Eligible or Locked. The user can join a live, unlock a locked one (Follow / Subscribe / Upgrade), and set reminders for upcoming lives.

## Where the user comes from
- Services page: "Live" card.
- Home: "Live" service tile ("Watch Live") and the home ticker live item.
- Notifications with the legacy `astro` link go to `/services/live`.
- Astrologer profile: a live item opens `/services/live/watch?id=...` (back button then returns to the profile).

## Screens and sections
- "← Services" button, title "Astrologer Live".
- **LIVE NOW** section with count "NN Live".
  - **Featured live** card: big photo, "LIVE" badge, viewers, "Live for N min", "FEATURED LIVE", name, specialization, topic, chips Public and Eligible, "Join Live" button.
  - **More live sessions**: "N sessions" and a grid of cards. Each card: photo with "LIVE", name, specialization, topic, audience chip, Eligible/Locked chip, viewers. Eligible cards show a note and "Join Live". Locked cards show the reason and an action button (Follow / Subscribe / Upgrade).
- **UPCOMING LIVES** section with count "NN Scheduled": date box, name, topic, when, audience chip, Eligible/Locked chip, "Remind me" / "Reminder set" button, or locked panel.
- **Unlock dialog** (Follow / Subscribe / Upgrade) and done state.
- **Remind me dialog**: date and time, time left, options "1 hour before" and "24 hours before", Set / Remove reminder.
- **Watch page**: back button, photo, "LIVE" badge, viewers, caption, name, specialization, topic, audience and duration chips, placeholder box.

## Step-by-step flow
1. User opens `/services/live`.
2. **Eligible live:** tap "Join Live" → watch page `/services/live/watch?id=<id>`.
3. **Locked live:** tap the action button.
   - Follow → dialog "Follow <name>" → "Follow".
   - Subscribe → dialog "Subscribe to <name>" with plan box (Subscriber plan, all subscriber-only lives, from ₹<first tier price> / month) → "Subscribe".
   - Upgrade → dialog "Upgrade to <tier> tier" with tier price → "Upgrade".
   - After confirming, the done state shows. For a live: "Join Live" button. For an upcoming one: set a reminder from the list. The card becomes Eligible with note "Unlocked".
   - Close with ✕, Cancel, clicking outside, or Escape.
4. **Upcoming, eligible:** tap "Remind me". Choose 1 hour and/or 24 hours before (default 1 hour). Options in the past are disabled ("Already passed"). "Set reminder" is disabled if none chosen. After saving, the button reads "Reminder set" and the note "Reminder: 1 hr & 24 hrs before".
5. Open "Reminder set" again to change or "Remove reminder".
6. **Watch page:** shows the live placeholder. "Back to Astrologer Live" returns to the list (or "Back to <name>" if opened from the profile).

## Flow diagram
```text
/services/live
  ├─ LIVE NOW
  │    ├─ Eligible → [Join Live] → /services/live/watch → [Back]
  │    └─ Locked → [Follow | Subscribe | Upgrade] → dialog → confirm
  │              → "Unlocked" → [Join Live] → watch page
  └─ UPCOMING LIVES
       ├─ Eligible → [Remind me] → pick 1 h / 24 h → [Set reminder] → "Reminder set"
       │                                    └─ [Remove reminder]
       └─ Locked → [Upgrade] → dialog → unlocked → [Remind me]
  (empty lists → empty state messages)
```

## Rules and limits
| Audience | Who can watch | Sample lock reason |
| --- | --- | --- |
| Public | Everyone | — |
| Followers | Users who follow the astrologer | Followers only. Follow Revathi to watch. |
| Subscribers | Users subscribed to the astrologer | Subscribers only. Subscribe to Priya to watch. |
| Tier (e.g. Silver / Gold Subscribers) | Users on that plan tier | Silver tier only. Your current plan is Basic. / Gold tier only. Your current plan is Basic. |

| Label | Meaning |
| --- | --- |
| Eligible | User can join / set reminder (from sample `eligible` flag, or unlocked in this visit) |
| Locked | User must Follow, Subscribe or Upgrade first |
| Reminder options | 1 hour before, 24 hours before (one or both) |
| Time left label | "Starts in N days" if 48 h or more, else "Starts in H hr M min", "Starting now" if past |

Sample data: 1 featured live (Meenakshi Iyer, Public), 4 more lives (Followers eligible, Subscribers locked, Followers locked, Silver tier locked), 3 upcoming (Subscribers eligible, Gold tier locked, Public eligible).

## Messages shown to the user
| Type | When it shows | Exact text |
| --- | --- | --- |
| Badge/Status label | Live badge | LIVE · FEATURED LIVE |
| Badge/Status label | Counts | NN Live · NN Scheduled · N sessions |
| Badge/Status label | Chips | Public · Followers · Subscribers · Silver Subscribers · Gold Subscribers · Eligible · Locked |
| Info/Indicator | Card note | You follow Karthik · Live for N min · Unlocked |
| Info/Indicator | Viewers | N watching |
| Warning | Locked panel | (reason from data, see table above) |
| Empty state | No lives | No astrologers are live right now · Live sessions will appear here as soon as an astrologer goes live. Check the upcoming lives below. |
| Empty state | No upcoming | No upcoming lives scheduled · When astrologers schedule a live session, it will be listed here. |
| Confirmation dialog | Follow | Follow <name> (Cancel / Follow) |
| Confirmation dialog | Subscribe | Subscribe to <name> · <first name> · Subscriber plan · All subscriber-only lives · From ₹X / month |
| Confirmation dialog | Upgrade | Upgrade to <tier> tier · <tier> tier lives and everything in Basic · ₹X / month |
| Success | After follow | You’re following <first name> |
| Success | After subscribe | You’re subscribed |
| Success | After upgrade | You’re on <tier> tier |
| Success | Done body (live) | This live is now unlocked. You can join it now. |
| Success | Done body (upcoming) | This session is now unlocked. Set a reminder from the Upcoming list. |
| Confirmation dialog | Remind me | Remind me · <date, time> · Starts in … · 1 hour before · 24 hours before |
| Info/Indicator | Past option | Already passed |
| Badge/Status label | Upcoming button | Remind me · Reminder set |
| Info/Indicator | Upcoming note | Reminder: 1 hr & 24 hrs before · Starts tomorrow / Starts Nov 29 / Starts Dec 1 |
| Placeholder/Helper text | Watch page | Live video would appear here |
| Placeholder/Helper text | Watch page | Live streaming, comments and reactions will be available here soon. |

## Links to other flows
- [Home Dashboard](02-home-dashboard.md) · [Astrologer Profile](05-astrologer-profile.md) · [Perks and Benefits](13-perks-and-benefits.md) · [My Astrologers](14-my-astrologers.md) · [Activity and Notifications](16-activity-and-notifications.md) · [Index](00-index.md)

## Demo / not connected yet
- All lives are sample data (`liveData.js`). Names, viewer counts and durations are fixed.
- Follow, Subscribe and Upgrade here do not change the real follow list, subscription or plan. They only unlock the card for this page visit (lost on reload). No payment is taken.
- Reminders are stored only in page state; no notification is sent.
- The watch page is a placeholder. No video, chat, reactions or gifting.
- Upcoming dates are fixed (28 Nov, 29 Nov, 1 Dec 2026) and the "when" text ("Tomorrow · 6:00 PM") is fixed text, so it can be wrong against the real date.
