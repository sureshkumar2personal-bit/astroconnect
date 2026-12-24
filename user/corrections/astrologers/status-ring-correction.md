# Astrologer photos: status ring and dot (User App)

- **Status:** Done (2026-12-24)
- **Branch:** `user-side`
- **Decisions (user, 2026-12-24):** no status words on the cards; no ring in Appointments and Text Questions.

## 1. The problem

Only a small dot showed the status, different on each page. Instant Call & Chat and the profile showed nothing on the photo, and Busy was orange or gold.

## 2. The change

1. One shared ring and dot around the photo: green online, red busy, grey offline.
2. Used on Home, Explore, My Astrologers, Instant Call & Chat and the astrologer profile. The profile photo no longer has a square frame.
3. The words "Available", "Online", "Busy" and "Offline" are removed from these cards. The word still shows as a tooltip on the photo and is read by screen readers, because some people cannot tell red from green.
4. Kept: "Busy" inside a disabled Call or Chat button and the "Busy Astrologers" heading, because they explain why the button is off; the Online and Offline filters.
5. Appointments and Text Questions have no ring: the user books a later time or waits for a written answer.

## 3. Files changed (`user/src/`)

- `components/AstroAvatar/AstroAvatar.jsx`, `AstroAvatar.css`
- `pages/Home/Home.jsx`, `Home.css`
- `pages/Explore/Explore.jsx`, `Explore.css`
- `pages/Following/Following.jsx`, `Following.css`
- `pages/Instant/InstantRow.jsx`
- `pages/AstrologerProfile/AstrologerProfile.jsx`, `AstrologerProfile.css`

## 4. Test results

Tested on a separate copy of the demo data: `npm run build` passed; online, busy and offline astrologers; card heights the same or smaller at desktop size and 390 px; no sideways scroll; light mode, and dark mode on My Astrologers at 390 px. Not tested: a screen reader.
