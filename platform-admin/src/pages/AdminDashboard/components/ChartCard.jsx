import { EmptyNote } from './Common.jsx';

export default function ChartCard({ id, title, subtitle, controls, legend, isEmpty, emptyText, footer, children, className = '' }) {
  return (
    <section className={`chart-card ${className}`} aria-labelledby={id}>
      <header className="chart-card__head">
        <div className="chart-card__head-main">
          <h3 id={id} className="chart-card__title">{title}</h3>
          {subtitle && <p className="chart-card__subtitle">{subtitle}</p>}
        </div>
        {(controls || (legend && !isEmpty)) && (
          <div className="chart-card__tools">
            {controls}
            {legend && !isEmpty && legend}
          </div>
        )}
      </header>
      {isEmpty ? <EmptyNote>{emptyText}</EmptyNote> : children}
      {footer && <div className="chart-card__foot">{footer}</div>}
    </section>
  );
}
