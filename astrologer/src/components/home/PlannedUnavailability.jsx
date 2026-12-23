import { useState } from 'react';
import { PendingTag } from '@/components/ui/primitives.jsx';
import { hasActiveSession } from '@/hooks/useCalls.js';
import { TODAY, isoDay } from '@/lib/format.js';

// Planned Unavailability dialog (AD-09): same effect as DND for a future period; profile hidden and
// no new bookings. Confirmed appointments stay valid; closing a date with bookings is a separate
// appointment workflow. Maximum length / notice period: AP-01-15.
// A period is { start, end } dates (YYYY-MM-DD) with optional { startTime, endTime } (HH:MM).
// No times = All day (also how periods saved before times existed are read). One day or several consecutive days.
export default function PlannedUnavailability({ pu, onSave, onCancelPeriod, onClose }) {
  const today = isoDay(TODAY);
  const [start, setStart] = useState(pu?.start || '2026-12-10');
  const [end, setEnd] = useState(pu?.end || pu?.start || '2026-12-19');
  const [allDay, setAllDay] = useState(!pu?.startTime);
  const [startTime, setStartTime] = useState(pu?.startTime || '09:00');
  const [endTime, setEndTime] = useState(pu?.endTime || '18:00');
  const [err, setErr] = useState('');
  const edit = (set) => (e) => { setErr(''); set(e.target.value); };
  const save = () => {
    if (!start || !end) return setErr('Choose the From and To dates.');
    if (start < today) return setErr('The From date cannot be in the past.');
    if (!allDay && (!startTime || !endTime)) return setErr('Choose the From and To times, or tick All day.');
    const from = `${start}T${allDay ? '00:00' : startTime}`;
    const to = `${end}T${allDay ? '23:59' : endTime}`;
    if (to <= from) return setErr('The end date and time must be after the start.');
    if (hasActiveSession()) return setErr('Finish your ongoing Call/Chat first.');
    onSave(allDay ? { start, end } : { start, end, startTime, endTime });
  };
  return (
    <>
      <p className="sm">
        Same feature as DND, set for a future period. During it your profile is hidden and no new service can be booked.
        Confirmed appointments remain valid; closing a date with bookings is a separate{' '}
        <a href="#/work/appointments/calendar" onClick={onClose}>appointment workflow</a>.
      </p>
      <div className="form">
        <label className="check pu-allday"><input type="checkbox" checked={allDay} onChange={(e) => { setErr(''); setAllDay(e.target.checked); }} /> All day</label>
        <div className="grid2">
          <label><span className="req">From Date</span><input type="date" value={start} min={today} onChange={(e) => { setErr(''); setStart(e.target.value); if (end < e.target.value) setEnd(e.target.value); }} /></label>
          {!allDay && <label><span className="req">From Time</span><input type="time" value={startTime} onChange={edit(setStartTime)} /></label>}
          <label><span className="req">To Date</span><input type="date" value={end} min={start || today} onChange={edit(setEnd)} /></label>
          {!allDay && <label><span className="req">To Time</span><input type="time" value={endTime} onChange={edit(setEndTime)} /></label>}
        </div>
        <span className="muted sm">Maximum length and notice period: <PendingTag id="AP-01-15" /></span>
        <p className="warn-t sm" role="alert">{err}</p>
      </div>
      <div className="actions">
        {pu?.start && <button type="button" className="btn btn-o danger" onClick={onCancelPeriod}>Cancel period</button>}
        <button type="button" className="btn btn-o" onClick={onClose}>Close</button>
        <button type="button" className="btn btn-p" onClick={save}>{pu?.start ? 'Save changes' : 'Set period'}</button>
      </div>
    </>
  );
}
