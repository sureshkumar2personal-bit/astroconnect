const portrait = (initials, from, to) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="96" height="96" rx="48" fill="url(#g)"/><circle cx="48" cy="37" r="17" fill="#fff" fill-opacity=".22"/><path d="M18 90c4-19 15-28 30-28s26 9 30 28" fill="#fff" fill-opacity=".18"/><text x="48" y="55" text-anchor="middle" font-family="Georgia,serif" font-size="25" fill="#fff">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
};

export const publicFeedSource = {
  name: 'Platform Public Posts',
  managedBy: 'Platform',
  audience: 'Public',
  mode: 'static sample',
};

// Public posts published through the Platform Admin side (static sample; the Astrologer App only reads them).
// Each post carries its Platform Admin publication status and visibility; the feed shows only Published + Public
// posts from other astrologers (eligibleFeedPosts). The Home preview is the first few of the same list.
export const currentAstrologerId = 'AST-ANANYA';

const P = {
  MI: portrait('MI', '#6d3b78', '#281436'),
  KS: portrait('KS', '#9a5b24', '#3b2013'),
  LN: portrait('LN', '#2f6d62', '#10302b'),
  RV: portrait('RV', '#2c5d8f', '#10243b'),
  AN: portrait('AN', '#8f2c4f', '#3b1020'),
};
const person = (authorId, author, k) => ({ authorId, author, image: P[k] });

export const publicFeedPosts = [
  { id: 'PUB-201', ...person('AST-MEENAKSHI', 'Meenakshi Iyer', 'MI'), publishedAt: '2026-11-20T06:00', status: 'published', visibility: 'public',
    title: 'Today’s Rasi Palan', preview: 'The Moon moves through Kataka with supportive aspects. Morning hours favour calm decisions and steady paperwork.',
    body: 'The Moon moves through Kataka with supportive aspects. Morning hours favour calm decisions and steady paperwork. Avoid signing anything in the late afternoon, and keep the evening for family.' },
  { id: 'PUB-202', ...person('AST-KARTHIK', 'Karthik Subramanian', 'KS'), publishedAt: '2026-11-18T16:00', status: 'published', visibility: 'public',
    title: 'Amavasya · Rituals and Remedies', preview: 'A simple guide to observing the new moon with tarpanam, charity and a quiet evening.',
    body: 'A simple guide to observing the new moon with tarpanam, charity and a quiet evening. Offer sesame and water facing east, feed someone in need, and end the day with a lamp at dusk.',
    media: portrait('AM', '#3b2f6d', '#140f2e') },
  { id: 'PUB-203', ...person('AST-LAKSHMI', 'Lakshmi Narayanan', 'LN'), publishedAt: '2026-11-16T07:30', status: 'published', visibility: 'public',
    title: 'Karthigai Deepam · Lighting the Lamp', preview: 'Why the lamp is lit at dusk, which oil to use, and a short prayer to recite while lighting it.',
    body: 'Why the lamp is lit at dusk, which oil to use, and a short prayer to recite while lighting it. Use sesame or ghee, a clean wick, and keep the flame steady while you pray.' },
  { id: 'PUB-204', ...person('AST-RAVI', 'Ravi Venkatesh', 'RV'), publishedAt: '2026-11-12T09:15', status: 'published', visibility: 'public',
    title: 'Reading the Navamsa chart', preview: 'Why the Navamsa matters when you look at marriage and the strength of a planet.',
    body: 'Why the Navamsa matters when you look at marriage and the strength of a planet. Start with the lagna lord, then check where Venus and Jupiter sit.' },
  { id: 'PUB-205', ...person('AST-MEENAKSHI', 'Meenakshi Iyer', 'MI'), publishedAt: '2026-11-08T05:40', status: 'published', visibility: 'public',
    title: 'Pradosham · A gentle evening practice', preview: 'What to do in the twilight hours of Pradosham, in a few easy steps.',
    body: 'What to do in the twilight hours of Pradosham, in a few easy steps: a short bath, a simple lamp, and a quiet prayer.',
    media: portrait('PR', '#8f5a00', '#3b2400') },
  { id: 'PUB-206', ...person('AST-KARTHIK', 'Karthik Subramanian', 'KS'), publishedAt: '2026-11-03T18:20', status: 'published', visibility: 'public',
    title: 'Choosing an auspicious time', preview: 'How to pick a good muhurtham for a new beginning without over-planning it.',
    body: 'How to pick a good muhurtham for a new beginning without over-planning it. Look for a calm weekday, avoid Rahu kalam, and begin with a small prayer.' },
  // Not eligible for this astrologer's feed: own post, and posts that are not Published + Public.
  { id: 'PUB-290', authorId: currentAstrologerId, author: 'Ananya', image: P.AN, publishedAt: '2026-11-24T18:30', status: 'published', visibility: 'public', title: 'Why we light the lamp at dusk', preview: 'Own post.', body: 'Own post.' },
  { id: 'PUB-291', ...person('AST-RAVI', 'Ravi Venkatesh', 'RV'), publishedAt: '2026-11-26T08:00', status: 'draft', visibility: 'public', title: 'Draft post', preview: 'Draft.', body: 'Draft.' },
  { id: 'PUB-292', ...person('AST-LAKSHMI', 'Lakshmi Narayanan', 'LN'), publishedAt: '2026-12-04T06:00', status: 'scheduled', visibility: 'public', title: 'Scheduled post', preview: 'Scheduled.', body: 'Scheduled.' },
  { id: 'PUB-293', ...person('AST-KARTHIK', 'Karthik Subramanian', 'KS'), publishedAt: '2026-11-22T06:00', status: 'unpublished', visibility: 'public', title: 'Unpublished post', preview: 'Unpublished.', body: 'Unpublished.' },
  { id: 'PUB-294', ...person('AST-MEENAKSHI', 'Meenakshi Iyer', 'MI'), publishedAt: '2026-11-21T06:00', status: 'deleted', visibility: 'public', title: 'Deleted post', preview: 'Deleted.', body: 'Deleted.' },
  { id: 'PUB-295', ...person('AST-RAVI', 'Ravi Venkatesh', 'RV'), publishedAt: '2026-11-23T06:00', status: 'published', visibility: 'followers', title: 'Followers-only post', preview: 'Not public.', body: 'Not public.' },
];

/** Published + Public posts from other astrologers, newest first. */
export const eligibleFeedPosts = () => publicFeedPosts
  .filter((p) => p.status === 'published' && p.visibility === 'public' && p.authorId !== currentAstrologerId)
  .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));

export const publicFeedPreview = eligibleFeedPosts().slice(0, 3).map((p) => ({ ...p, href: '#/feed' }));

export const feedDateTime = (iso) => new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
export const feedDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
