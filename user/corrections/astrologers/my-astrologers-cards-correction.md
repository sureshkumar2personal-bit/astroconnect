# My Astrologers: simpler cards (User App)

- **Status:** Done (2026-12-24)
- **Branch:** `user-side`
- **Decisions (user, 2026-12-24):** Manage Subscription takes the place of "Subscribed ✓" on the profile; the name on the card also opens the profile.

## 1. The problem

The cards repeated things: a "Saved" label beside a filled save icon, "Remove from Saved" for the same icon, and View Profile although the picture opens the profile.

## 2. The change

1. Cards of followed, subscribed and saved astrologers have no "Saved" label and no View Profile, Manage Subscription, Unfollow or Remove from Saved.
2. The picture and the name open the profile. The save icon saves and removes.
3. The profile shows Manage Subscription (opens My Plans on that astrologer's plan and with its Manage plan window open) when the user is subscribed. "Following ✓" there unfollows, as before.
4. "Recommended for You" cards keep Subscribe, Follow and View Profile.

## 3. Files changed (`user/src/pages/`)

- `Following/Following.jsx`, `Following.css`
- `AstrologerProfile/AstrologerProfile.jsx`
- `Perks/Perks.jsx` (opens the Manage plan window)

## 4. Test results

Tested on a separate copy of the demo data: `npm run build` passed; no buttons on the user's own cards, name opens the right profile, Manage Subscription opens My Plans on the right plan (tried with both subscribed astrologers), a not subscribed astrologer still shows Subscribe; first cards are 207 px high (Arvind Nair's was 340 px); 390 px without sideways scroll; light on desktop, dark at phone size. Not tested: a screen reader.

## 5. Second change (2026-12-24): Subscribed and Following side by side

1. Subscribed is on the left and Following on the right, with a vertical line between them. On phones Subscribed comes first, with a horizontal line.
2. An astrologer who is both subscribed and followed is only under Subscribed (user decision).
3. "Recommended for You", the Following and Subscribed buttons at the top and the Relationship filter are removed. Point 4 of section 2 no longer applies.
4. The save icon shows only the saved astrologers, without the split.
5. From 1340 px wide the page is wider than the others, so each side has two cards in a row; below that, one.

Files: `Following/Following.jsx`, `Following.css`. Tested on a separate copy of the demo data: `npm run build` passed; split, search on both sides, clear, saved view; 1521 px and 1200 px light, 390 px dark, without sideways scroll at 390 px. Not tested: a screen reader.

## 6. Third change (2026-12-24): short cards

1. A card shows only the plan ribbon, the photo with its status ring, the name, the save icon and the special fields in one line.
2. Tags, language, experience, rating, followers, price, the "N" and the "Following" ribbon are removed here (user decision). Explore keeps them, so the card order note no longer applies to My Astrologers.

Files: `Following/Following.jsx`, `Following.css`. Tested on a separate copy of the demo data: `npm run build` passed; all cards 118 px high (197 px before); the name opens the right profile; 1521 px and 1200 px light, 390 px dark, without sideways scroll at 390 px. Not tested: a screen reader.
