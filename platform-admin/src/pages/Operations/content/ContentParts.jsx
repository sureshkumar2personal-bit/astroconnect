import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { href } from '../../../router/useHashRoute.js';
import { astrologerProfilePath } from '../../../router/navigation.js';
import ModerationPanel from '../components/ModerationPanel.jsx';
import { KIND_COLOR, fmtDT, num, visibility } from './contentModel.js';

// Shared pieces of the Content Management page (page-local, cm- classes).

export const profileHref = (astroId) => `${href(astrologerProfilePath(astroId))}?tab=content`;

export function Pill({ value }) {
  return <span className={`cm-pill cm-pill--${String(value).replace(/\W+/g, '')}`}>{value}</span>;
}

export function StatusTags({ p }) {
  return (
    <span className="cm-tags">
      <Pill value={p.status} />
      {p.hidden ? <Pill value="Hidden" /> : p.modState === 'Flagged' ? <Pill value="Flagged" /> : p.modState === 'Reviewed' ? <Pill value="Reviewed" /> : null}
    </span>
  );
}

const ImageGlyph = ({ size = 16 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="9" cy="10" r="2" />
    <path d="M21 16l-5-5-8 9" />
  </svg>
);

export function PostIcon({ kind }) {
  return kind === 'Image' ? (
    <span className="cm-thumb cm-thumb--image" title="Image post">
      <ImageGlyph />
    </span>
  ) : (
    <span className="cm-thumb cm-thumb--text" title="Text post">
      Aa
    </span>
  );
}

export const Dot = ({ color }) => <span className="cm-dot" style={{ background: color }} />;

export function KindLabel({ kind }) {
  return (
    <span className="cm-nowrap">
      <Dot color={KIND_COLOR[kind]} />
      {kind}
    </span>
  );
}

export function PostCell({ p, sub }) {
  return (
    <div className="cm-cell">
      <PostIcon kind={p.kind} />
      <div className="cm-t2">
        <span>{p.title}</span>
        <small className="cm-mono">{sub ?? p.id}</small>
      </div>
    </div>
  );
}

export function Legend({ items }) {
  return (
    <div className="cm-legend">
      {items.map(([label, color]) => (
        <span key={label}>
          <Dot color={color} />
          {label}
        </span>
      ))}
    </div>
  );
}

/** Horizontal bars; `parts` stacks several values in one bar. */
export function HBars({ rows, onPick }) {
  const max = Math.max(1, ...rows.map((r) => r.v));
  return (
    <div className="cm-bars">
      {rows.map((r) => {
        const inner = (
          <>
            <span className="cm-bar__label" title={r.l}>
              {r.l}
            </span>
            <span className="cm-track">
              {(r.parts ?? [[r.v, r.c, r.l]]).map(([v, c, l], i) => (
                <i key={i} style={{ width: `${(v / max) * 100}%`, background: c }} title={`${l}: ${num(v)}`} />
              ))}
            </span>
            <span className="cm-num">{num(r.v)}</span>
          </>
        );
        return onPick ? (
          <button key={r.key ?? r.l} type="button" className="cm-bar cm-bar--click" onClick={() => onPick(r.key ?? r.l)}>
            {inner}
          </button>
        ) : (
          <div key={r.key ?? r.l} className="cm-bar">
            {inner}
          </div>
        );
      })}
    </div>
  );
}

/** Stacked column chart drawn to scale in SVG (theme tokens only). */
export function Columns({ cats, series, label, height = 220 }) {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    setW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const tot = cats.map((_, i) => series.reduce((s, se) => s + se.v[i], 0));
  const max = Math.max(4, ...tot);
  const raw = max / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
  const top = step * 4;
  const pl = String(num(top)).length * 7 + 12;
  const pb = 22;
  const pt = 8;
  const iw = Math.max(0, w - pl - 4);
  const ih = height - pb - pt;
  const bw = cats.length ? iw / cats.length : 0;
  const cw = Math.max(4, Math.min(36, bw * 0.62));
  const every = Math.max(1, Math.ceil(cats.length / Math.max(1, Math.floor(iw / 58))));
  return (
    <div ref={ref} className="cm-fig" style={{ height }}>
      {w > 0 && (
        <svg role="img" aria-label={label} width={w} height={height}>
          {[0, 1, 2, 3, 4].map((k) => {
            const y = pt + ih - (ih * k) / 4;
            return (
              <g key={k}>
                <line x1={pl} x2={w - 4} y1={y} y2={y} stroke="var(--chart-grid)" />
                <text x={pl - 6} y={y + 4} fontSize="10" textAnchor="end" fill="var(--text-faint)">
                  {num(step * k)}
                </text>
              </g>
            );
          })}
          {cats.map((c, i) => {
            let y = pt + ih;
            return (
              <g key={c + i}>
                {series.map((se) => {
                  const h = (ih * se.v[i]) / top;
                  if (h <= 0) return null;
                  y -= h;
                  return (
                    <rect key={se.l} x={pl + i * bw + (bw - cw) / 2} y={y} width={cw} height={h} fill={se.c}>
                      <title>{`${c} · ${se.l}: ${num(se.v[i])} (total ${num(tot[i])})`}</title>
                    </rect>
                  );
                })}
                {i % every === 0 && (
                  <text x={pl + i * bw + bw / 2} y={height - 6} fontSize="10" textAnchor="middle" fill="var(--text-faint)">
                    {c}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

export function Timeline({ items, withPost, onOpen }) {
  if (!items.length) return <p className="cm-muted">No activity recorded.</p>;
  return (
    <ul className="cm-tl">
      {items.map((e, i) => (
        <li key={`${e.at}-${i}`}>
          <span className={`cm-tl__m cm-tl__m--${e.who}`} />
          <div>
            <p>
              <span className={`cm-who cm-who--${e.who}`}>{e.who === 'admin' ? 'Admin' : 'Astrologer'}</span>
              {e.text}
            </p>
            {withPost ? (
              <small>
                <button type="button" className="cm-link cm-link--plain" onClick={() => onOpen(e.post.id)}>
                  {e.post.title}
                </button>{' '}
                · {e.post.astroName} · {fmtDT(e.at)}
              </small>
            ) : (
              <small>{fmtDT(e.at)}</small>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Pager({ total, page, per, onPage, label }) {
  const pages = Math.max(1, Math.ceil(total / per));
  return (
    <div className="cm-pager">
      <span>{label}</span>
      <span className="cm-pager__nav">
        <button type="button" className="cm-btn cm-btn--sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </button>
        <span>
          Page {num(page)} of {num(pages)}
        </span>
        <button type="button" className="cm-btn cm-btn--sm" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Next
        </button>
      </span>
    </div>
  );
}

export function Stats({ items, className = '' }) {
  return (
    <div className={`cm-stats ${className}`}>
      {items.map(([label, value, note, onClick]) =>
        onClick ? (
          <button key={label} type="button" className="cm-stat cm-stat--click" onClick={onClick}>
            <small>{label}</small>
            <b>{num(value)}</b>
            {note && <em>{note}</em>}
          </button>
        ) : (
          <div key={label} className="cm-stat">
            <small>{label}</small>
            <b>{num(value)}</b>
            {note && <em>{note}</em>}
          </div>
        )
      )}
    </div>
  );
}

/** The post as the User App shows it. Image posts show a themed placeholder for the attached image. */
export function Preview({ p, big }) {
  const meta = p.hidden ? 'Hidden from the User App' : p.status === 'Published' ? fmtDT(p.publishedAt) : p.status === 'Scheduled' ? `Scheduled · ${fmtDT(p.scheduledFor)}` : 'Draft · not visible to users';
  return (
    <div className={`cm-phone${big ? ' cm-phone--big' : ''}`}>
      <div className="cm-phone__head">
        <span className="cm-av">{p.ini}</span>
        <div>
          <b>{p.astroName}</b>
          <small>
            {meta} · {p.audience}
          </small>
        </div>
      </div>
      {p.kind === 'Image' && (
        <div className="cm-art" role="img" aria-label="Image attached to this post">
          <span>
            <ImageGlyph size={34} />
            Image
          </span>
        </div>
      )}
      <div className="cm-phone__body">
        <h4>{p.title}</h4>
      </div>
      {p.status === 'Published' && (
        <div className="cm-phone__foot">
          <span>♡ {num(p.likes)} likes</span>
          <span>{num(p.comments)} comments</span>
          <span>{num(p.replies)} astrologer replies</span>
        </div>
      )}
    </div>
  );
}

export function PreviewDialog({ p, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div className="cm-modal" role="presentation" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cm-dlg" role="dialog" aria-modal="true" aria-label="Post preview">
        <div className="cm-dlg__head">
          <h2>{p.title}</h2>
          <button ref={ref} type="button" className="cm-x" aria-label="Close preview" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="cm-prevwrap">
          <Preview p={p} big />
        </div>
      </div>
    </div>
  );
}

export function PostPanel({ p, tab, onTab, onClose, onBig, onAstro, session, onModerated }) {
  return (
    <aside className="cm-panel" aria-label="Post details">
      <div className="cm-panel__head">
        <div>
          <h2>{p.title}</h2>
          <span className="cm-mono">{p.id}</span> <span className="cm-muted cm-sm">· {p.kind} · {p.astroName}</span>
        </div>
        <button type="button" className="cm-x" aria-label="Close details" onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="cm-ptabs" role="tablist">
        {[
          ['details', 'Details & preview'],
          ['history', 'History'],
          ['moderation', `Moderation${p.log.length ? ` (${p.log.length})` : ''}`],
        ].map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''} onClick={() => onTab(k)}>
            {l}
          </button>
        ))}
      </div>
      <div className="cm-panel__body">
        {tab === 'details' && (
          <>
            <div className="cm-prevwrap">
              <Preview p={p} />
              <button type="button" className="cm-btn cm-btn--sm" onClick={onBig}>
                Open larger preview
              </button>
              <span className="cm-muted cm-sm">As shown in the User App</span>
            </div>
            <dl className="cm-fields">
              <div className="cm-fields__w">
                <dt>Astrologer</dt>
                <dd>
                  {p.astroName} · {p.astroId}
                  <br />
                  <button type="button" className="cm-link" onClick={() => onAstro(p.astroId)}>
                    View posts by this astrologer
                  </button>{' '}
                  ·{' '}
                  <a className="cm-link" href={profileHref(p.astroId)}>
                    Astrologer Profile ↗
                  </a>
                </dd>
              </div>
              <div>
                <dt>Post type</dt>
                <dd>
                  <KindLabel kind={p.kind} />
                </dd>
              </div>
              <div>
                <dt>Uploaded media</dt>
                <dd>{p.kind === 'Image' ? 'Image' : 'None (text only)'}</dd>
              </div>
              <div>
                <dt>Audience</dt>
                <dd>{p.audience}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <StatusTags p={p} />
                </dd>
              </div>
              <div className="cm-fields__w">
                <dt>Visibility</dt>
                <dd>{visibility(p)}</dd>
              </div>
              <div>
                <dt>{p.status === 'Scheduled' ? 'Scheduled for' : 'Published'}</dt>
                <dd>{p.status === 'Scheduled' ? fmtDT(p.scheduledFor) : fmtDT(p.publishedAt)}</dd>
              </div>
              <div>
                <dt>Uploaded</dt>
                <dd>{fmtDT(p.createdAt)}</dd>
              </div>
              <div>
                <dt>Last updated</dt>
                <dd>{fmtDT(p.updated)}</dd>
              </div>
              <div>
                <dt>Engagement</dt>
                <dd>{p.status === 'Published' ? `${num(p.likes)} likes · ${num(p.comments)} comments · ${num(p.replies)} replies` : '—'}</dd>
              </div>
            </dl>
          </>
        )}
        {tab === 'history' && (
          <>
            <h3 className="cm-h3">Post history</h3>
            <Timeline items={p.history} />
            <Legend
              items={[
                ['Astrologer', 'var(--gold)'],
                ['Admin', 'var(--danger)'],
              ]}
            />
          </>
        )}
        {tab === 'moderation' && (
          <div className="cm-modpanel">
            <ModerationPanel kind="post" targetId={p.id} hidden={p.hidden} log={p.log} session={session} onDone={onModerated} />
          </div>
        )}
      </div>
    </aside>
  );
}
