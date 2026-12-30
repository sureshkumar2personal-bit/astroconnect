import React, { useState } from "react";
import { CITIES } from "../../pages/Kundli/kundliData";

const OPTION = "cursor-pointer rounded-[10px] px-[12px] py-[10px] text-ink [&:hover]:bg-[rgba(var(--ln),.18)]";

// Place of birth: type to search a list of Indian cities, or keep any text you typed.
// Used on Add/Edit Birth Profile and on Edit Profile; the caller passes its own label and input classes.
export default function PlaceField({ value, onChange, id = "kd-b4", label = "Place of birth", wrapClass = "", labelClass = "", inputClass = "" }) {
  const [open, setOpen] = useState(false);
  const q = value.trim().toLowerCase();
  const hits = q ? CITIES.filter((c) => c.toLowerCase().includes(q)).sort((a, b) => (b.toLowerCase().startsWith(q) ? 1 : 0) - (a.toLowerCase().startsWith(q) ? 1 : 0)).slice(0, 6) : [];
  const exact = hits.some((c) => (c + ", India").toLowerCase() === q);
  return (
    <div className={wrapClass + " relative"}>
      <label className={labelClass} htmlFor={id}>{label}</label>
      <input id={id} className={inputClass} role="combobox" aria-expanded={open && !!q && !exact} aria-controls={id + "-list"} autoComplete="off" placeholder="Search a city, or type any place" value={value} onChange={(e) => { onChange(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)} onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }} />
      {open && q && !exact ? (
        <ul id={id + "-list"} className="absolute inset-x-0 top-full z-20 mx-0 mt-[4px] mb-0 list-none rounded-[14px] border border-[rgba(var(--ln),.35)] bg-[color-mix(in_srgb,rgb(var(--bg0))_92%,var(--glass-base))] p-[6px] shadow-[0_10px_30px_rgba(0,0,0,.35)]" role="listbox">
          {hits.map((c) => (<li key={c} className={OPTION} role="option" aria-selected="false" onMouseDown={(e) => { e.preventDefault(); onChange(c + ", India"); setOpen(false); }}>{c + ", India"}</li>))}
          <li role="option" aria-selected="false" className={OPTION + " italic opacity-80"} onMouseDown={(e) => { e.preventDefault(); setOpen(false); }}>{"Use “" + value.trim() + "” as typed"}</li>
        </ul>
      ) : null}
    </div>
  );
}
