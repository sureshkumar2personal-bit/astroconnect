# Home hero: one fixed positive note (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser at `http://localhost:5170/user/`.
- **Branch:** `user-side`
- **Correction list item:** 20 (Home page quotes)
- **Decisions (user, 2026-12-23):** first remove the old text because nobody knows who wrote it; then show one fixed positive note, with no label and nothing based on zodiac signs or anything uncomfortable.

## 1. The problem

The Home hero card showed "Today's insight · Leo" and "A calm Moon favours steady decisions about work and money." It was fixed text typed into the code (commit `00bdf86`, 2026-11-24), the same for every user every day, with no known author and no API behind it. "Leo" was not the user's sign, and it was about money and work.

## 2. The change

1. The old label and quote are removed.
2. The hero now shows one fixed line, with no label: **"A calm mind is a quiet strength."** It uses the same place and style as the old line. It has no zodiac sign, no Moon or planet words, and nothing about money, health, relationships or warnings.
3. **Style (user, 2026-12-23):** the line is now an elegant italic serif (Cormorant Garamond, added to the font import in `src/styles/global.css`, so every page downloads one more small font), larger and lighter than before, with a thin gold line above it, a gold opening quote mark, and a soft shadow so it reads over the picture. It is a little smaller on tablets and phones. In light mode the gold becomes a darker brown-gold.
4. US-20 ("decide backend or API") stays done. The note is typed in the code (`Home.jsx`), the same for everyone and every day. If the team later wants daily or per-user notes, they need a real source (a backend or API, or a bundled list the team approves).

## 3. Files changed

- `user/src/pages/Home/Home.jsx`
- `user/src/pages/Home/Home.css`
- `user/src/styles/global.css` (the new font only)
- `user/corrections/CORRECTION_TRACKER.md`
- `user-markdowns-flows/02-home-dashboard.md` still describes the old fixed line (out of date; not updated on purpose)

## 4. Test results

| Test | Result |
| --- | --- |
| `npm run build` in `user/` | Passed |
| Hero (1310 px, screenshot) | "Good evening, Priya Raman 🙏" and, near the bottom, "A calm mind is a quiet strength." |
| Old words (Leo, Moon, insight) | Not in the hero |
| Style | Font loads (Cormorant Garamond, italic), 34 px, gold line and quote mark show; dark and light mode screenshots both readable |
| Sideways scroll | None |

Not tested: a narrow window or a phone with the new style (the rule for smaller sizes is in the CSS), a real phone, and the font when offline (it falls back to Georgia).
