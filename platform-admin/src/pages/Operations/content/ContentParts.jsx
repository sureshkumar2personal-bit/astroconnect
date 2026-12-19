import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { href } from '../../../router/useHashRoute.js';
import { astrologerProfilePath } from '../../../router/navigation.js';
import ModerationPanel from '../components/ModerationPanel.jsx';
import Icon from '../../../components/icons.jsx';
import NameHover from '../../Assistants/components/NameHover.jsx';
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

// Small status icons for the Content Directory: one for the post status, plus one for
// Hidden / Flagged / Reviewed. Hover or keyboard focus shows the label in a styled popup.
const SICON = {
  Published: ['ok', <path key="p" d="M5 12.5l4.2 4.2L19 7" />],
  Scheduled: ['info', <g key="s"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></g>],
  Draft: ['muted', <path key="d" d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" />],
  Hidden: ['danger', <g key="h"><path d="M3 3l18 18" /><path d="M10.6 6.1A9.8 9.8 0 0 1 12 6c5.5 0 9 6 9 6a15.6 15.6 0 0 1-3.1 3.7M6.2 7.4C4 8.9 3 12 3 12s3.5 6 9 6c1.4 0 2.6-.3 3.7-.8" /><path d="M9.9 10a3 3 0 0 0 4.1 4.1" /></g>],
  Flagged: ['warn', <path key="f" d="M5 21V4M5 4h11l-2 4 2 4H5" />],
  Reviewed: ['ok', <g key="r"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z" /><path d="M9 12l2 2 4-4" /></g>],
};
const STATUS_LABEL = { Published: 'Published', Scheduled: 'Scheduled', Draft: 'Draft', Hidden: 'Hidden by Admin', Flagged: 'Flagged · not reviewed', Reviewed: 'Reviewed' };

function StatusIcon({ k }) {
  const [tone, glyph] = SICON[k] ?? SICON.Draft;
  return (
    <NameHover full={STATUS_LABEL[k] ?? k}>
      <span className={`cm-sicon is-${tone}`} tabIndex={0} role="img" aria-label={STATUS_LABEL[k] ?? k}>
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{glyph}</svg>
      </span>
    </NameHover>
  );
}

export function StatusIcons({ p }) {
  const extra = p.hidden ? 'Hidden' : p.modState === 'Flagged' ? 'Flagged' : p.modState === 'Reviewed' ? 'Reviewed' : null;
  return (
    <span className="cm-sicons">
      <StatusIcon k={p.status} />
      {extra && <StatusIcon k={extra} />}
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

export function PostCell({ p, sub, lead, plainSub }) {
  return (
    <div className="cm-cell">
      {lead}
      <PostIcon kind={p.kind} />
      <div className="cm-t2">
        <span>{p.title}</span>
        <small className={plainSub ? undefined : 'cm-mono'}>{sub ?? p.id}</small>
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

/** Overview summary: a few simple cards. `onClick` makes a card a button; `alert` adds the warning tone. */
export function SummaryCards({ items }) {
  return (
    <div className="cm-cards">
      {items.map(({ label, value, note, icon, tone, onClick }) => {
        const body = (
          <>
            <span className={`cm-card__ico${tone ? ` is-${tone}` : ''}`} aria-hidden="true">
              <Icon name={icon} size={18} />
            </span>
            <span className="cm-card__text">
              <small>{label}</small>
              <b>{num(value)}</b>
              {note && <em>{note}</em>}
            </span>
          </>
        );
        return onClick ? (
          <button key={label} type="button" className={`cm-card cm-card--click${tone ? ` is-${tone}` : ''}`} onClick={onClick}>
            {body}
          </button>
        ) : (
          <div key={label} className={`cm-card${tone ? ` is-${tone}` : ''}`}>
            {body}
          </div>
        );
      })}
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
        <div className="cm-dlg__grid">
          <div className="cm-prevwrap cm-prevwrap--big">
            <Preview p={p} big />
          </div>
          <div className="cm-dlg__side">
            <section className="cm-box">
              <h3 className="cm-box__h">Status &amp; visibility</h3>
              <dl className="cm-rows">
                <div><dt>Status</dt><dd><StatusTags p={p} /></dd></div>
                <div><dt>Audience</dt><dd>{p.audience}</dd></div>
                <div><dt>Visibility</dt><dd>{visibility(p)}</dd></div>
                <div><dt>Astrologer</dt><dd>{p.astroName} · {p.astroId}</dd></div>
              </dl>
            </section>
            {p.status === 'Published' && (
              <div className="cm-eng">
                <div><b>{num(p.likes)}</b><small>Likes</small></div>
                <div><b>{num(p.comments)}</b><small>Comments</small></div>
                <div><b>{num(p.replies)}</b><small>Replies</small></div>
              </div>
            )}
            <section className="cm-box">
              <h3 className="cm-box__h">Astrologer replies</h3>
              {p.replyList?.length ? (
                <ul className="cm-replies">
                  {p.replyList.slice(0, 5).map((r, i) => (
                    <li key={i}>
                      <div className="cm-replies__top"><b>{r.from}</b><small>{fmtDT(r.at)}</small></div>
                      <p>{r.text}</p>
                    </li>
                  ))}
                  {p.replyList.length > 5 && <li className="cm-muted cm-sm">+{p.replyList.length - 5} more</li>}
                </ul>
              ) : (
                <p className="cm-muted cm-sm">No replies yet.</p>
              )}
            </section>
            <section className="cm-box">
              <h3 className="cm-box__h">History</h3>
              {p.history?.length ? (
                <ul className="cm-hist">
                  {p.history.map((h, i) => (
                    <li key={i} className={h.who === 'admin' ? 'is-admin' : ''}><span>{h.text}</span><small>{fmtDT(h.at)}</small></li>
                  ))}
                </ul>
              ) : (
                <p className="cm-muted cm-sm">No history recorded.</p>
              )}
            </section>
            <section className="cm-box">
              <h3 className="cm-box__h">Moderation</h3>
              {p.lastMod ? (
                <p className="cm-modline">
                  <b>{p.lastMod.action}</b> · {fmtDT(p.lastMod.at)}
                  {p.lastMod.by ? ` · by ${p.lastMod.by}` : ''}
                  {p.lastMod.reason ? <span className="cm-muted cm-sm">Reason: {p.lastMod.reason}</span> : null}
                </p>
              ) : (
                <p className="cm-muted cm-sm">No moderation actions.</p>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

const initials = (n = '') => n.replace(/^(Dr\.|Acharya|Pandit|Pt\.)\s+/i, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
const TIcon = ({ d }) => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

export function PostPanel({ p, tab, onTab, onClose, onBig, onAstro, session, onModerated }) {
  return (
    <aside className="cm-panel" aria-label="Post details">
      <div className="cm-panel__head">
        <div>
          <h2>{p.title}</h2>
          <div className="cm-ph-meta">
            <StatusTags p={p} />
            <span>{p.kind}</span>
            <span>{p.id}</span>
          </div>
        </div>
        <button type="button" className="cm-x" aria-label="Close details" onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="cm-ptabs cm-ptabs--seg" role="tablist">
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
              <button type="button" className="cm-expand" onClick={onBig} aria-label="Open larger preview">
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
                </svg>
              </button>
            </div>
            <section className="cm-box cm-box--astro">
              <span className="cm-box__av" aria-hidden="true">{initials(p.astroName)}</span>
              <div className="cm-box__who">
                <b>{p.astroName}</b>
                <small>{p.astroId}</small>
              </div>
              <div className="cm-box__acts">
                <button type="button" className="cm-chipbtn" onClick={() => onAstro(p.astroId)}>View posts</button>
                <a className="cm-chipbtn" href={profileHref(p.astroId)}>Profile ↗</a>
              </div>
            </section>
            <section className="cm-box">
              <h3 className="cm-box__h">Post</h3>
              <dl className="cm-rows">
                <div><dt>Type</dt><dd><KindLabel kind={p.kind} /></dd></div>
                <div><dt>Media</dt><dd>{p.kind === 'Image' ? 'Image' : 'Text only'}</dd></div>
                <div><dt>Audience</dt><dd>{p.audience}</dd></div>
                <div><dt>Status</dt><dd><StatusTags p={p} /></dd></div>
                <div><dt>Visibility</dt><dd>{visibility(p)}</dd></div>
              </dl>
            </section>
            <section className="cm-box">
              <h3 className="cm-box__h">Timeline</h3>
              <ul className="cm-tline">
                <li><TIcon d="M12 16V4M7 9l5-5 5 5M4 20h16" /><span>Uploaded</span><b>{fmtDT(p.createdAt)}</b></li>
                <li>
                  <TIcon d={p.status === 'Scheduled' ? 'M12 7v5l3 2M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18z' : 'M5 12.5l4.2 4.2L19 7'} />
                  <span>{p.status === 'Scheduled' ? 'Scheduled for' : 'Published'}</span>
                  <b>{p.status === 'Scheduled' ? fmtDT(p.scheduledFor) : p.publishedAt ? fmtDT(p.publishedAt) : '—'}</b>
                </li>
                <li><TIcon d="M4 20h4L19 9l-4-4L4 16v4z" /><span>Last updated</span><b>{fmtDT(p.updated)}</b></li>
              </ul>
            </section>
            {p.status === 'Published' && (
              <div className="cm-eng">
                <div><b>{num(p.likes)}</b><small>Likes</small></div>
                <div><b>{num(p.comments)}</b><small>Comments</small></div>
                <div><b>{num(p.replies)}</b><small>Replies</small></div>
              </div>
            )}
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
