# Explore: search bar with suggestions instead of category tiles (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, asked by the user with a recording of the Naukri search bar)

## 1. The change

1. The "Explore by category" tiles and the "Try" buttons are removed.
2. One bar holds the search box, Experience, Language and Search. Language takes the place of Naukri's location, because astrologers have no location in the data.
3. Clicking the empty box lists all 20 categories. Typing lists matching categories, languages and astrologers, with the typed letters marked. Related words work too ("job" finds Career).
4. A category filters the cards and highlights its tag; its name stays in the box. A language turns on that language filter. An astrologer opens their profile.
5. Typing also filters the cards at once, as before. Search closes the list and moves to the results.
6. Typing after choosing a category replaces the category. Experience and Language in the bar are the same filters as in the Filters drawer.
7. Arrow keys, Enter and Esc work.
8. The second Filters button, beside the search bar, is removed. The one beside Sort stays and shows how many filters are on.
9. The bar has 14 px corners like the Filters button, and its Search button 10 px, on desktop and phone. Both were fully round before.

## 2. Files (under `user/src/pages/Explore/`)

- `ExploreSearch.jsx`, `ExploreSearch.css` (new)
- `Explore.jsx`, `Explore.css` (tile, Try and old search box styles removed)

## 3. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| All 20 categories chosen from the list | Right cards, category tag highlighted on each |
| "ve", "mar", "mee", "iyer", "job", "tam", and a word with no match | Right suggestions; no list for no match |
| Language by keyboard, Experience and Language in the bar, Clear all | Cards and chips follow |
| Astrologer chosen | Profile opens |
| Esc, click outside, Search | List closes; Search moves to the results |
| Light and dark; 390 px | Readable; list above the cards, no sideways scroll |

Not tested: tablet width, screen reader.
