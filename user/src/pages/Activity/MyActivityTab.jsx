import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { usePerkStore } from "../../data/perkStore";
import { useInstantReviews } from "../Instant/instantHistoryData";
import { TABS, STATUS, EMPTY, EMPTY_ACT, SEARCH_PH, buildFeed, istKey, dayDiff, weekStartKey, fShort, fTime } from "./activityData";
import { Svg, KI, Ic, Pager, groupByDay, PAGE } from "./activityUi";
import { SEARCH, FIELD, HIDDEN, LINK, DAY_TITLE, FEED, ROW, TIME, CHEVRON, CHEVRON_OPEN, SUMMARY, SUM_LIST, SUM_LABEL, SUM_VALUE, EMPTY_BOX, EMPTY_ICON, EMPTY_TEXT, BTN_GHOST, KIND, KIND_COLOR, BTN_PRIMARY } from "./activityUi";

const CHIP = "inline-flex min-h-[40px] flex-none cursor-pointer items-center gap-[8px] rounded-[999px] border px-[14px] py-0 text-[13px] font-medium ";
const CHIP_OFF = "border-[rgba(var(--ln),.35)] bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] text-em";
const CHIP_ON = "border-acc2 bg-[#5a3cc0] text-white";
const COUNT = "inline-block min-w-[22px] rounded-[999px] px-[8px] py-0 text-center text-[12px] font-semibold ";
const COUNT_OFF = "bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] text-gold";
const COUNT_ON = "bg-[#f6c244] text-[#26175c]";

// My Activity: the user's service history. Short rows with a quick summary; the summary links to the page that owns the details.
// Nothing here performs a service action, and it is independent of notification read/unread state.
export default function MyActivityTab() {
  const app = useApp();
  const navigate = useNavigate();
  const perk = usePerkStore();
  const reviews = useInstantReviews();
  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");
  const [range, setRange] = useState("any");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [typeF, setTypeF] = useState("all");
  const [statusBy, setStatusBy] = useState({});
  const [openId, setOpenId] = useState("");
  const [pageBy, setPageBy] = useState({});
  const now = Date.now(), today = istKey(now);
  const all = useMemo(() => buildFeed({ acts: app.actsAll, instant: app.instantActs, cards: app.atoneAll, subs: perk.subs, reviews, now: Date.now() }), [app.actsAll, app.atoneAll, perk.subs, reviews]);

  const inRange = (k) => {
    if (range === "today") return k === today;
    if (range === "7") return dayDiff(today, k) >= 0 && dayDiff(today, k) <= 6;
    if (range === "30") return dayDiff(today, k) >= 0 && dayDiff(today, k) <= 29;
    if (range === "custom") return (!from || k >= from) && (!to || k <= to);
    return true;
  };
  const ql = q.trim().toLowerCase();
  const base = all.filter((r) => inRange(istKey(r.at)) && (!ql || r.search.includes(ql)));
  const curStatus = tab === "all" ? null : (statusBy[tab] || "all");
  const list = (tab === "all" ? base.filter((r) => (typeF === "all" ? r.type !== "review" : r.type === typeF)) : base.filter((r) => r.type === tab && (curStatus === "all" || r.statusKey === curStatus))).slice().sort((a, b) => b.at - a.at);
  const tabs = TABS.map((t) => ({ ...t, on: t.key === tab, count: t.key === "all" ? base.length : base.filter((r) => r.type === t.key).length }));
  const chips = tab !== "all" && STATUS[tab].opts.length ? [{ label: "All", val: "all", count: base.filter((r) => r.type === tab).length }].concat(STATUS[tab].opts.map((o) => ({ label: o, val: o, count: base.filter((r) => r.type === tab && r.statusKey === o).length }))) : [];
  const pages = Math.max(1, Math.ceil(list.length / PAGE)), page = Math.min(pageBy[tab] || 1, pages);
  const setPage = (n) => { setPageBy((p) => ({ ...p, [tab]: n })); setOpenId(""); };
  const resetPage = () => setPage(1);
  const shown = list.slice((page - 1) * PAGE, page * PAGE);
  const sections = groupByDay(shown, (r) => istKey(r.at), today, weekStartKey, dayDiff);
  const anyFilter = !!ql || range !== "any" || (tab === "all" ? typeF !== "all" : curStatus !== "all");
  const typeTotal = tab === "all" ? all.length : all.filter((r) => r.type === tab).length;
  const emptyIsFilter = list.length === 0 && typeTotal > 0, ea = EMPTY_ACT[tab];
  const clearAll = () => { setQ(""); setRange("any"); setFrom(""); setTo(""); setTypeF("all"); if (tab !== "all") setStatusBy((s) => ({ ...s, [tab]: "all" })); resetPage(); };
  const change = (fn) => (e) => { fn(e.target.value); resetPage(); };
  const when = (r) => (istKey(r.at) === today ? fTime(r.at) : fShort(r.at));
  const go = (r) => { if (r.to && typeof r.to === "object") app.navScreen(r.to.screen, r.to.patch); else navigate(r.to); };

  const row = (r) => {
    const open = openId === r.id;
    return (
      <div key={r.id}>
        <button className={ROW} aria-expanded={open} onClick={() => setOpenId(open ? "" : r.id)}>
          <span className={KIND + KIND_COLOR[r.type]} aria-hidden="true"><Svg size={14} w={2.2} d={KI[r.type]} /></span>
          <span className="min-w-0 flex-1 text-[14px]/[1.35] [overflow-wrap:anywhere]">{r.text}</span>
          <span className={TIME}>{when(r)}</span>
          <span className={CHEVRON + (open ? CHEVRON_OPEN : "")} aria-hidden="true">{Ic.chev}</span>
        </button>
        {open ? (
          <button className={SUMMARY} onClick={() => go(r)} aria-label={"Open " + r.text}>
            <dl className={SUM_LIST}>
              {r.sum.map((x) => (<div key={x[0]}><dt className={SUM_LABEL}>{x[0]}</dt><dd className={SUM_VALUE}>{x[1]}</dd></div>))}
              {r.prog ? (<div className="col-[1/-1]"><span className="mt-[4px] h-[8px] overflow-hidden rounded-[999px] bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))]" role="img" aria-label={r.prog.text}><span className="block h-full rounded-[999px] bg-[#f6c244]" style={{ width: r.prog.pct + "%" }} /></span></div>) : null}
            </dl>
            <span className="flex-none text-acc" aria-hidden="true">{Ic.chev}</span>
          </button>
        ) : null}
      </div>
    );
  };

  return (
    <div>
      <div className="mb-[10px] flex flex-wrap items-end gap-[10px]">
        <label className={SEARCH}>{Ic.search}<span className={HIDDEN}>Search activity</span><input type="search" placeholder={SEARCH_PH[tab]} value={q} onChange={change(setQ)} /></label>
        <label className={FIELD}>Date
          <select value={range} onChange={change(setRange)}>
            <option value="any">All dates</option><option value="today">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="custom">Custom range…</option>
          </select>
        </label>
        {tab === "all" ? (
          <label className={FIELD}>Activity type
            <select value={typeF} onChange={change(setTypeF)}>
              <option value="all">All types</option>{TABS.slice(1).map((t) => (<option key={t.key} value={t.key}>{t.label}</option>))}
            </select>
          </label>
        ) : null}
      </div>
      {range === "custom" ? (
        <div className="mb-[10px] flex flex-wrap gap-[10px]">
          <label className={FIELD}>From<input type="date" max={today} value={from} onChange={change(setFrom)} /></label>
          <label className={FIELD}>To<input type="date" max={today} value={to} onChange={change(setTo)} /></label>
        </div>
      ) : null}
      {chips.length ? (
        <div className="mb-[6px] flex gap-[8px] overflow-x-auto px-[2px] pt-[2px] pb-[4px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="group" aria-label={STATUS[tab].label}>
          {chips.map((f) => (<button key={f.val} className={CHIP + (curStatus === f.val ? CHIP_ON : CHIP_OFF)} aria-pressed={curStatus === f.val} onClick={() => { setStatusBy((s) => ({ ...s, [tab]: f.val })); resetPage(); }}>{f.label}<span className={COUNT + (curStatus === f.val ? COUNT_ON : COUNT_OFF)}>{f.count}</span></button>))}
        </div>
      ) : null}
      <div className="mb-[4px] flex min-h-[44px] items-center justify-between gap-[8px]"><span className="text-[13px] text-muted" role="status">{list.length + (list.length === 1 ? " record" : " records") + " · newest first"}</span>{anyFilter ? <button className={LINK + " min-h-[44px]"} onClick={clearAll}>Clear filters</button> : null}</div>
      {sections.map((sec) => (<section key={sec.title} aria-label={sec.title}><h2 className={DAY_TITLE}>{sec.title}</h2><div className={FEED}>{sec.items.map(row)}</div></section>))}
      {list.length === 0 ? (
        <div className={EMPTY_BOX}><span className={EMPTY_ICON}>{Ic.star}</span><p className={EMPTY_TEXT}>{emptyIsFilter ? "No activity matches your search or filters." : EMPTY[tab]}</p>
          {emptyIsFilter ? <button className={BTN_GHOST} onClick={clearAll}>Clear filters</button> : null}
          {!emptyIsFilter && ea ? <button className={BTN_PRIMARY} onClick={() => navigate(ea.to)}>{ea.label}</button> : null}
        </div>
      ) : null}
      <Pager page={page} pages={pages} total={list.length} word="records" setPage={setPage} />
    </div>
  );
}
