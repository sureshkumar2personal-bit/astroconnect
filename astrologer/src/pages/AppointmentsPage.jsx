import { useEffect, useState } from 'react';
import { navigate, routes } from '@/lib/router.js';
import useAudience from '@/hooks/useAudience.js';
import { dateOfA, fmtDW, hm12, startOf } from '@/lib/appointments.js';
import AppointmentDetailPanel from '@/components/appointments/AppointmentDetailPanel.jsx';
import AppointmentSchedule from '@/components/appointments/AppointmentSchedule.jsx';
import { Ico } from '@/components/appointments/CalendarGrid.jsx';
import CallPanel from '@/components/appointments/CallPanel.jsx';
import { CancelModal, ProfileModal } from '@/components/appointments/AppointmentDialogs.jsx';

// My Work → Appointments (spec 05_APPOINTMENTS.md, AD-187): the Appointment Schedule page from the reference
// "AstroConnect – Appointment Schedule (Simplified)" is the Appointments page. Routes:
//   #/work/appointments            Appointment Schedule
//   #/work/appointments/calendar   the same page (older links)
//   #/work/appointments/:id        the page with that appointment's details open on top (links from Home, History,
//                                  notifications and the day panel's confirmed bookings): Join, Cancel, profile.
// Opening an appointment's details puts a Confirmed booking Under Review (AD-89).
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** One appointment's details over the Appointment Schedule (Join call AD-96, Cancel AD-91/98, client profile). */
function AppointmentOverlay({ apt, id, toast }) {
  const [cancelFor, setCancelFor] = useState(null);
  const [profileFor, setProfileFor] = useState(null);
  const [callId, setCallId] = useState(null);
  const { list: customers } = useAudience();
  const ui = { toast };
  useEffect(() => { if (id && apt.byId(id)) apt.open(id); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  const close = () => navigate(routes.appointments);
  useEffect(() => {
    if (!id && !cancelFor && !profileFor) return undefined;
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    const onKey = (e) => { if (e.key !== 'Escape') return; if (cancelFor) setCancelFor(null); else if (profileFor) setProfileFor(null); else if (id) close(); };
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener('keydown', onKey); };
  });
  const onJoin = (a) => {
    if (callId && callId !== a.id) { toast('Finish the current call first.'); return; }
    apt.startCall(a.id); setCallId(a.id); toast('Call connected (prototype — no real call is placed).');
  };
  const handlers = { onJoin, onCancel: (a) => setCancelFor(a.id), onProfile: (a) => setProfileFor(a.id) };
  const da = id ? apt.byId(id) : null;
  const ca = callId ? apt.byId(callId) : null;
  const cx = cancelFor ? apt.byId(cancelFor) : null;
  const pa = profileFor ? apt.byId(profileFor) : null;
  const profileData = (a) => {
    const c = customers.find((x) => x.uid === a.uid);
    const d = c?.since ? new Date(`${c.since}T00:00`) : null;
    const mine = apt.list.filter((x) => x.uid === a.uid);
    const done = mine.filter((x) => x.status === 'Completed').length;
    return { since: d ? `${MON[d.getMonth()]} ${d.getFullYear()}` : '—', lang: c?.lang || '—', count: `${mine.length} consultation${mine.length === 1 ? '' : 's'} · ${done} completed` };
  };
  return (
    <div className="aps aps-ov">
      {da && (
        <div className="scrim scrim-r" onClick={(e) => e.target === e.currentTarget && close()}>
          <aside className="drawer" role="dialog" aria-modal="true" aria-label="Appointment details">
            <div className="drawer-h"><span>Appointment details</span><button type="button" className="icon-btn" aria-label="Close details" onClick={close}><Ico n="x" /></button></div>
            <div className="drawer-b"><AppointmentDetailPanel a={da} apt={apt} ui={ui} {...handlers} /></div>
          </aside>
        </div>
      )}
      {ca && <CallPanel key={ca.id} a={ca} ui={ui} onLog={(text) => apt.logEvent(ca.id, text)} onEnd={(r) => { apt.endCall(ca.id, r); setCallId(null); }} />}
      {cx && (
        <CancelModal a={cx} summary={`${cx.user} · ${fmtDW(dateOfA(cx))}, ${hm12(startOf(cx))} IST · ${cx.dur} min`} onKeep={() => setCancelFor(null)}
          onConfirm={(r) => { apt.cancel(cx.id, r); setCancelFor(null); toast(`${cx.id} cancelled. The client chooses a reschedule or a full Wallet refund.`); }} />
      )}
      {pa && <ProfileModal a={pa} {...profileData(pa)} onClose={() => setProfileFor(null)} />}
    </div>
  );
}

export default function AppointmentsPage({ apt, route, toast }) {
  const id = !route.calendar && route.id ? route.id : null;
  return (
    <>
      <AppointmentSchedule apt={apt} onOpenBooking={(bid) => navigate(routes.aptDetail(bid))} />
      <AppointmentOverlay apt={apt} id={id && apt.byId(id) ? id : null} toast={toast} />
    </>
  );
}

/** Header titles: the details open as a panel on the Appointments screen, so its title stays "Appointments". */
export function appointmentsTitle(route) {
  return 'Appointments'; // the Appointment Schedule page shows its own heading (reference)
}

/** Neither screen shows a subtitle (descriptions under headings removed). */
export function appointmentsSubtitle() {
  return '';
}
