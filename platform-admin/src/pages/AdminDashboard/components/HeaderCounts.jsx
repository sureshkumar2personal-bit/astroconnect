import { formatNumber } from '../../../components/charts/chartUtils.js';
import { href } from '../../../router/useHashRoute.js';

const TONE_BY_KEY = { users: 'plum', astrologers: 'amber', assistants: 'green' };

// Platform Overview — Total Users / Astrologers / Assistants with online counts.
export default function HeaderCounts({ counts }) {
  return (
    <ul className="db-overview" aria-label="Platform accounts">
      {counts.map((c) => (
        <li key={c.key}>
          <a className="db-card db-kpi" href={href(c.path)}>
            <span className="db-kpi__label">
              Total {c.label.toLowerCase()}
              <span className={`db-kpi__mark db-kpi__mark--${TONE_BY_KEY[c.key] || 'plum'}`} aria-hidden="true" />
            </span>
            <span className="db-kpi__value">{formatNumber(c.total)}</span>
            <span className="db-kpi__sub">
              <span className="db-dot db-dot--green" aria-hidden="true" />
              {formatNumber(c.online)} online now
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
