# Updates runner: removed from Home (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser at `http://localhost:5170/user/`.
- **Branch:** `user-side`
- **Correction list item:** 21
- **Decision (user, 2026-12-23):** remove the runner from Home. It was first kept as a showcase on 2026-12-22, then reversed because the user does not know its purpose.

## 1. The problem

The moving "Updates" bar on Home showed four general messages (two offers, a live session and the Rahu Kalam tip). It could not be clicked and had no clear purpose. Personal updates already have their own places (the bell and Needs Your Attention).

## 2. The change

1. The bar is removed from Home, with the code and styles only it used (message list, pause on touch, `acMarquee` movement).
2. The unused `extraTicker` helper in `homeData.js` is removed, and the imports it needed.
3. Home keeps: greeting, Today's Astrology, Needs Your Attention, Astrology Updates, Get Guidance Your Way, Astrologers Available Now. The spacing around the old bar closed up.

## 3. Files changed (`user/src/`)

- `pages/Home/Home.jsx`, `Home.css`, `homeData.js`
- `context/AppContext.jsx` (one comment only; the twice-a-minute refresh stays for Needs Your Attention)

## 4. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Bar on Home | Gone |
| Home sections | Today's Astrology, Needs Your Attention, Astrology Updates, Get Guidance Your Way, Astrologers Available Now all show |
| Sideways scroll | None |

Not tested: Home on a real phone and in light mode.
