# Upload limits for birth certificate and chart files (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/kundli/p1`.
- **Branch:** `user-side`
- **Correction list item:** 6

## 1. The problem

Kundli uploads had no size limit, and the Appointment horoscope upload had no check at all.

## 2. The change

1. Both accept JPG, PNG or PDF up to 5 MB. The limit is shown beside the field.
2. A wrong type or a larger file is refused with an error under the field; a file attached earlier stays.
3. The rule is shared: `DOC_MAX_MB` and `docFileErr` in `kundliData.js`. 5 MB was approved by the user; P-13-03 in the specification is still open.

## 3. Files changed (under `user/src/`)

- `pages/Kundli/kundliData.js`
- `pages/Kundli/Kundli.jsx`
- `pages/Appointment/Appointment.jsx`

## 4. Test results

Clicks, typing and file picks were driven by a script in the page.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Kundli: .txt / 6 MB PDF / PDF of exactly 5 MB | Type error / size error / added |
| Appointment: .png / .gif / 6 MB PDF / small PDF | Attached / type error / size error / attached |
| Phone width (390 px) | No sideways scrolling |

Not tested: dark mode. The Perks "Ask" form upload is not covered by this change.
