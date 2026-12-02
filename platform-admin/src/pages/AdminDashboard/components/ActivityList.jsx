import { href } from '../../../router/useHashRoute.js';
import { EmptyNote } from './Common.jsx';

// Dot colour by event category (Dashboard spec §9 event types).
function toneOf(category = '') {
  if (/cancel/i.test(category)) return 'rust';
  if (/booking|astrologer registration/i.test(category)) return 'amber';
  if (/completion|wallet/i.test(category)) return 'green';
  return 'plum';
}

export default function ActivityList({ items }) {
  if (!items.length) return <EmptyNote>No recent activity.</EmptyNote>;
  return (
    <ol className="db-timeline">
      {items.map((a) => (
        <li key={a.id} className="db-timeline__item">
          <span className={`db-dot db-dot--${toneOf(a.category)} db-timeline__dot`} aria-hidden="true" />
          <a className="db-timeline__link" href={href(a.path, a.ref)}>
            <span className="db-timeline__title">{a.description}</span>
            <span className="db-timeline__sub">
              {a.actor}
              {a.ref && !a.description.includes(a.ref) ? ` · ${a.ref}` : ''}
              <span className="db-sr"> · {a.category}</span>
            </span>
          </a>
          <time className="db-timeline__time">{a.time}</time>
        </li>
      ))}
    </ol>
  );
}
