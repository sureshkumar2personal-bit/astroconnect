# 9. Instant Chat

**Route(s):** `/services/chat`, `/services/instant/details`, `/services/instant/request`, `/services/instant/pay`, `/services/instant/waiting`, `/session` (ended page) · **Main code:** `user/src/pages/InstantList/InstantList.jsx`, `user/src/pages/Instant/InstantContext.jsx`, `user/src/pages/Instant/InstantDetails.jsx`, `user/src/pages/Instant/InstantRequest.jsx`, `user/src/pages/Instant/InstantPay.jsx`, `user/src/pages/Instant/InstantSession.jsx`, `user/src/data/instantRates.js`, `user/src/context/AppContext.jsx` (`instantStartSess`, `instantChatSend`, `CHAT_REPLIES`, `instantExtend`, `finishSess`)

## What it is for
The user chats by text with an astrologer right now. Booking, request and payment work the same as [Instant Call](08-instant-call.md). The difference is the live part: a chat window with messages, image/PDF attachments, extend and end. The chat text can be viewed for 24 hours after it ends.

## Where the user comes from
- Services page: "Instant Chat" card (`/services/chat`).
- "Instant Chat" tab on the Instant Call & Chat page.
- Notifications / Activity for chats link to `/services/history?h=chat`.
- Astrologer profile: "Instant Chat" service opens the older `/session` page.

## Screens and sections
- **List, Details, Request, Payment, Waiting list:** same screens as [Instant Call](08-instant-call.md), with "Chat" words ("Chat Now", "Instant Chat", "Confirm Payment & Start Chat") and the astrologer's chat rate.
- **Compact chat window** (floating):
  - Header: avatar, name, status "Active chat, m:ss", "m:ss left", expand, minimise, and "More options" menu (Extend chat, Open details, End chat).
  - Progress bar.
  - Message list: system lines (centered), astrologer messages, user messages (right side), time under each message, "• • •" typing dots.
  - Composer: paperclip menu (Image "Photo of a chart or document", PDF "Horoscope or report"), text box, send button.
- **Minimised pill:** name and "Chat · m:ss left".
- **Expanded chat panel:** side bar (Booking details, Horoscope files, Birth details, About the astrologer); header with Elapsed and Remaining, collapse, minimise, "Extend chat", "End chat"; message list; composer with "Attach image" and "Attach PDF" buttons.
- **Extend chat dialog** and **End dialog.**
- **Session ended** page (`/session`) with rating.

## Step-by-step flow
1. Steps 1–9 are the same as [Instant Call](08-instant-call.md): pick astrologer → details → request (30 s) → pay package (5/10/15 min at the chat rate) → toast "Payment successful. Connecting you to <name>…".
2. The chat starts. The app goes to `/services/chat` and opens the compact chat window. Three first lines are added:
   - system: "Chat started. N min prepaid."
   - system: "Your birth details (and horoscope) were shared with <name>."
   - astrologer: "Vanakkam! I have your birth details. What would you like to ask today?"
3. User types a message and presses Enter or Send. Empty messages cannot be sent (Send is disabled).
4. Right after a user message, typing dots show for about 1.7 s. After 1.6 s the astrologer sends a reply. Replies rotate through 5 fixed sample lines.
5. **Attach:** user picks Image (PNG/JPG/WEBP) or PDF, max 5 MB. It is sent as a message card with file name, type and size. The astrologer also gives a sample reply.
6. User can expand (full panel with details), collapse back, or minimise to a pill.
7. **Extend chat:** from the "More options" menu or the expanded header. Choose +5 / +10 / +15 min and confirm. Paid from the wallet.
8. **End chat:** confirm dialog. "End Chat" ends it early, no refund.
9. When time runs out, the chat ends by itself.
10. On end, the app goes to `/session` "Session ended". The rating dialog opens by itself. The chat messages are saved to the Activity record. A remedy is added to the Remedy Tracker. Note text: "Chat messages stay available for 24 hours."

## Flow diagram
```text
/services/chat → [Chat Now] → Details → Request (30 s)
   ├─ Declined / No reply → [Try again] / [Choose another astrologer]
   └─ Accepted → Booking & Payment → [Confirm Payment & Start Chat]
          ├─ wallet short → Top-up dialog
          └─ Chat window (compact ⇄ expanded ⇄ minimised)
                 ├─ type / send → astrologer sample reply (1.6 s)
                 ├─ attach image / PDF → (error if wrong type or > 5 MB)
                 ├─ [Extend chat] → +5/10/15 min (wallet)
                 ├─ [End chat] → confirm → ended early (no refund)
                 └─ time over → ended
                        └─ /session "Session ended" → Rating → Activity + Remedy
                               (transcript in Activity / history for 24 h)
```

## Rules and limits
| Rule | Value |
| --- | --- |
| Accept time | 30 seconds |
| Packages | 5, 10, 15 min; minimum 5 min |
| Price | astrologer chat rate × minutes (sample rates ₹12 to ₹40 per minute) |
| Extension prices | fixed `PKGS.Chat`: +5 min ₹99, +10 min ₹189, +15 min ₹269 (wallet) |
| Attachments | Image: PNG, JPG, WEBP. PDF. Max 5 MB each |
| Astrologer reply delay | 1.6 s after each user message |
| Typing dots | shown up to 1.7 s after the user's last message |
| Transcript | 24 hours after the chat ends |
| Ending early | no refund |

## Messages shown to the user
| Type | When it shows | Exact text |
| --- | --- | --- |
| Info/Indicator | List intro (Chat) | Chat with an astrologer now. Each astrologer sets their own price per minute; the minimum prepaid time is 5 minutes. |
| Info/Indicator | Request waiting | If they accept, you pay the prepaid package (minimum 5 min = ₹X) and the chat starts. You are not charged yet. |
| Error | Payment failed (dev) | Payment failed · No money was taken. Your chat hasn’t started. Try again or choose another method. |
| Info/Indicator | System line at start | Chat started. N min prepaid. |
| Info/Indicator | System line at start | Your birth details were shared with <name>. / Your birth details and horoscope were shared with <name>. |
| Info/Indicator | First astrologer line | Vanakkam! I have your birth details. What would you like to ask today? |
| Info/Indicator | Astrologer sample replies | Thank you for the details. I have your chart open now. / I see a supportive period ahead. Let me look at the timing more closely. / That is a good question. Give me a moment while I check your chart. / Based on your chart, steady effort will pay off. Would you like specific dates? / Understood. I will explain the reason behind this in simple terms. |
| Badge/Status label | Chat status | Active chat, m:ss · Reconnecting… · Waiting for the consultation to start |
| Badge/Status label | Expanded header | Active chat, prepaid N min · Elapsed · Remaining |
| Placeholder/Helper text | Composer | Write a message |
| Placeholder/Helper text | Attach menu | Image · Photo of a chart or document · PDF · Horoscope or report |
| Error | Wrong image type | Choose a PNG, JPG or WEBP image. |
| Error | Wrong PDF type | Choose a PDF file. |
| Error | File too big | That file is larger than 5 MB. |
| Info/Indicator | Attachment card | <file name> · Image/PDF, <size> |
| Info/Indicator | Horoscope files (no file) | You didn’t upload a horoscope. You can attach one in the chat. |
| Confirmation dialog | Extend | Extend chat · Your chat stays connected while you choose. Time left m:ss. · Total amount · Wallet balance ₹X · Not now / Extend N min · ₹X |
| Toast | Extend ok / short | Session extended by N minutes / Add money to extend |
| Confirmation dialog | End | Are you sure you want to end this consultation? · m:ss of your prepaid time is left. Ending early is not refunded. (Continue Consultation / End Chat) |
| Toast | Ended by user | Session ended early - no refund for early termination |
| Toast | Time over | Your session ended - the package time is over |
| Info/Indicator | Ended page | It is now in Activity. A remedy from the astrologer is added to your Remedy Tracker. Chat messages stay available for 24 hours. |

All list, details, request, payment and waiting-list messages are the same as in [Instant Call](08-instant-call.md) with "chat" in place of "call".

## Links to other flows
- [Instant Call](08-instant-call.md) · [Instant History](10-instant-history.md) · [Wallet](12-wallet.md) · [Remedy Tracker](15-remedy-tracker.md) · [Activity and Notifications](16-activity-and-notifications.md) · [Index](00-index.md)

## Demo / not connected yet
- The astrologer is simulated. Replies are fixed sample lines, not real answers.
- Attachments are not uploaded; only name, type and size are kept in the message.
- The 24-hour transcript rule is only shown in the UI; nothing deletes data.
- Extension uses fixed sample prices (`PKGS.Chat`), not the astrologer's per-minute chat rate.
- The older `/session` page has its own simple chat ("Type a message", reply "Thank you. I will be glad to help further.", first line "Namaste! How can I help you today?") and is still opened from the astrologer profile.
