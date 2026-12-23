# Astrologer cards: price per minute, and services not taken (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, reported by the user)

## 1. The problem

1. Explore showed "₹275 / 5 min call · ₹180 chat" and Home a price "/5 min", while the profile, Following and Instant pages show the price per minute. The amounts agreed but looked different.
2. Three astrologers take only one service (Tarun Verma and Venkatesh Rao calls, Mohan Krishnan chat), but Explore showed a price and an active button for both.

## 2. The change

1. Explore and Home cards show "Call ₹55/min · Chat ₹36/min". The 5-minute minimum stays on the card.
2. A service the astrologer does not take shows "–", and its button is greyed out with "Not available", like the Instant page.

Prices and the prepaid minimum (D-45) are not changed.

Files (`user/src/`): `pages/Explore/Explore.jsx`, `Explore.css`, `pages/Home/Home.jsx`, `Home.css`.

## 3. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| All 19 Explore cards | Price per minute on each; "–" and a greyed-out button only for the three astrologers above |
| Greyed-out button pressed | Nothing opens |
| Chat Now on Arvind Nair | Opens the consultation details page for Instant Chat |
| Home cards | Same prices as Explore |
| Explore in light and dark; Explore and Home at 390 px | Readable; no sideways scroll, no cut text |

Not tested: tablet width, screen reader. The greyed-out button on Home uses the same rule but was not seen: the three astrologers Home shows in the sample data take both services.
