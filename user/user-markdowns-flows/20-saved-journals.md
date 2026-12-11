# 20. Saved journals

**Route(s):** `/journals` · **Main code:** `user/src/pages/SavedJournals/SavedJournals.jsx`, `user/src/data/journalStore.js`, bookmark button in `user/src/pages/Perks/Perks.jsx` (post header), posts data in `user/src/pages/Perks/perksData.js`

## What it is for
A list of astrologer journals (posts) the user bookmarked in Perks > Contents. Saving is only a bookmark: it does not follow or subscribe to the astrologer.

## Where the user comes from
- Profile hub, "My Activity" group, row "Saved Astro Journals" (`/journals`).
- Saving happens from the bookmark icon on each post in Perks > Contents (`/perks/contents`), on the post card and in the opened post (both use the same post header).
- Home updates: no bookmark/save code was found on the Home page; saving is only in Perks.

## Screens and sections
- Back button (to `/profile`), title "Saved Astro Journals", helper line.
- One row per saved journal: astrologer avatar, title, "<astrologer> · <category> · <date>", filled bookmark button to remove.
- Empty state with "Browse journals".
- Toast at the bottom (2.6 s).

## Step-by-step flow

### A. Save a journal (Perks > Contents)
1. On a post, tap the bookmark icon in the post header.
2. If not saved: it is added, the icon fills, toast "Saved to Saved Astro Journals".
3. If already saved: it is removed, toast "Removed from Saved Astro Journals".
4. The bookmark works on every post shown, including locked ones (the header is shown for all posts).

### B. View saved journals
1. Open `/journals`. Saved posts are listed in the order they were saved (oldest first).
2. Tap a row body → `/perks/contents?post=<id>`, which opens that post in Perks.
3. Tap the filled bookmark → removed from the list, toast "Removed from Saved Astro Journals".
4. When the list is empty: empty state; "Browse journals" → `/perks/contents`.

## Flow diagram
```text
/perks/contents ──bookmark──► saved (toast) ──bookmark again──► removed (toast)
        ▲                          │
        │                          ▼
Profile ─► "Saved Astro Journals" ─► /journals ──tap row──► /perks/contents?post=<id>
                                       ├─ tap bookmark ─► removed + toast
                                       └─ empty ─► Browse journals ─► /perks/contents
```

## Rules and limits
- One saved list of post ids; toggling adds or removes.
- Saved ids whose post no longer exists in `POSTS` are skipped.
- Saving never follows or subscribes.
- Saved Astro Journals is kept apart from "Saved Posts". The Profile "Saved Posts" row just opens `/perks/contents`.

## Messages shown to the user
| Type | When it shows | Exact text |
|---|---|---|
| Info/Indicator | Page title | Saved Astro Journals |
| Info/Indicator | Under title | Journals you saved. Saving does not follow or subscribe to the astrologer. |
| Empty state | Nothing saved | No saved journals yet — Tap the bookmark on any journal in Contents to save it here. (button "Browse journals") |
| Toast | Remove (list or Perks) | Removed from Saved Astro Journals |
| Toast | Save in Perks | Saved to Saved Astro Journals |
| Placeholder/Helper text | Bookmark button label (accessibility) | Save to Saved Astro Journals / Remove from Saved Astro Journals / Remove `<title>` from Saved Astro Journals |

## Links to other flows
[Perks and benefits](13-perks-and-benefits.md) · [Profile and settings](18-profile-and-settings.md) · [Home dashboard](02-home-dashboard.md)

## Demo / not connected yet
- Saved ids are kept only in the browser (`localStorage` key `ac-journals-v1`); starts empty.
- Journals are the sample posts in `perksData.js`.
