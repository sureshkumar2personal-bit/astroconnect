import { useCallback, useMemo, useRef, useState } from 'react';
import * as mock from '@/data/mockTextQuestions.js';
import { EMPTY_FILTERS, MAX_CHARS, MAX_FILES, QUOTA_MSG, TODAY, allocated, buildQuestion, campaignName, effectiveQuota, fmtDateTime, validSlots } from '@/lib/textQuestions.js';

// Client-side state for Text-Based Questions + Subscription Questions (prototype; no backend).
// Owned by App so drafts and changes survive moving between Home, My Work and the other pages.
// Contract read by other pages: `questions` (id, uid, name, status, recv, cat, remedy,
// disputeRemedy, answeredAt …) and `campaigns` ({ id, name, gDisc, pDisc, pg, pp, gSold, pSold … }).
// Count helpers for Home: receivedToday / answeredToday / pendingToday / critical / openDisputes
// in src/lib/textQuestions.js.
const clone = (o) => JSON.parse(JSON.stringify(o));
// The monthly quota is capped at 1,000 per astrologer (AD-24); a seed or reduced value can only be lower.
const QUOTA = effectiveQuota(mock.quotaSeed.quota);
const slotsOk = (camps, o) => validSlots(o.gSlots) && validSlots(o.pSlots) && camps.every((c) => validSlots(+c.gSlots || 0) && validSlots(+c.pSlots || 0));

export default function useTextQuestions() {
  const [questions, setQuestions] = useState(() => mock.questions.map(buildQuestion));
  const [campaigns, setCampaigns] = useState(() => clone(mock.campaigns));
  const [open, setOpenState] = useState(() => clone(mock.openSeed));
  const [templates, setTemplates] = useState(mock.templates);
  // List view state (reference S.tq: tab, prio, f) and History state (hist, hq, month).
  const [view, setView] = useState({ tab: 'received', prio: '', f: EMPTY_FILTERS });
  const [history, setHistoryState] = useState({ month: '2026-11', status: 'all', q: '' });

  // Latest committed allocation state. Every allocation change is checked against it and applied in one step, so
  // quick back-to-back changes can never push the combined total past the quota (this layer stands in for the server).
  const campsRef = useRef(campaigns);
  const openRef = useRef(open);
  /** Apply a change to campaigns and/or Open Questions unless it would push the allocation above the quota. */
  const mutate = useCallback((campFn, openFn) => {
    const nc = campFn ? campFn(campsRef.current) : campsRef.current;
    const no = openFn ? openFn(openRef.current) : openRef.current;
    if (!slotsOk(nc, no)) return { ok: false, error: 'Slots must be whole numbers, zero or more.' };
    const next = allocated(nc, no);
    if (next > QUOTA && next > allocated(campsRef.current, openRef.current)) return { ok: false, error: QUOTA_MSG }; // reductions always pass
    campsRef.current = nc; openRef.current = no;
    setCampaigns(nc); setOpenState(no);
    return { ok: true };
  }, []);
  const update = useCallback((id, patch) => {
    setQuestions((list) => list.map((q) => (q.id === id ? { ...q, ...(typeof patch === 'function' ? patch(q) : patch) } : q)));
  }, []);
  const updateCamp = useCallback((id, patch) => {
    return mutate((list) => list.map((c) => (c.id === id ? { ...c, ...(typeof patch === 'function' ? patch(c) : patch) } : c)));
  }, [mutate]);

  const { target, answeredMonth, goal } = mock.quotaSeed;
  const quota = QUOTA;
  const alloc = useMemo(() => allocated(campaigns, open), [campaigns, open]);

  const actions = useMemo(
    () => ({
      // ---- list view ----
      setTab: (tab) => setView((v) => ({ ...v, tab })),
      setPrio: (prio) => setView((v) => ({ ...v, prio })),
      setFilters: (f) => setView((v) => ({ ...v, f })),
      setSearch: (text) => setView((v) => ({ ...v, f: { ...v.f, q: text } })),
      resetFilters: () => setView((v) => ({ ...v, f: EMPTY_FILTERS, prio: '' })),
      setHistory: (patch) => setHistoryState((h) => ({ ...h, ...patch })),

      // ---- questions ----
      /** Opening a New question moves it to Pending (AD-51). */
      openQuestion: (id) =>
        update(id, (q) => (q.status === 'New'
          ? { status: 'Pending', events: [...q.events, ['Opened by astrologer (status Pending)', fmtDateTime(TODAY), 'done']] }
          : {})),
      setDraft: (id, draft) => update(id, { draft: draft.slice(0, MAX_CHARS) }),
      setRemedy: (id, remedy) => update(id, { remedy }),
      /** file: { name, size }. The editor validates type/size first; the limit is enforced here too (AD-45). */
      addAttachment: (id, file) => update(id, (q) => (q.att.length >= MAX_FILES ? {} : { att: [...q.att, file] })),
      removeAttachment: (id, i) => update(id, (q) => ({ att: q.att.filter((_, j) => j !== i) })),
      addLink: (id, url) => update(id, (q) => ({ links: [...q.links, url] })),
      requestCorrection: (id) =>
        update(id, (q) => ({ status: 'Correction Requested', events: [...q.events, ['Correction Requested', fmtDateTime(TODAY), 'accent']] })),
      submitAnswer: (id, text) =>
        update(id, { answer: text.trim(), answeredAt: TODAY.toISOString(), status: 'Completed', draft: '' }),
      submitDispute: (id, text, remedy) =>
        update(id, { disputeAnswer: text, disputeRemedy: remedy, disputeAnsweredAt: TODAY.toISOString(), status: 'Dispute Answered' }),

      // ---- campaigns (AD-25 – AD-27, AD-31, AD-57, AD-58) ----
      /** values: full campaign object; a missing id creates a new campaign. Returns { ok, id, error }. */
      saveCampaign: (values) => {
        if (values.id) return { ...updateCamp(values.id, values), id: values.id };
        const id = `c${Date.now()}`;
        const r = mutate((list) => [...list, { ...values, id, gSold: 0, pSold: 0, status: values.status === 'Draft' ? 'Draft' : 'Active' }]);
        return { ...r, id };
      },
      setSlots: (id, g, p) => updateCamp(id, (c) => ({ ...(c.G ? { gSlots: g } : {}), ...(c.P ? { pSlots: p } : {}) })),
      /** Move n unsold slots from campaign `id` type fk ('G'|'P') to `tid` ('open' or a campaign id) type tk. */
      reallocate: (id, fk, tid, tk, n) => {
        const fromKey = fk === 'G' ? 'gSlots' : 'pSlots';
        const toKey = tk === 'G' ? 'gSlots' : 'pSlots';
        return mutate((list) => list.map((c) => {
          let next = c;
          if (c.id === id) next = { ...next, [fromKey]: next[fromKey] - n };
          if (c.id === tid) next = { ...next, [toKey]: next[toKey] + n, [tk]: true };
          return next;
        }), tid === 'open' ? (o) => ({ ...o, [toKey]: o[toKey] + n }) : null);
      },
      extendCampaign: (id, end) => updateCamp(id, { end }),
      /** Cancel: unsold allocation returns to the quota (slots = sold); purchased unused slots refunded (AD-31). */
      cancelCampaign: (id) => updateCamp(id, (c) => ({ status: 'Cancelled', gSlots: c.gSold, pSlots: c.pSold })),
      deleteCampaign: (id) => updateCamp(id, { status: 'Deleted' }),
      setOpen: (patch) => mutate(null, (o) => ({ ...o, ...patch })),

      // ---- templates (AD-38) ----
      saveTemplate: (id, name, text) =>
        setTemplates((list) => (id ? list.map((t) => (t.id === id ? { ...t, name, text } : t)) : [...list, { id: `t${Date.now()}`, name, text }])),
      deleteTemplate: (id) => setTemplates((list) => list.filter((t) => t.id !== id)),
    }),
    [update, updateCamp, mutate]
  );

  return {
    questions, campaigns, open, templates, history,
    tab: view.tab, prio: view.prio, filters: view.f,
    quota, target, answeredMonth, goal, alloc, free: quota - alloc,
    byId: (id) => questions.find((q) => q.id === id),
    campaign: (id) => campaigns.find((c) => c.id === id),
    campaignName: (id) => campaignName(campaigns, id),
    ...actions,
  };
}
