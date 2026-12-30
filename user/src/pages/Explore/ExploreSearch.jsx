import React, { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { IC } from "./exploreIcons";
import ExploreFilter from "./ExploreFilter";

// Tailwind classes. "!" on a font size or weight keeps it over [font:inherit]. CLOSE is also used by ExploreFilter.
export const CLOSE = "flex flex-none cursor-pointer rounded-[10px] border-0 bg-transparent p-[10px] text-muted";
const FILTER_BTN = "inline-flex min-h-[44px] flex-none cursor-pointer items-center justify-center gap-[8px] rounded-[10px] border border-solid bg-transparent px-[16px] py-0 whitespace-nowrap [font:inherit] text-[15px]! font-semibold! to-700:order-3 to-700:flex-[1_1_0] ";
const ITEM = "m-0 flex min-h-[42px] cursor-pointer items-center gap-[10px] rounded-[10px] px-[10px] py-[6px] text-[15px] [&>svg]:flex-none [&>svg]:text-acc";
const HEADING = "mx-0 mt-0 mb-[10px] font-text text-[14px]/[normal] font-semibold text-muted";
const TILE = "flex min-h-[72px] min-w-0 cursor-pointer flex-col items-center justify-center gap-[6px] rounded-[12px] border-0 py-[8px] text-ink [font:inherit] text-[14px]! [&>svg]:text-acc [&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_24%,var(--glass-base))] ";
const SERVICE_TILE = "bg-[color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] px-[4px] font-semibold! to-700:px-[2px] to-700:text-[13px]!", LINK_TILE = "bg-transparent px-[4px]";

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
  return i < 0 ? label : <>{label.slice(0, i)}<mark className="bg-transparent font-bold text-acc">{label.slice(i, i + t.length)}</mark>{label.slice(i + t.length)}</>;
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
  const tiles = (rows, cls, tile) => (<div className={"grid gap-[10px] " + cls}>{rows.map(([name, icon, to]) => (<button key={name} type="button" className={TILE + tile} onClick={() => go(to)}><Ico d={IC[icon]} size={22} />{name}</button>))}</div>);
  return createPortal(
    <div className="fixed inset-0 z-200 flex items-start justify-center bg-[rgba(8,5,26,.6)] px-[16px] pt-[80px] pb-[16px] [backdrop-filter:blur(6px)] to-700:pt-[16px]" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={win} className="box-border flex max-h-full w-[min(760px,100%)] flex-col rounded-[18px] border border-solid border-[rgba(var(--ln),.35)] bg-(--surf) font-text leading-[1.4] text-ink shadow-[0_24px_60px_rgba(0,0,0,.4)] [&_*]:box-border [&_button:focus-visible]:outline-offset-[-2px]" role="dialog" aria-modal="true" aria-label="Search astrologers" onKeyDown={onWinKey}>
        {view === "filter" ? <ExploreFilter groups={groups} draft={draft} setDraft={setDraft} onReset={() => setDraft(emptyDraft())} onApply={search} onBack={back} /> : (<>
        <div className="flex flex-none items-center gap-[6px] border-b border-b-[rgba(var(--ln),.25)] py-[10px] pr-[10px] pl-[18px] to-700:flex-wrap to-700:px-[10px] to-700:py-[8px]" role="search">
          <div className="flex min-w-0 flex-1 items-center gap-[10px] text-acc to-700:order-1 to-700:flex-[1_1_calc(100%-52px)] to-700:pl-[4px] [&>svg]:flex-none">
            <Ico d={IC.search} />
            <input ref={input} className="h-[44px] min-w-0 flex-1 border-0 bg-transparent p-0 text-ellipsis text-ink [box-shadow:none] [font:inherit] [outline:0]! text-[16px]! placeholder:text-subtle placeholder:opacity-100" type="text" role="combobox" aria-label="Search astrologers" aria-autocomplete="list" aria-expanded={shown} aria-controls={id} aria-activedescendant={shown && at > -1 ? id + at : undefined} autoComplete="off"
              placeholder="Search category, astrologer or language" value={text} onChange={(e) => type(e.target.value)} onKeyDown={onInputKey} />
          </div>
          <button ref={filterBtn} type="button" className={FILTER_BTN + (nf ? "border-acc text-acc" : "border-[rgba(var(--ln),.35)] text-ink")} onClick={() => setView("filter")}><Ico d={IC.sliders} />{nf ? "Filter · " + nf : "Filter"}</button>
          <button type="button" className="btn-p min-h-[44px] flex-none rounded-[10px] px-[22px] py-0 to-700:order-4 to-700:flex-[1_1_0]" onClick={search}>Search</button>
          <button type="button" className={CLOSE + " to-700:order-2"} aria-label="Close search" onClick={onClose}><Ico d={IC.close} size={20} /></button>
        </div>
        <div className="max-h-[420px] min-h-0 overflow-y-auto px-[18px] pt-[16px] pb-[18px] to-700:px-[12px] to-700:py-[14px]">
          {shown ? (
            <ul id={id} className="m-0 list-none p-0" role="listbox" aria-label="Suggestions" onMouseDown={(e) => e.preventDefault()}>
              {list.map((x, i) => (<li key={x.kind + x.label} id={id + i} role="option" aria-selected={i === at} className={ITEM + (i === at ? " bg-[color-mix(in_srgb,rgb(var(--gl))_18%,var(--glass-base))]" : "")} onMouseEnter={() => setAt(i)} onClick={() => onChoose(x, draft)}><Ico d={IC[x.icon]} size={17} /><span className="min-w-0 flex-1"><Marked label={x.label} text={text} /></span><small className="flex-none text-[12px] text-subtle">{x.kind}</small></li>))}
            </ul>
          ) : typing ? <p className="m-0 p-[10px] text-[15px] text-subtle">No suggestions</p> : (
            <>
              <h2 className={HEADING}>Top Services</h2>{tiles(SERVICES, "mb-[18px] grid-cols-3", SERVICE_TILE)}
              <h2 className={HEADING}>Quick Links</h2>{tiles(LINKS, "grid-cols-4", LINK_TILE)}
            </>
          )}
        </div>
        </>)}
      </div>
    </div>, document.body);
}
