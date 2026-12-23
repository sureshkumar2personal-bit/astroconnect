import React, { useEffect, useId, useRef, useState } from "react";
import { IC } from "./exploreIcons";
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
  if (!t) return items.filter((x) => x.kind === "Category");
  const rank = (x) => { const i = startOf(x.label, t); return i === 0 ? 0 : i > 0 ? 1 : startOf(x.words || "", t) > -1 ? 2 : 3; };
  return items.map((x) => [rank(x), x]).filter(([r]) => r < 3).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
}

function Marked({ label, text }) {
  const t = text.trim().toLowerCase(), i = t ? startOf(label, t) : -1;
  return i < 0 ? label : <>{label.slice(0, i)}<mark>{label.slice(i, i + t.length)}</mark>{label.slice(i + t.length)}</>;
}

const keepInView = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ block: "nearest" }); };

// One choice in the bar (Experience, Language). Several can still be chosen in Filters; the bar then shows how many.
function Pick({ label, any, options, value, onPick }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const all = [any].concat(options);
  const cur = value.length === 1 ? all.indexOf(value[0]) : value.length ? -1 : 0;
  const text = value.length > 1 ? value.length + " selected" : value[0] || label;
  const show = () => { setAt(Math.max(0, cur)); setOpen(true); };
  const pick = (i) => { onPick(i ? [all[i]] : []); setOpen(false); };
  useEffect(() => { if (open) keepInView(id + at); }, [open, at, id]);
  const onKey = (e) => {
    if (e.key === "Escape") { setOpen(false); return; }
    if (!["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) return;
    e.preventDefault();
    if (!open) show();
    else if (e.key === "Enter" || e.key === " ") pick(at);
    else setAt(Math.min(all.length - 1, Math.max(0, at + (e.key === "ArrowDown" ? 1 : -1))));
  };
  return (
    <div className="xs-pick">
      <button type="button" className={"xs-pbtn" + (value.length ? " set" : "")} role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={id} aria-label={label + ": " + (value.length ? text : any)}
        aria-activedescendant={open ? id + at : undefined} onClick={() => (open ? setOpen(false) : show())} onKeyDown={onKey} onBlur={() => setOpen(false)}><span>{text}</span><Ico d="M6 9l6 6 6-6" size={16} /></button>
      {open ? (
        <ul id={id} className="xs-list" role="listbox" aria-label={label} onMouseDown={(e) => e.preventDefault()}>
          {all.map((o, i) => (<li key={o} id={id + i} role="option" aria-selected={i === cur} className={i === at ? "at" : ""} onMouseEnter={() => setAt(i)} onClick={() => pick(i)}><span>{o}</span>{i === cur ? <Ico d={IC.check} size={15} /> : null}</li>))}
        </ul>
      ) : null}
    </div>
  );
}

// The Explore search bar: suggestions while typing (categories, languages, astrologers), Experience, Language and Search.
export default function ExploreSearch({ value, onText, onClear, items, onChoose, exp, lang, onSearch }) {
  const id = useId();
  const input = useRef(null);
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState(false); // a chosen category in the box still opens the full list
  const [at, setAt] = useState(-1);
  const text = typed ? value : "";
  const list = open ? suggest(items, text) : [];
  const shown = list.length > 0;
  useEffect(() => { if (at > -1) keepInView(id + at); }, [at, id]);
  const show = () => { setAt(-1); setOpen(true); };
  const close = () => { setOpen(false); setAt(-1); };
  const choose = (x) => { setTyped(false); close(); onChoose(x); };
  const search = () => { close(); onSearch(); };
  const onKey = (e) => {
    if (e.key === "Escape") close();
    else if (e.key === "Enter") { e.preventDefault(); if (shown && at > -1) choose(list[at]); else search(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!shown) { show(); return; }
      setAt(e.key === "ArrowDown" ? (at + 1) % list.length : at < 1 ? list.length - 1 : at - 1);
    }
  };
  return (
    <div className="xs-bar" role="search">
      <div className="xs-box">
        <Ico d={IC.search} />
        <input ref={input} type="text" role="combobox" aria-label="Search astrologers" aria-autocomplete="list" aria-expanded={shown} aria-controls={id} aria-activedescendant={shown && at > -1 ? id + at : undefined} autoComplete="off"
          placeholder="Search category, astrologer or language" value={value} onFocus={() => { setTyped(!items.some((x) => x.kind === "Category" && x.label === value)); show(); }} onClick={() => { if (!open) show(); }}
          onBlur={close} onChange={(e) => { setTyped(true); show(); onText(e.target.value); }} onKeyDown={onKey} />
        {value ? <button type="button" className="xs-x" aria-label="Clear search" onMouseDown={(e) => e.preventDefault()} onClick={() => { onClear(); setTyped(false); input.current.focus(); }}><Ico d={IC.close} size={15} /></button> : null}
        {shown ? (
          <ul id={id} className="xs-list" role="listbox" aria-label="Suggestions" onMouseDown={(e) => e.preventDefault()}>
            {list.map((x, i) => (<li key={x.kind + x.label} id={id + i} role="option" aria-selected={i === at} className={i === at ? "at" : ""} onMouseEnter={() => setAt(i)} onClick={() => choose(x)}><Ico d={IC[x.icon]} size={17} /><span><Marked label={x.label} text={text} /></span><small>{x.kind}</small></li>))}
          </ul>
        ) : null}
      </div>
      <Pick label="Experience" any="Any experience" {...exp} />
      <Pick label="Language" any="Any language" {...lang} />
      <button type="button" className="btn-p xs-go" onClick={search}>Search</button>
    </div>
  );
}
