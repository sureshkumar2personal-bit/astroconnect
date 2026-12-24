# Astrologer cards: the same order everywhere (User App)

- **Status:** Done (2026-12-24)
- **Branch:** `user-side`
- **Decisions (user, 2026-12-24):** name, special field, language, experience in numbers, star rating; the followers number stays, in one row with the rating.

## 1. The problem

Every page showed these facts in a different order, and some left out the language or the experience.

## 2. The change

1. Order on all cards: name, special field, language, "12 yrs exp", star rating with the number of reviews.
2. Explore and My Astrologers: rating and followers are in one row, under the experience.
3. Home, Instant Call & Chat, Book an Appointment, Text Questions (Ask New) and the profile: experience and rating share one row. These have no followers number, as before.
4. Explore: View Profile is removed (user request); the picture and the name open the profile. On Explore and My Astrologers the topic tags are directly under the special field and "New" is a small "N" beside the name, also on Instant Call & Chat (user request).
5. Long names and tags stay on one line and end with "…"; the tooltip shows the full text. In My Astrologers the photo stays at the top, level with the name.
6. Text Questions: the page's own sample astrologers got sample languages.

## 3. Files changed (`user/src/`)

- `pages/Home/Home.jsx`
- `pages/Explore/Explore.jsx`, `Explore.css`
- `pages/Following/Following.jsx`, `Following.css`
- `pages/Instant/InstantRow.jsx`, `pages/InstantList/InstantList.css`
- `pages/Appointment/Appointment.jsx`
- `pages/TextQuestion/askEngine.js`
- `pages/AstrologerProfile/AstrologerProfile.jsx`, `AstrologerProfile.css`
- `context/AppContext.jsx` (passes the language)

## 4. Test results

Tested on a separate copy of the demo data: `npm run build` passed; the order on all seven pages; light at desktop size and dark at 390 px, without sideways scroll at 390 px. Not tested: a screen reader, tablet width.
