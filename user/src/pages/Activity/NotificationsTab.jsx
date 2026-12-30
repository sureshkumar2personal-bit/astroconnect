import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { CATS, istKey } from "../../data/notifications";
import { dayDiff, weekStartKey, fShort, fTime } from "./activityData";
import { Svg, KI, Ic, Pager, groupByDay, PAGE } from "./activityUi";
import { SEARCH, FIELD, HIDDEN, LINK, DAY_TITLE, FEED, ROW, TIME, CHEVRON, CHEVRON_OPEN, SUMMARY, SUM_LIST, SUM_LABEL, SUM_VALUE, EMPTY_BOX, EMPTY_ICON, EMPTY_TEXT, BTN_GHOST, KIND, KIND_COLOR } from "./activityUi";

const PRIORITY = { critical: "bg-[rgba(240,120,120,.2)] text-red", important: "bg-[rgba(var(--gd),.22)] text-gold" };

const ICON = { Appointments: "appointment", Questions: "question", Calls: "call", Chats: "chat", "Wallet / Payments": "wallet", Subscriptions: "subscription", Remedies: "remedy", Security: "security", General: "general" };
const STATUS = [["all", "All"], ["unread", "Unread"], ["read", "Read"]];

// Notifications: the complete notification center. It reads the same list as the header bell, so read state and counts always match.
// Rows are alerts and updates; the history they refer to lives in My Activity and is never changed from here.
export default function NotificationsTab() {
  const app = useApp();
  const navigate = useNavigate();
  const [st, setSt] = useState("all");
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [range, setRange] = useState("any");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPageN] = useState(1);
  const [openId, setOpenId] = useState("");
  const all = app.nfList;
  const today = istKey(Date.now());
  const inRange = (k) => (range === "today" ? k === today : range === "7" ? dayDiff(today, k) >= 0 && dayDiff(today, k) <= 6 : range === "30" ? dayDiff(today, k) >= 0 && dayDiff(today, k) <= 29 : range === "custom" ? (!from || k >= from) && (!to || k <= to) : true);
  const ql = q.trim().toLowerCase();
  const text = (n) => (n.title + " " + n.text + " " + n.cat).toLowerCase();
  const pre = all.filter((n) => inRange(istKey(n.at)) && (!ql || text(n).includes(ql)));      // search and date applied
  const byCat = pre.filter((n) => cat === "all" || n.cat === cat);                              // + category
  const list = byCat.filter((n) => st === "all" || (st === "unread" ? !n.read || n.id === openId : n.read));     // + read state (an item you just opened stays in view)
  const cnt = (k) => byCat.filter((n) => k === "all" || (k === "unread" ? !n.read : n.read)).length;
  const pages = Math.max(1, Math.ceil(list.length / PAGE)), pg = Math.min(page, pages);
  const shown = list.slice((pg - 1) * PAGE, pg * PAGE);
  const sections = groupByDay(shown, (n) => istKey(n.at), today, weekStartKey, dayDiff);
  const anyFilter = !!ql || range !== "any" || cat !== "all" || st !== "all";
  const reset = () => { setPageN(1); setOpenId(""); };
  const change = (fn) => (e) => { fn(e.target.value); reset(); };
  const clear = () => { setQ(""); setRange("any"); setFrom(""); setTo(""); setCat("all"); setSt("all"); reset(); };
  const when = (n) => (istKey(n.at) === today ? fTime(n.at) : fShort(n.at) + ", " + fTime(n.at));
  const toggle = (n) => { const open = openId === n.id; setOpenId(open ? "" : n.id); if (!open && !n.read) app.nfSetRead([n.id], true); };
  const go = (n) => { app.nfSetRead([n.id], true); if (n.to && typeof n.to === "object") app.navScreen(n.to.screen, n.to.patch); else navigate(n.to); };
  const unreadAll = all.filter((n) => !n.read).length;

  const row = (n) => {
    const open = openId === n.id;
    return (
      <div key={n.id} className={n.read ? undefined : "bg-[color-mix(in_srgb,rgb(var(--gd))_8%,transparent)]"}>
        <button className={ROW + " to-720:flex-wrap to-720:items-start to-720:gap-y-0"} aria-expanded={open} onClick={() => toggle(n)}>
          <span className={"size-[8px] flex-none rounded-[50%] to-720:mt-[3px] " + (n.read ? "bg-transparent" : "bg-[#f6c244]")} role="img" aria-label={n.read ? "Read" : "Unread"} />
          <span className={KIND + KIND_COLOR[ICON[n.cat]] + " to-720:mt-[3px]"} aria-hidden="true"><Svg size={14} w={2.2} d={KI[ICON[n.cat]]} /></span>
          <span className="flex min-w-0 flex-1 flex-col gap-[1px]"><span className={"flex flex-wrap items-center gap-[8px] text-[14px] " + (n.read ? "font-medium" : "font-semibold")}>{n.title}{n.pri !== "Normal" ? <i className={"rounded-[999px] px-[8px] py-[1px] text-[11px] font-bold not-italic " + PRIORITY[n.pri.toLowerCase()]}>{n.pri}</i> : null}</span><span className="line-clamp-1 text-[13px] text-muted [overflow-wrap:anywhere] to-720:line-clamp-2">{n.text}</span></span>
          <span className={TIME + " to-720:order-9 to-720:mt-[2px] to-720:flex-[1_0_100%] to-720:pl-[50px]"}>{when(n)}</span>
          <span className={CHEVRON + " to-720:mt-[3px]" + (open ? CHEVRON_OPEN : "")} aria-hidden="true">{Ic.chev}</span>
        </button>
        {open ? (
          <>
            <button className={SUMMARY} onClick={() => go(n)} aria-label={"Open " + n.title}>
              <dl className={SUM_LIST}>{n.sum.map((x) => (<div key={x[0]}><dt className={SUM_LABEL}>{x[0]}</dt><dd className={SUM_VALUE}>{x[1]}</dd></div>))}</dl>
              <span className="flex-none text-acc" aria-hidden="true">{Ic.chev}</span>
            </button>
            <div className="pt-0 pr-[14px] pb-[8px] pl-[56px] to-720:pl-[14px]"><button className={LINK + " min-h-[36px]"} onClick={() => app.nfSetRead([n.id], !n.read)}>{n.read ? "Mark as unread" : "Mark as read"}</button></div>
          </>
        ) : null}
      </div>
    );
  };

  return (
    <div>
      <div className="mb-[10px] flex flex-wrap items-end gap-[10px]">
        <label className={SEARCH}>{Ic.search}<span className={HIDDEN}>Search notifications</span><input type="search" placeholder="Search notifications…" value={q} onChange={change(setQ)} /></label>
        <label className={FIELD}>Category
          <select value={cat} onChange={change(setCat)}>
            <option value="all">{"All categories (" + pre.length + ")"}</option>
            {CATS.map((c) => (<option key={c} value={c}>{c + " (" + pre.filter((n) => n.cat === c).length + ")"}</option>))}
          </select>
        </label>
        <label className={FIELD}>Date
          <select value={range} onChange={change(setRange)}>
            <option value="any">All dates</option><option value="today">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="custom">Custom range…</option>
          </select>
        </label>
      </div>
      {range === "custom" ? (
        <div className="mb-[10px] flex flex-wrap gap-[10px]">
          <label className={FIELD}>From<input type="date" max={today} value={from} onChange={change(setFrom)} /></label>
          <label className={FIELD}>To<input type="date" max={today} value={to} onChange={change(setTo)} /></label>
        </div>
      ) : null}
      <div className="mb-[4px] flex min-h-[44px] items-center justify-between gap-[8px]"><span className="text-[13px] text-muted" role="status">{list.length + (list.length === 1 ? " notification" : " notifications") + " · newest first"}</span>{anyFilter ? <button className={LINK + " min-h-[44px]"} onClick={clear}>Clear filters</button> : null}</div>
      {sections.map((sec) => (<section key={sec.title} aria-label={sec.title}><h2 className={DAY_TITLE}>{sec.title}</h2><div className={FEED}>{sec.items.map(row)}</div></section>))}
      {list.length === 0 ? (
        <div className={EMPTY_BOX}><span className={EMPTY_ICON}>{Ic.star}</span><p className={EMPTY_TEXT}>{all.length ? "No notifications match your filters." : "You have no notifications yet."}</p>{all.length && anyFilter ? <button className={BTN_GHOST} onClick={clear}>Clear filters</button> : null}</div>
      ) : null}
      <Pager page={pg} pages={pages} total={list.length} word="notifications" setPage={(n) => { setPageN(n); setOpenId(""); }} />
    </div>
  );
}
