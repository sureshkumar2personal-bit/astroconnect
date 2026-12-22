# Navbar Profile tab correction (User App)

- **Status:** Done (2026-12-21). Checked in the Orca browser at `http://localhost:5170/user/`.
- **Branch:** `user-side`

## 1. The change

The **Profile** tab was removed from the top navbar (desktop and tablet).
The tabs are now: Home, Explore, Services, Wallet, More.

## 2. Profile is still reachable

| Where | How |
| --- | --- |
| Any screen size | Avatar (top right) → **View profile** |
| Phones | ⋮ menu → **Profile** (kept on purpose) |

## 3. File changed

- `user/src/components/Navbar/Navbar.jsx`: removed the Profile tab button.

## 4. Test results

| Test (Orca browser, real clicks) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Desktop navbar tabs | Home, Explore, Services, Wallet, More (no Profile) |
| Avatar → View profile | Opens `/user/profile` |
| Phone width: ⋮ → Profile | Opens `/user/profile` |

Not tested: tablet width.
