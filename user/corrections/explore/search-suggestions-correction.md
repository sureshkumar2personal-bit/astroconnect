# Explore: search bar with suggestions instead of category tiles (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, asked by the user with a recording of the Naukri search bar)

## 1. The change

1. The "Explore by category" tiles and the "Try" buttons are removed.
2. One bar holds the search box, Experience, Language and Search. Language takes the place of Naukri's location, because astrologers have no location in the data.
3. Clicking the empty box listed all 20 categories (removed later, section 6). Typing lists matching categories, languages and astrologers, with the typed letters marked. Related words work too ("job" finds Career).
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

## 4. Later change: Experience removed from the bar (2026-12-23)

The user asked to remove the Experience dropdown. The bar is now Search, Language and Search button. Experience stays in the Filters drawer. Files: `ExploreSearch.jsx`, `ExploreSearch.css` (comment), `Explore.jsx`.

Tested: build passes; 10–15 years in Filters gives 6 astrologers, with Tamil in the bar 3, Clear all 19; 1280 px and 390 px, no sideways scroll. Not tested: tablet width, screen reader.

## 5. Later change: "Sort by" removed (2026-12-23)

The user asked to remove the Sort by dropdown from Explore. The list always keeps the "Recommended" order: subscribed, then followed, then the rest, the highest rating first in each group. The Filters button stays. Instant Call & Chat keeps its own sort dropdown. Files: `Explore.jsx`, `Explore.css`.

Tested: build passes; all 19 cards are in that order; Rating 4.5+ in Filters gives 12 astrologers, none below 4.5; no sideways scroll at 390 px. Not tested: tablet width.

## 6. Later change: suggestions only while typing (2026-12-23)

The user does not want a list before typing. The empty box, or a box that holds a chosen category, opens no list on click or arrow key; deleting the text closes the list. All 20 categories are still in Filters. File: `ExploreSearch.jsx`.

Tested at 1280 px and 390 px: build passes; click, arrow key, typing, deleting, spaces only, choosing by mouse and keyboard, Clear, Esc; the Language list still opens. Not tested: tablet width, screen reader.
