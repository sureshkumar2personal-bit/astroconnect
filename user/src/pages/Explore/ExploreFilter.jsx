import React, { useState } from "react";
import { IC } from "./exploreIcons";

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
      <div className="xf-head">
        <button type="button" className="xs-x" aria-label="Close filter, back to search" autoFocus onClick={onBack}><Ico d={IC.close} size={20} /></button>
        <h2>Sort &amp; Filter</h2>
      </div>
      <div className="xf-main">
        <div className="xf-menu" role="group" aria-label="Filter groups">
          {groups.map((x) => (<button key={x.key} type="button" className={x.key === key ? "on" : ""} aria-current={x.key === key} onClick={() => setKey(x.key)}>{x.title}{chosen(x) ? <i role="img" aria-label="chosen" /> : null}</button>))}
        </div>
        <div className="xf-opts" role={one ? "radiogroup" : "group"} aria-label={g.title}>
          {one ? null : <div className="xf-all"><button type="button" onClick={() => set(g.opts.slice())}>Select all</button><span aria-hidden="true">·</span><button type="button" onClick={() => set([])}>Clear</button></div>}
          {g.opts.map((o) => (
            <button key={o} type="button" className="xf-opt" role={one ? "radio" : "checkbox"} aria-checked={cur.includes(o)} onClick={() => tap(o)}><span className="xf-tick" aria-hidden="true">{cur.includes(o) ? <Ico d={IC.check} size={13} w={3} /> : null}</span>{o}</button>
          ))}
        </div>
      </div>
      <div className="xf-foot">
        <button type="button" className="btn-g" onClick={onReset}>Reset</button>
        <button type="button" className="btn-p" onClick={onApply}>Apply</button>
      </div>
    </>
  );
}
