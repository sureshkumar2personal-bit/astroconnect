import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { CATS, istKey } from "../../data/notifications";
import { dayDiff, weekStartKey, fShort, fTime } from "./activityData";
import { Svg, KI, Ic, Pager, groupByDay, PAGE } from "./activityUi";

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
      <div key={n.id} className={"ax-nrow nf" + (open ? " open" : "") + (n.read ? "" : " unread")}>
        <button className="ax-nhead" aria-expanded={open} onClick={() => toggle(n)}>
          <span className={"ax-dotu" + (n.read ? "" : " on")} role="img" aria-label={n.read ? "Read" : "Unread"} />
          <span className={"ax-ki ax-" + ICON[n.cat]} aria-hidden="true"><Svg size={14} w={2.2} d={KI[ICON[n.cat]]} /></span>
          <span className="ax-nbody"><span className="ax-ntitle">{n.title}{n.pri !== "Normal" ? <i className={"ax-pri " + n.pri.toLowerCase()}>{n.pri}</i> : null}</span><span className="ax-nmsg">{n.text}</span></span>
          <span className="ax-ntime">{when(n)}</span>
          <span className="ax-nchev" aria-hidden="true">{Ic.chev}</span>
        </button>
        {open ? (
          <>
            <button className="ax-sum" onClick={() => go(n)} aria-label={"Open " + n.title}>
              <dl>{n.sum.map((x) => (<div key={x[0]}><dt>{x[0]}</dt><dd>{x[1]}</dd></div>))}</dl>
              <span className="ax-go" aria-hidden="true">{Ic.chev}</span>
            </button>
            <div className="ax-nfoot"><button className="ax-linkbtn" onClick={() => app.nfSetRead([n.id], !n.read)}>{n.read ? "Mark as unread" : "Mark as read"}</button></div>
          </>
        ) : null}
      </div>
    );
  };

  return (
    <div>
      <div className="ax-nbar">
        <div className="ax-seg" role="group" aria-label="Read state">
          {STATUS.map(([k, l]) => (<button key={k} aria-pressed={st === k} onClick={() => { setSt(k); reset(); }}>{l}<span className="ax-cnt">{cnt(k)}</span></button>))}
        </div>
        <button className="ax-linkbtn ax-markall" disabled={unreadAll === 0} onClick={app.nfMarkAll}>Mark all as read</button>
      </div>
      <div className="ax-filterbar">
        <label className="ax-search">{Ic.search}<span className="ax-vh">Search notifications</span><input type="search" placeholder="Search notifications…" value={q} onChange={change(setQ)} /></label>
        <label className="ax-fld">Category
          <select value={cat} onChange={change(setCat)}>
            <option value="all">{"All categories (" + pre.length + ")"}</option>
            {CATS.map((c) => (<option key={c} value={c}>{c + " (" + pre.filter((n) => n.cat === c).length + ")"}</option>))}
          </select>
        </label>
        <label className="ax-fld">Date
          <select value={range} onChange={change(setRange)}>
            <option value="any">All dates</option><option value="today">Today</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="custom">Custom range…</option>
          </select>
        </label>
      </div>
      {range === "custom" ? (
        <div className="ax-custom">
          <label className="ax-fld">From<input type="date" max={today} value={from} onChange={change(setFrom)} /></label>
          <label className="ax-fld">To<input type="date" max={today} value={to} onChange={change(setTo)} /></label>
        </div>
      ) : null}
      <div className="ax-resline"><span className="ax-muted ax-sm" role="status">{list.length + (list.length === 1 ? " notification" : " notifications") + " · newest first"}</span>{anyFilter ? <button className="ax-linkbtn" onClick={clear}>Clear filters</button> : null}</div>
      {sections.map((sec) => (<section key={sec.title} aria-label={sec.title}><h2 className="ax-sec-title">{sec.title}</h2><div className="ax-feed">{sec.items.map(row)}</div></section>))}
      {list.length === 0 ? (
        <div className="ax-empty"><span className="ax-eicon">{Ic.star}</span><p>{all.length ? "No notifications match your filters." : "You have no notifications yet."}</p>{all.length && anyFilter ? <button className="ax-btn ax-btn-ghost" onClick={clear}>Clear filters</button> : null}</div>
      ) : null}
      <Pager page={pg} pages={pages} total={list.length} word="notifications" setPage={(n) => { setPageN(n); setOpenId(""); }} />
    </div>
  );
}
