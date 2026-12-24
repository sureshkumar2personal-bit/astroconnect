import { useId, useState } from 'react';
import Icon from '@/components/ui/Icon.jsx';
import { LOCATIONS } from '@/data/locations.js';

// Searchable inputs used by Edit Profile: Combo (one value with suggestions), TagInput (several values as
// removable tags in one field) and Location (Country → State → City).

const EMPTY = '—';
export const splitList = (v) => (!v || v === EMPTY ? [] : v.split(',').map((x) => x.trim()).filter(Boolean));
export const joinList = (a) => a.map((x) => x.trim()).filter(Boolean).join(', ') || EMPTY;

/** Options starting with the typed text first, then those containing it. */
export function matches(options, q, exclude = []) {
  const t = q.trim().toLowerCase();
  const pool = options.filter((o) => !exclude.includes(o));
  if (!t) return pool;
  const starts = pool.filter((o) => o.toLowerCase().startsWith(t) || o.toLowerCase().split(/[\s(]+/).some((w) => w.startsWith(t)));
  const has = t.length < 3 ? [] : pool.filter((o) => !starts.includes(o) && o.toLowerCase().includes(t));
  return [...starts, ...has];
}

/** Text field with a suggestion list. strict = the value must come from the list. */
export function Combo({ id, value, onChange, options, placeholder, strict, disabled, exclude, onPick, ariaLabel }) {
  const [q, setQ] = useState(null); // text being typed (null = show value)
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const lid = useId();
  const text = q ?? value ?? '';
  const list = matches(options, q ?? '', exclude).slice(0, 8);
  const pick = (o) => { setQ(null); setOpen(false); if (onPick) onPick(o); else onChange(o); };
  const commit = () => {
    if (q === null) return;
    if (strict) { const m = options.find((o) => o.toLowerCase() === q.trim().toLowerCase()); if (m) onChange(m); }
    else if (!onPick) onChange(q.trim());
    setQ(null);
  };
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, list.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (open && list[hi]) pick(list[hi]); else if (onPick && q?.trim()) pick(q.trim()); else commit(); }
    else if (e.key === 'Escape') { setOpen(false); setQ(null); }
  };
  return (
    <div className="pf-combo">
      <input id={id} value={text} placeholder={placeholder} disabled={disabled} autoComplete="off" aria-label={ariaLabel}
        role="combobox" aria-expanded={open && list.length > 0} aria-controls={lid} aria-autocomplete="list"
        onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); }}
        onFocus={() => setOpen(true)} onBlur={() => { setTimeout(() => setOpen(false), 120); commit(); }} onKeyDown={key} />
      <Icon name="chevronDown" size={15} className="pf-combo__ic" />
      {open && !disabled && list.length > 0 && (
        <ul id={lid} role="listbox" className="pf-combo__list">
          {list.map((o, i) => (
            <li key={o} role="option" aria-selected={i === hi} className={i === hi ? 'is-hi' : ''}
              onMouseDown={(e) => { e.preventDefault(); pick(o); }}>{o}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** One field holding several values as removable tags (Education, Certifications, Specialization).
 *  Pick a suggestion, or press Enter or comma, to add; Backspace in the empty field removes the last tag.
 *  Duplicates are ignored. Stored comma-separated. */
export function TagInput({ id, value, onChange, options, placeholder, label }) {
  const items = splitList(value);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const lid = useId();
  const list = matches(options, q, items).slice(0, 8);
  const add = (raw) => {
    const t = raw.replace(/,/g, ' ').trim();
    setQ(''); setHi(0);
    if (!t) return;
    const known = options.find((o) => o.toLowerCase() === t.toLowerCase()) || t;
    if (!items.some((x) => x.toLowerCase() === known.toLowerCase())) onChange(joinList([...items, known]));
  };
  const remove = (t) => onChange(joinList(items.filter((x) => x !== t)));
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, list.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
    else if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(open && q.trim() && list[hi] && list[hi].toLowerCase().startsWith(q.trim().toLowerCase()) ? list[hi] : q); }
    else if (e.key === 'Backspace' && !q && items.length) remove(items[items.length - 1]);
    else if (e.key === 'Escape') setOpen(false);
  };
  return (
    <div className="pf-tags" onClick={(e) => e.currentTarget.querySelector('input')?.focus()}>
      {items.map((t) => (
        <span key={t} className="pf-tag">{t}
          <button type="button" aria-label={`Remove ${t}`} onClick={(e) => { e.stopPropagation(); remove(t); }}><Icon name="close" size={11} /></button>
        </span>
      ))}
      <input id={id} value={q} placeholder={items.length ? '' : placeholder} autoComplete="off" aria-label={label}
        role="combobox" aria-expanded={open && list.length > 0} aria-controls={lid} aria-autocomplete="list"
        onChange={(e) => { const v = e.target.value; if (v.includes(',')) add(v); else { setQ(v); setOpen(true); setHi(0); } }}
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)} onKeyDown={key} />
      {open && list.length > 0 && (
        <ul id={lid} role="listbox" className="pf-combo__list">
          {list.map((o, i) => (
            <li key={o} role="option" aria-selected={i === hi} className={i === hi ? 'is-hi' : ''}
              onMouseDown={(e) => { e.preventDefault(); add(o); }}>{o}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Split a stored "City, State, Country" into its parts. */
export function parseLocation(v) {
  const p = splitList(v);
  if (p.length >= 3) return { city: p[0], state: p.slice(1, -1).join(', '), country: p[p.length - 1] };
  return { city: p[0] || '', state: p[1] || '', country: '' };
}
// Every "City, State, Country" from the location list, for one searchable Location field.
const ALL_LOCATIONS = Object.entries(LOCATIONS).flatMap(([country, states]) =>
  Object.entries(states).flatMap(([state, cities]) => cities.map((city) => `${city}, ${state}, ${country}`)));
/** Matches by city first, then by state or country. */
function locationMatches(q) {
  const t = q.trim().toLowerCase();
  if (!t) return [];
  const city = ALL_LOCATIONS.filter((l) => l.toLowerCase().startsWith(t));
  const rest = ALL_LOCATIONS.filter((l) => !city.includes(l) && l.toLowerCase().split(', ').some((p) => p.startsWith(t)));
  return [...city, ...rest];
}
/** One searchable field; choosing a suggestion stores the full "City, State, Country". */
export function Location({ id, value, onChange }) {
  const [q, setQ] = useState(null);
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const lid = useId();
  const text = q ?? (value && value !== EMPTY ? value : '');
  const list = q ? locationMatches(q).slice(0, 8) : [];
  const pick = (l) => { onChange(l); setQ(null); setOpen(false); };
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, list.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (list[hi]) pick(list[hi]); }
    else if (e.key === 'Escape') { setOpen(false); setQ(null); }
  };
  return (
    <div className="pf-combo">
      <input id={id} value={text} placeholder="Type your city, e.g. Chennai" autoComplete="off"
        role="combobox" aria-expanded={open && list.length > 0} aria-controls={lid} aria-autocomplete="list"
        onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(0); if (!e.target.value.trim()) onChange(EMPTY); }}
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => { setOpen(false); setQ(null); }, 120)} onKeyDown={key} />
      {open && list.length > 0 && (
        <ul id={lid} role="listbox" className="pf-combo__list">
          {list.map((l, i) => (
            <li key={l} role="option" aria-selected={i === hi} className={i === hi ? 'is-hi' : ''}
              onMouseDown={(e) => { e.preventDefault(); pick(l); }}>{l}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
