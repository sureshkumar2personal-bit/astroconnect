# Activity removed from the More menu (User App)

- **Status:** Done (2026-12-22). Checked in the Orca browser at `http://localhost:5170/user/`.
- **Branch:** `user-side`
- **Correction list item:** 28

## 1. The change

1. **Activity** is removed from the More menu on desktop and from More inside the phone ⋮ menu. More now has Remedy Tracker, My Astrologers and Perks & Benefits.
2. "More" is no longer highlighted while the Activity page is open.
3. The Activity page stays. It opens from Services (**View Activity →**), the bell (**View All**, then the My Activity tab), and Home cards and notifications.

The specification lists Activity as a main navigation tab (D-01). The user approved this difference; the specification was not changed.

## 2. File changed

- `user/src/components/Navbar/Navbar.jsx`

## 3. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| More on desktop, and in the ⋮ menu at 390 px | Remedy Tracker, My Astrologers, Perks & Benefits |
| Remedy Tracker from More | Opens; More is highlighted |
| Activity page | Opens; nothing highlighted in the top bar |
| Services → View Activity | Activity page, My Activity tab |
| Bell → View All | Activity page, with the My Activity tab available |

Not tested: Home cards and single notifications that open Activity (their code was not changed), dark mode.
