# 4. Explore astrologers
**Route(s):** `/explore`, `/explore/:section` (`subscribed`, `followed`, `suggested`) · **Main code:** `user/src/pages/Explore/Explore.jsx`, `user/src/pages/Explore/exploreIcons.js`, `user/src/context/AppContext.jsx` (`xcard`, `exCard`, `exGroups`, `exAll`, `exCards`, `exSetFollow`), `user/src/components/SaveAstroButton/SaveAstroButton.jsx`

## What it is for
Find an astrologer by search, category or filters, see subscribed / followed / popular astrologers, and start a call or chat.

## Where the user comes from
- Navbar "Explore".
- Home "See All →" / "See All Astrologers →".
- Back button on an astrologer profile.

## Screens and sections
- **Intro:** title "Explore", search box, "Filters" button (with count badge), "Try" suggestion chips: Meenakshi Iyer, Vedic Astrology, Numerology, Marriage, Career, Tamil, Health and Wellbeing.
- **Explore by category:** 15 tiles, a "More" tile shows 5 extra (KP Astrology, Tarot Reading, Nadi Astrology, Gemstones, Muhurtham); "Show less" hides them; "Clear category".
- **Default view:** "Subscribed astrologers", "Astrologers you follow", "Popular astrologers" (3 cards each, "View more"), then "Explore all astrologers" with Sort and Filters.
- **Results view** (when search, category or filter is active): count, sort, filter chips, "Clear all", grid.
- **View more view:** full list of one section with "Back to Explore".
- **Filters drawer:** groups with per-option counts, "Clear all", "Show N astrologers".
- **Astrologer card:** photo with status dot, name, "Available / Busy / Offline", specialization, rating (count), years, followers, Save bookmark, plan / New badges, Follow button, 3 expertise tags, languages, "Prepaid minimum 5 min", price, "View Profile", "Call Now", "Chat Now".
- **`/explore/:section` page:** title, "← Back", 6 cards at a time, "See More".

## Step-by-step flow
1. Type in search (or tap a "Try" chip). Every word (except "and, &, the, of, for, in, astrologer, astrologers") must appear in name, specialization, topics, languages or topic keywords.
2. Tap a category tile to filter by specialization or topic; tap again to clear.
3. Open Filters, pick options, press "Show N astrologers". The drawer closes on scrim click, ✕ or Escape (without applying).
4. Remove a single chip or press "Clear all".
5. Choose a sort: Recommended, Highest rated, Most experienced, Most followed, Newest first.
6. Lists show 6 cards; "Load more astrologers" adds 6 more.
7. Follow / Following on a card toggles follow and shows a small toast with "Undo" for 3.6 s.
8. Bookmark saves or removes the astrologer from saved astrologers.
9. "View Profile" or the name opens the profile.
10. "Call Now" / "Chat Now" call `useInstant().begin(astrologer, "call" | "chat")` → `/services/instant/details` (details form, 5 min default).

## Flow diagram
```text
/explore
 ├─ search / Try chip / category / Filters ─> Results (sort, chips, Load more)
 ├─ section "View more" ─> section list ─> Back to Explore
 ├─ Explore all astrologers (sort, Filters, Load more)
 └─ Card ─┬─ Follow/Unfollow ─> toast + Undo
          ├─ Save bookmark ─> toast
          ├─ View Profile ─> /astro
          └─ Call Now / Chat Now ─> /services/instant/details
```

## Rules and limits
| Item | Rule |
| --- | --- |
| Astrologers listed | All except those in Do Not Disturb |
| Subscribed section | Subscribed astrologers |
| Following section | Followed and not subscribed |
| Popular | Sorted by followers × rating |
| Recommended sort | Subscribed first, then followed, then by rating |
| Filters | Availability (Online/Offline), Specialization, Expertise and topics, Language, Experience (0–5, 5–10, 10–15, 15+ years), Rating (single: 4.0+, 4.5+, 4.8+), Relationship (Following, Subscribed, Not following) |
| Within one group | Any option matches; groups combine with AND |
| "New" badge | Joined 45 days ago or less |
| Follow button | Hidden for subscribed astrologers |
| Call Now / Chat Now | Only when the astrologer is online |
| Price | 5-minute package price; prepaid, 5 min minimum |
| Page size | 6, +6 per "Load more" / "See More" |
| Card status | Available (online), Busy (online but busy), Offline |

## Messages shown to the user
| Type | When it shows | Exact text |
| --- | --- | --- |
| Placeholder/Helper text | Search box | Search by astrologer name, expertise, topic, language... |
| Empty state | No results | No astrologers match / Try different words, or clear some filters. |
| Empty state | No subscriptions | No subscriptions yet / Subscribe to an astrologer to ask questions and book appointments. |
| Empty state | No follows | You are not following anyone yet / Follow astrologers you like and they'll appear here. |
| Empty state | `/explore/:section` empty | You have no subscriptions yet. / You are not following anyone else yet. / No suggestions right now. |
| Error | Unknown section | This list was not found |
| Info/Indicator | Results | Astrologers matching your search, category and filters. |
| Info/Indicator | Paging | Showing N of M astrologers / You've seen all N astrologers |
| Info/Indicator | Filters drawer | No filters selected / N selected |
| Toast | Follow | You're now following {name} (with Undo) |
| Toast | Unfollow | Unfollowed {name} (with Undo) |
| Toast | Save bookmark | {name} saved to My Astrologers / {name} removed from saved astrologers |
| Badge/Status label | Card | Available / Busy / Offline / New / Subscribed / {Tier}, till {date} / Following |
| Info/Indicator | Card | Prepaid minimum 5 min |

## Links to other flows
[Astrologer profile](05-astrologer-profile.md) · [Instant call](08-instant-call.md) · [Instant chat](09-instant-chat.md) · [My Astrologers](14-my-astrologers.md) · [Home](02-home-dashboard.md)

## Demo / not connected yet
- Astrologers, ratings, followers, years and prices are sample data. Follows and saved astrologers are kept in the browser.
- Search runs on the local sample list only.
- `/explore/:section` has a "suggested" list, but the main Explore page shows "Popular" instead; the section pages are not linked from the main page's "View more" (that opens an in-page view).
