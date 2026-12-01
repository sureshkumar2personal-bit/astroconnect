import { Grid } from '@/components/ui/sectionKit.jsx';
import WorkHistory from './WorkHistory.jsx';
import { critical, inCat, isOpen, openCount } from '@/lib/textQuestions.js';
import { isUpcoming } from '@/hooks/useAppointments.js';
import { routes } from '@/lib/router.js';
import Icon from '@/components/ui/Icon.jsx';
import { TODAY_ISO, addDays, dateOfA, fmtDShort, hm12, startOf, wdShort } from '@/lib/appointments.js';

// My Work overview (reference R.mywork; the same screen on desktop and phone, AD-46).
// Top row: Total Work (open Text-Based Questions + upcoming appointments), Text Questions and
// Appointments. Subscription Questions are not counted here (removed on request; AD-72 flagged).
/** Card header: serif title and a count pill. */
function CardHead({ title, count, unit }) {
  return (
    <div className="wk-head">
      <h2 className="wk-head__t">{title}</h2>
      <span className="wk-pill"><b>{count}</b> {unit}</span>
    </div>
  );
}

/** "Needs attention" tile: icon, title + description, big serif number. */
function Attn({ icon, tone, title, sub, value }) {
  return (
    <div className={`wk-attn wk-attn--${tone}`}>
      <span className="wk-attn__ic" aria-hidden="true"><Icon name={icon} size={20} stroke={1.9} /></span>
      <span className="wk-attn__txt"><b>{title}</b><span>{sub}</span></span>
      <span className="wk-attn__n">{value}</span>
    </div>
  );
}

// Upcoming appointment statuses (appointments are confirmed on payment, no approval step).
const APT_STATUSES = [
  { st: 'Confirmed', label: 'Confirmed', tone: 'blue' },
  { st: 'Under Review', label: 'Under review', tone: 'gold' },
];

const dayLabel = (a) => {
  const d = dateOfA(a);
  if (d === TODAY_ISO) return 'Today';
  if (d === addDays(TODAY_ISO, 1)) return 'Tomorrow';
  return `${wdShort(d)}, ${fmtDShort(d)}`;
};
const timeLabel = (a) => hm12(startOf(a));

export default function WorkOverview({ questions, appointments, onAptTab, tq, apt, mobile, openDialog, toast, historyOpen, onOpenHistory }) {
  const showHistory = !!historyOpen; // true on the History route (#/work/history)
  const tOpen = openCount(questions, 'text');
  const upcoming = appointments.filter(isUpcoming).sort((a, b) => new Date(a.at) - new Date(b.at));
  const disputes = questions.filter((q) => q.status === 'Disputed').length;
  // Where the pending Text-Based Questions come from: Open Questions or a campaign.
  const pendingText = inCat(questions, 'text').filter(isOpen);
  const openQ = pendingText.filter((q) => q.camp === 'open').length;
  const campQ = pendingText.length - openQ;
  const histCount = appointments.filter((a) => !isUpcoming(a)).length;
  const next = upcoming[0];
  const histBtn = (
    <div className="wk-histrow">
      <button type="button" className={`wk-histbtn${showHistory ? ' on' : ''}`} aria-expanded={showHistory} onClick={onOpenHistory}>
        <Icon name="history" size={18} stroke={1.8} />View history<b>{histCount}</b>
      </button>
    </div>
  );
  return (
    <>
      <p className="wk-sum">{tOpen + upcoming.length} open items · {tOpen} question{tOpen === 1 ? '' : 's'} and {upcoming.length} appointment{upcoming.length === 1 ? '' : 's'}</p>
      {/* History active: only the History panel; the cards are hidden (not removed). */}
      {showHistory ? <><WorkHistory tq={tq} apt={apt} mobile={mobile} openDialog={openDialog} toast={toast} />{histBtn}</> : (
      <>
      <Grid size="lg">
        <section className="card sec wk-card">
          <CardHead title="Written Guidance" count={tOpen} unit="pending" />
          <span className="wk-sub">Needs attention</span>
          <div className="wk-attns">
            <Attn icon="flag" tone="red" title="Priority 1" sub="20–30 days waiting · refund at 30 days" value={critical(questions)} />
            <Attn icon="alert" tone="gold" title="Disputes" sub="Awaiting your answer · 3-day limit" value={disputes} />
          </div>
          {pendingText.length > 0 && (
            <div className="wk-bar" role="img" aria-label={`Open questions ${openQ}, From campaigns ${campQ}`}>
              {openQ > 0 && <span className="wk-tone--gold" style={{ flexGrow: openQ }} />}
              {campQ > 0 && <span className="wk-tone--plum" style={{ flexGrow: campQ }} />}
            </div>
          )}
          <div className="wk-legend">
            <span><i className="wk-dot wk-tone--gold" />Open questions <b>{openQ}</b></span>
            <span><i className="wk-dot wk-tone--plum" />From campaigns <b>{campQ}</b></span>
          </div>
          <p className="wk-note wk-note--sm">Pending count: open questions and campaigns. Disputes are counted separately.</p>
          <div className="wk-actions">
            <a className="wk-cta" href={`#${routes.list}`}>Open Written Guidance<Icon name="chevronRight" size={18} stroke={2.2} /></a>
            <a className="wk-tlink" href={`#${routes.campaigns}`}>Campaigns</a>
            <a className="wk-tlink" href={`#${routes.view('templates')}`}>Answer templates</a>
          </div>
        </section>
        <section className="card sec wk-card">
          <CardHead title="Appointments" count={upcoming.length} unit="upcoming" />
          {next && (
            <div className="wk-next">
              <div className="wk-next__txt">
                <span className="wk-next__k">Next appointment</span>
                <b>{dayLabel(next)}, {timeLabel(next)}</b>
                <span>{next.user} · {next.dur} min · {next.purpose}</span>
              </div>
              <a className="wk-next__btn" href={`#${routes.aptDetail(next.id)}`}>View details</a>
            </div>
          )}
          {upcoming.length > 0 && (
            <div className="wk-bar" role="img" aria-label={APT_STATUSES.map((x) => `${x.label} ${upcoming.filter((a) => a.status === x.st).length}`).join(', ')}>
              {APT_STATUSES.map((x) => {
                const n = upcoming.filter((a) => a.status === x.st).length;
                return n ? <span key={x.st} className={`wk-tone--${x.tone}`} style={{ flexGrow: n }} /> : null;
              })}
            </div>
          )}
          <div className="wk-legend">
            {APT_STATUSES.map((x) => <span key={x.st}><i className={`wk-dot wk-tone--${x.tone}`} />{x.label} <b>{upcoming.filter((a) => a.status === x.st).length}</b></span>)}
          </div>
          <div className="wk-rows">
            {upcoming.slice(1, 3).map((a) => (
              <a key={a.id} className="wk-row" href={`#${routes.aptDetail(a.id)}`}>
                <span className="wk-row__when"><b>{dayLabel(a)}</b><b>{timeLabel(a)}</b></span>
                <span className="wk-row__who"><b>{a.user}</b><span>{a.dur} min</span></span>
                <span className={`wk-spill wk-spill--${a.status === 'Confirmed' ? 'blue' : 'gold'}`}>{a.status === 'Confirmed' ? 'Confirmed' : 'Under review'}</span>
              </a>
            ))}
          </div>
          <div className="wk-actions">
            <a className="wk-cta" href={`#${routes.appointments}`} onClick={() => onAptTab?.('upcoming')}>Open Appointments<Icon name="chevronRight" size={18} stroke={2.2} /></a>
            <a className="wk-tlink" href={`#${routes.aptCalendar}`}>Manage schedule</a>
          </div>
        </section>
      </Grid>
      {histBtn}
      </>
      )}
    </>
  );
}
