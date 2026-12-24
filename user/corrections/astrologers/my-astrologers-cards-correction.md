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

## 7. Fourth change (2026-12-24): Subscribed on top, Following below

1. The side by side layout of section 5 is replaced: with 2 subscribed and 9 followed astrologers, the left half was almost empty. The vertical line is gone.
2. Subscribed is on top with two bigger cards in a row; Following is below with three in a row. Tablet width shows two in a row, phones one.
3. The page has its normal width again, so point 5 of section 5 no longer applies. Points 2 to 4 of section 5 and the card content of section 6 stay.
4. Following cards no longer keep an empty space for the ribbon.

Files: `Following/Following.jsx`, `Following.css`. Tested on a separate copy of the demo data: `npm run build` passed; no name or field is cut; saved view on and off; the name opens the right profile; 1521 px light, 390 px dark, without sideways scroll at 390 px; 900 px checked in a picture only. Not tested: a screen reader.

## 8. Fifth change (2026-12-24): small upright cards

1. The wide cards of section 7 looked stretched and their text was too big. All cards are now the same small upright card: photo on top, name and special fields centred under it, save icon in the corner.
2. Five in a row on desktop, three on a tablet, two on a phone. Subscribed cards are no longer bigger; the ribbon marks them. The empty space beside two subscribed cards is accepted (user decision).
3. Smaller text: name 18 px, special fields 13 px, section heading 20 px; on phones name 16 px and special fields 12 px.
4. Subscribed on top and Following below stay as in section 7, and so does the card content of section 6.

Files: `Following/Following.jsx`, `Following.css`. Tested on a separate copy of the demo data: `npm run build` passed; no name is cut; "Muhurtham · Auspicious Dates" ends in "…" with the full text in the tooltip; saved view; the name opens the right profile; 1521 px light, 390 px dark, without sideways scroll at 390 px; 900 px checked in a picture only. Not tested: a screen reader.

## 9. Sixth change (2026-12-24): small horizontal cards

1. The upright cards of section 8 are replaced: the photo is on the left, the name with the special fields under it is beside it, and the save icon is at the top right in line with the name.
2. Small text: name 15 px, special fields 12 px, on all screen sizes; photo 52 px. Section headings stay 20 px.
3. Four in a row on desktop, three on a tablet, one on a phone. Subscribed and Following cards have the same width; a card with room for a ribbon is 20 px higher.
4. Subscribed on top and Following below, and the card content of section 6, stay.

Files: `Following/Following.jsx`, `Following.css`. Tested on a separate copy of the demo data: `npm run build` passed; no name or field is cut; the ribbon does not cover the photo; saved view; the name opens the right profile; 1521 px light, 390 px dark, without sideways scroll at 390 px; 900 px checked in a picture only. Not tested: a screen reader.

## 10. Seventh change (2026-12-24): search icon, no filters

1. The search bar is now an icon beside the "My Astrologers" title. A click opens it from left to right with a short animation, ready to type. Without animation when the device is set to reduce motion.
2. ✕ or Esc clears the text and closes it. Leaving it closes it only when it is empty.
3. The Filters button and its panel are removed from this page. Explore keeps its filters.
4. The save icon with its number stays at the right.
5. On phones the title hides while the search is open, so everything stays in one row (user decision).
6. The search box and its icon have slightly rounded corners (12 px) instead of fully round ends, which the user found too round.

Files: `Following/Following.jsx`, `Following.css`. Tested on a separate copy of the demo data: `npm run build` passed; open, type, no match, ✕, Esc, leaving with and without text, saved view; 1521 px light, 390 px dark, without sideways scroll. Not tested: the reduced motion setting, a screen reader.
