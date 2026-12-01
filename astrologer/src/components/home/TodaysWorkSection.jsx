import { useState } from 'react';
import Card from '@/components/ui/Card.jsx';
import Icon from '@/components/ui/Icon.jsx';
import { TODAY, dt, fmtDate, fmtDateTime, fmtTime, sameDay } from '@/lib/format.js';
import { answerBy, answeredToday, disputeDue, isOpen, openDisputes, priority, receivedToday } from '@/lib/textQuestions.js';
import { isUpcoming } from '@/hooks/useAppointments.js';

const ViewAll = ({ href, children = 'View All' }) => (
  <a href={href} className="ac-viewall">{children}<Icon name="chevronRight" size={16} stroke={2.2} /></a>
);

const isCampaign = (q) => q.cat === 'text' && /^c\d/.test(q.camp || '');

export default function TodaysWorkSection({ tq, apt, a }) {
  const [openApt, setOpenApt] = useState(null);
  const qs = tq.questions;
  const appts = apt.list;
  const disputes = openDisputes(qs);
  const p1 = qs.filter((q) => q.cat === 'text' && isOpen(q) && priority(q) === 1)
    .sort((x, y) => answerBy(x) - answerBy(y));
  const p2 = qs.filter((q) => q.cat === 'text' && isOpen(q) && priority(q) === 2).length;
  const todayCount = appts.filter((x) => sameDay(x.at, TODAY) && x.status !== 'Cancelled').length;
  const done = answeredToday(qs, 'text');
  const goal = Number(a.goal);
  const remaining = Math.max(0, goal - done);
  const pct = Math.min(100, Math.round((done / goal) * 100));

  const campaignQs = qs.filter(isCampaign);
  const campaignReceived = campaignQs.filter((q) => sameDay(q.recv, TODAY)).length;
  const campaignAnswered = campaignQs.filter((q) => q.answeredAt && sameDay(q.answeredAt, TODAY)).length;
  const campaignBacklog = campaignQs.filter(isOpen).length;

  // The next three upcoming appointments (including later today), soonest first.
  const upcoming = appts.filter((x) => isUpcoming(x) && dt(x.at) > TODAY)
    .sort((x, y) => dt(x.at) - dt(y.at));
  const upcomingShown = upcoming.slice(0, 3);

  // Each row: lead (P1 / P2 / A / Q) · title and detail · status (where one exists) · arrow.
  const tasks = [
    {
      key: 'disputes', tone: 'p1', lead: 'P1', title: 'Disputes awaiting answer',
      detail: disputes.length ? `Answer by ${fmtDateTime(disputeDue(disputes[0]))}` : 'No open disputes',
      href: disputes.length ? `#/work/questions/${disputes[0].id}` : '#/work/questions',
    },
    {
      key: 'priority1', tone: 'p1', lead: 'P1', title: 'Priority 1 questions',
      detail: p1.length ? `${p1.length} near deadline · first by ${fmtDate(answerBy(p1[0]))}` : 'Nothing at Priority 1',
      href: '#/work/questions',
    },
    {
      key: 'priority2', tone: 'p2', lead: 'P2', title: 'Priority 2 questions',
      detail: `${p2} answers still open`, href: '#/work/questions',
    },
    {
      key: 'appointments', tone: 'type', lead: 'A', status: 'On track', title: 'Appointments today',
      detail: `${todayCount} scheduled for today`, href: '#/work/appointments',
    },
    {
      key: 'answers', tone: 'type', lead: 'Q', status: 'Completed', title: 'Answers completed today',
      detail: `${done} answers submitted`, href: '#/work/history',
    },
  ];

  // Daily Answer Goal: one compact line in the Your Work heading.
  const goalLine = (
    <div className="ac-goalc">
      <span className="ac-goalc__t" title="Dispute answers don’t count toward this goal.">Daily Answer Goal</span>
      <span className="ac-goalc__n"><b>{done}</b> of {goal} completed</span>
      <div role="progressbar" aria-label="Daily answer goal progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct} className="ac-progress ac-goalc__bar">
        <div className="ac-progress__fill" style={{ '--pct': `${pct}%` }} />
      </div>
      <label className="ac-select">
        <span className="ac-sr">Daily goal</span>
        <select value={a.goal} onChange={(e) => a.setGoal(e.target.value)}>
          {[20, 25, 30].map((v) => <option key={v} value={v}>{v} per day</option>)}
        </select>
      </label>
    </div>
  );

  return (
    <Card id="h-work" icon="briefcase" title="Your Work" className="ac-tw-section" extra={goalLine}>
      <div className="ac-tw">
        <section className="ac-tw__card ac-tw__card--priority">
          <div className="ac-tw__head"><b>Priority tasks</b><span className="ac-tw__hint">Ordered by urgency</span></div>
          <div className="ac-tasklist">
            {tasks.map((t) => (
              <a key={t.key} href={t.href} className="ac-task">
                <span className={`ac-task__badge ac-task__badge--${t.tone}`}>{t.lead}</span>
                <span className="ac-task__body"><b>{t.title}</b><span>{t.detail}</span></span>
                <span className={`ac-task__status${t.status ? ' is-ok' : ''}`}>{t.status || ''}</span>
                <Icon name="chevronRight" size={16} className="ac-task__go" />
              </a>
            ))}
          </div>
          <div className="ac-cq">
            <b>Campaign Questions</b>
            <span>Received today <b>{campaignReceived}</b></span>
            <span>Answered today <b className="ac-up">{campaignAnswered}</b></span>
            <span className="is-backlog">Pending backlog <b>{campaignBacklog}</b></span>
            <ViewAll href="#/work/questions">Open</ViewAll>
          </div>
          <p className="ac-tw__foot">Subscription today · {receivedToday(qs, 'sub')} received · {answeredToday(qs, 'sub')} answered</p>
        </section>

        <section className="ac-tw__card ac-tw__card--appt">
          <div className="ac-tw__head"><b>Upcoming appointments</b><ViewAll href="#/work/appointments" /></div>
          <p className="ac-tw__countline">{upcoming.length} upcoming · next {upcomingShown.length} shown</p>
          <div className="ac-tw__timeline">
            {upcomingShown.length ? upcomingShown.map((x) => {
              const open = openApt === x.id;
              return (
                <div key={x.id} className={`ac-tw__item${open ? ' is-open' : ''}`}>
                  <div className="ac-tw__itemtop">
                    <a href={`#/work/appointments/${x.id}`} className="ac-tw__row ac-tw__row--upcoming">
                      <span className="ac-tw__time">{fmtTime(x.at)}<small>{fmtDate(dt(x.at))}</small></span>
                      <span className="ac-tw__main">
                        <b>{x.user}</b>
                        <span className="ac-tw__sub">{x.dur} min · Voice call · {x.id}</span>
                      </span>
                      <span className={`ac-apt__status${x.status === 'Confirmed' ? ' is-confirmed' : ''}`}>{x.status}</span>
                    </a>
                    <button type="button" className="ac-tw__toggle" aria-expanded={open} aria-controls={`apt-det-${x.id}`}
                      aria-label={`${open ? 'Hide' : 'Show'} details for ${x.user}`} onClick={() => setOpenApt(open ? null : x.id)}>
                      <Icon name="chevronDown" size={16} />
                    </button>
                  </div>
                  {open && (
                    <dl id={`apt-det-${x.id}`} className="ac-tw__det">
                      <div><dt>Booked by</dt><dd>{x.user}</dd></div>
                      <div><dt>Booked on</dt><dd>{x.bookedAt ? fmtDateTime(dt(x.bookedAt)) : '—'}</dd></div>
                      <div><dt>Appointment</dt><dd>{fmtDateTime(dt(x.at))}</dd></div>
                    </dl>
                  )}
                </div>
              );
            }) : <span className="ac-tw__sub">No upcoming appointments</span>}
          </div>
        </section>
      </div>
    </Card>
  );
}
