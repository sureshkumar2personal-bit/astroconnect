import { EmptyNote } from './Common.jsx';

export default function ChartCard({ id, title, subtitle, controls, legend, isEmpty, emptyText, footer, children, className = '' }) {
  return (
    <section className={`db-card db-chart ${className}`.trim()} aria-labelledby={id}>
      <header className="db-chart__head">
        <h3 id={id} className="db-card__title">{title}</h3>
        {subtitle && <p className="db-card__sub">{subtitle}</p>}
        {(controls || (legend && !isEmpty)) && (
          <div className="db-chart__tools">
            {controls}
            {legend && !isEmpty && legend}
          </div>
        )}
      </header>
      {isEmpty ? <EmptyNote>{emptyText}</EmptyNote> : <div className="db-chart__body">{children}</div>}
      {footer && <div className="db-chart__foot">{footer}</div>}
    </section>
  );
}
