# "Others" in the family relationship list (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/kundli/new`.
- **Branch:** `user-side`
- **Correction list item:** 9

## 1. The problem

The last choice in the relationship list was called "Other Family Relationship".

## 2. The change

1. It is now called **Others**. It opens the same optional text field.
2. With no text the label reads "Family · Others".

## 3. Files changed (under `user/src/`)

- `pages/Kundli/kundliData.js`
- `pages/Kundli/Kundli.jsx`

## 4. Test results

Clicks, typing and file picks were driven by a script in the page.

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Others with "Cousin", saved | "Family · Cousin"; Edit shows Others with "Cousin" filled in |
| Others with no text, saved | "Family · Others" |

Not tested: dark mode.
