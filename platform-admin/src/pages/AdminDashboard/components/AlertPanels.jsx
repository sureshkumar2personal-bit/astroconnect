import { useId, useState } from 'react';
import Icon from '../../../components/icons.jsx';
import { href } from '../../../router/useHashRoute.js';
import { EmptyNote, Tag } from './Common.jsx';

const PRIORITY = { Emergency: 0, Urgent: 0, Overdue: 1, 'Due Today': 2, Completed: 3, Resolved: 3 };
const STATUS_TONE = { Emergency: 'danger', Urgent: 'danger', Overdue: 'danger', 'Due Today': 'gold', Completed: 'success', Resolved: 'success' };

function Stat({ label, value, tone }) {
  return (
    <div className={`alert-stat${tone ? ` alert-stat--${tone}` : ''}`}>
      <span className="alert-stat__value">{value}</span>
      <span className="alert-stat__label">{label}</span>
    </div>
  );
}

function TaskRow({ task, onClickPath, refId }) {
  const status = task.statusLabel || task.status;
  return (
    <a className={`ptask${status === 'Emergency' || task.emergency ? ' ptask--emergency' : ''}`} href={href(onClickPath || task.path, refId ?? task.ref ?? task.id)}>
      <span className="ptask__main">
        <span className="ptask__meta">{task.category || task.serviceLabel}{task.astrologer ? ` · ${task.astrologer}` : ''}{task.ref ? ` · ${task.ref}` : task.id ? ` · ${task.id}` : ''}</span>
        <span className="ptask__title">{task.title || task.deadline}</span>
      </span>
      <Tag tone={STATUS_TONE[status] || 'neutral'}>{status}</Tag>
    </a>
  );
}

function AlertCard({ icon, title, summary, tasks, emptyText, viewAllPath }) {
  const [expanded, setExpanded] = useState(false);
  const titleId = useId();
  const sorted = [...tasks].sort((a, b) => (PRIORITY[a.statusLabel || a.status] ?? 9) - (PRIORITY[b.statusLabel || b.status] ?? 9));
  const preview = sorted.slice(0, 3);
  const remaining = sorted.slice(3);

  return (
    <section className="alert" aria-labelledby={titleId}>
      <header className="alert__head">
        <span className="alert__icon"><Icon name={icon} size={18} /></span>
        <h3 id={titleId} className="alert__title">{title}</h3>
      </header>
      <div className="alert__stats">
        <Stat label="Urgent" value={summary.emergency || 0} tone={summary.emergency ? 'danger' : undefined} />
        <Stat label="Overdue" value={summary.overdue || 0} tone={summary.overdue ? 'danger' : undefined} />
        <Stat label="Due Today" value={summary.dueToday || 0} tone={summary.dueToday ? 'gold' : undefined} />
      </div>
      {sorted.length ? (
        <>
          <ul className="ptask-list">
            {preview.map((t) => <li key={t.id}><TaskRow task={t} /></li>)}
          </ul>
          {remaining.length > 0 && (
            <>
              <button type="button" className="alert__toggle" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
                {expanded ? 'Hide' : `View All (${sorted.length})`}
                <Icon name="chevronDown" size={16} className="alert__toggle-icon" />
              </button>
              {expanded && (
                <ul className="ptask-list ptask-list--extra">
                  {remaining.map((t) => <li key={t.id}><TaskRow task={t} /></li>)}
                </ul>
              )}
            </>
          )}
        </>
      ) : <EmptyNote>{emptyText}</EmptyNote>}
      {viewAllPath && sorted.length > 0 && (
        <div className="alert__foot"><a className="module-link" href={href(viewAllPath)}>View All <Icon name="arrowRight" size={15} /></a></div>
      )}
    </section>
  );
}

export function AstrologerTasksAlert({ data }) {
  const tasks = data.tasks.map((t) => ({
    ...t,
    category: t.service === 'appointment' ? 'Appointment' : 'Task',
    title: `${t.id} · ${t.deadline}`,
    serviceLabel: t.service === 'appointment' ? 'Appointment' : 'Task',
  }));
  return <AlertCard icon="clock" title="Astrologer Tasks & Deadlines" summary={data} tasks={tasks} emptyText="No astrologer tasks need attention." viewAllPath="/services/appointments" />;
}

export function PlatformTasksAlert({ data }) {
  return <AlertCard icon="alert" title="Platform Tasks & Urgent Issues" summary={data} tasks={data.tasks} emptyText="No platform tasks need attention." viewAllPath="/services/disputes" />;
}
