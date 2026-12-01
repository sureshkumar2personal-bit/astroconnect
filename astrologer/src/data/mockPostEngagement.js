// Illustrative sample data only — likes and comments shown on a post's detail page (Benefits & Content → Post details).
// The post records themselves (title, audience, status, views) come from mockStudio.js; this file only adds the
// engagement sample for the published posts. Replace with real API responses later; components keep this shape.
// `at` is sortable (YYYY-MM-DDTHH:MM); `when` is the label shown.
const c = (id, name, at, when, text) => ({ id, name, at, when, text, initials: name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase() });

const NAMES = ['Divya S.', 'Arjun V.', 'Nila V.', 'Rahul K.', 'Kavya M.', 'Meera P.', 'Arun R.', 'Priya R.'];
const TEXTS = ['Lit the lamp at the entrance tonight. Thank you for the reminder.', 'Happy Karthigai Deepam to you and your family.', 'Such a calming message, shared it with my parents.', 'Which oil is best for the lamp?', 'We lit 27 lamps this year, as every year.', 'Thank you, Amma. This brought peace to our home.', 'Can the lamp be kept lit through the night?', 'Beautiful. Please keep posting such guidance.'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Sample comment thread (the first three are written out; the rest follow in a fixed pattern). */
const thread = (id, start, extra, total) => {
  const out = extra.slice();
  for (let i = out.length; i < total; i++) {
    const d = new Date(Date.UTC(2026, 10, 18, 19, 0) + (i - extra.length) * 5 * 36e5); // 5-hour steps after the first replies
    const hh = d.getUTCHours(), mm = String(d.getUTCMinutes()).padStart(2, '0'), ap = hh >= 12 ? 'PM' : 'AM';
    out.push(c(`${id}${i}`, NAMES[i % NAMES.length], d.toISOString().slice(0, 16), `${d.getUTCDate()} ${MON[d.getUTCMonth()]}, ${hh % 12 || 12}:${mm} ${ap}`, TEXTS[i % TEXTS.length]));
  }
  return out;
};

export const ENGAGEMENT = {
  'PST-120': { likes: 186, comments: thread('k', 0, [
    c('k0', 'Meena K.', '2026-11-18T08:12', '18 Nov, 8:12 AM', 'Thank you, Amma. Lighting the lamp at home tonight.'),
    c('k1', 'Karthik I.', '2026-11-18T09:40', '18 Nov, 9:40 AM', 'Beautiful message. Happy Karthigai Deepam to you.'),
    c('k2', 'Lavanya M.', '2026-11-18T18:05', '18 Nov, 6:05 PM', 'Should we light the lamp before or after sunset?'),
  ], 24) },
  'PST-119': { likes: 41, comments: [
    c('d0', 'Nila V.', '2026-11-20T07:10', '20 Nov, 7:10 AM', 'Clear and helpful, thank you.'),
    c('d1', 'Rahul K.', '2026-11-20T08:30', '20 Nov, 8:30 AM', 'My Rasi guidance matched the day well.'),
    c('d2', 'Meera P.', '2026-11-20T12:05', '20 Nov, 12:05 PM', 'Please keep posting these daily.'),
    c('d3', 'Arun R.', '2026-11-20T19:20', '20 Nov, 7:20 PM', 'Very useful.'),
  ] },
  p1: { likes: 92, comments: [
    c('p1a', 'Meena K.', '2026-11-27T07:02', '27 Nov, 7:02 AM', 'Thank you for the clear guidance today.'),
    c('p1b', 'Karthik I.', '2026-11-27T08:15', '27 Nov, 8:15 AM', 'My Rasi reading matched my morning exactly.'),
    c('p1c', 'Lavanya M.', '2026-11-27T09:40', '27 Nov, 9:40 AM', 'Will the evening advice apply to Kadagam too?'),
    c('p1d', 'Ravi S.', '2026-11-27T18:05', '27 Nov, 6:05 PM', 'Very helpful, please keep posting these.'),
  ] },
  p4: { likes: 186, comments: [
    c('p4a', 'Meena K.', '2026-11-24T19:12', '24 Nov, 7:12 PM', 'Thank you, Amma. Lighting the lamp at home tonight.'),
    c('p4b', 'Karthik I.', '2026-11-24T20:40', '24 Nov, 8:40 PM', 'Beautiful message. A simple practice worth keeping.'),
    c('p4c', 'Lavanya M.', '2026-11-25T06:05', '25 Nov, 6:05 AM', 'Should we light the lamp before or after sunset?'),
    c('p4d', 'Divya S.', '2026-11-25T08:30', '25 Nov, 8:30 AM', 'Started this with my family. We feel calmer in the evenings.'),
    c('p4e', 'Arjun V.', '2026-11-26T18:20', '26 Nov, 6:20 PM', 'Which oil is best for the lamp?'),
  ] },
  p7: { likes: 134, comments: [
    c('p7a', 'Nila V.', '2026-11-20T20:10', '20 Nov, 8:10 PM', 'This answered my question about timing. Thank you.'),
    c('p7b', 'Rahul K.', '2026-11-21T07:25', '21 Nov, 7:25 AM', 'Could you also explain how Venus is read for this?'),
    c('p7c', 'Meera P.', '2026-11-21T10:00', '21 Nov, 10:00 AM', 'Helpful and easy to follow.'),
    c('p7d', 'Arun R.', '2026-11-22T09:15', '22 Nov, 9:15 AM', 'Please write a follow-up post on this.'),
  ] },
  p8: { likes: 240, comments: [
    c('p8a', 'Kavya M.', '2026-11-18T06:10', '18 Nov, 6:10 AM', 'Started my morning with this prayer. Thank you.'),
    c('p8b', 'Meena K.', '2026-11-18T07:00', '18 Nov, 7:00 AM', 'Simple and calming. Sharing it with my parents.'),
    c('p8c', 'Karthik I.', '2026-11-18T09:40', '18 Nov, 9:40 AM', 'Does facing east matter if we pray indoors?'),
    c('p8d', 'Lavanya M.', '2026-11-19T06:05', '19 Nov, 6:05 AM', 'Day two of this routine. Feeling more focused.'),
    c('p8e', 'Divya S.', '2026-11-19T08:30', '19 Nov, 8:30 AM', 'Lovely start to the day.'),
  ] },
};
export const engagementOf = (id) => ENGAGEMENT[id] || { likes: 0, comments: [] };
