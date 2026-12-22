# Top bar and More dropdown on wider screens (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser at `http://localhost:5170/user/services/call`.
- **Branch:** `user-side`
- **Correction list item:** none (extra change)

## 1. The problem

The whole top bar (Home, Explore, Services, **More**, wallet) slid away when the user scrolled down a long page, so "More" was not on screen at widths such as 1096 × 888. It came back only after scrolling up.

## 2. The change

1. At **720 px wide or less (phones)** the bar still hides on scroll down and shows on scroll up, to save space.
2. On wider screens the bar, including **More**, stays on screen all the time.

**Reason:** the user could not see the More button on a laptop-sized window.

## 2b. More dropdown was cut off (2026-12-23)

**Problem:** at 1100 px wide or less (for example 1096 × 888) the tabs sit in their own scrolling row, 46 px tall. The More dropdown opens inside that row, so the row cut it off and the user saw no menu, even though the More button was there. Phones (720 px or less) already had a fix for this.

**Change:** from 1100 px down, the More dropdown opens as a fixed panel right under the More button, so the row cannot clip it. Above 1100 px nothing changed.

**Test (Orca browser, clicking More):** at 1096 the three items (Remedy Tracker, My Astrologers, Perks & Benefits) are on top and clickable and a screenshot shows the panel under More; clicking My Astrologers opens `/user/follow` and closes the menu; at 1400 the dropdown is unchanged and clickable. Not tested: 721–1000 px and phone widths after this change (the browser would not change size for those runs), and a real phone.

## 3. Files changed

- `user/src/components/Navbar/Navbar.jsx` (bar stays visible)
- `user/src/components/Navbar/Navbar.css` (More dropdown as a fixed panel up to 1100 px)

## 4. Test results

| Test (Orca browser) | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| 1096 × 887, scroll 0 / 600 / 1200 / bottom | Bar not hidden; More stays at the same place (top 62 px) |
| 390 px phone, scroll down to 1500 px | Bar hidden |
| 390 px phone, scroll up | Bar shown again |

Not tested: a real phone, resizing the window while scrolled.
