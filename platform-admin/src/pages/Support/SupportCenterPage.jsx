import { useEffect, useMemo, useState } from 'react';
import './SupportCenterPage.css';

const PR = ['Urgent', 'High', 'Medium', 'Low'];
const ST = ['Open', 'In Progress', 'Waiting for User', 'Waiting for Astrologer', 'Resolved', 'Closed'];
const CAT = [
  'Account & Profile',
  'Login & Authentication',
  'Wallet & Payments',
  'Refunds',
  'Text Questions',
  'Appointments',
  'Instant Calls',
  'Instant Chats',
  'Live Sessions',
  'Technical Issues',
  'Other',
];
const STAFF = ['Unassigned', 'Meera Iyer', 'Karthik R.', 'Fatima S.'];
const DAY = [8, 11, 9, 14, 12, 7, 10];

const INITIAL_TICKETS = [
  ['U', 'Ananya Rao', 'USR-1042', 'Refunds', 'Refund missing after failed call', 'Urgent', 'Meera Iyer', 'Dec 3, 09:10', 'Dec 3, 10:42', 'Open', 1, 'My instant call dropped after 20 seconds but ₹240 was deducted. Please refund.'],
  ['A', 'Pt. Sharma', 'AST-0217', 'Wallet & Payments', 'Payout not received for November', 'High', 'Karthik R.', 'Dec 2, 16:00', 'Dec 3, 08:15', 'Waiting for Astrologer', 1, 'My November payout has not arrived. Statement attached.'],
  ['U', 'Vikram Das', 'USR-0877', 'Login & Authentication', 'OTP not arriving on mobile', 'High', 'Unassigned', 'Dec 3, 07:30', 'Dec 3, 07:30', 'Open', 0, 'I never receive the login OTP since yesterday.'],
  ['A', 'Dr. Lakshmi N.', 'AST-0105', 'Live Sessions', 'Live session stream froze twice', 'Medium', 'Fatima S.', 'Dec 1, 20:10', 'Dec 2, 11:00', 'In Progress', 0, 'Viewers reported the stream freezing during my evening session.'],
  ['U', 'Priya Menon', 'USR-0311', 'Text Questions', 'Answer to my question is incomplete', 'Low', 'Meera Iyer', 'Nov 30, 12:00', 'Dec 2, 09:30', 'Waiting for User', 0, 'The reply to my career question did not address my second point.'],
  ['A', 'Guru Ravi', 'AST-0332', 'Account & Profile', 'Update specialisation tags', 'Low', 'Karthik R.', 'Nov 29, 10:00', 'Nov 30, 15:20', 'Resolved', 0, 'Please add Vastu and Numerology to my profile.'],
  ['U', 'Sanjay P.', 'USR-0590', 'Appointments', 'Appointment slot disappeared', 'Medium', 'Fatima S.', 'Dec 2, 18:45', 'Dec 3, 09:00', 'In Progress', 1, 'My booked 6 PM slot vanished from the app.'],
  ['A', 'Swami K.', 'AST-0088', 'Technical Issues', 'App crashes when accepting chats', 'Urgent', 'Unassigned', 'Dec 3, 10:05', 'Dec 3, 10:05', 'Open', 1, 'The app closes each time I accept an instant chat.'],
  ['U', 'Divya S.', 'USR-0764', 'Wallet & Payments', 'Wallet top-up pending 2 days', 'High', 'Meera Iyer', 'Dec 1, 08:00', 'Dec 3, 07:10', 'Waiting for User', 0, 'Top-up of ₹500 is still pending.'],
  ['A', 'Pt. Anand', 'AST-0291', 'Instant Calls', 'Missed call counted against me', 'Medium', 'Fatima S.', 'Nov 28, 14:00', 'Dec 1, 12:00', 'Closed', 0, 'My phone was offline; please remove the missed-call penalty.'],
].map((r, i) => ({
  id: `TKT-${2001 + i}`,
  src: r[0],
  name: r[1],
  pid: r[2],
  cat: r[3],
  subj: r[4],
  pri: r[5],
  staff: r[6],
  cr: r[7],
  up: r[8],
  st: r[9],
  nw: r[10],
  d: r[11],
  notes: [],
  hist: [
    ['Ticket created', r[1], r[7], '', ''],
    ...(r[6] !== 'Unassigned' ? [['Ticket assigned', 'Admin', r[7], 'Unassigned', r[6]]] : []),
  ],
  extra: [],
}));

const isOverdue = (t) => t.pri === 'Urgent' && !['Resolved', 'Closed'].includes(t.st);

function Bars({ items, color }) {
  const max = Math.max(...items.map((i) => i[1]), 1);
  return (
    <>
      {items.map(([label, val]) => (
        <div className="sc-row2" key={label}>
          <span>{label}</span>
          <div className="sc-trk">
            <div className="sc-bar2" style={{ width: `${(val / max) * 100}%`, ...(color ? { background: color } : {}) }} />
          </div>
          <b>{val}</b>
        </div>
      ))}
    </>
  );
}

function Donut({ a, b, la, lb }) {
  const total = a + b || 1;
  const r = 40;
  const c = 2 * Math.PI * r;
  const d = (a / total) * c;
  return (
    <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
      <svg width="110" height="110" viewBox="0 0 110 110" role="img" aria-label={`${la} ${a}, ${lb} ${b}`}>
        <circle cx="55" cy="55" r={r} fill="none" stroke="#8a3fc7" strokeWidth="16" />
        <circle
          cx="55"
          cy="55"
          r={r}
          fill="none"
          stroke="#2f6fdb"
          strokeWidth="16"
          strokeDasharray={`${d} ${c}`}
          transform="rotate(-90 55 55)"
        />
      </svg>
      <div>
        <div>
          <span className="sc-dot" style={{ background: '#2f6fdb' }} />
          {la}: {a}
        </div>
        <div>
          <span className="sc-dot" style={{ background: '#8a3fc7' }} />
          {lb}: {b}
        </div>
      </div>
    </div>
  );
}

function LineChart({ values, color = 'var(--gold)' }) {
  const w = 300;
  const h = 90;
  const max = Math.max(...values, 1);
  const pts = values.map((y, i) => [(i * w) / (values.length - 1), h - 8 - (y / max) * (h - 20)]);
  return (
    <>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label="trend">
        <polyline fill="none" stroke={color} strokeWidth="2.5" points={pts.map((p) => p.join(',')).join(' ')} />
        {pts.map((p, idx) => (
          <circle key={idx} cx={p[0]} cy={p[1]} r="3" fill={color} />
        ))}
      </svg>
      <div className="sc-mu" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].slice(0, values.length).map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
    </>
  );
}

export default function SupportCenterPage({ initialView = 'ov' }) {
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [view, setView] = useState(initialView);
  const [curId, setCurId] = useState(null);
  const [detailTab, setDetailTab] = useState('c');
  const [filters, setFilters] = useState({ q: '', c: '', st: '', p: '', staff: '', date: '' });
  const [replyText, setReplyText] = useState('');
  const [noteText, setNoteText] = useState('');
  const [modalFile, setModalFile] = useState(null);
  const [toastMsg, setToastMsg] = useState('');

  useEffect(() => {
    setView(initialView);
    setCurId(null);
  }, [initialView]);

  useEffect(() => {
    if (!toastMsg) return undefined;
    const t = setTimeout(() => setToastMsg(''), 2200);
    return () => clearTimeout(t);
  }, [toastMsg]);

  const cnt = (k, f) => tickets.filter((t) => t[k] === f).length;
  const openTickets = useMemo(() => tickets.filter((t) => !['Resolved', 'Closed'].includes(t.st)), [tickets]);
  const currentTicket = useMemo(() => tickets.find((t) => t.id === curId) || null, [tickets, curId]);

  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      if (view !== 'all' && t.src !== view) return false;
      if (filters.c && t.cat !== filters.c) return false;
      if (filters.st && t.st !== filters.st) return false;
      if (filters.p && t.pri !== filters.p) return false;
      if (filters.staff && t.staff !== filters.staff) return false;
      if (filters.q) {
        const hay = `${t.id} ${t.name} ${t.subj} ${t.d}`.toLowerCase();
        if (!hay.includes(filters.q.toLowerCase())) return false;
      }
      return true;
    });
  }, [tickets, view, filters]);

  function openTicket(id) {
    setCurId(id);
    setDetailTab('c');
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, nw: 0 } : t)));
  }

  function updateTicketField(id, field, value) {
    const labelMap = { pri: 'Priority updated', st: 'Status updated', staff: 'Ticket assigned' };
    const timeStr = `Dec 3, ${new Date().toTimeString().slice(0, 5)}`;
    setTickets((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        return {
          ...t,
          [field]: value,
          up: 'Just now',
          hist: [...t.hist, [labelMap[field], 'You (Admin)', timeStr, t[field] || '', value]],
        };
      }),
    );
    setToastMsg('Updated (simulated)');
  }

  function handleSendReply() {
    const v = replyText.trim();
    if (!v) {
      setToastMsg('Write a reply first');
      return;
    }
    const timeStr = `Dec 3, ${new Date().toTimeString().slice(0, 5)}`;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === curId
          ? {
              ...t,
              extra: [...t.extra, { w: 'S', n: 'You', tm: 'Just now', x: v }],
              hist: [...t.hist, ['Admin reply', 'You (Admin)', timeStr, '', '']],
            }
          : t,
      ),
    );
    setReplyText('');
    setToastMsg('Reply added (simulated)');
  }

  function handleAddNote() {
    const v = noteText.trim();
    if (!v) {
      setToastMsg('Write a note first');
      return;
    }
    const timeStr = `Dec 3, ${new Date().toTimeString().slice(0, 5)}`;
    setTickets((prev) =>
      prev.map((t) =>
        t.id === curId
          ? {
              ...t,
              notes: [...t.notes, ['You', 'Just now', v]],
              hist: [...t.hist, ['Internal note added', 'You (Admin)', timeStr, '', '']],
            }
          : t,
      ),
    );
    setNoteText('');
    setToastMsg('Internal note saved (simulated)');
  }

  function renderTable(rows, previewMode) {
    return (
      <div className="sc-p sc-tw">
        <table>
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Raised by</th>
              <th>{previewMode ? 'Preview' : 'Category'}</th>
              <th>Subject</th>
              <th>Priority</th>
              <th>Assigned</th>
              <th>Updated</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((t) => (
                <tr
                  key={t.id}
                  className={`sc-row ${isOverdue(t) ? 'sc-att' : ''}`}
                  tabIndex={0}
                  onClick={() => openTicket(t.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') openTicket(t.id);
                  }}
                >
                  <td>
                    {t.nw ? <span className="sc-dot" title="New reply" /> : null}
                    <b>{t.id}</b>
                  </td>
                  <td>
                    <span className={`sc-tg sc-t${t.src}`}>{t.src === 'U' ? 'User' : 'Astrologer'}</span>
                    <br />
                    {t.name} <span className="sc-mu">{t.pid}</span>
                  </td>
                  <td>{previewMode ? <span className="sc-mu">{t.d.slice(0, 46)}…</span> : t.cat}</td>
                  <td>{t.subj}</td>
                  <td>
                    <span className={`sc-tg sc-p${t.pri}`}>{t.pri}</span>
                  </td>
                  <td>{t.staff}</td>
                  <td>{t.up}</td>
                  <td>
                    <span className={`sc-sx sc-s${t.st.split(' ')[0]}`}>{t.st}</span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="sc-mu">
                  No tickets match. Clear a filter to see more.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  if (currentTicket) {
    const t = currentTicket;
    const pub = [
      {
        w: t.src,
        n: t.name,
        tm: t.cr,
        x: t.d,
        at: t.id === 'TKT-2001' ? 'call-log.png' : t.id === 'TKT-2002' ? 'nov-statement.pdf' : '',
      },
      ...(t.st !== 'Open' || t.id === 'TKT-2001'
        ? [
            {
              w: 'S',
              n: t.staff === 'Unassigned' ? 'Support' : t.staff,
              tm: t.up,
              x: 'Thanks for reaching out. We are checking this now and will update you shortly.',
              rd: 1,
            },
          ]
        : []),
      ...t.extra,
    ];

    return (
      <div className="sc-wrap">
        <div>
          <button type="button" className="sc-btn g" onClick={() => setCurId(null)}>
            ← Back to tickets
          </button>
        </div>
        <div className="sc-split">
          <aside className="sc-p">
            <h3>
              {t.id}{' '}
              <span className={`sc-tg sc-t${t.src}`}>{t.src === 'U' ? 'User' : 'Astrologer'}</span>
            </h3>
            <b>{t.name}</b> <span className="sc-mu">{t.pid}</span>
            <p className="sc-mu" style={{ margin: '4px 0 10px' }}>
              {t.src === 'U' ? 'User since Mar 2025. 14 sessions.' : 'Joined Jan 2024. Rating 4.7. Verified.'} (illustrative)
            </p>
            <button
              type="button"
              className="sc-btn g"
              onClick={() =>
                setToastMsg(`Would open the existing ${t.src === 'U' ? 'User' : 'Astrologer'} Profile screen (not duplicated)`)
              }
            >
              Open existing {t.src === 'U' ? 'User' : 'Astrologer'} profile
            </button>
            <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '12px 0' }} />
            <div className="sc-f">
              <label>Category</label>
              <span>{t.cat}</span>
            </div>
            <div className="sc-f">
              <label>Created / updated</label>
              <span>
                {t.cr} / {t.up}
              </span>
            </div>
            <div className="sc-f">
              <label htmlFor="sc-sp">Priority</label>
              <select
                id="sc-sp"
                className="sc-in"
                value={t.pri}
                onChange={(e) => updateTicketField(t.id, 'pri', e.target.value)}
              >
                {PR.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
            </div>
            <div className="sc-f">
              <label htmlFor="sc-ss">Status</label>
              <select
                id="sc-ss"
                className="sc-in"
                value={t.st}
                onChange={(e) => updateTicketField(t.id, 'st', e.target.value)}
              >
                {ST.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <div className="sc-f">
              <label htmlFor="sc-sa">Assigned to</label>
              <select
                id="sc-sa"
                className="sc-in"
                value={t.staff}
                onChange={(e) => updateTicketField(t.id, 'staff', e.target.value)}
              >
                {STAFF.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
          </aside>

          <section className="sc-p">
            <h2 style={{ fontSize: 17, margin: '0 0 8px' }}>{t.subj}</h2>
            <div className="sc-tabs">
              {[
                ['c', 'Conversation'],
                ['n', `Internal notes (${t.notes.length})`],
                ['h', 'History'],
              ].map(([k, label]) => (
                <button key={k} type="button" className={detailTab === k ? 'on' : ''} onClick={() => setDetailTab(k)}>
                  {label}
                </button>
              ))}
            </div>

            {detailTab === 'c' && (
              <div style={{ marginTop: 10 }}>
                {pub.map((m, idx) => (
                  <div key={idx} className={`sc-msg ${m.w}`}>
                    <small>
                      {m.n} ({m.w === 'S' ? 'Admin' : m.w === 'U' ? 'User' : 'Astrologer'}) · {m.tm}
                      {m.rd ? ' · Read' : ''}
                    </small>
                    {m.x}
                    {m.at ? (
                      <>
                        <br />
                        <button type="button" className="sc-at" onClick={() => setModalFile(m.at)}>
                          📎 {m.at}
                        </button>
                      </>
                    ) : null}
                  </div>
                ))}
                <textarea
                  className="sc-textarea"
                  placeholder={`Write a reply to the ${t.src === 'U' ? 'user' : 'astrologer'}. They will see this.`}
                  aria-label="Reply"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />
                <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center' }}>
                  <button type="button" className="sc-btn g" onClick={() => setModalFile('reply-draft.png')}>
                    📎 Attach
                  </button>
                  <button type="button" className="sc-btn" onClick={handleSendReply}>
                    Send reply
                  </button>
                  <span className="sc-mu">Simulated. Nothing is sent.</span>
                </div>
              </div>
            )}

            {detailTab === 'n' && (
              <div style={{ marginTop: 10 }}>
                <div className="sc-mu" style={{ marginBottom: 8 }}>
                  🔒 Visible only to Admin and authorised support staff. Never shown to the{' '}
                  {t.src === 'U' ? 'user' : 'astrologer'}.
                </div>
                {t.notes.length ? (
                  t.notes.map((n, idx) => (
                    <div key={idx} className="sc-msg N">
                      <small>
                        {n[0]} · {n[1]} · Internal
                      </small>
                      {n[2]}
                    </div>
                  ))
                ) : (
                  <div className="sc-mu" style={{ marginBottom: 8 }}>
                    No notes yet. Add context for your team.
                  </div>
                )}
                <textarea
                  className="sc-textarea"
                  placeholder="Add an internal note"
                  aria-label="Internal note"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                />
                <button type="button" className="sc-btn" style={{ marginTop: 8 }} onClick={handleAddNote}>
                  Add internal note
                </button>
              </div>
            )}

            {detailTab === 'h' && (
              <div className="sc-tl" style={{ marginTop: 14 }}>
                {t.hist.map((h, idx) => (
                  <div key={idx}>
                    <b>{h[0]}</b> by {h[1]}
                    <br />
                    <span className="sc-mu">
                      {h[2]}
                      {h[3] || h[4] ? ` · ${h[3] || 'none'} → ${h[4]}` : ''}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {modalFile && (
          <div className="sc-modal" onClick={() => setModalFile(null)}>
            <div className="sc-modal-box" onClick={(e) => e.stopPropagation()}>
              <h3 style={{ margin: '0 0 10px' }}>{modalFile}</h3>
              <div
                className="sc-mu"
                style={{
                  height: 160,
                  border: '1px dashed var(--line-strong)',
                  borderRadius: 8,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                Attachment preview (placeholder)
              </div>
              <button type="button" className="sc-btn g" style={{ marginTop: 12 }} onClick={() => setModalFile(null)}>
                Close
              </button>
            </div>
          </div>
        )}

        {toastMsg && <div className="sc-toast">{toastMsg}</div>}
      </div>
    );
  }

  return (
    <div className="sc-wrap">
      {view === 'ov' && (
        <>
          <div className="sc-bar">
            Design-only prototype. All data is illustrative. The existing AstroConnect project is untouched, and existing
            screens (profiles, categories) are linked rather than duplicated.
          </div>
          <div className="sc-head">
            <h2>Support Center</h2>
          </div>
          <div className="sc-kpis">
            {[
              ['Total', tickets.length, false],
              ['New', tickets.filter((t) => t.nw).length, false],
              ['Open', cnt('st', 'Open'), false],
              ['In progress', cnt('st', 'In Progress'), false],
              ['Waiting for reply', tickets.filter((t) => t.st.startsWith('Waiting')).length, false],
              ['Resolved', cnt('st', 'Resolved'), false],
              ['Overdue', tickets.filter(isOverdue).length, true],
            ].map(([label, val, warn]) => (
              <div key={label} className={`sc-k ${warn ? 'w' : ''}`}>
                <b>{val}</b>
                {label}
              </div>
            ))}
          </div>
          <div className="sc-grid">
            <div className="sc-p">
              <h3>User vs Astrologer</h3>
              <Donut a={cnt('src', 'U')} b={cnt('src', 'A')} la="User" lb="Astrologer" />
            </div>
            <div className="sc-p">
              <h3>By priority</h3>
              <Bars items={PR.map((p) => [p, cnt('pri', p)])} />
            </div>
            <div className="sc-p">
              <h3>By status</h3>
              <Bars items={ST.map((s) => [s.replace('Waiting for', 'Waiting:'), cnt('st', s)])} />
            </div>
            <div className="sc-p">
              <h3>Daily ticket volume (illustrative)</h3>
              <LineChart values={DAY} />
            </div>
            <div className="sc-p">
              <h3>Response times (illustrative)</h3>
              <div className="sc-row2" style={{ gridTemplateColumns: '1fr auto' }}>
                <span>Avg first response</span>
                <b>1h 42m</b>
              </div>
              <div className="sc-row2" style={{ gridTemplateColumns: '1fr auto' }}>
                <span>Avg resolution</span>
                <b>19h 10m</b>
              </div>
              <div className="sc-row2" style={{ gridTemplateColumns: '1fr auto' }}>
                <span>Unresolved now</span>
                <b>{openTickets.length}</b>
              </div>
            </div>
            <div className="sc-p">
              <h3>Recent activity</h3>
              <div className="sc-tl">
                {[
                  ['New ticket TKT-2008 from Astrologer', '10:05'],
                  ['Admin replied on TKT-2001', '10:42'],
                  ['User replied on TKT-2007', '09:00'],
                  ['TKT-2006 resolved', 'Dec 2'],
                  ['TKT-2003 priority set to High', 'Dec 3'],
                ].map(([msg, tm]) => (
                  <div key={msg}>
                    {msg}
                    <br />
                    <span className="sc-mu">{tm}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <h3 style={{ margin: '8px 0 0', fontSize: 15 }}>Needs attention</h3>
          {renderTable(tickets.filter((t) => t.nw || isOverdue(t)), false)}
        </>
      )}

      {(view === 'all' || view === 'U' || view === 'A') && (
        <>
          <div className="sc-head">
            <h2>
              {view === 'all'
                ? 'All support tickets'
                : view === 'U'
                  ? 'User support tickets'
                  : 'Astrologer support tickets'}
            </h2>
          </div>
          <div className="sc-tabs">
            {[
              ['all', 'All'],
              ['U', 'Users'],
              ['A', 'Astrologers'],
            ].map(([k, label]) => (
              <button key={k} type="button" className={view === k ? 'on' : ''} onClick={() => setView(k)}>
                {label}
              </button>
            ))}
          </div>
          <div className="sc-tools">
            <input
              type="text"
              placeholder="Search ID, name, subject, keyword"
              aria-label="Search"
              value={filters.q}
              onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
            />
            <select
              aria-label="Category"
              value={filters.c}
              onChange={(e) => setFilters((f) => ({ ...f, c: e.target.value }))}
            >
              <option value="">Category</option>
              {CAT.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              aria-label="Status"
              value={filters.st}
              onChange={(e) => setFilters((f) => ({ ...f, st: e.target.value }))}
            >
              <option value="">Status</option>
              {ST.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              aria-label="Priority"
              value={filters.p}
              onChange={(e) => setFilters((f) => ({ ...f, p: e.target.value }))}
            >
              <option value="">Priority</option>
              {PR.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <select
              aria-label="Assigned staff"
              value={filters.staff}
              onChange={(e) => setFilters((f) => ({ ...f, staff: e.target.value }))}
            >
              <option value="">Assigned staff</option>
              {STAFF.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              aria-label="Created date"
              value={filters.date}
              onChange={(e) => setFilters((f) => ({ ...f, date: e.target.value }))}
            >
              <option value="">Created: any time</option>
              <option value="today">Today</option>
              <option value="7d">Last 7 days</option>
            </select>
          </div>
          {renderTable(filteredTickets, view !== 'all')}
        </>
      )}

      {view === 'an' && (
        <>
          <div className="sc-head">
            <h2>Support analytics</h2>
          </div>
          <div className="sc-grid">
            <div className="sc-p">
              <h3>User vs Astrologer tickets, this week</h3>
              <LineChart values={[5, 7, 4, 9, 6, 3, 5]} color="#2f6fdb" />
              <div style={{ marginTop: 8 }}>
                <LineChart values={[2, 4, 5, 3, 6, 2, 4]} color="#8a3fc7" />
              </div>
              <span className="sc-mu">Top: Users. Bottom: Astrologers.</span>
            </div>
            <div className="sc-p">
              <h3>Tickets by category</h3>
              <Bars items={CAT.slice(0, 8).map((c) => [c.split(' &')[0], tickets.filter((t) => t.cat === c).length + 1])} />
            </div>
            <div className="sc-p">
              <h3>Open vs resolved</h3>
              <Donut
                a={openTickets.length}
                b={tickets.filter((t) => ['Resolved', 'Closed'].includes(t.st)).length}
                la="Open"
                lb="Resolved"
              />
            </div>
            <div className="sc-p">
              <h3>Staff workload (open tickets)</h3>
              <Bars
                items={STAFF.map((s) => [
                  s,
                  tickets.filter((t) => t.staff === s && !['Resolved', 'Closed'].includes(t.st)).length,
                ])}
              />
            </div>
            <div className="sc-p">
              <h3>Unresolved ageing</h3>
              <Bars
                items={[
                  ['Under 1 day', 4],
                  ['1 to 3 days', 3],
                  ['3 to 7 days', 1],
                  ['Over 7 days', 0],
                ]}
              />
            </div>
            <div className="sc-p">
              <h3>Response times by source</h3>
              <div className="sc-rt-list">
                <div className="sc-rt-item">
                  <span className="sc-tg sc-tU">User</span>
                  <div className="sc-rt-metrics">
                    <div className="sc-rt-metric">
                      <span>First response</span>
                      <b>1h 20m</b>
                    </div>
                    <div className="sc-rt-metric">
                      <span>Resolution</span>
                      <b>16h</b>
                    </div>
                  </div>
                </div>
                <div className="sc-rt-item">
                  <span className="sc-tg sc-tA">Astrologer</span>
                  <div className="sc-rt-metrics">
                    <div className="sc-rt-metric">
                      <span>First response</span>
                      <b>2h 15m</b>
                    </div>
                    <div className="sc-rt-metric">
                      <span>Resolution</span>
                      <b>24h</b>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {toastMsg && <div className="sc-toast">{toastMsg}</div>}
    </div>
  );
}
