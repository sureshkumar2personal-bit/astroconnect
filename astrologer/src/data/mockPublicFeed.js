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

export const publicFeedPreview = [
  {
    id: 'PUB-201',
    author: 'Meenakshi Iyer',
    image: portrait('MI', '#6d3b78', '#281436'),
    publishedAt: '2026-11-20T06:00',
    title: 'Today’s Rasi Palan',
    preview: 'The Moon moves through Kataka with supportive aspects. Morning hours favour calm decisions and steady paperwork.',
    href: '#/content',
  },
  {
    id: 'PUB-202',
    author: 'Karthik Subramanian',
    image: portrait('KS', '#9a5b24', '#3b2013'),
    publishedAt: '2026-11-18T16:00',
    title: 'Amavasya · Rituals and Remedies',
    preview: 'A simple guide to observing the new moon with tarpanam, charity and a quiet evening.',
    href: '#/content',
  },
  {
    id: 'PUB-203',
    author: 'Lakshmi Narayanan',
    image: portrait('LN', '#2f6d62', '#10302b'),
    publishedAt: '2026-11-16T07:30',
    title: 'Karthigai Deepam · Lighting the Lamp',
    preview: 'Why the lamp is lit at dusk, which oil to use, and a short prayer to recite while lighting it.',
    href: '#/content',
  },
];

export const feedDate = (iso) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
