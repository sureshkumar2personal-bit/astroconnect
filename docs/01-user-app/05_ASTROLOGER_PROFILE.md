# 05 — Astrologer Profile

| Field | Value |
|-------|-------|
| Application | User App |
| Status | Draft |
| Owned decisions | D-38, D-48, D-49, D-52, D-53 |
| Review list | [`00_USER_APP_REVIEW_LIST.md`](00_USER_APP_REVIEW_LIST.md) |
| Shared context | [`CONTEXT.md`](../../CONTEXT.md) |

---

## 1. Purpose

Defines the astrologer profile page as seen by a user.

## 2. Scope / Out of scope

**In scope**
- Information shown about an astrologer.
- Display of the astrologer's active campaigns.
- Display of reviews and availability.
- Actions available from the profile.

**Out of scope**
- Rules for subscribing and following → [14](14_FOLLOWING_AND_SUBSCRIPTIONS.md).
- Rules for question slots and campaigns → [06](06_TEXT_QUESTION_SERVICE.md).
- Rules for submitting reviews → [07](07_APPOINTMENT_SERVICE.md), [08](08_INSTANT_CALL.md), [09](09_INSTANT_CHAT.md).

## 3. Entry points

`PENDING DISCUSSION` (P-01-13).

## 4. Confirmed decisions

**Owned by this module** (verbatim from the decision register)

| ID | Decision |
|----|----------|
| D-38 | **Astrologer DND / Planned Unavailability (user view):** while an astrologer's DND is active, the astrologer's profile is **hidden** — users cannot discover or view it, cannot purchase or submit new Text-Based Questions (including Campaign Questions, Open Questions, and Subscription Questions), cannot book Appointments, and cannot start Instant Calls or Instant Chats. Existing purchased question slots keep their established validity and expiry rules (D-07). |
| D-48 | **Astrologer profile content (user view):** the astrologer's Instant Call and Instant Chat packages are shown on the profile. When an astrologer's selected important profile changes are awaiting Platform Admin approval, the user continues to see the previously verified details. |
| D-49 | **Review visibility:** reviews hidden by the astrologer or Platform Admin are not shown in the User App. The public overall rating uses **Published** reviews only. |
| D-52 | **Share and report an astrologer profile:** a user can share a link to an astrologer's profile (copy the link, WhatsApp, email, or the phone's own share list); the person who opens it must be logged in. A user can report an astrologer from the profile by choosing a reason (rude or abusive behaviour, wrong or misleading information, asked for payment outside the app, fake profile, other) and adding details. The report becomes a ticket in Help and Support. The astrologer is not told who reported. |
| D-53 | **Block an astrologer:** a user can block an astrologer from the profile, after a confirmation. A blocked astrologer is hidden from Home, Explore, Instant Call and Chat, My Astrologers, and new bookings, and the follow is removed. Blocking is allowed with an active plan or a booked appointment, after a warning: what is already paid continues until it ends, with no automatic refund. The user can unblock from Profile → Privacy → Blocked accounts. |

**Referenced decisions**

| ID | Topic | Owning file |
|----|-------|-------------|
| D-04 | Subscription prerequisite for Text Questions | [06](06_TEXT_QUESTION_SERVICE.md) |
| D-05 | Purchasing question slots from campaigns | [06](06_TEXT_QUESTION_SERVICE.md) |
| D-10 | Optional rating after consultations | [07](07_APPOINTMENT_SERVICE.md), [08](08_INSTANT_CALL.md), [09](09_INSTANT_CHAT.md) |
| D-17 | Text Question rating and review | [06](06_TEXT_QUESTION_SERVICE.md) |
| D-20 | Campaigns and pricing shown to users (including the mandatory Special Campaign label) | [06](06_TEXT_QUESTION_SERVICE.md) |
| D-45 | Prepaid Instant Call/Chat packages | [08](08_INSTANT_CALL.md), [09](09_INSTANT_CHAT.md) |
| D-36 | Follow and Subscribe | [14](14_FOLLOWING_AND_SUBSCRIPTIONS.md) |
| D-39 | Text-Based Questions service suspension (user view) | [06](06_TEXT_QUESTION_SERVICE.md) |

## 5. User flows

`PENDING DISCUSSION` — the actions offered on the profile (P-05-06).

Where a flow begins on this page, its rules come from the owning file:
- Subscribing before asking a question: D-04 → [06](06_TEXT_QUESTION_SERVICE.md); subscription mechanics → [14](14_FOLLOWING_AND_SUBSCRIPTIONS.md).
- Purchasing question slots from active campaigns: D-05 → [06](06_TEXT_QUESTION_SERVICE.md).

## 6. Screens and content

`PENDING DISCUSSION`:
- Profile fields (P-05-01).
- Display of active campaigns (P-05-02). Confirmed campaign content: General/Personal options, original price, discount percentage, final payable price, mandatory Special Campaign label/type for Special Campaigns (D-20 → [06](06_TEXT_QUESTION_SERVICE.md)); per-user purchase limit (P-06-13).
- Display and sorting of reviews (P-05-03). Confirmed: hidden reviews are not shown; the public rating uses Published reviews only (D-49).
- Instant Call and Instant Chat packages (D-48).
- Availability display (P-05-04).
- A menu with Share, Report, and Block (D-52, D-53).
- Available actions (P-05-06).

## 7. Business rules and validations

Owned rules: D-38, D-48, D-49, D-52, D-53 (listed below). Referenced rules: D-04, D-05
(→ [06](06_TEXT_QUESTION_SERVICE.md)), D-10 (→ 07, 08, 09).

- While an astrologer's DND / Planned Unavailability is active, the profile is hidden: it cannot be discovered or viewed, and no Text-Based Question (including Campaign, Open, and Subscription Questions), Appointment, Instant Call, or Instant Chat can be purchased, submitted, booked, or started. Existing purchased slots keep their validity (D-38).
- Follow is free and never subscribes; Subscribe is paid and automatically follows (D-36 → [14](14_FOLLOWING_AND_SUBSCRIPTIONS.md)).
- The astrologer's Instant Call and Instant Chat packages are shown on the profile; while selected profile changes await Platform Admin approval, the previously verified details stay visible (D-48).
- Hidden reviews are not shown; the public overall rating uses Published reviews only (D-49).
- While an astrologer's Text-Based Questions service is suspended, new question slots cannot be bought from the profile; other services remain available (D-39 → [06](06_TEXT_QUESTION_SERVICE.md)).

- Share gives a link to that astrologer's profile; Report needs a reason and becomes a support ticket, and the astrologer is not told who reported (D-52 → ticket handling in [17](17_HELP_AND_SUPPORT.md)).
- Block asks for confirmation, hides the astrologer, and removes the follow; what is already paid continues until it ends, with no automatic refund (D-53).

## 8. States and edge cases

- A blocked astrologer's profile opened by a link shows that it is blocked and offers Unblock (D-53).

`PENDING DISCUSSION` — e.g. astrologer with no active campaigns, no
reviews, or unavailable (P-05-02, P-05-03, P-05-04).

## 9. Notifications triggered

None confirmed.

## 10. Dependencies on other modules

- [04](04_EXPLORE_AND_ASTROLOGER_DISCOVERY.md) — discovery.
- [06](06_TEXT_QUESTION_SERVICE.md) — campaigns, slots, questions.
- [07](07_APPOINTMENT_SERVICE.md), [08](08_INSTANT_CALL.md), [09](09_INSTANT_CHAT.md) — services and reviews.
- [14](14_FOLLOWING_AND_SUBSCRIPTIONS.md) — follow/subscribe.

## 11. PENDING DISCUSSION

Full wording in [`00_USER_APP_REVIEW_LIST.md` §4](00_USER_APP_REVIEW_LIST.md#4-pending-discussion-register).

**Owned by this module**

| ID | Topic |
|----|-------|
| P-05-01 | Profile fields (confirmed parts in D-48) |
| P-05-02 | Display of active campaigns |
| P-05-03 | Display and sorting of reviews (confirmed parts in D-49) |
| P-05-04 | Availability display |
| P-05-05 | Share or report a profile — **Resolved** (D-52) |
| P-05-06 | Actions available on the profile (confirmed parts in D-48) |

**Related (owned elsewhere)**

| ID | Topic |
|----|-------|
| P-01-13 | Screens that open an astrologer profile |
| P-06-13 | Campaign definition |
| P-07-10 | Review content |
| P-14-01 | Follow vs Subscribe — **Resolved** (D-36) |

## 12. Acceptance criteria

Referenced rules are
verified in their owning files.

- [ ] During DND / Planned Unavailability the astrologer profile is hidden and nothing can be purchased, submitted, booked, or started (D-38).
- [ ] Instant Call and Instant Chat packages are shown; previously verified details stay visible while changes await approval (D-48).
- [ ] Hidden reviews never appear; the public rating uses Published reviews only (D-49).
- [ ] A shared link opens the right astrologer; a report creates a support ticket (D-52).
- [ ] A blocked astrologer is hidden from lists and new bookings; paid services continue; Unblock brings the astrologer back (D-53).

## 13. Change log

| Date | Change |
|------|--------|
| 2026-11-17 | Initial draft created. |
| 2026-11-19 | Referenced D-17 (Text Question reviews) and D-20 (campaign content and pricing display). |
| 2026-11-19 | D-38 added (profile hidden during DND); D-36 and D-39 referenced; P-14-01 marked Resolved. |
| 2026-11-20 | Aligned with the Astrologer App (X-18, X-24, X-25): D-48, D-49 added; D-10 and D-20 topics updated; D-45 referenced; P-05-01, P-05-03, P-05-06 partially answered. |
| 2026-12-22 | D-10 topic updated (rating optional; correction US-26). |
| 2026-12-24 | D-52 (share and report) and D-53 (block) added; P-05-05 Resolved. |
