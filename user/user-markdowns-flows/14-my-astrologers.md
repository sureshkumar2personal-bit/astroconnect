# 14. My Astrologers

**Route(s):** `/follow` · **Main code:** `user/src/pages/Following/Following.jsx`, `user/src/data/savedAstroStore.js`, `user/src/components/SaveAstroButton/SaveAstroButton.jsx`, `user/src/context/AppContext.jsx` (`relAll`, `follows`, `subs`, `subInfo`, `openSub`, `subscribeTier`), `user/src/components/Dialog/Dialog.jsx` (Subscribe dialog)

## What it is for
Shows every astrologer the user follows, subscribes to or has saved ("Your Astrologers"), and suggests others ("Recommended for You").
Follow, Subscribe and Save are three separate states. Any one of them puts a card in "Your Astrologers".

## Where the user comes from
- Navbar / profile menu item **My Astrologers**.
- Back button on the page: **← Profile**.
- Note: subscription notifications ("Manage subscriptions") go to `/perks/plans`, not here.

## Screens and sections
- Title **My Astrologers** and a summary row: **N Following**, **N Subscribed**, **N Saved** (each is a toggle filter).
- Search box and **Filters** button (shows "Filters (n)" when filters are set).
- Filter panel: Status, Rating, Specialization, Language, Experience, Relationship (Your Astrologers), **Clear all**.
- **Your Astrologers** section with a count.
- **Recommended for You** section with a count and **Show more (n)**.
- Astrologer card: photo with online dot, name, specialization, rating (count), years, followers, Save bookmark, availability (Online / Busy / Offline), relationship label or recommendation reason, languages, up to 3 expertise tags, "New" tag, call and chat price, plan line, action buttons.

## Step-by-step flow

### Your Astrologers
1. The list is every visible astrologer that is followed, subscribed or saved (each shown once).
2. The label shows all active relationships, e.g. "Saved · Subscribed · Following".
3. Subscribed cards also show "<tier> plan · until <date> (IST)".
4. Buttons:
   - **View Profile** → astrologer profile.
   - **Manage Subscription** (subscribed only) → `/perks/plans`.
   - **Unfollow** (following only) → removed from follows, toast "Unfollowed <name>". No confirmation.
   - **Remove from Saved** (saved only) → removed from saved list. No toast from this button.
5. The bookmark icon on any card toggles Save with a toast.

### Recommended for You
1. All visible astrologers that are not followed, subscribed or saved, after search/filters.
2. Sorted by a score: same specialization as your astrologers (+3), shared topic (+2), rating/5, followers/20,000.
3. Shows 6 at first; **Show more (n)** adds 6 more.
4. A reason line is shown when one applies (first match wins): "Similar to your astrologers · <spec>", "Matches your interest in <topic>", "Highly rated · ★ <rating>" (≥ 4.6), "New on AstroConnect" (joined ≤ 45 days), "Popular · <n> followers" (≥ 5,000).
5. Buttons: **Subscribe**, **Follow**, **View Profile**.
   - **Follow** → added to follows, toast "Following <name>". Card moves to Your Astrologers.
   - **Subscribe** → opens the Subscribe dialog (see below).

### Subscribe dialog (AppContext)
1. If already subscribed: toast "Already subscribed. Renewal and upgrade rules are on hold (P-14-04)".
2. Dialog "Subscribe": "Subscribe to <name>. Subscribing also follows them automatically.", tier chips (default Gold), note about benefit questions, optional **Auto-renew** checkbox (off), pay mode chips (Wallet / UPI / bank direct), **Subscribe · ₹X** / **Cancel**.
3. Payment goes through the one payment path (see [Wallet](12-wallet.md)). Short Wallet → Add money pop-up.
4. On success: subscribed for 30 days, followed, benefit question slots added (valid 7 days), a notification is added, toast "Subscribed to <name> - you now follow them too and got N benefit question(s)".

### Search and filters
1. Search matches every word against name, specialization, expertise and topics.
2. Status: All / Online (anything not Offline) / Offline. Rating: Any / 4.5 and above / 4.0 and above. Specialization and Language: All or a value from the list. Experience: Any / 5+ years / 10+ years.
3. Relationship (only for Your Astrologers): All, Following, Subscribed, Saved, Following & Subscribed. Summary buttons set this too; pressing again shows all.
4. Search and other filters apply to both sections.

## Flow diagram
```text
Profile menu "My Astrologers" ─> /follow
  ├─ Summary (Following | Subscribed | Saved) ─> filter Your Astrologers
  ├─ Search / Filters ─> both sections
  ├─ Your Astrologers card ─┬─ View Profile ─> /astro
  │                         ├─ Manage Subscription ─> /perks/plans
  │                         ├─ Unfollow ─> toast ─> card moves to Recommended (if not saved/subscribed)
  │                         └─ Remove from Saved
  └─ Recommended card ─┬─ Follow ─> toast ─> moves to Your Astrologers
                       ├─ Subscribe ─> Subscribe dialog ─> pay ─> subscribed + following
                       └─ View Profile
```

## Rules and limits
| Item | Rule |
|---|---|
| Follow | Free. Following never subscribes the user. |
| Subscribe | Also follows. 30 days. Tiers: Silver ₹199 (1 question), Gold ₹449 (3), Platinum ₹699 (4). Default tier in the dialog: Gold. |
| Benefit questions | Valid 7 days. |
| Save | A bookmark on the profile only; it never changes follows, subscriptions or saved posts. |
| Hidden astrologers | Astrologers in Do Not Disturb (`dnd`) are not listed. |
| Recommended page size | 6, then +6 per "Show more". |
| Price line | "Call ₹X/min · Chat ₹Y/min · min 5 min". |

## Messages shown to the user
| Type | When it shows | Exact text |
|---|---|---|
| Placeholder/Helper text | Search | Search name, specialization or expertise |
| Info/Indicator | Filters button | Filters / Filters (n) |
| Info/Indicator | Summary button tooltip | Show only <label> / Show all |
| Badge/Status label | Relationship | Saved / Subscribed / Following (joined with " · ") |
| Badge/Status label | Availability | Online / Busy / Offline |
| Badge/Status label | New astrologer | New |
| Info/Indicator | Subscribed plan | <tier> plan · until <date> (IST) |
| Info/Indicator | Recommendation reason | Similar to your astrologers · <spec> / Matches your interest in <topic> / Highly rated · ★ <rating> / New on AstroConnect / Popular · <n> followers |
| Empty state | Nothing followed/subscribed/saved | You are not following anyone yet · Follow, subscribe to or save astrologers to see them here. You can discover astrologers below. |
| Empty state | Your Astrologers filtered out | No astrologers match your search or filters · Try a different search or clear the filters. · Clear search and filters |
| Empty state | No one left to suggest | No new recommendations right now · You already follow, subscribe to or have saved every astrologer we can suggest. |
| Empty state | Recommended filtered out | No recommendations match your search or filters · Try a different search or clear the filters. · Clear search and filters |
| Toast | Follow | Following <name> |
| Toast | Unfollow | Unfollowed <name> |
| Toast | Bookmark on | <name> saved to My Astrologers |
| Toast | Bookmark off | <name> removed from saved astrologers |
| Toast | Already subscribed | Already subscribed. Renewal and upgrade rules are on hold (P-14-04) |
| Confirmation dialog | Subscribe | Subscribe to <name>. Subscribing also follows them automatically. |
| Info/Indicator | Subscribe dialog | Benefit questions are shown separately from questions you buy, and are valid for 7 days. |
| Info/Indicator | Subscribe dialog | Auto-renew (optional, off by default) |
| Toast | Subscribed | Subscribed to <name> - you now follow them too and got N benefit question(s) |
| Toast | Wallet short | Add money to continue |

## Links to other flows
- [Astrologer profile](05-astrologer-profile.md)
- [Explore astrologers](04-explore-astrologers.md)
- [Perks and benefits](13-perks-and-benefits.md) (Manage Subscription → My Plans)
- [Wallet](12-wallet.md) (subscribe payment)
- [Navbar and navigation](03-navbar-and-navigation.md)
- [Profile and settings](18-profile-and-settings.md)

## Demo / not connected yet
- Astrologers, ratings, followers and prices are sample data.
- Starting state: follows astrologers 0, 6–13; subscribed to astrologer 0 (Silver, 30-day window started 10 days ago); saved astrologer 1 (Arvind Nair) "so the Saved label is visible".
- Saved astrologers are kept in localStorage (`ac-saved-astros-v1`).
- **Manage Subscription** opens Perks → My Plans, which uses a different subscription store (perkStore). The plan shown there may not match the subscription shown here.
- Auto-renew is stored as a flag only.
