import React, { Fragment, useEffect, useMemo, useState } from "react";
import { useApp } from "../../context/AppContext";
import AstroAvatar from "../../components/AstroAvatar/AstroAvatar";
import AstroRibbons from "../../components/AstroRibbons/AstroRibbons";
import SaveAstroButton from "../../components/SaveAstroButton/SaveAstroButton";
import { IC } from "./exploreIcons";
import ExploreSearch from "./ExploreSearch";
import { useInstant } from "../Instant/InstantContext";
import { rateOf, offersService, MIN_PREPAID } from "../../data/instantRates";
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
export const EMPTY_F = () => ({ avail: [], spec: [], topic: [], lang: [], exp: [], rating: [], rel: [] });
const SORTS = [["recommended", "Recommended"], ["rating", "Highest rated"], ["exp", "Most experienced"], ["followers", "Most followed"], ["newest", "Newest first"]];
const STOP = ["and", "&", "the", "of", "for", "in", "astrologer", "astrologers"];

const expOk = (y, o) => (o === "0–5 years" ? y < 5 : o === "5–10 years" ? y >= 5 && y < 10 : o === "10–15 years" ? y >= 10 && y < 15 : y >= 15);
export function matchF(a, f) {
  if (f.avail.length && f.avail.indexOf(a.online ? "Online" : "Offline") < 0) return false;
  if (f.spec.length && f.spec.indexOf(a.specLabel) < 0) return false;
  if (f.topic.length && !f.topic.some((t) => a.topics.indexOf(t) > -1)) return false;
  if (f.lang.length && !f.lang.some((l) => a.langList.indexOf(l) > -1)) return false;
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
  const busy = a.avail === "Busy", off = !a.online;
  const state = off ? "off" : busy ? "busy" : "";
  // Each service at its own price per minute. A service this astrologer does not take shows "–" and a greyed-out button.
  const kinds = ["call", "chat"].filter((k) => !mode || k === mode).map((k) => ({ k, takes: offersService(a.id, k), name: k === "call" ? "Call" : "Chat" }));
  return (
    <article className="card ic-card" aria-label={a.name}>
      <AstroRibbons tier={a.sub ? a.planText.split(" ")[0] : ""} following={a.fol} />
      <div className="ic-top">
        <button className="ic-who" onClick={a.open} aria-label={"Open " + a.name + " profile"}>
          <span className="ic-ph"><AstroAvatar id={a.id} size={56} name={a.name} /><i className={"ic-dot" + (state ? " " + state : "")} /></span>
          <span className="ic-id">
            <span className="ic-line"><h3>{a.name}</h3><span className={"ic-st" + (state ? " " + state : "")}>{off ? "Offline" : busy ? "Busy" : "Available"}</span></span>
            <span className="ic-spec">{a.specLabel}</span>
            <span className="ic-stats"><span><b><Icon d={IC.star} size={14} fill />{a.ratingAvg}</b>{" (" + a.ratingN + ")"}</span><span>{a.yearsN + " yrs"}</span><span>{a.followers.replace(" Followers", "")}</span></span>
          </span>
        </button>
        <SaveAstroButton id={a.id} name={a.name} />
      </div>
      <div className="ic-tags">{tags.map(([t, hit]) => (<span key={t} className={hit ? "hit" : undefined}>{t}</span>))}{a.isNew ? <i className="ic-new">New</i> : null}</div>
      <div className="ic-lang">{a.langList.join(", ")}</div>
      <div className="ic-note">{"Prepaid minimum " + MIN_PREPAID + " min"}</div>
      <div className="ic-price">
        <b>{kinds.map((s) => s.name + " " + (s.takes ? "₹" + rateOf(a.id, s.k) + "/min" : "–")).join(" · ")}</b>
        <button className="ic-link" onClick={a.open}>View Profile</button>
      </div>
      {a.canContact ? (
        <div className="ic-ctas">
          {kinds.map((s) => (<button key={s.k} className={"btn-p ic-cta" + (s.takes ? "" : " ic-off")} disabled={!s.takes} onClick={() => inst.begin(a, s.k)} aria-label={(s.k === "call" ? "Call " : "Chat with ") + a.name + (s.takes ? "" : ", not available")}>{s.name + " Now"}{s.takes ? null : <small>Not available</small>}</button>))}
        </div>
      ) : null}
    </article>
  );
}

function Block({ id, title, desc, count, tools, children, empty, loadMore, shown }) {
  return (
    <section className="xp-block" id={id} aria-label={title}>
      <div className="xp-bhead">
        <div>
          <div className="xp-btitle"><h2>{title}</h2>{count ? <span className="xp-count">{count}</span> : null}</div>
          {desc ? <p className="xp-bdesc">{desc}</p> : null}
        </div>
        {tools}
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
  const [draft, setDraft] = useState(EMPTY_F());
  const [drawer, setDrawer] = useState(false);
  const [sort, setSort] = useState("recommended");
  const [more, setMore] = useState(0);
  useEffect(() => {
    if (!drawer) return undefined;
    const k = (e) => { if (e.key === "Escape") setDrawer(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [drawer]);

  const catObj = cat ? CATS.concat(EXTRA).find((c) => c[0] === cat) : null;
  const words = q.toLowerCase().split(/\s+/).filter((x) => x && STOP.indexOf(x) < 0);
  const hay = (a) => [a.name, a.spec, a.specLabel].concat(a.topics, a.langList, a.topics.map((t) => KW[t] || "")).join(" ").toLowerCase();
  const matchQ = (a) => words.every((x) => hay(a).indexOf(x) > -1);
  const matchCat = (a) => !catObj || (catObj[1] === "spec" ? a.specLabel === catObj[0] : a.topics.indexOf(catObj[0]) > -1);
  const fCount = nSel(filters);
  const active = !!(q.trim() || catObj || fCount);
  const sorted = (list) => {
    const l = list.slice();
    const rank = (a) => (a.sub ? 2 : a.fol ? 1 : 0);
    if (sort === "rating") l.sort((x, y) => Number(y.ratingAvg) - Number(x.ratingAvg) || y.ratingN - x.ratingN);
    else if (sort === "exp") l.sort((x, y) => y.yearsN - x.yearsN);
    else if (sort === "followers") l.sort((x, y) => y.followersN - x.followersN);
    else if (sort === "newest") l.sort((x, y) => x.joinedDays - y.joinedDays);
    else l.sort((x, y) => rank(y) - rank(x) || Number(y.ratingAvg) - Number(x.ratingAvg));
    return l;
  };
  const results = useMemo(() => sorted(cards.filter((a) => matchQ(a) && matchCat(a) && matchF(a, filters))), [cards, q, cat, filters, sort]); // eslint-disable-line
  const base = 6, lim = base * (1 + more);

  // What this astrologer matched: the category, then the specialization and topics chosen in Filters.
  const hitsOf = (a) => [...new Set([].concat(catObj ? catObj[0] : [], filters.spec.filter((x) => x === a.specLabel), filters.topic.filter((x) => a.topics.indexOf(x) > -1)))];
  const grid = (list) => (<div className="xp-grid">{list.map((a) => (<ExCard key={a.id} a={a} hits={hitsOf(a)} />))}</div>);

  const chips = [];
  if (q.trim()) chips.push(["q", "Search: " + q.trim(), () => app.onQ({ target: { value: "" } })]);
  if (catObj) chips.push(["cat", catObj[0], () => setCat(null)]);
  GROUPS.forEach((g) => filters[g.key].forEach((o) => chips.push([g.key + o, o, () => setFilters({ ...filters, [g.key]: filters[g.key].filter((x) => x !== o) })])));
  const clearAll = () => { app.onQ({ target: { value: "" } }); setCat(null); setFilters(EMPTY_F()); setMore(0); };
  const sortTools = (
    <div className="xp-tools">
      <label className="xp-sort">Sort by
        <select className="inp" value={sort} onChange={(e) => setSort(e.target.value)}>{SORTS.map((s) => (<option key={s[0]} value={s[0]}>{s[1]}</option>))}</select>
      </label>
      <button className="xp-filterbtn" onClick={() => { setDraft(filters); setDrawer(true); }}><Icon d={IC.sliders} />{fCount ? "Filters · " + fCount : "Filters"}</button>
    </div>
  );
  const loadMore = (list) => (list.length > lim ? (
    <div className="xp-loadmore"><p>{"Showing " + lim + " of " + list.length + " astrologers"}</p><button className="btn-g" onClick={() => setMore(more + 1)}>Load more astrologers</button></div>
  ) : null);
  // Suggestions in the search bar. Languages nobody speaks are left out.
  const langs = GROUPS.find((g) => g.key === "lang").opts.filter((l) => cards.some((a) => a.langList.indexOf(l) > -1));
  const items = CATS.concat(EXTRA).map((c) => ({ kind: "Category", label: c[0], icon: c[2], words: KW[c[0]] }))
    .concat(langs.map((l) => ({ kind: "Language", label: l, icon: "globe" })), cards.map((a) => ({ kind: "Astrologer", label: a.name, icon: "user", open: a.open })));
  const setText = (v) => { app.onQ({ target: { value: v } }); setCat(null); setMore(0); };
  const only = (key) => (v) => { setFilters({ ...filters, [key]: v }); setMore(0); };
  const choose = (x) => {
    setText("");
    if (x.kind === "Category") setCat(x.label);
    else if (x.kind === "Language") only("lang")([x.label]);
    else x.open();
  };
  const showResults = () => { const el = document.getElementById(active ? "results" : "all"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); };

  return (
    <div className="explore-page page xp-page">
      <BackButton fallback="/" />
      <section className="xp-intro">
        <h1>Explore</h1>
        <div className="xp-searchrow">
          <ExploreSearch value={q || cat || ""} onText={setText} onClear={() => setText("")} items={items} onChoose={choose} onSearch={showResults}
            exp={{ options: GROUPS.find((g) => g.key === "exp").opts, value: filters.exp, onPick: only("exp") }} lang={{ options: langs, value: filters.lang, onPick: only("lang") }} />
        </div>
      </section>

      {active ? (
        <Block id="results" title={catObj ? catObj[0] : "Search results"} desc="Astrologers matching your search, category and filters." count={results.length + " astrologer" + (results.length === 1 ? "" : "s")} tools={sortTools}
          empty={results.length === 0 ? ["No astrologers match", "Try different words, or clear some filters.", <button key="c" className="btn-g" onClick={clearAll}>Clear all</button>] : null}
          loadMore={loadMore(results)} shown={results.length && results.length <= lim ? "You’ve seen all " + results.length + " astrologers" : null}>
          {chips.length ? (
            <div className="xp-chips">
              {chips.map((c) => (<button key={c[0]} className="xp-chip" onClick={c[2]} aria-label={"Remove " + c[1]}>{c[1]}<Icon d={IC.close} size={12} /></button>))}
              <button className="xp-clear" onClick={clearAll}>Clear all</button>
            </div>
          ) : null}
          {results.length ? grid(results.slice(0, lim)) : null}
        </Block>
      ) : (
        <Block id="all" title="Explore all astrologers" count={cards.length + " astrologers"} tools={sortTools} loadMore={loadMore(sorted(cards))}
          shown={cards.length <= lim ? "You’ve seen all " + cards.length + " astrologers" : null}>
          {grid(sorted(cards).slice(0, lim))}
        </Block>
      )}

      {drawer ? <FiltersDrawer cards={cards} draft={draft} setDraft={setDraft} onClose={() => setDrawer(false)} onApply={() => { setFilters(draft); setDrawer(false); setMore(0); }} /> : null}
    </div>
  );
}

export default Explore;
