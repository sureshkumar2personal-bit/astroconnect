# 5. Astrologer profile
**Route(s):** `/astro` (the astrologer is the one currently selected in app state, not in the URL) · **Main code:** `user/src/pages/AstrologerProfile/AstrologerProfile.jsx`, `user/src/components/SaveAstroButton/SaveAstroButton.jsx`, `user/src/data/savedAstroStore.js`, `user/src/context/AppContext.jsx` (`fp`, `pf`, `astroSvc`, `openSub`, `subscribeTier`, `openTerms`, `openReport`), `user/src/components/Dialog/Dialog.jsx`

## What it is for
Shows one astrologer's details and is the starting point to follow, save, subscribe, ask a question, book, call, chat or join a live session.

## Where the user comes from
- Explore cards ("View Profile" or name).
- Home "Astrologers Available Now" cards.
- Other lists that open a profile (for example a Live notification "Open profile").

## Screens and sections
- **Banner:** back arrow (→ Explore), breadcrumb "Astrologers / {name}", Save/Saved bookmark, "Share or report".
- **Hero card:** photo, name, subscription badge, specialization · languages, bio, Follow button, Subscribe button, rating with note, subscription status, "Subscription terms", "Share or report".
- **Services:** 4 cards with "Start": Text Question, Appointment, Instant Call, Instant Chat.
- **Instant Call and Instant Chat packages:** one card per kind, each with rows "N min ₹price".
- **Live sessions:** a coverflow of sessions with Join, or an empty card.
- **Posts:** General posts (Like, comments, comment box) and Subscriber posts (locked unless the tier allows).
- **Reviews:** published reviews only, with count; "your review" is marked.
- **Do Not Disturb state:** if the astrologer is in DND, all of the above is replaced by an "unavailable" card.

## Step-by-step flow
1. Profile opens for the selected astrologer.
2. Follow: toggles follow with a toast. Following never subscribes.
3. Subscribe: opens the "Subscribe" dialog (tier chips, default Gold; auto-renew off). Paying adds the subscription, also follows, and gives benefit questions valid 7 days. If already subscribed, only a toast shows.
4. Save (bookmark): adds/removes from saved astrologers (independent of follow and subscribe).
5. Services "Start":
   - Text Question → Text Question screen at the buy step.
   - Appointment → Appointment screen.
   - Instant Call / Instant Chat → `useInstant().begin(astrologer, "call"|"chat", "book")` → `/services/instant/details`.
6. Package card header or a package row → same instant details form; a row also preselects its minutes.
7. Live session "Join" → `/services/live/watch?id=…` with the session info (shown as "418 watching", "Live now").
8. Posts: Like toggles (count = 3 + your like). Comment adds text if not empty.
9. "Subscription terms" opens a dialog; "Share or report" opens a dialog with a disabled button.

## Flow diagram
```text
/astro
 ├─ DND? ──yes──> "This astrologer is unavailable" (nothing else)
 ├─ Back ─> /explore
 ├─ Save ─> toast       Follow ─> toast
 ├─ Subscribe ─> dialog (tier, auto-renew, pay) ─> subscribed + followed + benefit questions
 ├─ Services Start ─> Text Question | Appointment | /services/instant/details (call/chat)
 ├─ Package row ─> /services/instant/details (minutes preset)
 ├─ Live Join ─> /services/live/watch?id=…
 ├─ Posts ─> Like / Comment (general) | locked text (subscriber)
 └─ Subscription terms | Share or report ─> dialogs
```

## Rules and limits
| Item | Rule |
| --- | --- |
| Subscription status | "Subscribed · {tier} · until {date} (IST)", "Subscription ended", or "Not subscribed" |
| Buttons | Follow / "Following ✓"; Subscribe / "Subscribed ✓" |
| Rating | Counts Published reviews only |
| Subscriber posts | Readable only if your tier is in the post's tiers |
| Live sessions | If the astrologer has none, two sample ones are shown (Public "Live Q&A with {name}" and Subscribers "Subscriber Circle: Monthly Rashi & Remedies") |
| Benefit questions | Number per tier; valid 7 days |
| Text Question card note | "Subscribed — ready to ask", "Subscribe first", or suspended note |
| Terms dialog rows | Price, Duration, Renewal, Cancellation & refund (labels only) |

## Messages shown to the user
| Type | When it shows | Exact text |
| --- | --- | --- |
| Warning | Astrologer in DND | This astrologer is unavailable / The profile is hidden while the astrologer is in Do Not Disturb. Nothing can be bought, booked, asked or started right now. Your existing confirmed appointments and valid slots keep their rules. |
| Toast | Follow | Following {name} (free). Following never subscribes you automatically |
| Toast | Unfollow | Unfollowed |
| Toast | Subscribe when already subscribed | Already subscribed. Renewal and upgrade rules are on hold (P-14-04) |
| Toast | Save bookmark | {name} saved to My Astrologers / {name} removed from saved astrologers |
| Badge/Status label | Hero | Subscribed · {tier} · until {date} (IST) / Subscription ended / Not subscribed |
| Info/Indicator | Rating | · rating counts Published reviews only |
| Info/Indicator | Service notes | Subscribed — ready to ask / Subscribe first / Suspended: new slots cannot be bought. Your valid slots stay usable / Scheduled consultation / Talk now / Chat now |
| Empty state | No live | No live session right now. / Only the audience the astrologer selects gets a Live notification. |
| Info/Indicator | Locked post | Subscribers only ({tiers}). Subscribe to read. / Available to {tiers} subscribers. / Your subscription has ended, so subscriber-only content is locked. |
| Badge/Status label | Post | General post / Subscriber post / ♥ Liked / ♡ Like |
| Placeholder/Helper text | Comment box | Write a comment |
| Empty state | No reviews | No reviews yet. |
| Info/Indicator | Reviews | N published reviews |
| Confirmation dialog | Subscribe | Subscribe to {name}. Subscribing also follows them automatically. / Benefit questions are shown separately from questions you buy, and are valid for 7 days. / Auto-renew (optional, off by default) |
| Info/Indicator | Terms dialog | A subscription is required before asking a Text Question. |
| Info/Indicator | Share or report dialog | Whether users can share or report an astrologer profile is not decided. |

## Links to other flows
[Explore](04-explore-astrologers.md) · [Text questions](06-text-questions.md) · [Appointments](07-appointments.md) · [Instant call](08-instant-call.md) · [Instant chat](09-instant-chat.md) · [Live sessions](11-live-sessions.md) · [Wallet](12-wallet.md) · [Perks](13-perks-and-benefits.md) · [My Astrologers](14-my-astrologers.md)

## Demo / not connected yet
- Profile, bio, posts, reviews, prices and live sessions are sample data; likes and comments stay in the browser only.
- "Share or report" is not decided; its button is disabled.
- Subscription terms show policy labels only, no values.
- Live viewer count "418 watching" is fixed text.
