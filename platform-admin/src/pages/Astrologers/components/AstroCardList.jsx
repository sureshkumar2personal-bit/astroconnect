import { href } from '../../../router/useHashRoute.js';
import { astrologerProfilePath } from '../../../router/navigation.js';
import { formatDate } from '../../../data/usersStore.js';
import ActionsMenu from '../../Users/components/ActionsMenu.jsx';
import { StatusBadge, TypeBadge } from '../../Users/components/UserBits.jsx';
import { photoForAstro } from '../astroPhotos.js';

export default function AstroCardList({ rows, onAction }) {
  function onCardClick(event, a) {
    if (event.target.closest('a, button, input, select, [role=menu]')) return;
    window.location.hash = href(astrologerProfilePath(a.id));
  }

  return (
    <ul className="u-records" aria-label="Astrologers">
      {rows.map((a) => {
        const profile = href(astrologerProfilePath(a.id));
        return (
          <li key={a.id} className={`u-record${a.status !== 'Active' ? ' is-restricted' : ''}`} onClick={(e) => onCardClick(e, a)}>
            <div className="u-record__head">
              <img
                src={photoForAstro(a.id)}
                alt={`Profile photo of ${a.name}`}
                className="u-avatar ap-avatar-img"
                style={{ width: 40, height: 40 }}
              />
              <div className="u-record__id">
                <a className="u-name" href={profile}>
                  {a.name}
                </a>
                <span className="u-mono u-record__uid">{a.id}</span>
              </div>
              <ActionsMenu user={a} onAction={onAction} variant="manage" showProfileLink={false} />
            </div>
            <div className="u-record__badges">
              <StatusBadge status={a.status} showRestriction />
              <TypeBadge type="Registered" />
            </div>
            <dl className="u-record__fields">
              <div>
                <dt>Registration Date</dt>
                <dd>{formatDate(a.joinedAt)}</dd>
              </div>
            </dl>
          </li>
        );
      })}
    </ul>
  );
}
