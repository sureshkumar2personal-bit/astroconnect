import Icon from '../../../components/icons.jsx';
import { href } from '../../../router/useHashRoute.js';
import { astrologerProfilePath } from '../../../router/navigation.js';
import { formatDate } from '../../../data/usersStore.js';
import ActionsMenu from '../../Users/components/ActionsMenu.jsx';
import { StatusBadge, TypeBadge } from '../../Users/components/UserBits.jsx';
import { photoForAstro } from '../astroPhotos.js';

const COLUMNS = [
  { key: 'serial', label: 'S.No', className: 'c-sno' },
  { key: 'name', label: 'Name', sortKey: 'name', className: 'c-name' },
  { key: 'id', label: 'Astrologer ID', sortKey: 'id', className: 'c-id' },
  { key: 'type', label: 'Account Type', className: 'c-type' },
  { key: 'status', label: 'Account Status', className: 'c-status' },
  { key: 'joined', label: 'Registration Date', sortKey: 'joined', className: 'c-date' },
  { key: 'actions', label: 'Actions', className: 'c-action' },
];

function SortHeader({ col, sort, onSort }) {
  const active = sort.key === col.sortKey;
  const dirLabel = active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : null;
  return (
    <th scope="col" className={col.className} aria-sort={active ? dirLabel : undefined}>
      <button
        type="button"
        className={`u-sort${active ? ' is-active' : ''}`}
        onClick={() => onSort(col.sortKey)}
        title={`Sort by ${col.label}`}
      >
        {col.label}
        <Icon
          name={active ? (sort.dir === 'asc' ? 'sortUp' : 'sortDown') : 'sort'}
          size={14}
          className="u-sort__icon"
        />
      </button>
    </th>
  );
}

export default function AstroTable({ rows, sort, onSort, onAction, page = 1, pageSize = 10 }) {
  function onRowClick(event, a) {
    if (event.target.closest('a, button, input, select, [role=menu]')) return;
    window.location.hash = href(astrologerProfilePath(a.id));
  }

  return (
    <div className="u-table-wrap">
      <table className="u-table a-table">
        <caption className="visually-hidden">
          Astrologers. Select a name to open the astrologer profile. Column headers with buttons can be sorted.
        </caption>
        <thead>
          <tr>
            {COLUMNS.map((col) =>
              col.sortKey ? (
                <SortHeader key={col.key} col={col} sort={sort} onSort={onSort} />
              ) : (
                <th key={col.key} scope="col" className={col.className}>
                  {col.label}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {rows.map((a, index) => {
            const profile = href(astrologerProfilePath(a.id));
            return (
              <tr key={a.id} className={a.status !== 'Active' ? 'is-restricted' : undefined} onClick={(e) => onRowClick(e, a)}>
                <td className="c-sno">
                  <span className="u-mono">{(page - 1) * pageSize + index + 1}</span>
                </td>
                <td className="c-name">
                  <a className="u-name-cell" href={profile} aria-label={`Open profile of ${a.name}`}>
                    <img
                      src={photoForAstro(a.id)}
                      alt={`Profile photo of ${a.name}`}
                      className="u-avatar ap-avatar-img"
                      style={{ width: 34, height: 34 }}
                    />
                    <span className="u-name">{a.name}</span>
                  </a>
                </td>
                <td className="c-id">
                  <span className="u-mono">{a.id}</span>
                </td>
                <td className="c-type">
                  <TypeBadge type="Registered" />
                </td>
                <td className="c-status">
                  <div className="u-status-cell">
                    <StatusBadge status={a.status} showRestriction />
                  </div>
                </td>
                <td className="c-date">{formatDate(a.joinedAt)}</td>
                <td className="c-action">
                  <ActionsMenu user={a} onAction={onAction} variant="manage" showProfileLink={false} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
