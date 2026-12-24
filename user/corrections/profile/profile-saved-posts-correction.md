# Profile page: Saved Posts correction (User App)

- **Status:** Done (2026-12-21). Checked in the Orca browser at `http://localhost:5170/user/`.
- **Branch:** `user-side`

## 1. The change

1. The **My Activity** section on the Profile page was removed. Its rows Subscriptions & Plans, Saved Astro Journals, My Astrologers and Benefits & Contents are gone from Profile. They stay reachable from the top navbar **More** menu (Perks & Benefits, My Astrologers).
2. **Saved Posts** moved into the first section, below Birth Profiles & Kundli and Help & Support.
3. Saved Posts now opens the user's saved list (`/user/journals`) instead of the general Contents list. The list was called "Saved Astro Journals"; it is now called **Saved Posts** everywhere (page title, empty text, bookmark labels and toasts in Perks > Contents).

## 2. Files changed (all under `user/src/pages/`)

- `Profile/Profile.jsx`
- `SavedJournals/SavedJournals.jsx` (titles and texts only)
- `Perks/Perks.jsx` (bookmark labels and toasts only)

## 3. Test results

| Test (Orca browser, real clicks) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Profile page sections | Birth Profiles & Kundli, Help & Support, Saved Posts, then Account Settings (no My Activity) |
| Profile → Saved Posts | Opens `/user/journals`, titled "Saved Posts" |
| Saved Posts → Back | Profile |
| Bookmark a post in Contents → Profile → Saved Posts | The post is listed |
| Remove it from the list | "Removed from Saved Posts", list empty |

Not tested: phone width.

## 4. Second change: "✓ Verified" removed from the Profile header

The Profile header now shows only the masked mobile number under the name (for example `+91 ••••• 3210`). The "Verified" badges on Edit Profile and Login & Security are unchanged.

Files: `pages/Profile/Profile.jsx` (header line), `pages/Profile/Profile.css` (unused `.pf-ver` rule removed).

| Test (Orca browser) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Profile header | Name and masked number only; no "Verified" text on the page |

## 5. Third change (2026-12-24): saved lists open from a save icon

Sections 1 and 2 about the Saved Posts row and page no longer apply.

1. **My Astrologers:** a save icon with the number, beside Following and Subscribed, shows only the saved astrologers; a second click shows the full list. An astrologer who is only saved is not in the main list any more (user decision).
2. **Perks & Benefits, Contents:** the same icon at the right end of the tab row shows only the saved posts. It is there only while Contents is open. It is a plain icon and number: no box, and no line under it (user request).
3. **Profile:** the Saved Posts row and its page are removed. The old link `/journals` opens Contents. Saved posts are kept.

Files (`user/src/`): `pages/Following/Following.jsx`, `Following.css`, `pages/Perks/Perks.jsx`, `Perks.css`, `pages/Profile/Profile.jsx`, `App.jsx`; `pages/SavedJournals/` deleted.

Tested on a separate copy of the demo data: `npm run build` passed; icon on and off, saving and removing, empty lists, old link, Profile row gone; light on desktop, dark at phone size, 390 px without sideways scroll. Not tested: a screen reader.
