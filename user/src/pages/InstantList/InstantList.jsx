import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { FiltersDrawer, GROUPS, EMPTY_F, matchF, nSel } from "../Explore/Explore";
import { useInstant } from "../Instant/InstantContext";
import InstantRow from "../Instant/InstantRow";
import InstantHistory from "../Instant/InstantHistory";
import { offersService } from "../../data/instantRates";
import { inr } from "../Instant/instantUtils";
import "./InstantList.css";
import { useGoBack } from "../../components/BackButton/BackButton";

const KINDS = {
  call: { title: "Instant Call", intro: "Talk to an astrologer now. Each astrologer sets their own price per minute; the minimum prepaid time is 5 minutes." },
  chat: { title: "Instant Chat", intro: "Chat with an astrologer now. Each astrologer sets their own price per minute; the minimum prepaid time is 5 minutes." },
  history: { title: "History", intro: "Your past Instant Calls and Instant Chats." },
};
// Call and Chat share one list (each row has both buttons); /services/call and /services/chat open the same tab.
const TABS = [["call", "Instant Call & Chat"], ["history", "History"]];
// Service choice above the list: Both shows everyone; Call or Chat keeps astrologers who take that service.
const SVCS = [["both", "Both"], ["call", "Call"], ["chat", "Chat"]];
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
  const [svc, setSvc] = useState("both");
  const [sort, setSort] = useState("rec");
  const [filters, setFilters] = useState(EMPTY_F());
  const [draft, setDraft] = useState(EMPTY_F());
  const [drawer, setDrawer] = useState(false);
  if (!k) {
    return (
      <div className="explore-page xp-page page">
        <div><button className="btn-g u-16" onClick={goBack}>← Back</button></div>
        <div className="card u-39"><div className="u-40">This service was not found</div></div>
      </div>
    );
  }
  const fCount = nSel(filters);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hay = (a) => [a.name, a.spec, a.specLabel].concat(a.topics, a.langList, a.expertise).join(" ").toLowerCase();
  const pass = (a) => words.every((w) => hay(a).indexOf(w) > -1) && matchF(a, filters) && (svc === "both" || offersService(a.id, svc));
  const rank = (a) => (a.sub || a.fol ? 1 : 0);
  const sortFn = (x, y) => (sort === "rating" ? Number(y.ratingAvg) - Number(x.ratingAvg) : sort === "exp" ? y.yearsN - x.yearsN : sort === "fol" ? y.followersN - x.followersN : rank(y) - rank(x) || Number(y.ratingAvg) - Number(x.ratingAvg));
  const all = app.exCards.filter(pass);
  const available = all.filter((a) => a.avail === "Online").sort(sortFn);
  const busy = all.filter((a) => a.avail === "Busy").sort(sortFn);
  const wa = inst.wait ? app.exCards.find((a) => a.id === inst.wait.astroId) : null;
  const clearAll = () => { setSvc("both"); setQ(""); setFilters(EMPTY_F()); };
  const status = () => navigate("/services/instant/waiting");
  const begin = (a, mode, service) => inst.begin(a, service, mode);
  return (
    <div className="explore-page xp-page page il-page">
      <div><button className="btn-g u-16" onClick={goBack}>← Back</button></div>
      <div className="il-head">
        <h1 className="xp-h1">Instant Call &amp; Chat</h1>
        <div className="il-tabs" role="tablist" aria-label="Instant Call & Chat or History">
          {TABS.map(([key, label]) => (
            <button key={key} role="tab" aria-selected={key === tab} className={"il-tab" + (key === tab ? " on" : "")} onClick={() => { if (key !== tab) navigate("/services/" + key); }}>{label}</button>
          ))}
        </div>
        {kind === "history" ? null : (
          <>
            <div className="il-sub"><span>{available.length + " available · " + busy.length + " busy"}</span><span className="il-wallet">Wallet <b>{inr(app.walletNow)}</b> <button className="in-link" onClick={app.openTop}>Recharge</button></span></div>
          </>
        )}
      </div>
      {kind === "history" ? <InstantHistory /> : (
        <>
          {wa ? (
            <div className="il-banner" role="status">
              <div><b>{inst.wait.state === "ready" ? wa.name + " is ready for you" : "You’re #" + inst.myPos + " in line for " + wa.name}</b><span>{inst.wait.kind === "call" ? "Instant Call" : "Instant Chat"} waiting list · free to wait</span></div>
              <button className="btn-p il-b" onClick={status}>View status</button>
            </div>
          ) : null}
          <div className="ir-sw il-svc" role="group" aria-label="Show astrologers for">{SVCS.map(([key, label]) => (<button key={key} type="button" aria-pressed={svc === key} className={svc === key ? "on" : ""} onClick={() => setSvc(key)}>{label}</button>))}</div>
          <div className="il-tools">
            <label className="il-search">
              <span className="sr-only">Search astrologers</span>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, specialization, expertise, topic or language" />
            </label>
            <button className="xp-filterbtn" onClick={() => { setDraft(filters); setDrawer(true); }}>{fCount ? "Filters (" + fCount + ")" : "Filters"}</button>
            <select className="inp il-sort" aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>{SORTS.map((s) => (<option key={s[0]} value={s[0]}>{s[1]}</option>))}</select>
          </div>
          <section aria-label="Available astrologers">
            <h2 className="il-sec">Available Astrologers</h2>
            {available.length ? (
              <div className="ir-list">{available.map((a) => (<InstantRow key={a.id} a={a} inst={inst} onStatus={status} onBegin={begin} />))}</div>
            ) : (<p className="il-none">No astrologers match. <button className="in-link" onClick={clearAll}>Clear search and filters</button></p>)}
          </section>
          {busy.length ? (
            <section aria-label="Busy astrologers">
              <h2 className="il-sec">Busy Astrologers</h2>
              <p className="il-note"><b>Join Waiting List</b> holds your place in line. It is free to wait and you pay only when your turn starts. <b>Notify me</b> is a free alert: it does not hold a place.</p>
              <div className="ir-list">{busy.map((a) => (<InstantRow key={a.id + svc} a={a} busy prefer={svc === "both" ? "" : svc} inst={inst} onStatus={status} onBegin={begin} />))}</div>
            </section>
          ) : null}
        </>
      )}
      {drawer ? <FiltersDrawer cards={app.exCards} groups={GROUPS_I} draft={draft} setDraft={setDraft} onClose={() => setDrawer(false)} onApply={() => { setFilters(draft); setDrawer(false); }} /> : null}
    </div>
  );
}

export default InstantList;
