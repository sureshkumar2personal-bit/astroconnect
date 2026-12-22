# My Plans: offers in View Details (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/perks/plans`.
- **Branch:** `user-side`
- **Correction list item:** 15

## 1. The problem

View Details showed benefits and payments but no offers.

## 2. The change

1. New section **Offers from this astrologer**: name, what it includes, price (and old price), marked "Sold separately".
2. **View offer** opens the existing offer details window. The section is hidden when the astrologer has no offers.

## 3. Files changed (under `user/src/`)

- `pages/Perks/Perks.jsx`
- `pages/Perks/Perks.css`

## 4. Test results

Clicks, typing and file picks were driven by a script in the page.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| View Details for Meenakshi Iyer | Career Clarity Pack, ₹499 (was ₹599) |
| View offer | Opens the offer details |
| Phone width (390 px) | No sideways scrolling |

Not tested: astrologers with two offers or none, dark mode.
