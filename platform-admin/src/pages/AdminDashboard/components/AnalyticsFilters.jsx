const OPTIONS = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: 'month', label: 'This Month' },
  { key: 'custom', label: 'Custom Range' },
];

export default function AnalyticsFilters({ value, onChange, customRange, onCustomRange }) {
  return (
    <div className="analytics-filters" role="group" aria-label="Analytics date filter">
      <div className="analytics-filters__chips">
        {OPTIONS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            className={`filter-chip${value === opt.key ? ' is-active' : ''}`}
            aria-pressed={value === opt.key}
            onClick={() => onChange(opt.key)}
          >
            {opt.label}
          </button>
        ))}
      </div>
      {value === 'custom' && (
        <div className="analytics-filters__custom">
          <label className="filter-field">
            <span>From</span>
            <input type="date" value={customRange.from} onChange={(e) => onCustomRange({ ...customRange, from: e.target.value })} />
          </label>
          <label className="filter-field">
            <span>To</span>
            <input type="date" value={customRange.to} onChange={(e) => onCustomRange({ ...customRange, to: e.target.value })} />
          </label>
        </div>
      )}
    </div>
  );
}
