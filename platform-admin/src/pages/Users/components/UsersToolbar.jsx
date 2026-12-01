import { useId, useState } from 'react';
import Icon from '../../../components/icons.jsx';
import FilterToggle from '../../../components/FilterToggle.jsx';

// Search, Account Status and Registration Date filters with reset, in one row.
// Exports sit in the directory header (DirectoryExport). On phones the
// filters other than search collapse behind a "Filters" button.
export default function UsersToolbar({
  query,
  onQuery,
  status,
  onStatus,
  from,
  to,
  onFrom,
  onTo,
  dateError,
  hasFilters,
  onReset,
}) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  return (
    <div className="u-toolbar">
      <div id={`${uid}-filters`} className={`u-toolbar__filters${open || dateError ? ' is-open' : ''}`}>
        <div className="u-field u-field--search">
          <label htmlFor={`${uid}-q`} className="visually-hidden">
            Search users
          </label>
          <Icon name="search" size={18} className="u-search__icon" />
          <input
            id={`${uid}-q`}
            type="search"
            className="u-input u-search"
            placeholder="Search name, ID, mobile, email"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            autoComplete="off"
          />
          {query && (
            <button
              type="button"
              className="u-search__clear"
              aria-label="Clear search"
              onClick={() => onQuery('')}
            >
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
        <FilterToggle open={open} onToggle={() => setOpen((v) => !v)} controls={`${uid}-filters`} active={hasFilters && !query} />

        <div className="u-field">
          <label htmlFor={`${uid}-status`} className="u-label">
            Account Status
          </label>
          <select
            id={`${uid}-status`}
            className="u-input u-select"
            value={status}
            onChange={(e) => onStatus(e.target.value)}
          >
            <option value="all">All</option>
            <option value="Active">Active</option>
            <option value="Suspended">Suspended</option>
            <option value="Blocked">Blocked</option>
            {status === 'restricted' && <option value="restricted">Suspended + Blocked</option>}
          </select>
        </div>

        <fieldset className="u-field u-dates" aria-describedby={dateError ? `${uid}-date-err` : undefined}>
          <legend className="u-label">Registration Date</legend>
          <div className="u-dates__row">
            <label htmlFor={`${uid}-from`} className="visually-hidden">
              Registered from
            </label>
            <input
              id={`${uid}-from`}
              type="date"
              className={`u-input u-date${dateError ? ' has-error' : ''}`}
              value={from}
              max={to || undefined}
              onChange={(e) => onFrom(e.target.value)}
            />
            <span className="u-dates__sep" aria-hidden="true">
              to
            </span>
            <label htmlFor={`${uid}-to`} className="visually-hidden">
              Registered to
            </label>
            <input
              id={`${uid}-to`}
              type="date"
              className={`u-input u-date${dateError ? ' has-error' : ''}`}
              value={to}
              min={from || undefined}
              onChange={(e) => onTo(e.target.value)}
            />
          </div>
          {dateError && (
            <p id={`${uid}-date-err`} className="u-field__error">
              {dateError}
            </p>
          )}
        </fieldset>

        <button type="button" className="u-btn u-btn--ghost u-toolbar__reset" onClick={onReset} disabled={!hasFilters}>
          Reset filters
        </button>
      </div>
    </div>
  );
}
