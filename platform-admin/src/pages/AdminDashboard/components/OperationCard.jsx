import { useId, useState } from 'react';
import { href } from '../../../router/useHashRoute.js';
import { EmptyNote } from './Common.jsx';

/**
 * One Today's Operations card: title with its count, a short preview list
 * that can be expanded in place, and a full-width link to the module.
 */
export default function OperationCard({ title, count, tone = 'gold', subtitle, items = [], previewLimit = 5, renderItem, emptyText, viewAll }) {
  const [expanded, setExpanded] = useState(false);
  const titleId = useId();
  const shown = expanded ? items : items.slice(0, previewLimit);
  const hidden = items.length - previewLimit;

  return (
    <section className="db-card db-op" aria-labelledby={titleId}>
      <header className="db-op__head">
        <h3 id={titleId} className="db-card__title">{title}</h3>
        <span className={`db-op__count db-op__count--${tone}`}>{count}</span>
      </header>
      {subtitle && <p className="db-op__sub">{subtitle}</p>}
      {items.length ? (
        <ul className="db-rows">
          {shown.map((item) => <li key={item.id} className="db-row">{renderItem(item)}</li>)}
        </ul>
      ) : (
        <EmptyNote>{emptyText}</EmptyNote>
      )}
      {hidden > 0 && (
        <button type="button" className="db-link db-op__more" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
          {expanded ? 'Show less' : `Show ${hidden} more`}
        </button>
      )}
      {viewAll && (
        <a className="db-btn db-btn--block" href={href(viewAll.path, viewAll.ref)}>
          {viewAll.label}
        </a>
      )}
    </section>
  );
}
