# 1. Login and session
**Route(s):** `/login` (gateway), then `/user/`, `/astrologer/#/` or `/admin/#/dashboard` · **Main code:** `gateway/src/pages/LoginPage.jsx`, `gateway/src/auth/demoAuth.js`, `gateway/src/auth/validation.js`, `gateway/src/App.jsx`, `user/src/auth/session.js`, `user/src/App.jsx`

## What it is for
One shared login page for all three apps. The person picks a role, signs in or signs up, and is sent to that role's app.
The User App only opens when a session with role `user` is saved in the browser.

## Where the user comes from
- Opening `/login` directly.
- Opening `/user/` with no valid User session: the User App replaces the page with `/login`.
- "Log out" in the User App (navbar profile menu, or the "Log out" item in the Profile menu list) sends the user back to `/login`.

## Screens and sections
- Left art panel: a carousel of two pictures (astrologer, family at temple) with the brand mark.
- Theme button (sun / moon) in the top corner of the form side.
- Title: "Welcome Back" (sign in) or "Create your account" (sign up), with a link to switch mode.
- Role tabs: Platform Admin, User, Astrologer. Platform Admin is selected first.
- Sign in form: "Email or phone number", "Password" (with show/hide eye), "Remember me" checkbox, "Forgot password?" link, "Sign In" button.
- Sign up form: "Full Name", "Email Address", "Create Password", "Confirm Password", "Create Account" button.
- Divider "or", then Google, Facebook, Instagram and "Phone (OTP)" buttons.
- Phone (OTP) panel (replaces the form): "+91" and "Mobile number", then "Enter the 6-digit code", "Send OTP" / "Verify & Sign In", "Resend code", "Change number", "← Use email and password instead".
- Notice line under the form (info or error).

## Step-by-step flow
1. User opens `/login`. Theme is the saved choice (`ac-login-theme`), else the system setting.
2. User picks a role tab (click, or arrow keys / Home / End). Changing role clears errors and the notice.
3. Sign in: user types identifier and password and presses "Sign In".
   - Fields are checked on blur and on submit. The first wrong field gets focus.
   - Role User or Astrologer: any non-empty identifier plus any non-empty password is accepted. A session is saved with name "User" / "Astrologer" and the typed identifier as email.
   - Role Platform Admin: the email must match a stored account and the SHA-256 salted password hash must match.
4. Sign up: user fills the four fields and presses "Create Account". The account is saved to `astroconnect.demo.accounts` and the user is signed in at once.
5. On success the session is saved in `astroconnect.demo.session` and the browser goes to the role home (see Rules).
6. In `/user/`, `getGatewaySession()` reads the session. If it is missing, unreadable or its role is not `user`, the app shows nothing and goes to `/login`.
7. Log out: the session key is removed and the browser goes to `/login`.

## Flow diagram
```text
/login ──pick role──> Sign in ──valid?──no──> field error / error notice
   │                     │yes
   │                     v
   │               save session ──> role home
   │                                 ├─ user       -> /user/
   ├─ Sign up ──> save account+session ├─ astrologer -> /astrologer/#/
   │                                 └─ admin      -> /admin/#/dashboard
   ├─ Google/Facebook/Instagram ──> info notice (not available)
   └─ Phone (OTP) ──> Send OTP ──> code 123456 ──> Verify ──> info notice (no sign-in)

/user/ ──no user session──> /login
User App "Log out" ──> remove session ──> /login
```

## Rules and limits
| Rule | Value from code |
| --- | --- |
| Default role tab | Platform Admin |
| Role home | admin `/admin/#/dashboard`, user `/user/`, astrologer `/astrologer/#/`, unknown `/login` |
| Session key | `astroconnect.demo.session` (localStorage, shared by all apps on one origin) |
| Accounts key | `astroconnect.demo.accounts` (demo accounts are re-added if missing) |
| Sign-in check for User / Astrologer | Only "not empty" for identifier and password; no account lookup |
| Sign-in check for Platform Admin | Valid email or phone format (`+?` 10–15 digits), then email + password hash match |
| Sign up | Duplicate = same role + same lower-cased email |
| Email format | `something@something.xx` (2+ letter ending) |
| Password rules | Only "not empty"; confirm must match |
| Phone (OTP) | Exactly 10 digits, fixed country code +91; code must be 6 digits and equal `123456` |
| Remember me | Checkbox state only; it is not used anywhere |
| Carousel | Each picture 5 s, slides right to left, loops |
| Theme | Toggle light/dark, saved in `ac-login-theme` |
| Seeded demo accounts | `admin@astroconnect.demo`, `priya.sharma@astroconnect.demo`, `ananya@astroconnect.demo` (passwords stored only as hashes) |

## Messages shown to the user
| Type | When it shows | Exact text |
| --- | --- | --- |
| Error | Sign in (User/Astrologer), identifier empty | Enter your Email ID. |
| Error | Sign in (Admin), identifier empty | Enter your email or phone number. |
| Error | Sign in (Admin), bad format | Enter a valid email address or phone number. |
| Error | Password empty | Enter your password. |
| Error | Sign up, name empty | Enter your full name. |
| Error | Sign up, email empty | Enter your email address. |
| Error | Sign up, bad email | Enter a valid email address. |
| Error | Sign up, password empty | Create a password. |
| Error | Sign up, confirm empty | Confirm your password. |
| Error | Sign up, mismatch | Passwords do not match. |
| Error | Wrong admin email/password | Incorrect email or password for the {Role} role. |
| Error | Sign up, email already used for this role | An {Role} account with this email already exists. Sign in instead. |
| Error | Storage blocked on sign up | This browser blocked storage, so the demo account could not be saved. |
| Info/Indicator | "Forgot password?" | Password reset is not available yet. Please contact AstroConnect support. |
| Info/Indicator | Google / Facebook / Instagram | {Provider} sign-in is not available yet. Please sign in with your email or phone number. |
| Error | OTP, number not 10 digits | Enter a valid 10-digit mobile number. |
| Info/Indicator | OTP sent | Demo: no SMS is sent. Your code is 123456. |
| Error | OTP not 6 digits | Enter the 6-digit code. |
| Error | Wrong OTP | That code is not correct. Try again. |
| Info/Indicator | OTP correct | Phone number verified. Phone sign-in is not connected to demo accounts yet, so please sign in with your email and password. |
| Placeholder/Helper text | Theme button tooltip | Light mode / Dark mode |

## Links to other flows
- [Home dashboard](02-home-dashboard.md) (first User App screen)
- [Navbar and navigation](03-navbar-and-navigation.md) (Log out)
- [Profile and settings](18-profile-and-settings.md)

## Demo / not connected yet
- All accounts and sessions live in the browser's localStorage. No server.
- User and Astrologer sign-in accept any non-empty email and password.
- The User App greets with its own stored name ("Priya Raman"), not the name in the gateway session.
- Remember me, Forgot password, Google, Facebook, Instagram are not wired.
- Phone OTP is simulated: fixed code 123456, no SMS, and it never signs the user in.
- There is no session expiry.
