# 21 — Recommendations for Open Questions (2026-12-11)

| Field | Value |
|-------|-------|
| Application | Astrologer App |
| Status | Reference — **all accepted 2026-12-12** (AD-189 – AD-198) |
| Date | 2026-12-11 |
| Review list | [`00_ASTROLOGER_APP_REVIEW_LIST.md`](00_ASTROLOGER_APP_REVIEW_LIST.md) |

**Update 2026-12-12:** the product owner accepted every recommendation below. They are now confirmed decisions AD-189 – AD-198 in the review list; that register is the source of truth.

These were Claude's **recommendations**, written for the product owner's
review on 2026-12-11. This file is kept as history; the decisions themselves
live only in the review list.

| ID | Topic | Recommendation | Reason |
|----|-------|----------------|--------|
| AP-01-18 | Astrology Feed | Keep it as the last Home card, after Quick Actions. Show only published, Public posts from other astrologers; Platform Admin publishes them. Read-only, 5 posts at a time with Load more. | Useful and low risk; does not change the seven confirmed Home sections (AD-02). |
| AP-02-31 | Add Link in the answer editor | Allow https links only, up to 3 links per answer, not counted toward the 1,500-character limit. | Safe links; matches the limit of 3 answer attachments. |
| AP-03-01 | Header theme toggle and profile menu | Keep both. The toggle uses the same setting as Settings (AD-155); the menu has View Profile and Logout. | Standard header controls with no business risk. |
| AP-05-06 | Refund summary card | Keep it. Count every refunded appointment (cancellation, closed date, no-show) and show the total amount refunded. | Astrologers need to see lost earnings. |
| AP-06-02 | Birth profile and Rasi chart in the session panel | Show only when the User agrees to share it at booking; otherwise show booking details and the question only. | Privacy; must align with User App P-13-09. |
| AP-06-03 | Incoming requests strip | Keep: shown on every page, at most 3 waiting, oldest first, only the oldest can be accepted. | Fair to Users; prevents selective picking. |
| AP-06-04 | Session window | Keep the window sizes and the end confirmation. Change one thing: the service switch cannot be turned OFF during an active session. | A hidden but running session is confusing and risky. |
| AP-07-01 | Live comments: Remove vs Block | Remove = out of this Live only. Add a separate Block = all future Lives. A muted User can still watch. | Two clear, separate actions. |
| AP-12-03 | Post comments | Allow the astrologer to reply, hide a comment and report the User. Do not allow deleting a User's comment. | Some moderation is needed while keeping the record fair. |
| AP-17-03 | User upload preview | Allow JPEG, PNG and PDF up to 10 MB. Show "File not available" when a file is missing. | Same limits as answer attachments (AD-45). |
