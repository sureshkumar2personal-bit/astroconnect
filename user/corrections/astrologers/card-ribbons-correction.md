# Astrologer cards: plan and Following ribbons (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, asked by the user)

## 1. The problem

Astrologer cards were split under headings (Subscribed astrologers, Astrologers you follow, Popular astrologers), and "Subscribed" and "Following" were written inside each card in a different way on each page.

## 2. The change

1. A diagonal ribbon at the top left shows the plan: Silver, Gold or Platinum, each in its own colour.
2. A diagonal violet ribbon shows "Following", only when there is no plan (section 5). It is at the top left too (section 6). No ribbon shows when neither applies.
3. The Subscribed / Following text and the plan end date are removed from the cards. The end date is still in My Plans.
4. Explore has one list, with subscribed astrologers first, then followed ones. The three sections, their "View more" pages and the unused `/explore/:section` lists are gone; such a link now opens Explore.
5. Appointments, Step 1 has one list, subscribed first. The other sort choices sort the whole list.
6. My Astrologers no longer has the "Your Astrologers" heading. "Saved" still shows on saved astrologers.
7. Text Questions shows a teal "Subscribed" ribbon, because its sample astrologers have a monthly subscription and no Silver, Gold or Platinum plan. The price shows when not subscribed.
8. "+ Follow" was shown only when not following; it is now removed from the cards (section 7). Unfollow is in My Astrologers and on the profile.

Kept: Available / Busy on Instant Call & Chat, Recommended for You, the "New" badge, the filters, and "Popular" on Perks offers.

## 3. Files (under `user/src/`)

- `components/AstroRibbons/AstroRibbons.jsx`, `AstroRibbons.css` (new)
- `pages/Explore/Explore.jsx`, `Explore.css`
- `pages/Following/Following.jsx`, `Following.css`
- `pages/Home/Home.jsx`, `Home.css`
- `pages/Instant/InstantRow.jsx`, `pages/InstantList/InstantList.css`
- `pages/Appointment/Appointment.jsx`, `Appointment.css`
- `pages/TextQuestion/askEngine.js`, `AskAstrologer.css`

## 4. Test results

| Test (clicks driven by a script; demo data restored) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Silver, Gold, Platinum, Following only, plan only, both (before section 5), neither | Right ribbons on Explore, Home, My Astrologers, Instant and Appointments |
| Follow and Undo in Explore; Unfollow in My Astrologers | Ribbon appears and goes at once |
| A plan that has run out | Plan ribbon gone on every page |
| Ribbons over photos or buttons | None, at 1288 px and 390 px; clicks pass through the ribbon |
| Light and dark | Explore looked at in both; other pages in light only |

Not tested: tablet width, screen reader.

## 5. One ribbon per card (2026-12-23)

Two ribbons on one card looked crowded. A subscribed astrologer now shows only the plan ribbon; "Following" shows when the user follows without a plan. The follow itself is not changed, so "Following" comes back when the plan ends.

File: `components/AstroRibbons/AstroRibbons.jsx`. Text Questions already showed one ribbon at most.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Home, Explore, My Astrologers, Instant Call & Chat, Appointments, Text Questions | No card has two ribbons |
| A followed astrologer whose plan has ended | "Following" shows again |
| Subscribed but not followed | Plan ribbon only |
| Explore in light and dark | Looks right |

Not tested: tablet width, screen reader.

## 6. Following at the top left (2026-12-23)

The Following ribbon was at the bottom right with extra space under the buttons, while plan cards had extra space at the top, so cards in a row did not line up. Following is now at the top left in the same violet. Every card has the same top space, also without a ribbon, and no extra space at the bottom.

Files: `components/AstroRibbons/AstroRibbons.jsx`, `AstroRibbons.css`. Text Questions is not changed.

| Test (1131 px and 390 px) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Home, Explore, My Astrologers, Instant Call & Chat, Appointments | One ribbon at most, same top and bottom space on every card |
| Ribbon over photo or buttons; sideways scroll | None |

Not tested: tablet width, screen reader. In My Astrologers a photo sits 13 px lower when the name needs two lines, because the photo is centred beside the text; this was so before.

## 7. "+ Follow" removed from the cards (2026-12-23)

The button had its own row on Explore, so cards with it were taller. It is removed from Explore and Home, with Explore's "You're now following" message. Users follow from the astrologer's profile. The "New" badge was in the same row and is now at the end of the tags.

Files: `pages/Explore/Explore.jsx`, `Explore.css`, `pages/Home/Home.jsx`, `Home.css`.

| Test (1131 px and 390 px) | Result |
| --- | --- |
| `npm run build` in `user/`; check for undefined names | Passed; none |
| All 19 Explore cards and the 3 Home cards | No Follow button, no sideways scroll; prices and buttons line up in a row |
| Follow from the profile, then back to Explore | The Following ribbon shows |

Not tested: tablet width, screen reader.
