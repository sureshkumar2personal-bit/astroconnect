import Icon from '../../../components/icons.jsx';
import { href } from '../../../router/useHashRoute.js';
import { EmptyNote, ModuleLink } from './Common.jsx';

export default function ActivityList({ items }) {
  if (!items.length) return <EmptyNote>No recent activity.</EmptyNote>;
  return (
    <div className="activity-wrap">
      <ol className="activity">
        {items.map((a) => (
          <li key={a.id}>
            <a className="activity__item" href={href(a.path, a.ref)}>
              <span className="activity__icon" aria-hidden="true"><Icon name={a.icon || 'activity'} size={16} /></span>
              <time className="activity__time">{a.time}</time>
              <span className="activity__body">
                <span className="activity__desc">{a.description}</span>
                <span className="activity__actor">{a.actor}{a.ref ? ` · ${a.ref}` : ''}</span>
              </span>
              <span className="activity__cat">{a.category}</span>
            </a>
          </li>
        ))}
      </ol>
      <div className="activity__footer">
        <ModuleLink path="/recent-activity">View All</ModuleLink>
      </div>
    </div>
  );
}
