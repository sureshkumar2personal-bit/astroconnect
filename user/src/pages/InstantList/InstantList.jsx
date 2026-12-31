import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { FiltersDrawer, GROUPS, EMPTY_F, matchF, nSel, XP_PAGE } from "../Explore/Explore";
import { useInstant, LINK, option } from "../Instant/InstantContext";
import InstantRow from "../Instant/InstantRow";
import InstantHistory, { SEARCH } from "../Instant/InstantHistory";
import { useGoBack } from "../../components/BackButton/BackButton";

// Tailwind classes used in more than one place on this page. "!" is needed where shared styles set the same thing.
const SECTION = "mx-0! mt-[14px]! mb-[8px]! text-[20px]";
const ROWS = "grid grid-cols-2 gap-[10px] to-900:grid-cols-1";
const TAB = "min-h-[44px] flex-1 rounded-[12px] border px-[16px] py-0 font-semibold to-480:px-[6px] to-480:text-[14px] to-480:whitespace-nowrap ";
const TAB_ON = "border-acc bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))] text-acc", TAB_OFF = "border-[var(--line,rgba(255,255,255,0.18))] bg-transparent text-inherit";

const FILTER_BTN = "inline-flex min-h-[48px] items-center gap-[8px] rounded-[14px] border border-solid border-[rgba(var(--ln),.35)] bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))] px-[18px] py-0 text-[16px] font-semibold text-em [backdrop-filter:blur(12px)_saturate(1.15)] light:shadow-[0_6px_24px_rgba(40,80,170,.14),inset_0_1px_0_rgba(255,255,255,.85)] light:[backdrop-filter:blur(16px)_saturate(1.4)] [&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_20%,var(--glass-base))]";

const KINDS = {
  call: { title: "Instant Call", intro: "Talk to an astrologer now. Each astrologer sets their own price per minute; the minimum prepaid time is 5 minutes." },
  chat: { title: "Instant Chat", intro: "Chat with an astrologer now. Each astrologer sets their own price per minute; the minimum prepaid time is 5 minutes." },
  history: { title: "History", intro: "Your past Instant Calls and Instant Chats." },
};
// Call and Chat share one list (each row has both buttons); /services/call and /services/chat open the same tab.
const TABS = [["call", "Instant Call & Chat"], ["history", "History"]];
const SORTS = [["rec", "Recommended"], ["rating", "Highest rated"], ["exp", "Most experienced"], ["fol", "Most followed"]];
const GROUPS_I = GROUPS.filter((g) => g.key !== "avail");

// Services tab: every astrologer for Instant Call or Chat. Available astrologers start a booking; busy ones offer Notify me or a paid waiting list.
function InstantList() {
  const { kind } = useParams();
  const app = useApp();
  const goBack = useGoBack("/services");
  const navigate = useNavigate();
  const inst = useInstant();
  const k = KINDS[kind];
  const tab = kind === "history" ? "history" : "call";
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("rec");
  const [filters, setFilters] = useState(EMPTY_F());
  const [draft, setDraft] = useState(EMPTY_F());
  const [drawer, setDrawer] = useState(false);
  if (!k) {
    return (
      <div className={XP_PAGE}>
        <div><button className="btn-g px-[18px] py-[6px]" onClick={goBack}>← Back</button></div>
        <div className="card flex flex-col items-center gap-[10px] px-[24px] py-[32px] text-center"><div className="font-heading text-[24px]/[normal] font-semibold lining-nums">This service was not found</div></div>
      </div>
    );
  }
  const fCount = nSel(filters);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = (a) => [a.name, a.spec, a.specLabel].concat(a.topics, a.langList, a.expertise).join(" ").toLowerCase();
  const pass = (a) => words.every((w) => hay(a).indexOf(w) > -1) && matchF(a, filters);
  const rank = (a) => (a.sub || a.fol ? 1 : 0);
  const sortFn = (x, y) => (sort === "rating" ? Number(y.ratingAvg) - Number(x.ratingAvg) : sort === "exp" ? y.yearsN - x.yearsN : sort === "fol" ? y.followersN - x.followersN : rank(y) - rank(x) || Number(y.ratingAvg) - Number(x.ratingAvg));
  const all = app.exCards.filter(pass);
  const available = all.filter((a) => a.avail === "Online").sort(sortFn);
  const busy = all.filter((a) => a.avail === "Busy").sort(sortFn);
  const wa = inst.wait ? app.exCards.find((a) => a.id === inst.wait.astroId) : null;
  const clearAll = () => { setQ(""); setFilters(EMPTY_F()); };
  const status = () => navigate("/services/instant/waiting");
  const begin = (a, mode, service) => inst.begin(a, service, mode);
  return (
    <div className={XP_PAGE}>
      <div><button className="btn-g px-[18px] py-[6px]" onClick={goBack}>← Back</button></div>
      <div className="flex flex-col gap-[4px]">
        <h1 className="text-[44px]/[1.1] font-semibold">Instant Call &amp; Chat</h1>
        <div className="mx-0 mt-[12px] mb-[4px] flex gap-[8px]" role="tablist" aria-label="Instant Call & Chat or History">
          {TABS.map(([key, label]) => (
            <button key={key} role="tab" aria-selected={key === tab} className={TAB + (key === tab ? TAB_ON : TAB_OFF)} onClick={() => { if (key !== tab) navigate("/services/" + key); }}>{label}</button>
          ))}
        </div>
        {kind === "history" ? null : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-x-[16px] gap-y-[8px] text-[14px] text-subtle"><span>{available.length + " available · " + busy.length + " busy"}</span></div>
          </>
        )}
      </div>
      {kind === "history" ? <InstantHistory /> : (
        <>
          {wa ? (
            <div className="flex flex-wrap items-center justify-between gap-[12px] rounded-[16px] border border-[rgba(var(--ln),.3)] bg-[color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] px-[18px] py-[14px]" role="status">
              <div className="flex flex-col"><b>{inst.wait.state === "ready" ? wa.name + " is ready for you" : "You’re #" + inst.myPos + " in line for " + wa.name}</b><span className="text-[14px] text-muted">{inst.wait.kind === "call" ? "Instant Call" : "Instant Chat"} waiting list · free to wait</span></div>
              <button className="btn-p h-[44px] min-h-[44px]! min-w-0 flex-[1_1_0] truncate px-[10px]! py-0!" onClick={status}>View status</button>
            </div>
          ) : null}
          <div className="flex flex-wrap items-center gap-[10px]">
            <label className={SEARCH}>
              <span className="sr-only">Search astrologers</span>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, specialization, expertise, topic or language" />
            </label>
            <button className={FILTER_BTN} onClick={() => { setDraft(filters); setDrawer(true); }}>{fCount ? "Filters (" + fCount + ")" : "Filters"}</button>
            <select className="inp min-h-[48px]! w-auto!" aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>{SORTS.map((s) => (<option key={s[0]} value={s[0]}>{s[1]}</option>))}</select>
          </div>
          <section aria-label="Available astrologers" data-focus="call-prices">
            <h2 className={SECTION}>Available Astrologers</h2>
            {available.length ? (
              <div className={ROWS}>{available.map((a) => (<InstantRow key={a.id} a={a} inst={inst} onStatus={status} onBegin={begin} />))}</div>
            ) : (<p className="m-0 text-muted">No astrologers match. <button className={LINK} onClick={clearAll}>Clear search and filters</button></p>)}
          </section>
          {busy.length ? (
            <section aria-label="Busy astrologers">
              <h2 className={SECTION}>Busy Astrologers</h2>
              <p className="mx-0 mt-[-4px] mb-[12px] text-[14px] text-muted"><b>Join Waiting List</b> holds your place in line. It is free to wait and you pay only when your turn starts. <b>Notify me</b> is a free alert: it does not hold a place.</p>
              <div className={ROWS}>{busy.map((a) => (<InstantRow key={a.id} a={a} busy inst={inst} onStatus={status} onBegin={begin} />))}</div>
            </section>
          ) : null}
        </>
      )}
      {drawer ? <FiltersDrawer cards={app.exCards} groups={GROUPS_I} draft={draft} setDraft={setDraft} onClose={() => setDrawer(false)} onApply={() => { setFilters(draft); setDrawer(false); }} /> : null}
    </div>
  );
}

export default InstantList;
