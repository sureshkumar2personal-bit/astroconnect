import { useState } from 'react';
import Icon from '../../../components/icons.jsx';
import { EmptyNote, ModuleLink } from './Common.jsx';

export default function OperationCard({
  icon, title, count, countLabel, items = [], previewLimit = 3, renderItem,
  emptyText, links = [], viewAll, children,
}) {
  const [expanded, setExpanded] = useState(false);
  const preview = items.slice(0, previewLimit);
  const hasMore = items.length > previewLimit;

  return (
    <section className="op" aria-label={title}>
      <header className="op__head">
        <span className="op__icon"><Icon name={icon} size={18} /></span>
        <h3 className="op__title">{title}</h3>
      </header>
      <div className="op__count">
        <span className="op__number">{count}</span>
        <span className="op__count-label">{countLabel}</span>
      </div>
      {children}
      {renderItem && (preview.length ? (
        <ul className="op__list">
          {preview.map((item) => <li key={item.id}>{renderItem(item)}</li>)}
        </ul>
      ) : <EmptyNote>{emptyText}</EmptyNote>)}
      {renderItem && hasMore && (
        <div className="op__expand-wrap">
          <button
            type="button"
            className="op__expand"
            aria-expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          >
            {expanded ? 'Show less' : `Show ${items.length - previewLimit} more`}
            <Icon name="chevronDown" size={15} className="op__expand-icon" />
          </button>
          {expanded && (
            <ul className="op__list op__list--extra">
              {items.slice(previewLimit).map((item) => <li key={item.id}>{renderItem(item)}</li>)}
            </ul>
          )}
        </div>
      )}
      {(links.length > 0 || viewAll) && (
        <footer className="op__links">
          {links.map((l) => <ModuleLink key={l.path + (l.ref ?? '')} path={l.path} reference={l.ref}>{l.label}</ModuleLink>)}
          {viewAll && <ModuleLink path={viewAll.path} reference={viewAll.ref}>{viewAll.label ?? 'View All'}</ModuleLink>}
        </footer>
      )}
    </section>
  );
}
