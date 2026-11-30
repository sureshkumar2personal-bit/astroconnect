import { formatRupees } from '../../../components/charts/chartUtils.js';

export default function CommissionBreakdown({ items }) {
  const total = items.reduce((s, i) => s + (i.amount || 0), 0);
  return (
    <div className="commission-breakdown">
      <div className="commission-breakdown__head">
        <h4 className="commission-breakdown__title">Platform Commission Breakdown</h4>
        <p className="commission-breakdown__sub">Service-wise commission amounts for today · {formatRupees(total)}</p>
      </div>
      <ul className="commission-breakdown__list">
        {items.map((item) => (
          <li key={item.key} className="commission-breakdown__item">
            <span className="commission-breakdown__label">
              <span>{item.label}</span>
              <small>{item.note}</small>
            </span>
            <strong className="commission-breakdown__amount">{item.key === 'text' && item.amount === 0 ? '—' : formatRupees(item.amount)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
