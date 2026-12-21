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
