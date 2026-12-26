# New Posts and Reviews on the astrologer profile

**Date:** 2026-12-26
**Decision:** D-50 amended (Like and Comment on subscriber posts the user's plan opens; General posts need a follow or a subscription)

## What changed
- **Posts:** picture cards with the post type, title, short text, Like, Comment and Read more. Two cards per row, one on phones.
- **Post page:** a click on a post opens its own page (`/astro/post?id=…&post=…`) in the same look as a post in Perks > Contents: one centred card with the astrologer, date, post type, save icon, topic, large picture, full text, Like, Comment, Share and comments. "Monthly rashi outlook" also has a box for each sign. Back returns to the same place on the profile.
- **Follow or subscribe first:** a General post opens for followers and subscribers, a Subscriber post for users whose plan includes it. Others get a message with Follow, Subscribe or Upgrade plan. A direct link shows the same message, never the full text.
- **Saved posts:** a saved profile post also appears in Perks > Contents > Saved posts and opens on its own page. Share copies the post's link.
- **Reviews:** small cards with an icon, stars, the review, the service and how long ago. Four per row, two on tablets, one on phones. View all reviews opens the full list.
- Arrows and dots appear only when the cards do not all fit.
- Reviews have no reviewer name or photo in our data, so others show a person icon and the user's own reviews show their letter. Only whole stars, as users give them.
- Sample reviews have sample dates, and sample posts have sample dates and topics. The user's own reviews show a date only when one was saved.
- Post pictures are the app's own art, one for General and one for Subscriber posts.

## Files
- New: `src/pages/AstrologerProfile/ProfilePosts.jsx`, `ProfileReviews.jsx`, `PostPage.jsx`, `PostPage.css`
- Changed: `src/pages/AstrologerProfile/AstrologerProfile.jsx`, `AstrologerProfile.css`, `src/context/AppContext.jsx`, `src/data/mockData.js`, `src/App.jsx`, `src/pages/Perks/Perks.jsx`

## Checked
In Firefox on a copy of the data: like, comment, share, save, Saved posts, the post page, View all, Esc and focus, arrows with extra reviews, the message for every case (not following, no plan, lower plan), wrong links, a blocked astrologer, Back, profiles with no posts, light and dark, 1240, 800 and 390 px.

Not tested: a real phone's touch and screen readers.
