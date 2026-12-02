// Service Disputes and Technical Complaints — the single set of records used
// by the User Profile (Disputes tab) and, later, the standalone Dispute &
// Complaint Management module (07-dispute-complaint-management.md). Records
// are derived deterministically from the user's services, so both views
// always show the same records.
//
// Approved flow: dispute within 7 days after the answer; the astrologer
// answers once within 3 days, otherwise Admin Review (D-19, AD-41).
// Record statuses use the documented list (§4); their mapping to the Text
// Question flow (PC-11) and refund outcomes (PP-03) are not decided, so no
// refunds are attached to dispute resolutions here.

import { hashString, mulberry32, profileWindow } from './mock/profileMock.js';
import { PRESENTATION_DEMO, presentationClock } from './mock/presentationDemo.js';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const iso = (ms) => new Date(ms).toISOString();

const REASONS = [
  'The answer did not address the timing I asked about.',
  'The answer seems general and does not refer to my birth details.',
  'I asked about my career, but the answer focuses on marriage.',
];

const COMPLAINTS = [
  ['Appointment', 'Appointment', 'The astrologer joined the appointment late and the call disconnected twice.'],
  ['Call', 'Instant Call', 'The call audio was unclear for several minutes during my session.'],
  ['Chat', 'Instant Chat', 'Messages were delayed and the chat kept showing a reconnecting banner.'],
  ['Payment', null, 'The payment was deducted from my bank account but the app showed a failure.'],
  ['Wallet', null, 'My wallet top-up is not reflected in the balance.'],
  ['Login', null, 'I am unable to sign in on my new phone with my registered mobile number.'],
  ['Technical problem', null, 'The app closes when I open the Remedy Tracker.'],
];

const cache = new Map();
if (import.meta.hot) import.meta.hot.dispose(() => cache.clear());
const ADMIN_OWNED = new Set(['Open', 'Under Investigation']);

function withDisputeState(item) {
  const escalatedAt = item.escalatedAt ?? item.timeline?.find((t) => t.text.includes('Admin Review'))?.at ?? null;
  return {
    ...item,
    escalatedAt,
    everEscalated: Boolean(escalatedAt),
    currentlyWithAdmin: ADMIN_OWNED.has(item.status),
  };
}

export const DISPUTE_STATUSES = [
  'Open',
  'Under Investigation',
  'Waiting for User Response',
  'Waiting for Astrologer Response',
  'Resolved',
  'Rejected',
  'Closed',
  'Withdrawn by User',
];

/** { disputes, complaints } for one user. `services` comes from the profile. */
export function getUserDisputes(user, services, now = new Date()) {
  const cacheKey = `${user.id}:${presentationClock(now)}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey);
  const rand = mulberry32(hashString(`${user.id}:disputes`));
  const pick = (list) => list[Math.floor(rand() * list.length)];
  const chance = (p) => rand() < p;
  const between = (a, b) => a + Math.floor(rand() * Math.max(0, b - a));
  const num = user.id.replace(/\D/g, '');
  const activity = profileWindow(user, now);
  const { reg, last, snapshot } = activity;
  const at = activity.at;
  const age = (last - reg) / DAY;
  let n = 0;

  const disputes = [];
  const forceDispute = services.some((s) => s.type === 'Text Question' && s.answeredAt) && age > 30 && hashString(`${user.id}:dispute`) % 6 === 0;
  for (const q of services.filter((s) => s.type === 'Text Question' && s.answeredAt)) {
    if (!chance(0.14) && !(forceDispute && disputes.length === 0)) continue;
    const answeredAt = new Date(q.answeredAt).getTime();
    const raisedAt = answeredAt + between(6 * HOUR, 6 * DAY);
    if (raisedAt > Math.min(last, snapshot)) continue;
    const deadline = raisedAt + 3 * DAY;
    const responded = chance(0.65);
    const timeline = [
      { at: iso(answeredAt), text: `Answer delivered by ${q.astrologer.name}` },
      { at: iso(raisedAt), text: 'Dispute raised by user (within the 7-day window)' },
    ];
    const responses = [];
    const evidence = [{ type: 'Text', label: 'Description', value: pick(REASONS) }];
    if (chance(0.45)) evidence.push({ type: 'Screenshot', label: 'answer-screenshot.png', value: '420 KB' });
    let status;
    let investigation = '';
    let resolution = '';
    const withdrawn = chance(0.08);

    if (withdrawn) {
      const at = Math.min(raisedAt + between(HOUR, 2 * DAY), last);
      timeline.push({ at: iso(at), text: 'Withdrawn by user' });
      status = 'Withdrawn by User';
    } else if (responded) {
      const at = Math.min(raisedAt + between(6 * HOUR, 3 * DAY - HOUR), snapshot);
      responses.push({
        at: iso(at),
        from: `${q.astrologer.name} (Astrologer)`,
        text: 'Thank you for the follow-up. Considering your birth details again, the favourable period begins after the next Jupiter transit; the guidance in my answer applies from then.',
      });
      timeline.push({ at: iso(at), text: 'Dispute answered by astrologer within 3 days' });
      status = at + DAY < snapshot ? 'Closed' : 'Waiting for User Response';
      if (status === 'Closed') {
        resolution = 'Dispute answered by the astrologer. No further dispute can be raised for this question.';
        timeline.push({ at: iso(at + DAY), text: 'Closed after the dispute answer' });
      }
    } else {
      const escalatedAt = deadline;
      if (escalatedAt <= snapshot) timeline.push({ at: iso(escalatedAt), text: 'No astrologer answer within 3 days — moved to Admin Review' });
      if (escalatedAt > snapshot) {
        status = 'Waiting for Astrologer Response';
      } else if (escalatedAt + 4 * DAY > snapshot) {
        status = 'Under Investigation';
        investigation = 'Admin Review in progress: question, answer and birth details are being reviewed.';
      } else {
        const upheld = chance(0.5);
        status = upheld ? 'Resolved' : 'Rejected';
        investigation = 'Admin reviewed the question, the delivered answer and the birth details shared with consent.';
        resolution = upheld
          ? 'The answer did not address the question asked. The astrologer has been asked to follow the question scope.'
          : 'The answer addressed the question asked. No further action required.';
        const at = escalatedAt + between(DAY, 4 * DAY);
        responses.push({ at: iso(at), from: 'AstroConnect Support', text: `Your dispute has been reviewed. ${resolution}` });
        timeline.push({ at: iso(at), text: `Admin Review completed — ${status}` });
      }
    }

    n += 1;
    disputes.push({
      id: `DSP-${num}${String(n).padStart(2, '0')}`,
      kind: 'Service Dispute',
      questionId: q.id,
      astrologer: q.astrologer,
      raisedAt: iso(raisedAt),
      category: 'Text Question answer',
      evidence,
      responses,
      deadline: iso(deadline),
      investigation,
      resolution,
      status,
      timeline: timeline.sort((a, b) => a.at.localeCompare(b.at)),
    });
  }

  if (!disputes.length) {
    const q =
      services.filter((s) => s.type === 'Text Question' && s.answeredAt).sort((a, b) => a.answeredAt.localeCompare(b.answeredAt))[0] ??
      services.find((s) => s.type === 'Text Question');
    if (q) {
      const answerAt = q.answeredAt ? new Date(q.answeredAt).getTime() : at(0.06);
      // Presentation mode keeps the documented windows: raised within 7 days
      // of the answer, Admin Review after the 3-day astrologer window.
      const raisedAt = PRESENTATION_DEMO
        ? Math.min(last, Math.max(reg, answerAt + Math.min(5 * DAY, Math.max(1000, Math.floor(activity.span * 0.06)))))
        : Math.min(last, Math.max(reg, answerAt + Math.max(1000, Math.floor(activity.span * 0.06))));
      const deadline = PRESENTATION_DEMO
        ? Math.min(snapshot, raisedAt + 3 * DAY)
        : Math.min(last, raisedAt + Math.max(1000, Math.floor(activity.span * 0.1)));
      const reviewAt = PRESENTATION_DEMO
        ? Math.min(snapshot, deadline + DAY)
        : Math.min(last, deadline + Math.max(1000, Math.floor(activity.span * 0.08)));
      n += 1;
      disputes.push({
        id: `DSP-${num}${String(n).padStart(2, '0')}`,
        kind: 'Service Dispute',
        questionId: q.id,
        astrologer: q.astrologer,
        raisedAt: iso(raisedAt),
        category: 'Text Question answer',
        evidence: [
          { type: 'Text', label: 'Description', value: pick(REASONS) },
          { type: 'Screenshot', label: 'answer-screenshot.png', value: '420 KB' },
        ],
        responses: [
          {
            at: iso(reviewAt),
            from: 'AstroConnect Support',
            text: 'Admin Review completed. The answer was checked against the question and birth details shared with consent.',
          },
        ],
        deadline: iso(deadline),
        investigation: 'Admin reviewed the question, the delivered answer and the birth details shared with consent.',
        resolution: 'The answer was reviewed again by the astrologer and the user was informed of the clarified guidance.',
        status: 'Resolved',
        timeline: [
          { at: iso(answerAt), text: `Answer delivered by ${q.astrologer.name}` },
          { at: iso(raisedAt), text: 'Dispute raised by user (within the 7-day window)' },
          { at: iso(deadline), text: 'No astrologer answer within the 3-day window — moved to Admin Review' },
          { at: iso(reviewAt), text: 'Admin Review completed — Resolved' },
        ].sort((a, b) => a.at.localeCompare(b.at)),
      });
    }
  }

  const complaints = [];
  const forceComplaint = age > 30 && hashString(`${user.id}:complaint`) % 5 === 0;
  if (age > 5 && (chance(0.22) || forceComplaint)) {
    const count = chance(0.75) ? 1 : 2;
    for (let attempt = 0; attempt < 8 && complaints.length < count; attempt++) {
      const [category, serviceType, description] = pick(COMPLAINTS);
      // A service complaint is about a service that has already taken place.
      const related = serviceType
        ? services.find((s) => s.type === serviceType && s.status === 'Completed' && new Date(s.serviceAt ?? s.createdAt).getTime() + HOUR <= last)
        : null;
      if (serviceType && !related) continue;
      const raisedAt = related
        ? Math.min(new Date(related.serviceAt ?? related.createdAt).getTime() + between(HOUR, DAY), last)
        : activity.span < 2 * DAY
          ? at(0.6)
          : between(reg + DAY, last);
      const evidence = [{ type: 'Text', label: 'Description', value: description }];
      if (chance(0.5)) evidence.push(pick([
        { type: 'Screenshot', label: 'app-screen.png', value: '380 KB' },
        { type: 'Photo', label: 'issue-photo.jpg', value: '1.1 MB' },
        { type: 'PDF', label: 'bank-statement.pdf', value: '220 KB' },
      ]));
      const timeline = [{ at: iso(raisedAt), text: `Technical complaint raised (${category})` }];
      const responses = [];
      let status;
      let investigation = '';
      let resolution = '';
      const replyAt = raisedAt + between(2 * HOUR, DAY);
      if (replyAt > snapshot) {
        status = 'Open';
      } else {
        responses.push({ at: iso(replyAt), from: 'AstroConnect Support', text: 'Thank you for reporting this. Our team is looking into it and will update you here.' });
        timeline.push({ at: iso(replyAt), text: 'Support acknowledged the complaint' });
        investigation = 'Session and device logs reviewed by the technical team.';
        const doneAt = replyAt + between(DAY, 4 * DAY);
        if (doneAt > snapshot) {
          status = 'Under Investigation';
        } else {
          status = chance(0.8) ? 'Resolved' : 'Closed';
          resolution =
            status === 'Resolved'
              ? 'The issue was identified and fixed in the latest app update.'
              : 'No fault was found; guidance was shared with the user.';
          responses.push({ at: iso(doneAt), from: 'AstroConnect Support', text: resolution });
          timeline.push({ at: iso(doneAt), text: `Complaint ${status.toLowerCase()}` });
        }
      }
      n += 1;
      complaints.push({
        id: `TC-${num}${String(n).padStart(2, '0')}`,
        kind: 'Technical Complaint',
        category,
        serviceId: related?.id ?? null,
        raisedAt: iso(raisedAt),
        evidence,
        responses,
        deadline: null,
        investigation,
        resolution,
        status,
        timeline: timeline.sort((a, b) => a.at.localeCompare(b.at)),
      });
    }
  }

  if (!complaints.length) {
    const serviceTypes = { Call: 'Instant Call', Chat: 'Instant Chat', Appointment: 'Appointment' };
    const template =
      COMPLAINTS.find(([, serviceType]) => serviceType && services.some((s) => s.type === (serviceTypes[serviceType] ?? serviceType))) ??
      COMPLAINTS.find(([, serviceType]) => !serviceType);
    if (template) {
      let [category, serviceType, description] = template;
      let mappedType = serviceType ? serviceTypes[serviceType] ?? serviceType : null;
      let raisedAt = at(0.62);
      // A service complaint is about a completed service and is raised after it.
      const timeOfService = (s) => new Date(s.serviceAt ?? s.createdAt).getTime();
      const candidates = mappedType
        ? services.filter((s) => s.type === mappedType && s.status === 'Completed' && timeOfService(s) + HOUR <= last).sort((x, y) => timeOfService(x) - timeOfService(y))
        : [];
      const related = candidates.filter((s) => timeOfService(s) + HOUR <= raisedAt).at(-1) ?? candidates[0] ?? null;
      if (mappedType && !related) {
        [category, serviceType, description] = COMPLAINTS.find(([, type]) => !type);
        mappedType = null;
      }
      if (related) raisedAt = Math.max(raisedAt, Math.min(last, timeOfService(related) + HOUR));
      const replyAt = Math.min(snapshot, Math.max(at(0.72), raisedAt + 2 * HOUR));
      const doneAt = Math.min(snapshot, Math.max(at(0.82), replyAt + DAY));
      // Resolved only when the resolution fits before the snapshot.
      const acknowledged = replyAt > raisedAt;
      const resolved = acknowledged && doneAt > replyAt;
      const ack = 'Thank you for reporting this. Our team is looking into it and will update you here.';
      const fix = 'The issue was identified and fixed in the latest app update.';
      n += 1;
      complaints.push({
        id: `TC-${num}${String(n).padStart(2, '0')}`,
        kind: 'Technical Complaint',
        category,
        serviceId: related?.id ?? null,
        raisedAt: iso(raisedAt),
        evidence: [
          { type: 'Text', label: 'Description', value: description },
          { type: 'Screenshot', label: 'app-screen.png', value: '380 KB' },
        ],
        responses: [
          ...(acknowledged ? [{ at: iso(replyAt), from: 'AstroConnect Support', text: ack }] : []),
          ...(resolved ? [{ at: iso(doneAt), from: 'AstroConnect Support', text: fix }] : []),
        ],
        deadline: null,
        investigation: acknowledged ? 'Session and device logs reviewed by the technical team.' : '',
        resolution: resolved ? fix : '',
        status: resolved ? 'Resolved' : acknowledged ? 'Under Investigation' : 'Open',
        timeline: [
          { at: iso(raisedAt), text: `Technical complaint raised (${category})` },
          ...(acknowledged ? [{ at: iso(replyAt), text: 'Support acknowledged the complaint' }] : []),
          ...(resolved ? [{ at: iso(doneAt), text: 'Complaint resolved' }] : []),
        ].sort((a, b) => a.at.localeCompare(b.at)),
      });
    }
  }

  const result = {
    disputes: disputes.sort((a, b) => b.raisedAt.localeCompare(a.raisedAt)).map(withDisputeState),
    complaints: complaints.sort((a, b) => b.raisedAt.localeCompare(a.raisedAt)).map(withDisputeState),
  };
  cache.set(cacheKey, result);
  return result;
}
