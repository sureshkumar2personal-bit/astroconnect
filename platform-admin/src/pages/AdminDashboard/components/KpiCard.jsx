import { href } from '../../../router/useHashRoute.js';

// One tile of the "Today at a glance" panel; links to its module when a path is given.
export default function KpiCard({ label, path, caption, children, className = '' }) {
  const Tag = path ? 'a' : 'div';
  const props = path ? { href: href(path) } : {};
  return (
    <Tag className={`db-glance__tile ${className}`.trim()} {...props}>
      <span className="db-glance__label">{label}</span>
      <span className="db-glance__value">{children}</span>
      {caption && <span className="db-glance__caption">{caption}</span>}
    </Tag>
  );
}
