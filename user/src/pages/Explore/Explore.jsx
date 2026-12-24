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
import "./Explore.css";
import BackButton from "../../components/BackButton/BackButton";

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

export function ExCard({ a, mode, hits = [] }) {
  // Call and Chat use the same flow as Home: consultation details -> request -> Booking & Payment.
  const inst = useInstant();
  const tags = cardTags(a, hits);
  const busy = a.avail === "Busy"; // in another call or chat: no new request (D-44)
  // Each button shows its own price per minute; it is greyed out when the astrologer is busy or does not take the service. Offline: no buttons, so the prices are text.
  const kinds = ["call", "chat"].filter((k) => !mode || k === mode).map((k) => ({ k, takes: offersService(a.id, k), name: k === "call" ? "Call" : "Chat", price: "₹" + rateOf(a.id, k) + "/min" }));
  return (
    <article className="card ic-card" aria-label={a.name}>
      <AstroRibbons tier={a.sub ? a.planText.split(" ")[0] : ""} following={a.fol} />
      <div className="ic-top">
        <button className="ic-who" onClick={a.open} aria-label={"Open " + a.name + " profile, " + a.avail}>
          <span className="ic-ph"><AstroAvatar id={a.id} size={60} name={a.name} status={a.avail} /></span>
          <span className="ic-id">
            <span className="ic-line"><h3 title={a.name}>{a.name}</h3>{a.isNew ? <i className="ic-new" role="img" aria-label="New astrologer" title="New astrologer">N</i> : null}</span>
            <span className="ic-spec">{a.specLabel}</span>
            <span className="ic-tags">{tags.map(([t, hit]) => (<span key={t} title={t} className={hit ? "hit" : undefined}>{t}</span>))}</span>
            <span className="ic-spec">{a.langList.join(", ")}</span>
            <span className="ic-spec">{a.yearsN + " yrs exp"}</span>
            <span className="ic-stats"><span><b><Icon d={IC.star} size={14} fill />{a.ratingAvg}</b>{" (" + a.ratingN + ")"}</span><span>{a.followers.replace(" Followers", " followers")}</span></span>
          </span>
        </button>
        <SaveAstroButton id={a.id} name={a.name} />
      </div>
      {a.canContact ? (
        <div className="ic-ctas">
          {kinds.map((s) => (<button key={s.k} className={"btn-p ic-cta" + (s.takes && !busy ? "" : " ic-off")} disabled={!s.takes || busy} onClick={() => inst.begin(a, s.k)} aria-label={(s.k === "call" ? "Call " : "Chat with ") + a.name + ", " + (s.takes ? s.price + (busy ? ", busy" : "") : "not available")}>{s.name + (s.takes ? " " + s.price : "")}{!s.takes ? <small>Not available</small> : busy ? <small>Busy</small> : null}</button>))}
        </div>
      ) : (
        <div className="ic-price">{kinds.map((s) => s.name + " " + (s.takes ? s.price : "–")).join(" · ")}</div>
      )}
    </article>
  );
}

function Block({ id, title, count, onFind, children, empty, loadMore, shown }) {
  return (
    <section className="xp-block" id={id} aria-label={title}>
      <div className="xp-bhead">
        <div className="xp-btitle"><div className="xp-hrow"><h1>{title}</h1><button type="button" className="xp-find" onClick={onFind} title="Search" aria-label="Search astrologers" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d={IC.search} /></svg></button></div>{count ? <span className="xp-count">{count}</span> : null}</div>
      </div>
      {empty ? <div className="card xp-empty"><p className="xp-et">{empty[0]}</p><p>{empty[1]}</p>{empty[2]}</div> : children}
      {loadMore}
      {shown ? <p className="xp-shown">{shown}</p> : null}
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
      <button className="xp-scrim" tabIndex={-1} aria-label="Close filters" onClick={onClose} />
      <aside className="xp-drawer" role="dialog" aria-modal="true" aria-label="Filters">
        <div className="xp-dhead">
          <div><h2>Filters</h2><p>{nSel(draft) ? nSel(draft) + " selected" : "No filters selected"}</p></div>
          <button className="ico" onClick={onClose} aria-label="Close filters"><Icon d={IC.close} /></button>
        </div>
        <div className="xp-dbody">
          {groups.map((g) => (
            <div key={g.key} role="group" aria-label={g.title} className="xp-group">
              <div className="xp-ghead"><h3>{g.title}</h3>{draft[g.key].length ? <span>{g.single ? draft[g.key][0] : draft[g.key].length + " selected"}</span> : null}</div>
              <div className="xp-opts">
                {g.opts.map((o) => {
                  const on = draft[g.key].indexOf(o) > -1;
                  const count = cards.filter((a) => matchF(a, { ...EMPTY_F(), [g.key]: [o] })).length;
                  return (
                    <button key={o} className={"xp-opt" + (on ? " on" : "")} aria-pressed={on} onClick={() => toggle(g, o)}>
                      {on ? <Icon d={IC.check} size={13} /> : null}{o}<span>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="xp-dfoot">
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
  const grid = (list) => (<div className="xp-grid">{list.map((a) => (<ExCard key={a.id} a={a} hits={hitsOf(a)} />))}</div>);

  const chips = [];
  if (q.trim()) chips.push(["q", "Search: " + q.trim(), () => app.onQ({ target: { value: "" } })]);
  if (catObj) chips.push(["cat", catObj[0], () => setCat(null)]);
  if (sort !== SORTS[0]) chips.push(["sort", "Sort: " + sort, () => setSort(SORTS[0])]);
  X_GROUPS.slice(1).forEach((g) => filters[g.key].forEach((o) => chips.push([g.key + o, CHIP[o] || o, () => setFilters({ ...filters, [g.key]: filters[g.key].filter((x) => x !== o) })])));
  const clearAll = () => { app.onQ({ target: { value: "" } }); setCat(null); setFilters(EMPTY_F()); setSort(SORTS[0]); setMore(0); };
  const chipRow = chips.length ? (
    <div className="xp-chips">
      {chips.map((c) => (<button key={c[0]} className="xp-chip" onClick={c[2]} aria-label={"Remove " + c[1]}>{c[1]}<Icon d={IC.close} size={12} /></button>))}
      <button className="xp-clear" onClick={clearAll}>Clear all</button>
    </div>
  ) : null;
  const loadMore = (list) => (list.length > lim ? (
    <div className="xp-loadmore"><p>{"Showing " + lim + " of " + list.length + " astrologers"}</p><button className="btn-g" onClick={() => setMore(more + 1)}>Load more astrologers</button></div>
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
    <div className="explore-page page xp-page">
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
