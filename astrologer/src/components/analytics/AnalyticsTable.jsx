import { useState } from 'react';
import Chg from './Metric.jsx';

// Shared Analytics blocks (reference "AstroConnect · Astrologer Analytics"): record tables with
// "Showing x of y" + Show more, the "Show … by day" disclosure button, and the status breakdown
// (split bar + tappable status rows). Colours come from styles/common/analytics.css.

export const PAGE = 8;

/** Rows shown per table (8, then +20 per "Show more"); reset() when the filter changes. */
export function usePager() {
  const [lim, setLim] = useState(PAGE);
  return { lim, more: () => setLim((x) => x + 20), reset: () => setLim(PAGE) };
}

/**
 * Table that stacks into label / value rows on a phone (reference `.tbl.stk`).
 * cols: [label | [label, 'r']]; rows: [{ key, cls?, cells: [node | [node, className]] }].
 */
export function DataTable({ cols, rows, tall, cmp }) {
  const c = (x) => (Array.isArray(x) ? x : [x, '']);
  return (
    <div className={'tblw' + (tall ? ' tall' : '')}>
      <table className={'atbl ' + (cmp ? 'cmp' : 'stk')}>
        <thead><tr>{cols.map((x, i) => <th key={i} className={c(x)[1]}>{c(x)[0]}</th>)}</tr></thead>
        <tbody>
          {rows.map((rw) => (
            <tr key={rw.key} className={rw.cls || undefined}>
              {rw.cells.map((x, i) => <td key={i} className={c(x)[1]} data-label={c(cols[i])[0]}>{c(x)[0]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** "Showing 8 of 17 appointments" + Show more. */
export function TableFoot({ shown, total, noun, onMore }) {
  if (!total) return null;
  return (
    <div className="tfoot">
      <span>Showing {Math.min(shown, total)} of {total.toLocaleString('en-IN')} {noun}</span>
      {total > shown && <button type="button" className="morebtn" onClick={onMore}>Show more</button>}
    </div>
  );
}

/** "Show breakdown by day" — a separate outlined button with a chevron; the table opens directly below it. */
export function Disc({ label, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="discw">
      <button type="button" className={'disc' + (open ? ' open' : '')} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>{(open ? 'Hide ' : 'Show ') + label}</span>
        <span className="disc-ic" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </span>
      </button>
      {open && <div className="disc-b">{children}</div>}
    </div>
  );
}

const w = (v, t) => (t ? Math.min(100, v / t * 100) : 0).toFixed(2) + '%';

/** Compact colour legend (dot + name) for two-colour bars. items: [[label, colour]]. */
export const BarLegend = ({ items }) => (
  <div className="blg">{items.map(([l, c]) => <span key={l}><i style={{ background: c }} />{l}</span>)}</div>
);

/**
 * One bar row (reference "Views by content type"): label above, value on the right, a rounded bar on a soft track.
 * segs: [{ v, c }] drawn side by side, each as a share of `max`. With onPick it is a toggle button.
 */
export function BarRow({ label, value, sub, segs, max, on, onPick, aria }) {
  const body = (
    <>
      <span className="brow-l">{label}</span>
      <span className="brow-v"><b className="num">{value}</b>{sub}</span>
      <span className="brow-t" role="img" aria-label={aria || `${label}: ${value}`}>
        {segs.map((x, k) => <span key={k} style={{ width: w(x.v, max), background: x.c }} />)}
      </span>
    </>
  );
  return onPick
    ? <button type="button" className={'brow' + (on ? ' on' : '')} aria-pressed={!!on} onClick={onPick}>{body}</button>
    : <div className="brow">{body}</div>;
}

/** Status breakdown: one bar row per status (count, share, change); rows are tappable when onPick is given. */
export function Breakdown({ segs, total, sel, onPick }) {
  return (
    <div className="brows brows--x">
      {segs.map((x) => (
        <BarRow key={x.id} label={x.label} value={x.n.toLocaleString('en-IN')} max={total} segs={[{ v: x.n, c: x.c }]}
          sub={<><span className="brow-p num">{total ? (x.n / total * 100).toFixed(1) + '%' : '—'}</span><span className="brow-c"><Chg c={x.chg} /></span></>}
          on={sel === x.id} onPick={onPick ? () => onPick(x.id) : null} />
      ))}
    </div>
  );
}

/** Status pill (reference `.pill`). */
export const Pill = ({ s, label }) => <span className={'pill ' + s}>{label}</span>;
export const SLAB = { answered: 'Answered', pending: 'Pending', expired: 'Expired', completed: 'Completed', upcoming: 'Upcoming', cancelled: 'Cancelled', missed: 'Missed', accepted: 'Accepted', declined: 'Declined', noresp: 'Not responded' };
