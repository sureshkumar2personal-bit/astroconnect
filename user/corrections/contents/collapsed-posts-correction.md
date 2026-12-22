# Contents: compact collapsed posts (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/perks/contents`.
- **Branch:** `user-side`
- **Correction list item:** 16

## 1. The problem

Collapsed posts on Perks & Benefits → Contents were very big: a full-width picture on each card (only a blur on locked posts), a large box on locked posts, and a **Read more** that looked like the other small buttons. Ten posts made a page of about 5,650 px.

## 2. The change

1. The picture is a small thumbnail beside the text. Posts without a picture use the full width.
2. The preview text is two lines at most.
3. Locked posts show one line, for example "🔒 Platinum members and above", with **View plans** or **Follow** instead of Read more. The title or picture still opens the preview.
4. The counts are on the Like and Comment buttons, and **Read more** is a clear main button.
5. **Read more** opens the post on its own page, as before. **Reason:** posts have comments and long Rasi lists, and Back already works there.

Not changed: who can read what, comments, saved posts and the opened post.

## 2b. Second change: two dropdowns instead of eight filter buttons

1. The two rows of filter buttons (five rows on a phone) are now two dropdowns on one line: **Show** (Recommended, Following, My Subscriptions) and **Type** (All types, Daily, Weekly and Monthly Predictions, Special Events).
2. The number of posts is shown beside them (below them on a phone). **Clear** appears only when a filter is on.
3. When no post matches the chosen type, the message says "No posts match these filters. Try another type, or tap Clear."
4. Each filter shows the same posts as before.

**Reason:** the user found too many tabs in the Contents section and asked to reduce them or use a dropdown.

## 2c. Third change: styled dropdowns

1. The plain browser select boxes are replaced by one rounded bar with two dropdowns. Each has an icon, a small label, the chosen value and an arrow. A dropdown with a filter on is highlighted.
2. The open list is a floating card. Each option has an icon and its number of posts, and the chosen one has a tick. On a phone the list uses the full width of the bar.
3. It closes on choosing, tapping outside or Esc, and works with the arrow keys, Home, End, Enter and Space.
4. The post count and **Clear** are now on the line below the bar. The filters work as before.

**Reason:** the user found the plain dropdowns too simple and asked for a styled design. Only Contents uses it for now.

## 3. Files changed (`user/src/pages/Perks/`)

- `Perks.jsx`, `Perks.css`

## 4. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Page height, desktop | 2,850 px (was 5,648); cards 198–242 px (were 232–729) |
| Page height, 390 px | 3,219 px (was 5,954); nothing cut off or scrolling sideways |
| Like, Save, remove from saved | Work; count changes |
| Read more, then Back | Post opens with comments; list comes back |
| Locked post: open the picture | Preview with the lock box |
| Locked post: View plans | Opens the Offers tab |
| All 15 combinations of Show and Type, desktop and 390 px | Post count matches the list each time |
| Clear | Back to Recommended and All types; button hidden |
| Styled dropdowns: count on each option, all 15 combinations, desktop and 390 px | Counts match the posts shown |
| Styled dropdowns: arrow keys, Enter, Space, Esc, tap outside | Work |
| Styled dropdowns: light and dark mode | Text readable; nothing cut off or scrolling sideways |
| My Benefits → Read posts | Opens Contents on My Subscriptions, 4 posts |

Not tested: the "No posts match" message (every combination in the sample data has posts), the Follow button on a locked post, dark mode for the rest of the page, a screen reader.
