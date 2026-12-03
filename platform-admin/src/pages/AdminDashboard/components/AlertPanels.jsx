import { useId, useState } from 'react';
import { href } from '../../../router/useHashRoute.js';
import { EmptyNote } from './Common.jsx';

const PRIORITY = { Emergency: 0, Urgent: 0, Overdue: 1, 'Due Today': 2, Completed: 3, Resolved: 3 };
const PILL_TONE = { Emergency: 'rose', Urgent: 'rose', Overdue: 'rust', 'Due Today': 'amber', Completed: 'green', Resolved: 'green' };
const PREVIEW = 3;

const initials = (name = '') =>
  name
    .replace(/^(Dr|Pt|Sri|Acharya|Pandit|Jyotish)\.?\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] ?? '')
    .join('')
    .toUpperCase();

// Badge for a platform task: ₹ for money records, otherwise the ID prefix (TC, PO, RF…).
const refBadge = (ref = '') => (/^TXN/.test(ref) ? '₹' : ref.replace(/[^A-Z]/g, '').slice(0, 2) || '•');

function Stat({ label, value, tone }) {
  return (
    <div className={`db-stat db-stat--${value ? tone : 'zero'}`}>
      <span className="db-stat__value">{value}</span>
      <span className="db-stat__label">{label}</span>
    </div>
  );
}

function TaskRow({ task }) {
  const status = task.statusLabel || task.status;
  const path = href(task.path, task.ref ?? task.id);
  return (
    <li className="db-task">
      <span className={`db-task__badge${task.badgeTone ? ` db-task__badge--${task.badgeTone}` : ''}`} aria-hidden="true">{task.badge}</span>
      <span className="db-task__main">
        <span className="db-task__title">{task.heading}</span>
        <span className="db-task__sub">
          <span className="db-ref">{task.ref ?? task.id}</span>
          {task.detail ? ` · ${task.detail}` : ''}
        </span>
      </span>
      <span className={`db-pill db-pill--${PILL_TONE[status] || 'neutral'}`}>{status}</span>
      <a className="db-btn db-btn--sm" href={path} aria-label={`Open ${task.ref ?? task.id}`}>
        Open
      </a>
    </li>
  );
}

function AlertCard({ title, summary, tasks, emptyText }) {
  const [expanded, setExpanded] = useState(false);
  const titleId = useId();
  const listId = useId();
  const sorted = [...tasks].sort((a, b) => (PRIORITY[a.statusLabel || a.status] ?? 9) - (PRIORITY[b.statusLabel || b.status] ?? 9));
  const shown = expanded ? sorted : sorted.slice(0, PREVIEW);

  return (
    <section className="db-card db-attn" aria-labelledby={titleId}>
      <header className="db-card__head">
        <h3 id={titleId} className="db-card__title">{title}</h3>
        {sorted.length > PREVIEW && (
          <button type="button" className="db-link" aria-expanded={expanded} aria-controls={listId} onClick={() => setExpanded((v) => !v)}>
            {expanded ? 'Show less' : `View all ${sorted.length}`}
          </button>
        )}
      </header>
      <div className="db-stats">
        <Stat label="Urgent" value={summary.emergency || 0} tone="rose" />
        <Stat label="Overdue" value={summary.overdue || 0} tone="rust" />
        <Stat label="Due today" value={summary.dueToday || 0} tone="amber" />
      </div>
      {sorted.length ? (
        <ul id={listId} className="db-tasks">
          {shown.map((t) => <TaskRow key={t.id} task={t} />)}
        </ul>
      ) : (
        <EmptyNote>{emptyText}</EmptyNote>
      )}
    </section>
  );
}

export function AstrologerTasksAlert({ data }) {
  const tasks = data.tasks.map((t) => ({
    ...t,
    heading: t.astrologer,
    badge: initials(t.astrologer),
    ref: t.id,
    detail: `${t.service === 'appointment' ? 'Appointment' : t.service === 'dispute' ? 'Dispute reply' : 'Task'} · ${t.deadline}`,
  }));
  return <AlertCard title="Astrologer tasks & deadlines" summary={data} tasks={tasks} emptyText="No astrologer tasks need attention." />;
}

export function PlatformTasksAlert({ data }) {
  const tasks = data.tasks.map((t) => ({
    ...t,
    heading: t.title,
    badge: refBadge(t.ref),
    badgeTone: t.emergency || t.status === 'Urgent' ? 'rose' : t.status === 'Overdue' ? 'rust' : 'amber',
    detail: t.category,
  }));
  return <AlertCard title="Platform tasks & urgent issues" summary={data} tasks={tasks} emptyText="No platform tasks need attention." />;
}
