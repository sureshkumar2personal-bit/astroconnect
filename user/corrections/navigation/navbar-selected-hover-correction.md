# Navbar: selected tab stays readable on hover (User App)

- **Status:** Done (2026-12-23). Checked in the Orca browser with a real mouse hover.
- **Branch:** `user-side`
- **Correction list item:** none (extra change, requested by the user)

## 1. The problem

In light mode, the selected navbar tab turned its text purple on hover. Its background is also purple, so the name could not be seen.

## 2. The change

The hover colours now apply only to tabs that are not selected. A selected tab keeps white text on purple.

## 3. File

- `user/src/styles/global.css` (two lines)

## 4. Test results

`npm run build` passed. Services, More and the Wallet amount, selected and hovered, in light and dark: white on purple.
