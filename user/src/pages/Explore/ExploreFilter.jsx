import React, { useState } from "react";
import { IC } from "./exploreIcons";
import { CLOSE } from "./ExploreSearch";

// Tailwind classes used in more than one place. "!" on a font size or weight keeps it over [font:inherit].
const MENU_BTN = "flex min-h-[43px] w-full cursor-pointer items-center justify-between gap-[8px] border-0 border-l-[3px] border-solid px-[14px] py-0 text-left text-ink [font:inherit] text-[15px]! to-700:px-[8px] to-700:text-[14px]! ";
const MENU_ON = "border-l-acc bg-(--surf) font-semibold!", MENU_OFF = "border-l-transparent bg-transparent";
const ALL_BTN = "min-h-[32px] cursor-pointer border-0 bg-transparent px-[4px] py-0 text-acc [font:inherit] text-[14px]! font-semibold!";
const TICK = "grid h-[20px] w-[20px] flex-none place-items-center rounded-[50%] border-2 border-solid text-white ";
const TICK_ON = "border-[#5a3cc0] bg-[#5a3cc0] [:root[data-theme='dark']_&]:border-acc", TICK_OFF = "border-subtle";

const Ico = ({ d, size = 18, w = 1.8 }) => (<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>);

// Sort & Filter, shown inside the Explore search window: groups on the left, choices on the right, Reset and Apply below.
// Nothing ticked in a group means every astrologer. draft: { sort, f }. A group with key "sort" sets the order; the first option is the default.
export default function ExploreFilter({ groups, draft, setDraft, onReset, onApply, onBack }) {
  const [key, setKey] = useState(groups[0].key);
  const g = groups.find((x) => x.key === key);
  const isSort = (x) => x.key === "sort";
  const picked = (x) => (isSort(x) ? [draft.sort] : draft.f[x.key]);
  const chosen = (x) => (isSort(x) ? draft.sort !== x.opts[0] : draft.f[x.key].length > 0);
  const set = (list) => setDraft({ ...draft, f: { ...draft.f, [g.key]: list } });
  const cur = picked(g), one = isSort(g) || g.single;
  const tap = (o) => {
    if (isSort(g)) setDraft({ ...draft, sort: o });
    else if (g.single) set(cur[0] === o ? [] : [o]);
    else set(cur.includes(o) ? cur.filter((x) => x !== o) : cur.concat(o));
  };
  return (
    <>
      <div className="flex flex-none items-center gap-[6px] border-b border-b-[rgba(var(--ln),.25)] px-[10px] py-[8px]">
        <button type="button" className={CLOSE} aria-label="Close filter, back to search" autoFocus onClick={onBack}><Ico d={IC.close} size={20} /></button>
        <h2 className="m-0 flex-1 font-text text-[18px]/[normal] font-semibold">Sort &amp; Filter</h2>
      </div>
      <div className="flex h-[430px] min-h-0 flex-[1_1_auto]">
        <div className="w-[190px] flex-none overflow-y-auto bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--surf))] to-700:w-[122px]" role="group" aria-label="Filter groups">
          {groups.map((x) => (<button key={x.key} type="button" className={MENU_BTN + (x.key === key ? MENU_ON : MENU_OFF)} aria-current={x.key === key} onClick={() => setKey(x.key)}>{x.title}{chosen(x) ? <i className="h-[7px] w-[7px] flex-none rounded-[50%] bg-acc" role="img" aria-label="chosen" /> : null}</button>))}
        </div>
        <div className="min-w-0 flex-1 overflow-y-auto px-[14px] py-[8px]" role={one ? "radiogroup" : "group"} aria-label={g.title}>
          {one ? null : <div className="flex items-center justify-end gap-[6px] text-subtle"><button type="button" className={ALL_BTN} onClick={() => set(g.opts.slice())}>Select all</button><span aria-hidden="true">·</span><button type="button" className={ALL_BTN} onClick={() => set([])}>Clear</button></div>}
          {g.opts.map((o) => (
            <button key={o} type="button" className="flex min-h-[42px] w-full cursor-pointer items-center gap-[12px] border-0 bg-transparent p-[4px] text-left text-ink [font:inherit] text-[15px]!" role={one ? "radio" : "checkbox"} aria-checked={cur.includes(o)} onClick={() => tap(o)}><span className={TICK + (cur.includes(o) ? TICK_ON : TICK_OFF)} aria-hidden="true">{cur.includes(o) ? <Ico d={IC.check} size={13} w={3} /> : null}</span>{o}</button>
          ))}
        </div>
      </div>
      <div className="flex flex-none gap-[10px] border-t border-t-[rgba(var(--ln),.25)] px-[14px] py-[10px]">
        <button type="button" className="btn-g flex-[0_0_32%] rounded-[10px]" onClick={onReset}>Reset</button>
        <button type="button" className="btn-p flex-1 rounded-[10px]" onClick={onApply}>Apply</button>
      </div>
    </>
  );
}
