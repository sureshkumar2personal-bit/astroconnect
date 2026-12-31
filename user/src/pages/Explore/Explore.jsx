import React, { useMemo, useState } from "react";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import AstroRibbons from "../../components/AstroRibbons/AstroRibbons";
import SaveAstroButton from "../../components/SaveAstroButton/SaveAstroButton";
import { IC } from "./exploreIcons";
import ExploreSearch from "./ExploreSearch";
import { useInstant } from "../Instant/InstantContext";
import { rateOf, offersService } from "../../data/instantRates";
import { OFFERS } from "../Perks/perksData";
import BackButton from "../../components/BackButton/BackButton";

// Tailwind classes used in more than one place. XP_PAGE is also the page style of the Instant Call & Chat list.
export const XP_PAGE = "page max-w-[1200px] gap-[36px] [&_h1]:m-0 [&_h1]:font-heading [&_h1]:lining-nums [&_h2]:m-0 [&_h2]:font-heading [&_h2]:lining-nums [&_h3]:m-0 [&_h3]:font-heading [&_h3]:lining-nums";
const SMALL = "text-[14px] text-subtle";
const LINE = "text-[13.5px] text-muted";
const TAG = "box-border max-w-[62%] flex-none truncate rounded-[999px] border border-solid px-[10px] py-[2px] text-[12.5px] last:min-w-[36px] last:flex-[0_1_auto] ";
const TAG_HIT = "border-[#5a3cc0] bg-[#5a3cc0] font-semibold text-white", TAG_OWN = "border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))] text-em";
// One service on a card: small icon, name and price, no button box.
const SVC = "flex min-h-[36px] min-w-0 cursor-pointer items-center gap-[5px] rounded-[8px] border-0 bg-transparent p-0 text-left [font:inherit] disabled:cursor-not-allowed disabled:opacity-50 to-640:min-h-[44px] [&:hover:not(:disabled)]:text-acc ";
const SVC_ICON = {
  text: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z",
  appt: "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM16 2v4M8 2v4M3 10h18M9 16l2 2 4-4",
  call: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",
  chat: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8z",
};
const OPT = "inline-flex min-h-[36px] items-center gap-[6px] rounded-[999px] border border-solid px-[12px] py-0 text-[14px] [&_span]:text-[12px] ";
const OPT_ON = "border-acc2 bg-[#5a3cc0] text-white [&_span]:text-[rgba(255,255,255,.8)]", OPT_OFF = "border-[rgba(var(--ln),.3)] bg-[color-mix(in_srgb,rgb(var(--gl))_10%,var(--glass-base))] text-em [&_span]:text-subtle";

function Icon({ d, size = 16, fill }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
  );
}

const CATS = [
  ["Vedic Astrology", "spec", "sun"], ["Marriage", "topic", "rings"], ["Career", "topic", "briefcase"], ["Finance", "topic", "coin"], ["Health", "topic", "health"],
  ["Vastu", "spec", "house"], ["Numerology", "spec", "hash"], ["Palmistry", "spec", "hand"], ["Prashna", "spec", "question"], ["Lal Kitab", "spec", "book"],
  ["Family", "topic", "users"], ["Relationships", "topic", "heart"], ["Horoscope", "topic", "moon"], ["Education", "topic", "cap"], ["Kundli Matching", "topic", "kundli"],
];
const EXTRA = [["KP Astrology", "spec", "target"], ["Tarot Reading", "spec", "cards"], ["Nadi Astrology", "spec", "leaf"], ["Gemstones", "topic", "gem"], ["Muhurtham", "topic", "calendar"]];
const KW = {
  Health: "health wellbeing wellness", Marriage: "marriage wedding matchmaking", Career: "career job work promotion business", Finance: "finance money wealth investment",
  Family: "family children parents", Education: "education studies exams", Relationships: "relationships love partner", "Home & Office": "home office property",
  Horoscope: "horoscope birth chart jathagam", "Kundli Matching": "kundli matching porutham compatibility", Muhurtham: "muhurtham muhurat auspicious dates", Gemstones: "gemstones remedies",
};
export const GROUPS = [
  { key: "avail", title: "Availability", opts: ["Online", "Offline"] },
  { key: "spec", title: "Specialization", opts: ["Vedic Astrology", "KP Astrology", "Numerology", "Vastu", "Palmistry", "Prashna", "Lal Kitab", "Tarot Reading", "Nadi Astrology"] },
  { key: "topic", title: "Expertise and topics", opts: ["Marriage", "Career", "Finance", "Family", "Health", "Education", "Relationships", "Home & Office", "Horoscope", "Kundli Matching", "Muhurtham", "Gemstones"] },
  { key: "lang", title: "Language", opts: ["Tamil", "English", "Hindi", "Malayalam", "Telugu", "Kannada", "Marathi", "Bengali", "Gujarati"] },
  { key: "exp", title: "Experience", opts: ["0–5 years", "5–10 years", "10–15 years", "15+ years"] },
  { key: "rating", title: "Rating", opts: ["4.0+", "4.5+", "4.8+"], single: true },
  { key: "rel", title: "Relationship", opts: ["Following", "Subscribed", "Not following"] },
];
// Sort & Filter in the Explore search window. Instant Call & Chat keeps its own Filters panel with GROUPS.
const SORTS = ["Recommended", "Highest rated", "Most experienced", "Price: low to high", "Price: high to low"];
const byKey = (k, title) => ({ ...GROUPS.find((g) => g.key === k), title });
const X_GROUPS = [{ key: "sort", title: "Sort by", opts: SORTS }, byKey("spec", "Skill"), byKey("topic", "Topic"), byKey("lang", "Language"),
  { key: "offer", title: "Offer", opts: ["Active", "Not active"] }, byKey("exp", "Experience"), byKey("rating", "Rating"), byKey("avail", "Availability"), byKey("rel", "Following")];
const CHIP = { Active: "Offer active", "Not active": "No offer" };
const hasOffer = (a) => OFFERS.some((o) => o.by === a.id);
const priceOf = (a) => Math.min(...["call", "chat"].filter((k) => offersService(a.id, k)).map((k) => rateOf(a.id, k))); // the lower of the prices on the card
export const EMPTY_F = () => ({ avail: [], spec: [], topic: [], lang: [], exp: [], rating: [], rel: [], offer: [] });
const STOP = ["and", "&", "the", "of", "for", "in", "astrologer", "astrologers"];

const expOk = (y, o) => (o === "0–5 years" ? y < 5 : o === "5–10 years" ? y >= 5 && y < 10 : o === "10–15 years" ? y >= 10 && y < 15 : y >= 15);
export function matchF(a, f) {
  if (f.avail.length && f.avail.indexOf(a.online ? "Online" : "Offline") < 0) return false;
  if (f.spec.length && f.spec.indexOf(a.specLabel) < 0) return false;
  if (f.topic.length && !f.topic.some((t) => a.topics.indexOf(t) > -1)) return false;
  if (f.lang.length && !f.lang.some((l) => a.langList.indexOf(l) > -1)) return false;
  if (f.offer.length && f.offer.indexOf(hasOffer(a) ? "Active" : "Not active") < 0) return false;
  if (f.exp.length && !f.exp.some((o) => expOk(a.yearsN, o))) return false;
  if (f.rating.length && Number(a.ratingAvg) < parseFloat(f.rating[0])) return false;
  if (f.rel.length && !f.rel.some((r) => (r === "Following" ? a.fol || a.sub : r === "Subscribed" ? a.sub : !a.fol && !a.sub))) return false;
  return true;
}
export const nSel = (f) => Object.keys(f).reduce((n, k) => n + f[k].length, 0);

// The chosen category and filters come first on the card (hits), then the astrologer's own tags without repeating them ("Vedic" after "Vedic Astrology"). At most 3.
const wordsOf = (t) => t.toLowerCase().split(/[^a-z]+/).filter(Boolean);
function cardTags(a, hits) {
  const own = a.expertise.filter((t) => !hits.some((h) => wordsOf(t).every((w) => wordsOf(h).includes(w))));
  return hits.map((t) => [t, true]).concat(own.map((t) => [t, false])).slice(0, 3);
}

export function ExCard({ a, hits = [] }) {
  // Call and Chat use the same flow as Home: consultation details -> request -> Booking & Payment.
  const inst = useInstant();
  const tags = cardTags(a, hits);
  // All four services with their prices ("+": from). Call and Chat are greyed out when the astrologer is busy (no new request, D-44) or offline; Text and Appt still work then.
  const plan = (k, name, full, { from, go }) => ({ k, name, full, note: from ? "₹" + from + "+" : "–", say: from ? "from ₹" + from : "not available", go: from ? go : null });
  const now = (k, name, full) => {
    const takes = offersService(a.id, k), price = "₹" + rateOf(a.id, k) + "/min", ready = takes && a.avail === "Online";
    return { k, name, full, note: !takes ? "–" : ready ? price : a.avail, say: !takes ? "not available" : ready ? price : price + ", " + a.avail.toLowerCase(), go: ready ? () => inst.begin(a, k) : null };
  };
  const services = [plan("text", "Text", "Ask a text question to ", a.text), plan("appt", "Appt", "Book an appointment with ", a.appt), now("call", "Call", "Call "), now("chat", "Chat", "Chat with ")];
  return (
    <article className="card relative flex min-w-0 flex-col gap-[10px] p-[16px]" aria-label={a.name}>
      <AstroRibbons tier={a.sub ? a.planText.split(" ")[0] : ""} following={a.fol} />
      <div className="flex items-start gap-[12px] [&_.sa-bm]:mr-[-6px] [&_.sa-bm]:mb-[-8px] [&_.sa-bm]:self-end">
        <button className="flex min-w-0 flex-1 cursor-pointer items-start gap-[12px] border-0 bg-transparent p-0 text-left text-inherit [font:inherit]" onClick={a.open} aria-label={"Open " + a.name + " profile, " + a.avail}>
          <span className="block flex-none"><AstroAvatar id={a.id} size={60} name={a.name} status={a.avail} /></span>
          <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
            <span className="flex min-w-0 items-center gap-[8px]"><h3 className="min-w-0 truncate text-[19px]/[normal] font-semibold" title={a.name}>{a.name}</h3>{a.isNew ? <i className="box-border grid h-[20px] w-[20px] flex-none place-items-center rounded-[50%] border border-solid border-transparent bg-[color-mix(in_srgb,rgb(var(--gd))_20%,var(--glass-base))] p-0 font-text text-[11px]/[1] font-bold text-gold not-italic" role="img" aria-label="New astrologer" title="New astrologer">N</i> : null}</span>
            <span className={LINE}>{a.specLabel}</span>
            <span className="my-[2px] flex gap-x-[6px] gap-y-[4px] overflow-hidden">{tags.map(([t, hit]) => (<span key={t} title={t} className={TAG + (hit ? TAG_HIT : TAG_OWN)}>{t}</span>))}</span>
            <span className={LINE}>{a.langList.join(", ")}</span>
            <span className={LINE}>{a.yearsN + " yrs exp"}</span>
            <span className="flex flex-wrap gap-[12px] text-[13px] text-muted [&_b]:inline-flex [&_b]:items-center [&_b]:gap-[3px] [&_b]:text-ink [&_svg]:text-gold"><span><b><Icon d={IC.star} size={14} fill />{a.ratingAvg}</b>{" (" + a.ratingN + ")"}</span><span>{a.followers.replace(" Followers", " followers")}</span></span>
          </span>
        </button>
        <SaveAstroButton id={a.id} name={a.name} />
      </div>
      <div className="mt-auto grid grid-cols-4 gap-x-[4px] border-t border-t-[rgba(var(--ln),.18)] pt-[8px]">
        {services.map((v) => (
          <button key={v.k} type="button" className={SVC + (v.go ? "text-ink [&_svg]:text-acc" : "text-muted")} disabled={!v.go} onClick={v.go || undefined} aria-label={v.full + a.name + ", " + v.say}>
            <svg className="h-[16px] w-[16px] flex-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={SVC_ICON[v.k]} /></svg>
            <span className="flex min-w-0 flex-col text-[12.5px]/[1.2] font-semibold">{v.name}<small className="text-[11px]/[1.2] font-medium whitespace-nowrap text-muted">{v.note}</small></span>
          </button>
        ))}
      </div>
    </article>
  );
}

function Block({ id, title, count, onFind, children, empty, loadMore, shown }) {
  return (
    <section className="scroll-mt-[100px]" id={id} aria-label={title}>
      <div className="mb-[14px] flex flex-wrap items-end justify-between gap-x-[20px] gap-y-[12px]">
        <div className="flex flex-wrap items-center gap-[12px]"><div className="flex min-w-0 items-center gap-[12px]"><h1 className="text-[30px] font-semibold to-480:text-[25px]">{title}</h1><button type="button" className="ml-[4px] grid h-[44px] w-[44px] flex-none cursor-pointer place-items-center rounded-[50%] border-0 bg-transparent bg-[linear-gradient(90deg,var(--cta1),var(--cta2))] p-0 text-(--ctaink) shadow-[0_4px_12px_rgba(20,10,60,.28)] [transition:filter_.2s,transform_.15s] focus-visible:outline-offset-[3px] active:[transform:scale(.95)] [&:hover]:brightness-[1.12] [&_svg]:h-[21px] [&_svg]:w-[21px]" onClick={onFind} title="Search" aria-label="Search astrologers" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d={IC.search} /></svg></button></div>{count ? <span className={SMALL}>{count}</span> : null}</div>
      </div>
      {empty ? <div className="card flex flex-col items-center gap-[8px] px-[20px] py-[28px] text-center"><p className="m-0 font-heading text-[22px]/[normal] font-semibold text-ink normal-nums">{empty[0]}</p><p className="m-0 text-muted">{empty[1]}</p>{empty[2]}</div> : children}
      {loadMore}
      {shown ? <p className={SMALL + " mx-0 mt-[14px] mb-0 text-center"}>{shown}</p> : null}
    </section>
  );
}

export function FiltersDrawer({ cards, draft, setDraft, onClose, onApply, groups = GROUPS }) {
  const total = cards.filter((a) => matchF(a, draft)).length;
  const toggle = (g, o) => {
    setDraft((d) => {
      const cur = d[g.key];
      const next = g.single ? (cur[0] === o ? [] : [o]) : cur.indexOf(o) > -1 ? cur.filter((x) => x !== o) : cur.concat(o);
      return { ...d, [g.key]: next };
    });
  };
  return (
    <>
      <button className="fixed inset-0 z-40 border-0 bg-[rgba(8,5,26,.6)]" tabIndex={-1} aria-label="Close filters" onClick={onClose} />
      <aside className="fixed top-0 right-0 bottom-0 z-41 flex w-[min(440px,100%)] flex-col border-l border-l-[rgba(var(--ln),.3)] bg-(--surf) text-ink shadow-[-20px_0_50px_rgba(0,0,0,.35)]" role="dialog" aria-modal="true" aria-label="Filters">
        <div className="flex items-start justify-between gap-[12px] px-[22px] pt-[20px] pb-[12px]">
          <div><h2 className="text-[28px] font-semibold">Filters</h2><p className={SMALL + " mx-0 mt-[2px] mb-0"}>{nSel(draft) ? nSel(draft) + " selected" : "No filters selected"}</p></div>
          <button className="ico" onClick={onClose} aria-label="Close filters"><Icon d={IC.close} /></button>
        </div>
        <div className="flex flex-1 flex-col gap-[20px] overflow-y-auto px-[22px] pt-0 pb-[16px]">
          {groups.map((g) => (
            <div key={g.key} role="group" aria-label={g.title}>
              <div className="mb-[8px] flex items-baseline justify-between"><h3 className="text-[20px] font-semibold">{g.title}</h3>{draft[g.key].length ? <span className="text-[13px] text-acc">{g.single ? draft[g.key][0] : draft[g.key].length + " selected"}</span> : null}</div>
              <div className="flex flex-wrap gap-[8px]">
                {g.opts.map((o) => {
                  const on = draft[g.key].indexOf(o) > -1;
                  const count = cards.filter((a) => matchF(a, { ...EMPTY_F(), [g.key]: [o] })).length;
                  return (
                    <button key={o} className={OPT + (on ? OPT_ON : OPT_OFF)} aria-pressed={on} onClick={() => toggle(g, o)}>
                      {on ? <Icon d={IC.check} size={13} /> : null}{o}<span>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="flex justify-between gap-[10px] border-t border-t-[rgba(var(--ln),.2)] px-[22px] py-[14px]">
          <button className="btn-g" onClick={() => setDraft(EMPTY_F())}>Clear all</button>
          <button className="btn-p" onClick={onApply}>{"Show " + total + " astrologer" + (total === 1 ? "" : "s")}</button>
        </div>
      </aside>
    </>
  );
}

function Explore() {
  const app = useApp();
  const q = app.q || "";
  const cards = app.exCards;
  const [cat, setCat] = useState(null);
  const [filters, setFilters] = useState(EMPTY_F());
  const [sort, setSort] = useState(SORTS[0]);
  const [find, setFind] = useState(false); // the search window
  const [more, setMore] = useState(0);

  const catObj = cat ? CATS.concat(EXTRA).find((c) => c[0] === cat) : null;
  const words = q.toLowerCase().split(/\s+/).filter((x) => x && STOP.indexOf(x) < 0);
  const hay = (a) => [a.name, a.spec, a.specLabel].concat(a.topics, a.langList, a.topics.map((t) => KW[t] || "")).join(" ").toLowerCase();
  const matchQ = (a) => words.every((x) => hay(a).indexOf(x) > -1);
  const matchCat = (a) => !catObj || (catObj[1] === "spec" ? a.specLabel === catObj[0] : a.topics.indexOf(catObj[0]) > -1);
  const active = !!(q.trim() || catObj || nSel(filters));
  // Recommended: subscribed, then followed, then the rest. The highest rating first when two are equal.
  const sorted = (list) => {
    const rank = (a) => (a.sub ? 2 : a.fol ? 1 : 0);
    const by = { [SORTS[0]]: (x, y) => rank(y) - rank(x), [SORTS[2]]: (x, y) => y.yearsN - x.yearsN, [SORTS[3]]: (x, y) => priceOf(x) - priceOf(y), [SORTS[4]]: (x, y) => priceOf(y) - priceOf(x) }[sort];
    return list.slice().sort((x, y) => (by ? by(x, y) : 0) || Number(y.ratingAvg) - Number(x.ratingAvg));
  };
  const results = useMemo(() => sorted(cards.filter((a) => matchQ(a) && matchCat(a) && matchF(a, filters))), [cards, q, cat, filters, sort]); // eslint-disable-line
  const base = 6, lim = base * (1 + more);

  // What this astrologer matched: the category, then the specialization and topics chosen in Filters.
  const hitsOf = (a) => [...new Set([].concat(catObj ? catObj[0] : [], filters.spec.filter((x) => x === a.specLabel), filters.topic.filter((x) => a.topics.indexOf(x) > -1)))];
  const grid = (list) => (<div className="grid grid-cols-3 gap-[16px] to-1024:grid-cols-2 to-640:grid-cols-1">{list.map((a) => (<ExCard key={a.id} a={a} hits={hitsOf(a)} />))}</div>);

  const chips = [];
  if (q.trim()) chips.push(["q", "Search: " + q.trim(), () => app.onQ({ target: { value: "" } })]);
  if (catObj) chips.push(["cat", catObj[0], () => setCat(null)]);
  if (sort !== SORTS[0]) chips.push(["sort", "Sort: " + sort, () => setSort(SORTS[0])]);
  X_GROUPS.slice(1).forEach((g) => filters[g.key].forEach((o) => chips.push([g.key + o, CHIP[o] || o, () => setFilters({ ...filters, [g.key]: filters[g.key].filter((x) => x !== o) })])));
  const clearAll = () => { app.onQ({ target: { value: "" } }); setCat(null); setFilters(EMPTY_F()); setSort(SORTS[0]); setMore(0); };
  const chipRow = chips.length ? (
    <div className="mb-[14px] flex flex-wrap gap-[8px]">
      {chips.map((c) => (<button key={c[0]} className="inline-flex min-h-[34px] items-center gap-[6px] rounded-[999px] border border-solid border-[rgba(var(--ln),.3)] bg-[color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] px-[12px] py-[4px] text-[14px] text-em" onClick={c[2]} aria-label={"Remove " + c[1]}>{c[1]}<Icon d={IC.close} size={12} /></button>))}
      <button className="border-0 bg-transparent text-[14px] font-semibold text-acc underline" onClick={clearAll}>Clear all</button>
    </div>
  ) : null;
  const loadMore = (list) => (list.length > lim ? (
    <div className="mt-[18px] flex flex-col items-center gap-[10px]"><p className={SMALL + " m-0 text-center"}>{"Showing " + lim + " of " + list.length + " astrologers"}</p><button className="btn-g" onClick={() => setMore(more + 1)}>Load more astrologers</button></div>
  ) : null);
  // Suggestions in the search window. Languages nobody speaks are left out.
  const langs = GROUPS.find((g) => g.key === "lang").opts.filter((l) => cards.some((a) => a.langList.indexOf(l) > -1));
  const items = CATS.concat(EXTRA).map((c) => ({ kind: "Category", label: c[0], icon: c[2], words: KW[c[0]] }))
    .concat(langs.map((l) => ({ kind: "Language", label: l, icon: "globe" })), cards.map((a) => ({ kind: "Astrologer", label: a.name, icon: "user", open: a.open })));
  const setText = (v) => app.onQ({ target: { value: v } });
  const groups = X_GROUPS.map((g) => (g.key === "lang" ? { ...g, opts: langs } : g));
  // Search, Apply and a chosen suggestion close the window, then show the list from its heading. d: the sort order and filters chosen in the window.
  const apply = (text, c, d) => {
    const f = { ...d.f };
    groups.forEach((g) => { if (f[g.key] && !g.single && f[g.key].length === g.opts.length) f[g.key] = []; }); // everything ticked is the same as nothing ticked
    setText(text); setCat(c); setFilters(f); setSort(d.sort); setMore(0); setFind(false);
    setTimeout(() => { const el = document.getElementById("results") || document.getElementById("all"); if (el) el.scrollIntoView({ block: "start" }); }, 0);
  };
  const search = (text, d) => (cat && text === cat ? apply("", cat, d) : apply(text, null, d));
  const choose = (x, d) => {
    if (x.kind === "Category") apply("", x.label, d);
    else if (x.kind === "Language") apply("", null, { ...d, f: { ...d.f, lang: [x.label] } });
    else { setFind(false); x.open(); }
  };

  return (
    <div className={XP_PAGE}>
      <BackButton fallback="/" />
      {active ? (
        <Block id="results" title={catObj ? catObj[0] : "Search results"} count={results.length + " astrologer" + (results.length === 1 ? "" : "s")} onFind={() => setFind(true)}
          empty={results.length === 0 ? ["No astrologers match", "Try different words, or clear some filters.", <button key="c" className="btn-g" onClick={clearAll}>Clear all</button>] : null}
          loadMore={loadMore(results)} shown={results.length && results.length <= lim ? "You’ve seen all " + results.length + " astrologers" : null}>
          {chipRow}
          {results.length ? grid(results.slice(0, lim)) : null}
        </Block>
      ) : (
        <Block id="all" title="Explore all astrologers" count={cards.length + " astrologers"} onFind={() => setFind(true)} loadMore={loadMore(sorted(cards))}
          shown={cards.length <= lim ? "You’ve seen all " + cards.length + " astrologers" : null}>
          {chipRow}
          {grid(sorted(cards).slice(0, lim))}
        </Block>
      )}

      {find ? <ExploreSearch start={q || cat || ""} cat={cat} groups={groups} startDraft={{ sort, f: filters }} emptyDraft={() => ({ sort: SORTS[0], f: EMPTY_F() })} items={items} onChoose={choose} onSearch={search} onClose={() => setFind(false)} /> : null}
    </div>
  );
}

export default Explore;
