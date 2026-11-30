import Icon from '../../../components/icons.jsx';
import { href } from '../../../router/useHashRoute.js';
import { userProfilePath } from '../../../router/navigation.js';
import { formatDate } from '../../../data/usersStore.js';
import ActionsMenu from './ActionsMenu.jsx';
import { Avatar, StatusBadge, TypeBadge } from './UserBits.jsx';

const COLUMNS = [
  { key: 'serial', label: 'S.No', className: 'c-sno' },
  { key: 'name', label: 'Name', sortKey: 'name', className: 'c-name' },
  { key: 'id', label: 'ID', sortKey: 'id', className: 'c-id' },
  { key: 'type', label: 'Account Type', className: 'c-type' },
  { key: 'status', label: 'Account Status', sortKey: 'status', className: 'c-status' },
  { key: 'registered', label: 'Registration Date', sortKey: 'registeredAt', className: 'c-date' },
  { key: 'actions', label: 'Actions', className: 'c-action' },
];

function SortHeader({ col, sort, onSort }) {
  const active = sort.key === col.sortKey;
  const dirLabel = active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : null;
  return (
    <th
      scope="col"
      className={col.className}
      aria-sort={active ? dirLabel : undefined}
    >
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

export default function UsersTable({ rows, sort, onSort, onAction, page, pageSize }) {
  function onRowClick(event, user) {
    if (event.target.closest('a, button, input, select, [role=menu]')) return;
    window.location.hash = href(userProfilePath(user.id));
  }

  return (
    <div className="u-table-wrap">
      <table className="u-table">
        <caption className="visually-hidden">
          Users. Select a name to open the user profile. Column headers with buttons can be sorted.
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
          {rows.map((u, index) => (
            <tr key={u.id} className={u.status !== 'Active' ? 'is-restricted' : undefined} onClick={(e) => onRowClick(e, u)}>
              <td className="c-sno">
                <span className="u-mono">{(page - 1) * pageSize + index + 1}</span>
              </td>
              <td className="c-name">
                <div className="u-name-cell">
                  <Avatar user={u} size={34} />
                  <a className="u-name" href={href(userProfilePath(u.id))}>
                    {u.name}
                  </a>
                </div>
              </td>
              <td className="c-id">
                <span className="u-mono">{u.id}</span>
              </td>
              <td className="c-type">
                <TypeBadge type="Registered" />
              </td>
              <td className="c-status">
                <div className="u-status-cell">
                  <StatusBadge status={u.status} showRestriction />
                </div>
              </td>
              <td className="c-date">{formatDate(u.registeredAt)}</td>
              <td className="c-action">
                <ActionsMenu user={u} onAction={onAction} variant="manage" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
