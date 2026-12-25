# US-30: small live icon on the astrologer profile (User App)

- **Status:** Done (2026-12-25)
- **Branch:** `user-side`

## 1. The problem

The profile had a large "Live sessions" section with a carousel between Services and Posts.

## 2. The change

1. A small red live icon with the number of lives is beside the name. Without lives it is hidden. The large section is removed.
2. A click opens the "Live now" window with each live's title and audience. ✕, Esc or a click outside closes it.
3. A click on a live opens its own page (`/services/live/watch`); Back returns to the profile.
4. A live for an audience the user is not in is greyed out with the reason, for example "Subscribers only" (D-50).
5. "See all lives" opens the main Live page (`/services/live`).
6. Offline astrologers no longer get sample lives.
7. The live page shows the astrologer's photo when opened from a profile.

## 3. Files (under `user/src/`)

- `pages/AstrologerProfile/LiveBadge.jsx` (new), `AstrologerProfile.jsx`, `AstrologerProfile.css`
- `context/AppContext.jsx`
- Deleted: `components/ui/LiveCoverflow.jsx`, `LiveCoverflow.css`. No file uses the packages `framer-motion` and `lucide-react` any more; they are still in `package.json`.

## 4. Test results (separate copy of the demo data)

| Test | Result |
| --- | --- |
| `npm run build` in `user/`; check for undefined names | Passed; none |
| Open; close with ✕, Esc and a click outside | Correct; after ✕ and Esc the focus returns to the icon |
| Click a live, Back, See all lives | Correct |
| Not subscribed | The subscriber live is off, with the reason |
| Offline, online and busy astrologers | No icon when offline |
| 1242 px light, 390 px dark | No sideways scroll |

Not tested: tablet width, a screen reader.
