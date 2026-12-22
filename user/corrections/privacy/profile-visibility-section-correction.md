# Profile visibility section removed (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/profile/privacy`.
- **Branch:** `user-side`
- **Correction list item:** 11

## 1. The problem

The heading and the "Fine-tune what each audience sees" row were still on Privacy & Visibility.

## 2. The change

1. The heading, the row, its dropdowns and their unused settings are removed.
2. The note "Wallet, payments and account details are never visible to others." stays, now under Privacy controls (item 12 covers it).

## 3. Files changed (under `user/src/`)

- `pages/Profile/Privacy.jsx`
- `pages/Profile/profileData.js`

## 4. Test results

Clicks, typing and file picks were driven by a script in the page.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Privacy page | Starts at Privacy controls; note shown; no visibility section |
| Phone width (390 px) | No sideways scrolling |

Not tested: dark mode. The unused `.pf-vis` style in `Profile.css` was left.
