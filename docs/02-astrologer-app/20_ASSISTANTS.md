# 20 — My Assistants

| Field | Value |
|-------|-------|
| Application | Astrologer App |
| Status | Draft |
| Owned decisions | AD-173, AD-186, AD-188 |
| Review list | [`00_ASTROLOGER_APP_REVIEW_LIST.md`](00_ASTROLOGER_APP_REVIEW_LIST.md) |
| Shared context | [`CONTEXT.md`](../../CONTEXT.md) |

> **Frontend UI phase.** This specification describes product behaviour. It
> does not define APIs, data structures, or backend logic. Items marked
> `PENDING DISCUSSION` must not be implemented as if decided.

---

## 1. Purpose

Defines My Assistants: inviting team members, roles and permissions, account states, the profile, permissions and activity views for each assistant, the invitation link, accepting an invitation, and the Assistant portal.

## 2. Entry points

- Sidebar **More** list and the phone **All sections** menu. Placement within the main tabs is still open (AP-GL-02 → [00](00_ASTROLOGER_APP_REVIEW_LIST.md)).

- **Invitation link** (AD-186): the assistant opens the link the astrologer shared (`#/invite/<code>` in the prototype).
- **Assistant portal** (AD-186): assistants sign in at the Assistant portal (`#/assistant-portal` in the prototype), outside the astrologer's app.

## 3. Confirmed decisions

**Owned by this module** (verbatim from the decision register in [`00`](00_ASTROLOGER_APP_REVIEW_LIST.md))

| ID | Decision |
|----|----------|
| AD-173 | **My Assistants:** the astrologer can invite team members (Assistant or Editor) by email, with a name, an email address, an Indian mobile number, a role and permissions. The invitation is valid for 7 days; the account is Pending until the assistant verifies their email, sets a password and accepts, then Active; an unaccepted invitation becomes Expired and can be resent. The astrologer can edit name and mobile, suspend, reactivate, resend, revoke an invitation and remove an assistant; removal is permanent, keeps the record as read-only history and blocks the email from reuse. Permissions are set per module (view, create, edit, manage, delete where applicable) starting from the Assistant or Editor preset and can be customised; changes apply immediately on save. Wallet transfers, withdrawals and Super Admin-only approvals can never be granted, and My Assistants and Settings cannot be delegated. Each assistant's details have three tabs: Profile (with the account actions that apply to the current status), Permissions, and Activity (read-only audit history kept after removal). There are no task or financial-access tabs. *(Added 2026-11-27 at the product owner's request.)* |
| AD-186 | **Invitation link and Assistant portal:** each invitation, and each resend, has its own invitation link. The astrologer can copy it from the Invitation sent screen and from a Pending assistant's Profile and share it with the assistant; resending replaces the link and the previous one stops working. The assistant pastes the link in a browser to open the invitation (who invited them, role, email, valid-until date) and accepts it in three steps: verify the email address with a 6-digit code sent to it, set a password, accept; the account then turns Active (AD-173). Expired, revoked, replaced, already-used or unknown links explain what happened. After accepting, the assistant opens the Assistant portal, separate from the astrologer's app, and can return later by signing in with their email and password. The portal home shows the assistant's details and only the modules and actions the astrologer granted, and blocks suspended or removed assistants. The invitation stays valid for 7 days (AD-173). The module screens inside the portal wait for AP-20-01. *(Added 2026-11-30 at the product owner's request. Frontend prototype: with no backend yet, the link works only in the browser where the invitation was created, and the verification code is shown on screen instead of being emailed.)* |
| AD-188 | **Installation Dashboard (Assistant portal):** after an assistant signs in or accepts an invitation, the first page is the **Installation Dashboard**. It shows every app module as a card with its available actions, any restriction (for example Earnings: read-only figures), what the signed-in assistant **already has** and what is **still required** (actions the module supports that are not granted, to be granted by the astrologer in My Assistants), and **who has access**: other team members by name, role and access level only, with no contact details; pending, expired and suspended accounts are marked as having no effective access and removed assistants are not listed. It also shows the account requirements (email verified, invitation accepted, status Active), the modules locked to the astrologer (My Assistants, Settings) and filters for All, I have access, Missing access and Locked. Everything comes from the My Assistants records; no other tools, resources or setup are recorded. *(Added 2026-11-30 at the product owner's request.)* |

### 3.1 Invitation link, accepting and the Assistant portal (detailed rules for AD-186)

**Invitation link**
- Every invitation gets its own link; a resend creates a new link and the previous one stops working.
- The astrologer copies the link with **Copy link** on the Invitation sent screen and on a Pending assistant's Profile tab. An Expired invitation shows that the link has expired and offers Resend.
- Revoking the invitation, or the invitation expiring after 7 days, makes the link stop working.

**Accept invitation page** (opened from the link)
- Shows who invited the assistant, their name, email, role and the valid-until date.
- Step 1 — verify email: a 6-digit code is sent to the invited email; a wrong code is rejected.
- Step 2 — set password and confirm it (rules pending AP-20-04; the prototype requires at least 8 characters).
- Step 3 — review the modules they will get access to, and accept. The account turns Active, the joined date is set, and "Email verified" and "Invitation accepted" are added to the assistant's Activity. The Assistant portal opens.
- Links that can't be used explain why: expired (ask for a resend), revoked, replaced by a newer invitation, already used (go to the portal), or not found.

**Assistant portal**
- Separate from the astrologer's app; the assistant signs in with the invited email and the password they set. Each sign-in is added to their Activity.
- The home page shows the assistant's name, role, the astrologer they work for, Assistant ID, status and joined date, and lists only the granted modules with their actions. My Assistants and Settings are never available, and wallet transfers and withdrawals can't be granted (AD-173).
- Permission changes, suspension and removal by the astrologer apply immediately; suspended or removed assistants see that access is unavailable.
- Opening the module screens from the portal waits for the real access rules (AP-20-01).

**Prototype limits** (frontend only, no backend): the link works only in the browser where the invitation was created; the verification code is shown on screen instead of being emailed; the link uses the address the app was opened with (a `localhost` link works only on the same computer).

### 3.2 Installation Dashboard (detailed rules for AD-188)

- **Opens first:** after a successful sign-in to the Assistant portal and right after accepting an invitation. Sign-in and invitation rules are unchanged (AD-186).
- **Header:** the assistant's name, role, the astrologer they work for and Assistant ID, with counts of modules with access, modules missing access, locked modules, and the joined date.
- **Account requirements:** email verified, invitation accepted, status Active. Access works only while the account is Active; suspended or removed assistants can't open the dashboard.
- **Module cards (all modules from My Assistants):** available actions; restriction, where recorded; *You already have* (granted actions); *Still required* (supported actions not granted, with "ask the astrologer to grant"); *Who has access* (team members with that module, by name, role and actions; non-active accounts marked "no effective access"; removed assistants not listed; no emails or mobile numbers); the astrologer always has full access.
- **Locked modules:** My Assistants and Settings, which can't be granted.
- **Filters:** All modules, I have access, Missing access, Locked.
- **Tools, resources and setup:** none are recorded, so the dashboard says so (pending AP-20-05).

## 4. PENDING DISCUSSION

| ID | Question | Status |
|----|----------|--------|
| AP-20-01 | Real access-control definitions, presets and Editor reach | Open |
| AP-20-03 | Invitation link expiry: 7 days (AD-173) vs 24 hours in the Platform Admin draft | Open |
| AP-20-04 | Assistant password rules and Forgot Password | Open |
| AP-20-05 | Tools, resources and setup requirements per module | Open |

## 5. Change log

| Date | Change |
|------|--------|
| 2026-11-27 | Initial draft from the product-owner request and the reference design. |
| 2026-11-27 | AD-173 amended: details have three tabs (Profile with account actions, Permissions, Activity). AP-20-02 retired (tasks tab removed). |
| 2026-11-30 | AD-186 added at the product owner's request: invitation link, accept invitation page and Assistant portal (§3.1). AP-20-03 and AP-20-04 opened. |
| 2026-11-30 | AD-188 added at the product owner's request: Installation Dashboard as the Assistant portal's first page (§3.2). AP-20-05 opened. |
