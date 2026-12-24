import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { IC } from "./exploreIcons";
import ExploreFilter from "./ExploreFilter";
import "./ExploreSearch.css";

const Ico = ({ d, size = 18 }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>);

// Where the typed text starts a word of the label (-1 when it does not).
const startOf = (label, t) => {
  const l = label.toLowerCase();
  for (let i = l.indexOf(t); i > -1; i = l.indexOf(t, i + 1)) if (i === 0 || !/[a-z0-9]/.test(l[i - 1])) return i;
  return -1;
};

// Names that start with the text come first, then a later word ("iyer"), then related words ("job" finds Career).
export function suggest(items, text) {
  const t = text.trim().toLowerCase();
  if (!t) return []; // suggestions only while typing
  const rank = (x) => { const i = startOf(x.label, t); return i === 0 ? 0 : i > 0 ? 1 : startOf(x.words || "", t) > -1 ? 2 : 3; };
  return items.map((x) => [rank(x), x]).filter(([r]) => r < 3).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
}

function Marked({ label, text }) {
  const t = text.trim().toLowerCase(), i = t ? startOf(label, t) : -1;
  return i < 0 ? label : <>{label.slice(0, i)}<mark>{label.slice(i, i + t.length)}</mark>{label.slice(i + t.length)}</>;
}

const keepInView = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ block: "nearest" }); };

// Shown before typing.
const SERVICES = [["Text Questions", "ask", "/text/new"], ["Appointment", "calendar", "/appt/book"], ["Call & Chat", "phone", "/services/call"]];
const LINKS = [["Wallet", "wallet", "/wallet"], ["Help", "question", "/help"], ["My Activity", "activity", "/activity"], ["Profile", "user", "/profile"]];

// The Explore search window, opened by the search icon beside the heading: search box, Filter and Search. Filter shows Sort & Filter in the same window.
// Shortcuts before typing, suggestions while typing (categories, languages, astrologers). Nothing changes on the page until Search or a suggestion is chosen.
export default function ExploreSearch({ start, cat, groups, startDraft, emptyDraft, items, onChoose, onSearch, onClose }) {
  const id = useId();
  const navigate = useNavigate();
  const win = useRef(null), input = useRef(null), filterBtn = useRef(null);
  const [text, setText] = useState(start);
  const [draft, setDraft] = useState(startDraft);
  const [view, setView] = useState("search");
  const [at, setAt] = useState(-1);
  const typing = !!text.trim() && text !== cat; // a chosen category in the box is not typed text, so it opens no list
  const list = typing ? suggest(items, text) : [];
  const shown = list.length > 0;
  useEffect(() => { if (at > -1) keepInView(id + at); }, [at, id]);
  // The page behind does not scroll; closing returns to the search icon.
  useEffect(() => {
    const back = document.activeElement, old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    input.current.focus();
    return () => { document.body.style.overflow = old; if (back && back.isConnected) back.focus({ preventScroll: true }); };
  }, []);
  const nf = Object.values(draft.f).filter((l) => l.length).length + (draft.sort !== emptyDraft().sort ? 1 : 0);
  const back = () => { setView("search"); setTimeout(() => filterBtn.current && filterBtn.current.focus(), 0); };
  const type = (v) => { setText(v); setAt(-1); };
  const search = () => onSearch(text.trim(), draft);
  const go = (to) => { onClose(); navigate(to); };
  const onInputKey = (e) => {
    if (e.key === "Enter") { e.preventDefault(); if (at > -1 && list[at]) onChoose(list[at], draft); else search(); }
    else if (shown && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      setAt(e.key === "ArrowDown" ? (at + 1) % list.length : at < 1 ? list.length - 1 : at - 1);
    }
  };
  const onWinKey = (e) => {
    if (e.key === "Escape") { if (view === "filter") back(); else onClose(); return; }
    if (e.key !== "Tab") return;
    const f = win.current.querySelectorAll("input,button"), first = f[0], last = f[f.length - 1]; // Tab stays inside the window
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  const tiles = (rows, cls) => (<div className={cls}>{rows.map(([name, icon, to]) => (<button key={name} type="button" onClick={() => go(to)}><Ico d={IC[icon]} size={22} />{name}</button>))}</div>);
  return createPortal(
    <div className="xs-over" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={win} className="xs-win" role="dialog" aria-modal="true" aria-label="Search astrologers" onKeyDown={onWinKey}>
        {view === "filter" ? <ExploreFilter groups={groups} draft={draft} setDraft={setDraft} onReset={() => setDraft(emptyDraft())} onApply={search} onBack={back} /> : (<>
        <div className="xs-bar" role="search">
          <div className="xs-box">
            <Ico d={IC.search} />
            <input ref={input} type="text" role="combobox" aria-label="Search astrologers" aria-autocomplete="list" aria-expanded={shown} aria-controls={id} aria-activedescendant={shown && at > -1 ? id + at : undefined} autoComplete="off"
              placeholder="Search category, astrologer or language" value={text} onChange={(e) => type(e.target.value)} onKeyDown={onInputKey} />
          </div>
          <button ref={filterBtn} type="button" className={"xs-fbtn" + (nf ? " set" : "")} onClick={() => setView("filter")}><Ico d={IC.sliders} />{nf ? "Filter · " + nf : "Filter"}</button>
          <button type="button" className="btn-p xs-go" onClick={search}>Search</button>
          <button type="button" className="xs-x" aria-label="Close search" onClick={onClose}><Ico d={IC.close} size={20} /></button>
        </div>
        <div className="xs-body">
          {shown ? (
            <ul id={id} className="xs-sug" role="listbox" aria-label="Suggestions" onMouseDown={(e) => e.preventDefault()}>
              {list.map((x, i) => (<li key={x.kind + x.label} id={id + i} role="option" aria-selected={i === at} className={i === at ? "at" : ""} onMouseEnter={() => setAt(i)} onClick={() => onChoose(x, draft)}><Ico d={IC[x.icon]} size={17} /><span><Marked label={x.label} text={text} /></span><small>{x.kind}</small></li>))}
            </ul>
          ) : typing ? <p className="xs-none">No suggestions</p> : (
            <>
              <h2>Top Services</h2>{tiles(SERVICES, "xs-svc")}
              <h2>Quick Links</h2>{tiles(LINKS, "xs-links")}
            </>
          )}
        </div>
        </>)}
      </div>
    </div>, document.body);
}
