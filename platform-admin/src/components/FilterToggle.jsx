import Icon from './icons.jsx';

/**
 * Mobile-only "Filters" button for a filter row. On phones the row shows only
 * its search field until this is opened; on wider screens the button is
 * hidden by CSS and every filter is always visible. `active` marks that a
 * filter other than the default is applied.
 */
export default function FilterToggle({ open, onToggle, controls, active }) {
  return (
    <button
      type="button"
      className={`u-btn f-toggle${active ? ' is-active' : ''}`}
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
    >
      <Icon name="filter" size={16} />
      {open ? 'Hide filters' : 'Filters'}
      {active && <span className="f-toggle__dot" aria-label="Filters applied" />}
    </button>
  );
}
