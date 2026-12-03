import { useState } from 'react';
import ChartTooltip from './ChartTooltip.jsx';
import { useElementWidth } from './chartUtils.js';
import './charts.css';

const PALETTE = ['#c9962e', '#6b7c45', '#4f7c74', '#a06a3b', '#7b5a8c'];

function polar(cx, cy, r, angle) {
  const a = (angle - 90) * (Math.PI / 180);
  return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
}

function arcPath(cx, cy, r, start, end) {
  if (end - start >= 360) {
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
  }
  const large = end - start > 180 ? 1 : 0;
  const s = polar(cx, cy, r, end);
  const e = polar(cx, cy, r, start);
  return `M ${cx} ${cy} L ${s.x} ${s.y} A ${r} ${r} 0 ${large} 0 ${e.x} ${e.y} Z`;
}

export default function PieChart({
  data, ariaLabel, formatValue = String, formatCenter = formatValue, centerLabel = 'Total', diameter, innerRatio = 0.45, surface = 'var(--panel)', percentageDigits,
}) {
  const [ref, width] = useElementWidth();
  const [active, setActive] = useState(null);
  const size = diameter ?? Math.max(180, Math.min(width || 280, 280));
  const r = size / 2 - 8;
  const cx = size / 2;
  const cy = size / 2;
  const total = data.reduce((s, d) => s + (d.value ?? d.count ?? 0), 0);
  const formatPercentage = (value) => percentageDigits === undefined ? value : value.toFixed(percentageDigits);
  let angle = 0;
  const slices = data.map((d, i) => {
    const value = d.value ?? d.count ?? 0;
    const sweep = (total ? value / total : 0) * 360;
    const start = angle;
    const end = angle + sweep;
    angle = end;
    return { ...d, value, start, end, color: d.color || PALETTE[i % PALETTE.length], pct: total ? Math.round((value / total) * 1000) / 10 : 0 };
  });
  const activeItem = active === null || slices[active]?.unavailable ? null : slices[active];

  return (
    <div className="chart pie-chart" ref={ref}>
      <div className="pie-chart__layout">
        {width > 0 && (
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="group" aria-label={ariaLabel} className="pie-chart__svg">
            {!total && <circle cx={cx} cy={cy} r={r} fill="var(--fin-line, var(--panel))" />}
            {slices.map((s, i) => s.value > 0 && (
              <path
                key={s.key || s.label}
                d={arcPath(cx, cy, r, s.start, s.end)}
                fill={s.color}
                opacity={active === null || active === i ? 1 : 0.45}
                stroke={s.value === total ? 'none' : surface}
                strokeWidth="2"
                tabIndex={0}
                role="img"
                aria-label={`${s.label}: ${formatValue(s.value)} (${formatPercentage(s.pct)}%)`}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                <title>{`${s.label}: ${formatValue(s.value)} (${formatPercentage(s.pct)}%)`}</title>
              </path>
            ))}
            <circle cx={cx} cy={cy} r={r * innerRatio} fill={surface} />
            <text x={cx} y={cy - 2} textAnchor="middle" className="pie-chart__center-value">{formatCenter(total)}</text>
            <text x={cx} y={cy + 16} textAnchor="middle" className="pie-chart__center-label">{centerLabel}</text>
          </svg>
        )}
        <ul className="pie-chart__legend">
          {slices.map((s, i) => (
            <li key={s.key || s.label} className={active === i ? 'is-active' : ''} onMouseEnter={() => setActive(s.unavailable || s.displayValue ? null : i)} onMouseLeave={() => setActive(null)}>
              <span className="chart-swatch" style={{ background: s.color }} />
              <span className="pie-chart__legend-label">{s.label}</span>
              <strong className="pie-chart__legend-value">{s.unavailable ? <span aria-label="Unavailable">—</span> : s.displayValue ?? formatValue(s.value)}</strong>
              <span className="pie-chart__legend-pct">{s.unavailable ? '—' : s.displayValue ? '' : `${formatPercentage(s.pct)}%`}</span>
            </li>
          ))}
        </ul>
      </div>
      {activeItem && (
        <ChartTooltip
          x={width / 2}
          containerWidth={width}
          title={activeItem.label}
          rows={[{ label: 'Count', color: activeItem.color, value: `${formatValue(activeItem.value)} (${formatPercentage(activeItem.pct)}%)` }]}
        />
      )}
    </div>
  );
}
