# Explore: the chosen category shows on every card (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, reported by the user)

## 1. The problem

Choosing a category (for example Vedic Astrology) showed the right astrologers, but the tags on their cards came from a separate short list. Three of the five Vedic astrologers had no Vedic tag, so it was not clear why they were shown.

## 2. The change

1. The chosen category is the first tag on every card and is highlighted. The astrologer's own tags follow, at most 3 in total.
2. A tag that repeats the category is left out ("Vedic" next to "Vedic Astrology").
3. Specialization and Expertise choices in Filters do the same.
4. With no category or filter, the cards are as before.

Files (`user/src/`): `pages/Explore/Explore.jsx`, `Explore.css`. The filter itself was correct and is not changed.

## 3. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| All 20 categories | Every card shows its category first, highlighted, 3 tags at most |
| Vedic Astrology with Marriage and Family in Filters | 4 cards, each with its own matches first |
| Clear category, Clear all | Cards return to normal |
| Light and dark; 390 px | Readable; no sideways scroll, no cut tags |

Not tested: tablet width, screen reader.
