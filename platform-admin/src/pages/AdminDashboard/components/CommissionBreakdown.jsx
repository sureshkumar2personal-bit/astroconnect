import { useId } from 'react';
import { formatRupees } from '../../../components/charts/chartUtils.js';

const TONE = { appointment: 'amber', chat: 'plum', call: 'green', text: 'neutral' };
const ORDER = ['appointment', 'chat', 'call', 'text'];

// Platform Commission by service for today (compact breakdown, not a chart).
export default function CommissionBreakdown({ items }) {
  const titleId = useId();
  const loading = items.some((i) => i.amount === null);
  const total = items.reduce((s, i) => s + (i.amount || 0), 0);
  const rows = [...items].sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
  return (
    <section className="db-card db-commission" aria-labelledby={titleId}>
      <header className="db-commission__head">
        <div>
          <h3 id={titleId} className="db-card__title">Commission breakdown</h3>
          <p className="db-card__sub">Platform share by service today</p>
        </div>
        <strong className="db-commission__total">{loading ? '…' : formatRupees(total)}</strong>
      </header>
      <ul className="db-commission__list">
        {rows.map((item) => {
          const pending = item.key === 'text' && !item.amount;
          const share = total ? Math.round(((item.amount || 0) / total) * 100) : 0;
          return (
            <li key={item.key} className="db-commission__item">
              <span className="db-commission__label">{item.label}</span>
              <span className="db-commission__rate">{pending ? '—' : item.note.replace(' commission', '')}</span>
              <strong className="db-commission__amount">{pending ? '—' : item.amount === null ? '…' : formatRupees(item.amount)}</strong>
              <span className="db-bar" aria-hidden="true">
                <span className={`db-bar__fill db-bar__fill--${TONE[item.key] || 'neutral'}`} style={{ width: `${pending ? 0 : share}%` }} />
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
