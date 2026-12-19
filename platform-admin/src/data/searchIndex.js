import { generateUsers } from './mock/usersMock.js';
import { generateAstrologers } from './mock/astrologersMock.js';
import { generateAssistants } from './mock/assistantsMock.js';
import { computeServiceIndex } from './serviceIndex.js';

let cache = null;

function item(type, id, label, detail, path, ref) {
  return { type, id, label, detail, path, ref, search: `${type} ${id} ${label} ${detail}`.toLowerCase() };
}

export function getSearchIndex() {
  if (cache) return cache;
  const users = generateUsers().slice(0, 400).map((u) => item('User', u.id, u.name, u.email, '/people/users', u.id));
  const astrologers = generateAstrologers().slice(0, 250).map((a) => item('Astrologer', a.id, a.name, a.email, '/people/astrologers', a.id));
  const assistants = generateAssistants().slice(0, 120).map((a) => (a.type === 'Admin Assistant' ? item('Platform Assistant', a.id, a.name, a.email, '/access/platform-assistants', a.id) : item('Astrologer Assistant', a.id, a.name, a.email, '/people/assistants', a.id)));
  let serviceIds = [];
  let transactionIds = [];
  let disputeIds = [];
  try {
    const idx = computeServiceIndex();
    serviceIds = [
      ...idx.questions.slice(0, 250).map((q) => item('Service ID', q.id, 'Text Question', `${q.userName} · ${q.astroName}`, '/services/text-questions', q.id)),
      ...idx.appointments.slice(0, 250).map((a) => item('Service ID', a.id, 'Appointment', `${a.userName} · ${a.astroName}`, '/services/appointments', a.id)),
      ...idx.sessions.slice(0, 250).map((s) => item('Service ID', s.id, s.type, `${s.userName} · ${s.astroName}`, s.type === 'Instant Call' ? '/services/instant-call' : '/services/instant-chat', s.id)),
    ];
    disputeIds = (idx.disputes ?? []).slice(0, 250).map((d) => item('Dispute ID', d.id, d.serviceType, `${d.userName} · ${d.status}`, '/services/disputes', d.id));
    const txSeen = new Set();
    const addTx = (id, detail, path, ref) => {
      if (!id || txSeen.has(id)) return;
      txSeen.add(id);
      transactionIds.push(item('Transaction ID', id, 'Transaction', detail, path, ref));
    };
    for (const row of [...idx.questions, ...idx.appointments, ...idx.sessions].slice(0, 500)) {
      for (const pay of row.payIds ?? []) addTx(pay, `${row.id} · ${row.userName}`, '/finance/payment-transactions', pay);
      if (row.refundTx) addTx(row.refundTx, `Refund · ${row.id}`, '/finance/refunds', row.refundTx);
    }
  } catch {
    /* keep search available with people records */
  }

  cache = [...users, ...astrologers, ...assistants, ...serviceIds, ...transactionIds, ...disputeIds];
  return cache;
}

export const SEARCH_GROUPS = ['User', 'Astrologer', 'Astrologer Assistant', 'Platform Assistant', 'Service ID', 'Transaction ID', 'Dispute ID'];

export function searchRecords(query, limitPerGroup = 4) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const index = getSearchIndex();
  const groups = new Map(SEARCH_GROUPS.map((g) => [g, []]));
  for (const row of index) {
    if (!row.search.includes(q)) continue;
    const bucket = groups.get(row.type);
    if (!bucket || bucket.length >= limitPerGroup) continue;
    bucket.push(row);
    if ([...groups.values()].every((g) => g.length >= limitPerGroup)) break;
  }
  return SEARCH_GROUPS.map((type) => ({ type, items: groups.get(type) })).filter((g) => g.items.length);
}
