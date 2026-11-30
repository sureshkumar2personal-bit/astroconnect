import Icon from '../../../components/icons.jsx';
import { href } from '../../../router/useHashRoute.js';

export default function KpiCard({ label, path, caption, children, className = '', valueClassName = '', icon }) {
  const Tag = path ? 'a' : 'div';
  const props = path ? { href: href(path) } : {};
  return (
    <Tag className={`kpi ${className}`} {...props}>
      <span className="kpi__label">
        <span className="kpi__label-main">
          {icon && <span className="kpi__icon" aria-hidden="true"><Icon name={icon} size={15} /></span>}
          <span>{label}</span>
        </span>
        {path && <Icon name="chevronRight" size={16} className="kpi__arrow" />}
      </span>
      <span className={`kpi__value ${valueClassName}`.trim()}>{children}</span>
      {caption && <span className="kpi__caption">{caption}</span>}
    </Tag>
  );
}
