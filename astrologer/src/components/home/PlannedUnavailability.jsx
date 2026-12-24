import { useState } from 'react';
import { PendingTag } from '@/components/ui/primitives.jsx';
import { hasActiveSession } from '@/hooks/useCalls.js';
import { TODAY, isoDay } from '@/lib/format.js';

// Planned Unavailability dialog (AD-09): same effect as DND for a future period; profile hidden and
// no new bookings. Confirmed appointments stay valid; closing a date with bookings is a separate
// appointment workflow. Maximum length / notice period: AP-01-15.
// Saved value: { dates: [YYYY-MM-DD, …] } (whole days).
// Dates are picked week by week from today up to 90 days ahead. Older { start, end } ranges are read as a list.
const RANGE = 90;
const WEEK = 7;
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const puDatesOf = (pu) => {
  if (!pu) return [];
  if (Array.isArray(pu.dates)) return pu.dates;
  if (!pu.start) return [];
  const out = []; const end = pu.end || pu.start;
  for (let d = new Date(`${pu.start}T00:00`); isoDay(d) <= end; d = addDays(d, 1)) out.push(isoDay(d));
  return out;
};

export default function PlannedUnavailability({ pu, onSave, onCancelPeriod, onClose }) {
  const today = new Date(TODAY); today.setHours(0, 0, 0, 0);
  const [picked, setPicked] = useState(() => new Set(puDatesOf(pu)));
  const [week, setWeek] = useState(0);
  const [err, setErr] = useState('');
  const lastWeek = Math.ceil(RANGE / WEEK) - 1;
  const first = week * WEEK;
  const days = Array.from({ length: Math.min(WEEK, RANGE - first) }, (_, i) => addDays(today, first + i));
  const fmt = (d, o) => d.toLocaleDateString('en-IN', o);
  const toggle = (iso) => { setErr(''); setPicked((p) => { const n = new Set(p); if (n.has(iso)) n.delete(iso); else n.add(iso); return n; }); };
  const save = () => {
    const lo = isoDay(today); const hi = isoDay(addDays(today, RANGE - 1));
    const dates = [...picked].filter((d) => d >= lo && d <= hi).sort();
    if (!dates.length) return setErr('Tick at least one date you are unavailable.');
    if (hasActiveSession()) return setErr('Finish your ongoing Call/Chat first.');
    onSave({ dates });
  };
  return (
    <>
      <p className="sm">
        Same feature as DND, set for a future period. During it your profile is hidden and no new service can be booked.
        Confirmed appointments remain valid; closing a date with bookings is a separate{' '}
        <a href="#/work/appointments/calendar" onClick={onClose}>appointment workflow</a>.
      </p>
      <div className="form pu-form">
        <div className="pu-week">
          <div className="pu-week__nav">
            <button type="button" className="pu-week__arr" aria-label="Previous 7 days" disabled={week === 0} onClick={() => setWeek((w) => w - 1)}>‹</button>
            <strong>{fmt(days[0], { day: 'numeric', month: 'short' })} – {fmt(days[days.length - 1], { day: 'numeric', month: 'short', year: 'numeric' })}</strong>
            <button type="button" className="pu-week__arr" aria-label="Next 7 days" disabled={week >= lastWeek} onClick={() => setWeek((w) => w + 1)}>›</button>
          </div>
          {days.map((d) => {
            const iso = isoDay(d); const off = picked.has(iso);
            return (
              <label key={iso} className={`pu-day${off ? ' is-off' : ''}`}>
                <input type="checkbox" checked={off} onChange={() => toggle(iso)} />
                <span className="pu-day__d">{fmt(d, { weekday: 'long' })}<small>{fmt(d, { day: 'numeric', month: 'short', year: 'numeric' })}</small></span>
                <span className="pu-day__s">{off ? 'Unavailable' : 'Available'}</span>
              </label>
            );
          })}
        </div>
        <span className="pu-week__count">{picked.size} date{picked.size === 1 ? '' : 's'} marked Unavailable</span>
        <span className="muted sm">Maximum length and notice period: <PendingTag id="AP-01-15" /></span>
        <p className="warn-t sm" role="alert">{err}</p>
      </div>
      <div className="actions">
        {puDatesOf(pu).length > 0 && <button type="button" className="btn btn-o danger" onClick={onCancelPeriod}>Cancel period</button>}
        <button type="button" className="btn btn-o" onClick={onClose}>Close</button>
        <button type="button" className="btn btn-p" onClick={save}>{puDatesOf(pu).length ? 'Save changes' : 'Set period'}</button>
      </div>
    </>
  );
}
