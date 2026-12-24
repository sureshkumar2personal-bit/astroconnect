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

## 7. Later change: search icon and search window (2026-12-24)

**Reason:** ma'am does not want the big search bar. The user wants an icon that opens a window, as on Astrotalk.

1. The "Explore" title and the search bar are removed. A search icon, as heavy as the text, is beside "Explore all astrologers" (and beside the results heading).
2. The icon opens a window over a dark, blurred page: search box, Language, Search and close.
3. Before typing it shows shortcuts: Call, Chat, Appointment; Wallet, Help, My Activity, Profile. While typing it shows the same suggestions as before.
4. The page changes only on Search, Enter or a chosen suggestion. Close, Esc or a click outside changes nothing.
5. Filters stays beside the heading.

Files (`pages/Explore/`): `Explore.jsx`, `Explore.css`, `ExploreSearch.jsx`, `ExploreSearch.css`.

Tested on a separate copy of the demo data: build passes; category, language, astrologer, category with language, no match, Esc, click outside, all 7 shortcuts; focus returns to the icon; light and dark; 390 px, no sideways scroll. Not tested: tablet width, screen reader.

## 8. Later change: Sort & Filter in the search window (2026-12-24)

**Reason:** the user wants the filter inside the search, as on Astrotalk, without Country. This replaces the Language dropdown and point 5 of section 7.

1. The line "Astrologers matching your search, category and filters." and the Filters button on the page are removed.
2. The search window has a Filter button in place of the Language dropdown. It opens Sort & Filter in the same window; its ✕ (top left) or Esc goes one step back to search and keeps the ticks. The ✕ in the search window closes it.
3. Left: Sort by, Skill, Topic, Language, Offer, Experience, Rating, Availability, Following. A dot marks a group with a choice. Right: the choices, with Select all and Clear.
4. Nothing is ticked at the start, which means all astrologers. Everything ticked in a group means the same.
5. Reset clears all choices in the window. Apply shows the list; the choices, also the sort order, show as chips that can be removed.
6. Price sort uses the lower of the call and chat price on the card. Offer uses the offers in Perks. Gender was added and removed again on the same day at the user's request.
7. "Top Astrologers" is left out: there are no such labels. Instant Call & Chat keeps its own Filters panel and sort.

Files (`user/src/`): `pages/Explore/ExploreFilter.jsx` (new), `Explore.jsx`, `Explore.css`, `ExploreSearch.jsx`, `ExploreSearch.css`.

Tested on a separate copy of the demo data: build passes; all four sort orders; language with skill, offer, a mix of three groups, Select all, Reset, ✕ one step back, close without Apply; the Instant Call & Chat filter; light and dark; 390 px. Not tested: tablet width, screen reader.

## 9. Later change: Top Services (2026-12-24)

The user wants Text Questions, Appointment, and Call and Chat as one box. Top Services now shows Text Questions (Ask New), Appointment (opens Book an Appointment directly, not the list), and Call & Chat (Instant Call & Chat). This replaces Call, Chat, Appointment in section 7. Files: `ExploreSearch.jsx`, `ExploreSearch.css`, `exploreIcons.js`.

Tested: build passes; each box opens its page; same size at desktop and 390 px.

## 10. Later change: search icon as a button (2026-12-24)

**Reason:** the icon had the colour and weight of the heading, so it looked like part of the text. It is now a round 44 px button in the purple of the main buttons, with a white icon (dark mode: the light purple of dark mode buttons) and a "Search" tooltip. This replaces "as heavy as the text" in section 7. On phones the heading is 25 px (30 before), so the button stays beside it. Files: `Explore.jsx`, `Explore.css`.

Tested: build passes; the button opens the window; light and dark; results heading; 390 px, no sideways scroll.
