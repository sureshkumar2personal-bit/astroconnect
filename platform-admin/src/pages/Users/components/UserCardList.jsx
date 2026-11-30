import { href } from '../../../router/useHashRoute.js';
import { userProfilePath } from '../../../router/navigation.js';
import { formatDate } from '../../../data/usersStore.js';
import ActionsMenu from './ActionsMenu.jsx';
import { Avatar, StatusBadge, TypeBadge } from './UserBits.jsx';

export default function UserCardList({ rows, onAction }) {
  return (
    <ul className="u-records" aria-label="Users">
      {rows.map((u) => (
        <li key={u.id} className={`u-record${u.status !== 'Active' ? ' is-restricted' : ''}`}>
          <div className="u-record__head">
            <Avatar user={u} size={40} />
            <div className="u-record__id">
              <a className="u-name" href={href(userProfilePath(u.id))}>
                {u.name}
              </a>
              <span className="u-mono u-record__uid">{u.id}</span>
            </div>
            <ActionsMenu user={u} onAction={onAction} showProfileLink={false} />
          </div>
          <div className="u-record__badges">
            <StatusBadge status={u.status} showRestriction />
            <TypeBadge type="Registered" />
          </div>
          <dl className="u-record__fields">
            <div>
              <dt>Registration Date</dt>
              <dd>{formatDate(u.registeredAt)}</dd>
            </div>
          </dl>
        </li>
      ))}
    </ul>
  );
}
