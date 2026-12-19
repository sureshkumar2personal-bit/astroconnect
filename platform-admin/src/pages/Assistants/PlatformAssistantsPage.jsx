import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../../components/icons.jsx';
import { href } from '../../router/useHashRoute.js';
import { assistantProfilePath } from '../../router/navigation.js';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { formatDate, formatDateTime, formatTime } from '../../data/usersStore.js';
import {
  ACCOUNT_ACTIONS,
  ADMIN_DEPARTMENTS,
  PLATFORM_TYPE,
  ROLES,
  allowedActions,
  applyAccountAction,
  availableActions,
  filterAssistants,
  inviteAdminAssistant,
  loadAssistants,
  presetPermissions,
  sortAssistants,
} from '../../data/assistantsStore.js';
import { ADMIN_ACTIONS, INVITE_DAYS } from '../../data/mock/assistantsMock.js';
import Pagination from '../Users/components/Pagination.jsx';
import ActionsMenu from '../Users/components/ActionsMenu.jsx';
import { Avatar } from '../Users/components/UserBits.jsx';
import { ACTION_ICONS, AssistantActionDialog, AssistantStatus, RoleTag } from './components/AssistantBits.jsx';
import InviteDialog from './components/InviteDialog.jsx';
import '../Users/UsersPage.css';
import './AssistantsPage.css';
import './PlatformAssistantsPage.css';

// Platform Management → Platform Assistants (Super Admin only).
// Overview, Assistants, Roles & Permissions, Activity Logs and Invitations
// over the existing Platform Assistant records, actions and permission model.

const HOUR = 36e5;
const DAY = 24 * HOUR;
const DEPTS = Object.keys(ADMIN_DEPARTMENTS);
const TABS = [
  ['overview', 'Overview'],
  ['assistants', 'Assistants'],
  ['roles', 'Roles & Permissions'],
  ['logs', 'Activity Logs'],
  ['invites', 'Invitations'],
];
const isCustom = (a) => a.mode === 'Custom';
const profileOf = (a, tab) => href(`${assistantProfilePath(a.id, a.type)}${tab ? `?tab=${tab}` : ''}`);

function ago(iso) {
  if (!iso) return '—';
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  return d < 60 ? `${d} day${d === 1 ? '' : 's'} ago` : formatDate(iso);
}
function left(iso) {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return 'Expired';
  if (ms < DAY) return `Expires in ${Math.max(1, Math.round(ms / HOUR))} h`;
  const d = Math.floor(ms / DAY);
  return `${d} day${d === 1 ? '' : 's'} left`;
}
const initialTab = () => {
  const t = new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('tab');
  return TABS.some(([k]) => k === t) ? t : 'overview';
};

export default function PlatformAssistantsPage({ session }) {
  const [tab, setTab] = useState(initialTab);
  const [load, setLoad] = useState({ status: 'loading', list: [], message: '' });
  const [dialog, setDialog] = useState(null);
  const [inviting, setInviting] = useState(false);
  const [toast, setToast] = useState(null);
  const [preset, setPreset] = useState({}); // filters handed to a tab from another tab
  const timer = useRef(null);

  const fetchList = useCallback(() => {
    let cancelled = false;
    setLoad((s) => ({ ...s, status: 'loading' }));
    loadAssistants(PLATFORM_TYPE).then(
      (list) => !cancelled && setLoad({ status: 'ready', list, message: '' }),
      (err) => !cancelled && setLoad({ status: 'error', list: [], message: err.message })
    );
    return () => {
      cancelled = true;
    };
  }, []);
  useEffect(() => fetchList(), [fetchList]);
  useEffect(() => () => clearTimeout(timer.current), []);
  const reload = () => loadAssistants(PLATFORM_TYPE).then((list) => setLoad({ status: 'ready', list, message: '' }));
  const notify = (tone, text) => {
    clearTimeout(timer.current);
    setToast({ tone, text });
    timer.current = setTimeout(() => setToast(null), 6000);
  };

  function go(key, filters = {}) {
    setPreset((p) => ({ ...p, [key]: { ...filters, n: (p[key]?.n ?? 0) + 1 } }));
    setTab(key);
    const base = window.location.hash.split('?')[0];
    window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${base}${key === 'overview' ? '' : `?tab=${key}`}`);
  }
  function onTabKey(e, i) {
    const map = { ArrowRight: (i + 1) % TABS.length, ArrowLeft: (i - 1 + TABS.length) % TABS.length, Home: 0, End: TABS.length - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    go(TABS[map[e.key]][0]);
    document.getElementById(`pa-tab-${TABS[map[e.key]][0]}`)?.focus();
  }

  const list = load.list;
  const staff = list.filter((a) => a.status === 'Active' || a.status === 'Suspended');
  const pending = list.filter((a) => a.status === 'Pending');
  const badges = { assistants: staff.length, invites: pending.length };
  const onAction = (a, action) => setDialog({ assistant: a, action });

  let body;
  if (load.status === 'loading') {
    body = (
      <div className="u-skeleton" role="status" aria-label="Loading platform assistants">
        {Array.from({ length: 5 }, (_, i) => <div key={i} className="u-skeleton__row" />)}
      </div>
    );
  } else if (load.status === 'error') {
    body = (
      <div className="u-state u-state--error" role="alert">
        <Icon name="alert" size={22} />
        <p className="u-state__title">Platform Assistants unavailable</p>
        <p className="u-state__text">{load.message} Please try again.</p>
        <button type="button" className="u-btn" onClick={fetchList}><Icon name="refresh" size={16} />Retry</button>
      </div>
    );
  } else if (tab === 'overview') body = <OverviewTab list={list} go={go} onAction={onAction} />;
  else if (tab === 'assistants') body = <AssistantsTab key={preset.assistants?.n ?? 0} list={list} preset={preset.assistants} onAction={onAction} notify={notify} />;
  else if (tab === 'roles') body = <RolesTab list={list} go={go} />;
  else if (tab === 'logs') body = <LogsTab list={list} notify={notify} />;
  else body = <InvitesTab key={preset.invites?.n ?? 0} list={list} preset={preset.invites} onAction={onAction} onInvite={() => setInviting(true)} />;

  return (
    <div className="users assistants pa">
      <header className="u-head">
        <div className="u-head__row pa-head">
          <div>
            <h1 className="u-head__title">Platform Assistants</h1>
          </div>
          <button type="button" className="u-btn u-btn--primary" onClick={() => setInviting(true)} disabled={load.status !== 'ready'}>
            <Icon name="people" size={16} />
            Invite assistant
          </button>
        </div>
      </header>

      <div className="pa-tabs" role="tablist" aria-label="Platform Assistants sections">
        {TABS.map(([key, label], i) => (
          <button key={key} id={`pa-tab-${key}`} type="button" role="tab" aria-selected={tab === key} aria-controls="pa-panel" tabIndex={tab === key ? 0 : -1} className={`pa-tab${tab === key ? ' is-active' : ''}`} onClick={() => go(key)} onKeyDown={(e) => onTabKey(e, i)}>
            {label}
            {badges[key] !== undefined && load.status === 'ready' && <span className="pa-count">{badges[key]}</span>}
          </button>
        ))}
      </div>

      <div id="pa-panel" role="tabpanel" aria-labelledby={`pa-tab-${tab}`} className="pa-panel">
        {body}
      </div>

      <div className="u-toast-region" aria-live="polite" role="status">
        {toast && (
          <div className={`u-toast u-toast--${toast.tone}`}>
            <Icon name={toast.tone === 'success' ? 'check' : 'alert'} size={18} />
            <span>{toast.text}</span>
            <button type="button" className="u-toast__close" aria-label="Dismiss" onClick={() => setToast(null)}><Icon name="close" size={16} /></button>
          </div>
        )}
      </div>

      {dialog && (
        <AssistantActionDialog
          assistant={dialog.assistant}
          action={dialog.action}
          onCancel={() => setDialog(null)}
          onConfirm={(reason) => {
            const result = applyAccountAction(dialog.assistant.id, dialog.action, reason, session);
            if (!result.ok) return result;
            setDialog(null);
            reload();
            notify('success', `${ACCOUNT_ACTIONS[dialog.action].label} completed for ${result.assistant.name} (${result.assistant.status}). Recorded in Activity.`);
            return result;
          }}
        />
      )}
      {inviting && (
        <InviteDialog
          onClose={() => setInviting(false)}
          onInvite={(values) => {
            const result = inviteAdminAssistant(values, session);
            if (!result.ok) return result;
            setInviting(false);
            reload();
            notify('success', `Invitation sent to ${result.assistant.email}. Assistant ID ${result.assistant.id} is Pending.`);
            return result;
          }}
        />
      )}
    </div>
  );
}

/* ---------------- Overview ---------------- */

const KIND_TONE = { Login: 'neu', Account: 'info' };
function OverviewTab({ list, go, onAction }) {
  const now = Date.now();
  const c = { Active: 0, Suspended: 0, Pending: 0, Expired: 0, Removed: 0 };
  list.forEach((a) => (c[a.status] += 1));
  const staff = list.filter((a) => a.status === 'Active' || a.status === 'Suspended');
  const recent12 = list.filter((a) => a.status === 'Active' && a.lastActiveAt && now - new Date(a.lastActiveAt).getTime() < 12 * HOUR).length;
  const pending = list.filter((a) => a.status === 'Pending');
  const expiring = pending.filter((a) => new Date(a.expiresAt).getTime() - now < DAY).sort((x, y) => x.expiresAt.localeCompare(y.expiresAt));
  const totalAll = list.length || 1;
  const statusRows = [
    ['Active', c.Active, 'var(--success)'],
    ['Suspended (inactive)', c.Suspended, 'var(--warning)'],
    ['Pending invitation', c.Pending, 'var(--info-ink)'],
    ['Expired invitation', c.Expired, 'var(--plum-ink)'],
    ['Removed (history)', c.Removed, 'var(--line-strong)'],
  ];
  const roles = ROLES.map((r, i) => {
    const of = staff.filter((a) => a.role === r);
    return { role: r, n: of.length, custom: of.filter(isCustom).length, color: i === 0 ? 'var(--info-ink)' : 'var(--gold)' };
  });
  const customised = staff.filter(isCustom).length;
  const coverage = DEPTS.map((d) => [d, staff.filter((a) => a.departments.includes(d)).length]);
  const maxCov = Math.max(1, ...coverage.map((x) => x[1]));
  const activities = list
    .flatMap((a) => a.events.filter((e) => e.by?.id === a.id && e.action !== 'Last active').map((e) => ({ ...e, a })))
    .sort((x, y) => y.at.localeCompare(x.at))
    .slice(0, 6);

  // Donut
  const R = 54;
  const C = 2 * Math.PI * R;
  let offset = 0;
  const staffTotal = staff.length || 1;

  return (
    <div className="pa-stack">
      <div className="pa-kpis">
        <Kpi label="Total Platform Assistants" value={staff.length} sub={`Active + suspended · ${c.Removed} removed kept as history`} icon="people" tone="gold" />
        <Kpi label="Active assistants" value={c.Active} sub={`${recent12} active in the last 12 hours`} icon="check" tone="green" />
        <Kpi label="Inactive assistants" value={c.Suspended} sub="Suspended – cannot sign in" icon="userPause" tone="amber" />
        <Kpi label="Pending invitations" value={c.Pending} sub={`${expiring.length} expire${expiring.length === 1 ? 's' : ''} within 24 hours`} icon="clock" tone="blue" />
      </div>

      <div className="pa-grid3">
        <section className="pa-card pa-sec">
          <h2 className="pa-h2">Assistant status overview</h2>
          <p className="pa-sub">All Platform Assistant accounts and open invitations</p>
          <div className="pa-stackbar" role="img" aria-label={statusRows.map(([l, n]) => `${l} ${n}`).join(', ')}>
            {statusRows.filter((r) => r[1]).map(([l, n, col]) => <span key={l} style={{ width: `${(n / totalAll) * 100}%`, background: col }} />)}
          </div>
          <ul className="pa-legend">
            {statusRows.map(([l, n, col]) => (
              <li key={l}><span className="pa-sw" style={{ background: col }} />{l}<strong>{n}</strong><span className="pa-pct">{Math.round((n / totalAll) * 100)}%</span></li>
            ))}
          </ul>
        </section>

        <section className="pa-card pa-sec">
          <h2 className="pa-h2">Role distribution</h2>
          <p className="pa-sub">Active and suspended assistants by role preset</p>
          <div className="pa-donut">
            <svg viewBox="0 0 140 140" width="140" height="140" role="img" aria-label={roles.map((r) => `${r.role} ${r.n}`).join(', ')}>
              <circle cx="70" cy="70" r={R} fill="none" stroke="var(--ivory-deep)" strokeWidth="18" />
              {roles.map((r) => {
                const len = (r.n / staffTotal) * C;
                const el = <circle key={r.role} cx="70" cy="70" r={R} fill="none" stroke={r.color} strokeWidth="18" strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} transform="rotate(-90 70 70)" />;
                offset += len;
                return el;
              })}
              <text x="70" y="70" textAnchor="middle" className="pa-donut__n">{staff.length}</text>
              <text x="70" y="88" textAnchor="middle" className="pa-donut__l">assistants</text>
            </svg>
            <div className="pa-donut__legend">
              {roles.map((r) => (
                <div key={r.role}>
                  <div className="pa-donut__row"><span className="pa-sw" style={{ background: r.color }} />{r.role}<strong>{r.n}</strong></div>
                  <div className="pa-sub">{Math.round((r.n / staffTotal) * 100)}% · {r.custom} customised</div>
                </div>
              ))}
              <p className="pa-sub pa-note">{customised} assistant{customised === 1 ? ' has' : 's have'} permissions customised from their preset.</p>
            </div>
          </div>
        </section>

        <section className="pa-card pa-sec">
          <h2 className="pa-h2">Department coverage</h2>
          <p className="pa-sub">Assistants assigned to each department (one assistant can cover several)</p>
          <ul className="pa-bars">
            {coverage.map(([d, n]) => (
              <li key={d}><span className="pa-bars__l" title={d}>{d}</span><span className="pa-bars__t"><span style={{ width: `${(n / maxCov) * 100}%` }} /></span><strong>{n}</strong></li>
            ))}
          </ul>
        </section>
      </div>

      <div className="pa-split">
        <section className="pa-card pa-main">
          <div className="pa-sec__head">
            <h2 className="pa-h2">Recent assistant activities</h2>
            <button type="button" className="pa-link" onClick={() => go('logs')}>View all logs</button>
          </div>
          {activities.length ? (
            <ul className="pa-feed">
              {activities.map((e, i) => (
                <li key={`${e.a.id}-${e.at}-${i}`}>
                  <Avatar user={e.a} size={34} />
                  <div className="pa-feed__body">
                    <div><a className="pa-strong" href={profileOf(e.a, 'activity')}>{e.a.name}</a> · {e.description}</div>
                    <div className="pa-sub">{e.module} · {e.a.id} · {ago(e.at)}</div>
                  </div>
                  <span className={`pa-tag pa-tag--${KIND_TONE[e.module] ?? 'gold'}`}>{e.action}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="pa-empty">No assistant activity yet.</p>
          )}
        </section>

        <section className="pa-card pa-side">
          <h2 className="pa-h2 pa-side__title">Needs attention</h2>
          <ul className="pa-attn">
            {expiring.map((a) => (
              <li key={a.id}>
                <span className="pa-attn__ic is-bad"><Icon name="clock" size={16} /></span>
                <div>
                  <div className="pa-strong">Invitation for {a.name} expires soon</div>
                  <div className="pa-sub">Link valid until {formatDateTime(a.expiresAt)}</div>
                  <button type="button" className="u-btn pa-mini" onClick={() => onAction(a, 'resend')}>Resend now</button>
                </div>
              </li>
            ))}
            {c.Suspended > 0 && (
              <li>
                <span className="pa-attn__ic is-warn"><Icon name="alert" size={16} /></span>
                <div>
                  <div className="pa-strong">{c.Suspended} suspended assistant{c.Suspended === 1 ? '' : 's'}</div>
                  <div className="pa-sub">Review whether to reactivate or remove them</div>
                  <button type="button" className="u-btn pa-mini" onClick={() => go('assistants', { status: 'Suspended' })}>Review accounts</button>
                </div>
              </li>
            )}
            {c.Expired > 0 && (
              <li>
                <span className="pa-attn__ic is-info"><Icon name="document" size={16} /></span>
                <div>
                  <div className="pa-strong">{c.Expired} expired invitation{c.Expired === 1 ? '' : 's'}</div>
                  <div className="pa-sub">These invitees never accepted</div>
                  <button type="button" className="u-btn pa-mini" onClick={() => go('invites', { view: 'Expired' })}>View invitations</button>
                </div>
              </li>
            )}
            {!expiring.length && !c.Suspended && !c.Expired && <li className="pa-empty">Nothing needs attention right now.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Kpi({ label, value, sub, icon, tone }) {
  return (
    <div className="pa-card pa-kpi">
      <div className="pa-kpi__top">
        <span className="pa-kpi__label">{label}</span>
        <span className={`pa-kpi__ic pa-kpi__ic--${tone}`}><Icon name={icon} size={16} /></span>
      </div>
      <div className="pa-kpi__value">{value}</div>
      <div className="pa-sub">{sub}</div>
    </div>
  );
}

/* ---------------- Assistants ---------------- */

const EMPTY = { query: '', role: 'all', status: 'all', dept: 'all' };
function AssistantsTab({ list, preset, onAction, notify }) {
  const [f, setF] = useState({ ...EMPTY, ...(preset?.status ? { status: preset.status } : {}), ...(preset?.custom ? { custom: true } : {}) });
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [exporting, setExporting] = useState(null);
  const isMobile = useMediaQuery('(max-width: 720px)');
  const set = (patch) => {
    setF((x) => ({ ...x, ...patch }));
    setPage(1);
  };
  const rows = useMemo(() => {
    const base = list.filter((a) => a.status !== 'Pending' && a.status !== 'Expired');
    return sortAssistants(filterAssistants(base, f), { key: 'invited', dir: 'asc' }).filter((a) => (f.dept === 'all' || a.departments.includes(f.dept)) && (!f.custom || isCustom(a)));
  }, [list, f]);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const cur = Math.min(page, pages);
  const shown = rows.slice((cur - 1) * size, cur * size);
  const actionList = (a) => availableActions(a).map((key) => ({ key, label: ACCOUNT_ACTIONS[key].label, icon: ACTION_ICONS[key], danger: ACCOUNT_ACTIONS[key].danger }));
  const dirty = JSON.stringify({ ...EMPTY, ...f, custom: undefined }) !== JSON.stringify({ ...EMPTY, custom: undefined }) || f.custom;

  async function onExport(kind) {
    setExporting(kind);
    try {
      const { exportTable } = await import('../../data/exporters.js');
      await exportTable(kind, {
        title: 'AstroConnect - Platform Assistants',
        lines: [`Generated ${formatDateTime(new Date().toISOString())}.`, `Records: ${rows.length}.`],
        columns: [
          { header: 'Name', value: (a) => a.name, width: 22 },
          { header: 'Assistant ID', value: (a) => a.id, width: 14 },
          { header: 'Email', value: (a) => a.email, width: 30 },
          { header: 'Role', value: (a) => a.role, width: 11 },
          { header: 'Departments', value: (a) => a.departments.join(', '), width: 28 },
          { header: 'Status', value: (a) => a.status, width: 11 },
          { header: 'Joined', value: (a) => formatDate(a.acceptedAt ?? a.invitedAt), width: 16 },
          { header: 'Last Active', value: (a) => (a.lastActiveAt ? formatDateTime(a.lastActiveAt) : ''), width: 20 },
        ],
        rows,
        fileBase: 'astroconnect-platform-assistants',
        sheet: 'Platform Assistants',
      });
      notify('success', `Exported ${rows.length} assistant${rows.length === 1 ? '' : 's'} to ${kind === 'pdf' ? 'PDF' : 'Excel'}.`);
    } catch (err) {
      console.warn(err);
      notify('error', 'The export could not be created. Please try again.');
    } finally {
      setExporting(null);
    }
  }

  return (
    <div className="pa-stack pa-stack--tight">
      <div className="pa-filters">
        <label className="pa-search">
          <Icon name="search" size={16} />
          <span className="visually-hidden">Search assistants</span>
          <input type="search" placeholder="Search name, email or assistant ID" value={f.query} onChange={(e) => set({ query: e.target.value })} />
        </label>
        <Select label="Role" value={f.role} onChange={(v) => set({ role: v })} options={[['all', 'All roles'], ...ROLES.map((r) => [r, r])]} />
        <Select label="Status" value={f.status} onChange={(v) => set({ status: v })} options={[['all', 'All statuses'], ['Active', 'Active'], ['Suspended', 'Suspended'], ['Removed', 'Removed']]} />
        <Select label="Department" value={f.dept} onChange={(v) => set({ dept: v })} options={[['all', 'All departments'], ...DEPTS.map((d) => [d, d])]} />
        <ExportButtons exporting={exporting} disabled={!rows.length} onExport={onExport} />
      </div>
      <div className="pa-meta">
        <span>Showing {rows.length ? `${(cur - 1) * size + 1}–${Math.min(cur * size, rows.length)}` : 0} of {rows.length} assistants{f.custom ? ' · customised permissions only' : ''}</span>
        {dirty && <button type="button" className="pa-link" onClick={() => set({ ...EMPTY, custom: false })}>Clear filters</button>}
      </div>

      {!rows.length ? (
        <div className="u-state"><Icon name="search" size={22} /><p className="u-state__title">No assistants match these filters</p></div>
      ) : isMobile ? (
        <ul className="u-records" aria-label="Platform Assistants">
          {shown.map((a) => (
            <li key={a.id} className={`u-record${a.status === 'Removed' ? ' is-restricted' : ''}`}>
              <div className="u-record__head">
                <Avatar user={a} size={40} />
                <div className="u-record__id"><a className="u-name" href={profileOf(a)}>{a.name}</a><span className="u-record__uid">{a.id}</span></div>
                <ActionsMenu user={a} onAction={onAction} profileHref={profileOf(a)} actionList={actionList(a)} />
              </div>
              <div className="u-record__badges"><AssistantStatus status={a.status} /><RoleTag role={a.role} />{isCustom(a) && <span className="pa-sub">Customised</span>}</div>
              <dl className="u-record__fields">
                <div><dt>Departments</dt><dd>{a.departments.join(', ') || '—'}</dd></div>
                <div><dt>Email</dt><dd className="u-email-full">{a.email}</dd></div>
                <div><dt>Joined</dt><dd>{formatDate(a.acceptedAt ?? a.invitedAt)}</dd></div>
                <div><dt>Last active</dt><dd>{ago(a.lastActiveAt)}</dd></div>
              </dl>
            </li>
          ))}
        </ul>
      ) : (
        <div className="pa-card pa-tablecard">
          <div className="pa-table-wrap">
            <table className="pa-table">
              <caption className="visually-hidden">Platform Assistants</caption>
              <thead>
                <tr><th>Assistant</th><th>Email</th><th>Role</th><th>Departments</th><th>Status</th><th>Joined</th><th>Last active</th><th className="pa-r">Actions</th></tr>
              </thead>
              <tbody>
                {shown.map((a) => (
                  <tr key={a.id} className={a.status === 'Removed' ? 'is-muted' : undefined}>
                    <td><div className="pa-who"><Avatar user={a} size={34} /><div><a className="pa-strong" href={profileOf(a)}>{a.name}</a><div className="pa-sub">{a.id}</div></div></div></td>
                    <td className="pa-soft">{a.email}</td>
                    <td><RoleTag role={a.role} />{isCustom(a) && <div className="pa-sub">Customised</div>}</td>
                    <td className="pa-deps">{a.departments.join(', ') || '—'}</td>
                    <td><AssistantStatus status={a.status} /></td>
                    <td className="pa-nowrap">{formatDate(a.acceptedAt ?? a.invitedAt)}</td>
                    <td className="pa-nowrap pa-soft">{ago(a.lastActiveAt)}</td>
                    <td className="pa-r">
                      <div className="pa-icons">
                        <a className="pa-ib" href={profileOf(a)} title="View profile" aria-label={`View ${a.name}`}><Icon name="eye" size={16} /></a>
                        {a.status !== 'Removed' && <a className="pa-ib" href={profileOf(a, 'permissions')} title="Edit permissions" aria-label={`Edit permissions of ${a.name}`}><Icon name="shield" size={16} /></a>}
                        <ActionsMenu user={a} onAction={onAction} profileHref={profileOf(a)} actionList={actionList(a)} showProfileLink={false} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {rows.length > 0 && <Pagination page={cur} pageSize={size} total={rows.length} onPage={(p) => setPage(Math.min(Math.max(1, p), pages))} onPageSize={(n) => { setSize(n); setPage(1); }} itemLabel="assistants" />}
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <label className="pa-select">
      <span className="visually-hidden">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </label>
  );
}

function ExportButtons({ exporting, disabled, onExport }) {
  return (
    <div className="pa-export">
      {['pdf', 'excel'].map((k) => (
        <button key={k} type="button" className="u-btn" onClick={() => onExport(k)} disabled={disabled || Boolean(exporting)} aria-busy={exporting === k}>
          <Icon name="download" size={16} />
          {exporting === k ? 'Preparing…' : k === 'pdf' ? 'PDF' : 'Excel'}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Roles & Permissions ---------------- */

function RolesTab({ list, go }) {
  const [role, setRole] = useState(ROLES[ROLES.length - 1]);
  const staff = list.filter((a) => a.status === 'Active' || a.status === 'Suspended');
  const presets = useMemo(() => Object.fromEntries(ROLES.map((r) => [r, presetPermissions(PLATFORM_TYPE, r, DEPTS)])), []);
  const presetActs = (r) => [...new Set(Object.values(presets[r]).flat())];
  const ofRole = staff.filter((a) => a.role === role);
  const customised = staff.filter(isCustom).length;
  const grants = DEPTS.map((d) => [d, ADMIN_DEPARTMENTS[d].reduce((n, m) => n + (presets[role][m]?.length ?? 0), 0)]);

  return (
    <div className="pa-roles">
      <aside className="pa-roles__list" aria-label="Roles">
        <div className="pa-eyebrow">Roles</div>
        {ROLES.map((r) => {
          const n = staff.filter((a) => a.role === r).length;
          return (
            <button key={r} type="button" className={`pa-card pa-role${role === r ? ' is-on' : ''}`} aria-pressed={role === r} onClick={() => setRole(r)}>
              <span className="pa-role__top"><strong>{r}</strong><span className="pa-tag pa-tag--neu">Preset</span></span>
              <span className="pa-sub">Preset actions: {presetActs(r).join(', ')}</span>
              <span className="pa-sub">{n} assistant{n === 1 ? '' : 's'} assigned</span>
            </button>
          );
        })}
        <div className="pa-card pa-role pa-role--static">
          <strong>Customised permissions</strong>
          <span className="pa-sub">{customised} assistant{customised === 1 ? '' : 's'} started from a preset and then had individual permissions changed by Super Admin.</span>
          {customised > 0 && <button type="button" className="pa-link pa-link--left" onClick={() => go('assistants', { custom: true })}>See these assistants</button>}
        </div>
      </aside>

      <section className="pa-card pa-roles__detail">
        <div className="pa-roles__head">
          <div>
            <h2 className="pa-h2">{role} role</h2>
            <p className="pa-sub">{ofRole.length} assistants · {ofRole.length - ofRole.filter(isCustom).length} on this preset, {ofRole.filter(isCustom).length} customised. Change an assistant's permissions from their profile; changes apply immediately and are recorded in Activity.</p>
          </div>
        </div>
        <div className="pa-roles__body">
          <div className="pa-eyebrow">Permission categories</div>
          <div className="pa-chips">
            {grants.map(([d, n]) => <span key={d} className="pa-chip">{d} · <strong>{n} grants</strong></span>)}
          </div>
          <div className="pa-keys">
            <span><span className="pa-box is-on"><Icon name="check" size={12} /></span>Granted</span>
            <span><span className="pa-box" />Not granted</span>
            <span><span className="pa-box is-lock">—</span>Never grantable to assistants</span>
          </div>
          {DEPTS.map((d) => (
            <div key={d} className="pa-dept">
              <h3 className="pa-h3">{d} <span className="pa-sub">· {ADMIN_DEPARTMENTS[d].length} module{ADMIN_DEPARTMENTS[d].length === 1 ? '' : 's'}</span></h3>
              <div className="pa-table-wrap pa-matrix-wrap">
                <table className="pa-table pa-matrix">
                  <caption className="visually-hidden">{d} permissions for the {role} preset</caption>
                  <thead><tr><th>Module</th>{ADMIN_ACTIONS.map((act) => <th key={act} className="pa-c">{act}</th>)}</tr></thead>
                  <tbody>
                    {ADMIN_DEPARTMENTS[d].map((m) => {
                      const allowed = allowedActions(PLATFORM_TYPE, m);
                      const has = presets[role][m] ?? [];
                      return (
                        <tr key={m}>
                          <th scope="row">{m}</th>
                          {ADMIN_ACTIONS.map((act) => (
                            <td key={act} className="pa-c">
                              {!allowed.includes(act) ? <span className="pa-box is-lock" aria-label="Never grantable">—</span> : has.includes(act) ? <span className="pa-box is-on" aria-label="Granted"><Icon name="check" size={12} /></span> : <span className="pa-box" aria-label="Not granted" />}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
          <div className="pa-locknote">
            <strong>Super Admin only – cannot be given to any assistant</strong>
            <p className="pa-sub">Financial approvals, transfers and withdrawals stay with the Super Admin; Commission Settings is view and export only; assistant management cannot be delegated. An assistant gets actions only inside the departments assigned to them, and every change is recorded in Activity.</p>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------------- Activity Logs ---------------- */

const RANGES = [['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days'], ['all', 'All time']];
function LogsTab({ list, notify }) {
  const [f, setF] = useState({ query: '', range: '30', who: 'all', kind: 'all', module: 'all' });
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [exporting, setExporting] = useState(null);
  const set = (patch) => {
    setF((x) => ({ ...x, ...patch }));
    setPage(1);
  };
  const all = useMemo(() => list.flatMap((a) => a.events.filter((e) => e.action !== 'Last active').map((e) => ({ ...e, a }))).sort((x, y) => y.at.localeCompare(x.at)), [list]);
  const kinds = useMemo(() => [...new Set(all.map((e) => e.action))].sort(), [all]);
  const modules = useMemo(() => [...new Set(all.map((e) => e.module))].sort(), [all]);
  const people = useMemo(() => [...list].sort((x, y) => x.name.localeCompare(y.name)), [list]);
  const rows = useMemo(() => {
    const since = f.range === 'all' ? 0 : Date.now() - Number(f.range) * DAY;
    const q = f.query.trim().toLowerCase();
    return all.filter((e) => new Date(e.at).getTime() >= since && (f.who === 'all' || e.a.id === f.who) && (f.kind === 'all' || e.action === f.kind) && (f.module === 'all' || e.module === f.module) && (!q || `${e.a.name} ${e.a.id} ${e.description} ${e.module}`.toLowerCase().includes(q)));
  }, [all, f]);
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const cur = Math.min(page, pages);
  const shown = rows.slice((cur - 1) * size, cur * size);

  async function onExport(kind) {
    setExporting(kind);
    try {
      const { exportTable } = await import('../../data/exporters.js');
      await exportTable(kind, {
        title: 'AstroConnect - Platform Assistant Activity',
        lines: [`Generated ${formatDateTime(new Date().toISOString())}.`, `Records: ${rows.length}.`],
        columns: [
          { header: 'Date & time', value: (e) => formatDateTime(e.at), width: 20 },
          { header: 'Assistant', value: (e) => `${e.a.name} (${e.a.id})`, width: 28 },
          { header: 'Activity', value: (e) => e.action, width: 20 },
          { header: 'Module', value: (e) => e.module, width: 20 },
          { header: 'Details', value: (e) => e.description, width: 40 },
          { header: 'By', value: (e) => e.by?.name ?? '', width: 18 },
        ],
        rows,
        fileBase: 'astroconnect-platform-assistant-activity',
        sheet: 'Activity',
      });
      notify('success', `Exported ${rows.length} log entr${rows.length === 1 ? 'y' : 'ies'} to ${kind === 'pdf' ? 'PDF' : 'Excel'}.`);
    } catch (err) {
      console.warn(err);
      notify('error', 'The export could not be created. Please try again.');
    } finally {
      setExporting(null);
    }
  }

  return (
    <div className="pa-stack pa-stack--tight">
      <div className="pa-filters">
        <label className="pa-search pa-search--sm">
          <Icon name="search" size={16} />
          <span className="visually-hidden">Search activity</span>
          <input type="search" placeholder="Search assistant, record or detail" value={f.query} onChange={(e) => set({ query: e.target.value })} />
        </label>
        <Select label="Period" value={f.range} onChange={(v) => set({ range: v })} options={RANGES} />
        <Select label="Assistant" value={f.who} onChange={(v) => set({ who: v })} options={[['all', 'All assistants'], ...people.map((a) => [a.id, a.name])]} />
        <Select label="Activity type" value={f.kind} onChange={(v) => set({ kind: v })} options={[['all', 'All activity types'], ...kinds.map((k) => [k, k])]} />
        <Select label="Module" value={f.module} onChange={(v) => set({ module: v })} options={[['all', 'All modules'], ...modules.map((m) => [m, m])]} />
        <ExportButtons exporting={exporting} disabled={!rows.length} onExport={onExport} />
      </div>
      <div className="pa-meta"><span>Showing {rows.length ? `${(cur - 1) * size + 1}–${Math.min(cur * size, rows.length)}` : 0} of {rows.length} entries · times in IST</span></div>
      {!rows.length ? (
        <div className="u-state"><Icon name="search" size={22} /><p className="u-state__title">No activity matches these filters</p></div>
      ) : (
        <div className="pa-card pa-tablecard">
          <div className="pa-table-wrap">
            <table className="pa-table pa-table--logs">
              <caption className="visually-hidden">Platform Assistant activity log</caption>
              <thead><tr><th>Date &amp; time</th><th>Assistant</th><th>Activity</th><th>Affected module</th><th>Action details</th><th className="pa-r">Details</th></tr></thead>
              <tbody>
                {shown.map((e, i) => (
                  <tr key={`${e.a.id}-${e.at}-${i}`}>
                    <td className="pa-nowrap">{formatDate(e.at)}<div className="pa-sub">{formatTime(e.at)}</div></td>
                    <td><span className="pa-strong">{e.a.name}</span><div className="pa-sub">{e.a.id}</div></td>
                    <td><span className={`pa-tag pa-tag--${KIND_TONE[e.module] ?? 'gold'}`}>{e.action}</span></td>
                    <td>{e.module}</td>
                    <td>{e.description}{e.by && e.by.id !== e.a.id && <div className="pa-sub">By {e.by.name}</div>}</td>
                    <td className="pa-r"><a className="u-btn pa-mini" href={profileOf(e.a, 'activity')}>View</a></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      {rows.length > 0 && <Pagination page={cur} pageSize={size} total={rows.length} onPage={(p) => setPage(Math.min(Math.max(1, p), pages))} onPageSize={(n) => { setSize(n); setPage(1); }} itemLabel="entries" />}
    </div>
  );
}

/* ---------------- Invitations ---------------- */

const INVITE_STATUS = (a) => (a.status === 'Pending' ? 'Pending' : a.status === 'Expired' ? 'Expired' : 'Accepted');
function InvitesTab({ list, preset, onAction, onInvite }) {
  const [view, setView] = useState(preset?.view ?? 'All');
  const [query, setQuery] = useState('');
  const invites = useMemo(() => [...list].sort((x, y) => y.invitedAt.localeCompare(x.invitedAt)), [list]);
  const counts = { All: invites.length, Pending: 0, Accepted: 0, Expired: 0 };
  invites.forEach((a) => (counts[INVITE_STATUS(a)] += 1));
  const q = query.trim().toLowerCase();
  const rows = invites.filter((a) => (view === 'All' || INVITE_STATUS(a) === view) && (!q || `${a.name} ${a.email}`.toLowerCase().includes(q)));

  return (
    <div className="pa-stack pa-stack--tight">
      <div className="pa-filters">
        <div className="pa-seg" role="group" aria-label="Invitation status">
          {Object.keys(counts).map((k) => (
            <button key={k} type="button" className={view === k ? 'is-on' : undefined} aria-pressed={view === k} onClick={() => setView(k)}>{k} {counts[k]}</button>
          ))}
        </div>
        <label className="pa-search pa-search--sm pa-push">
          <Icon name="search" size={16} />
          <span className="visually-hidden">Search invitations</span>
          <input type="search" placeholder="Search name or email" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button type="button" className="u-btn u-btn--primary" onClick={onInvite}><Icon name="people" size={16} />Invite assistant</button>
      </div>
      <p className="pa-sub">Each invitation has its own link, valid for {INVITE_DAYS} days. Resending replaces the link; the previous one stops working. The assistant verifies the email, sets a password and accepts.</p>
      {!rows.length ? (
        <div className="u-state"><Icon name="search" size={22} /><p className="u-state__title">No invitations match</p></div>
      ) : (
        <div className="pa-card pa-tablecard">
          <div className="pa-table-wrap">
            <table className="pa-table">
              <caption className="visually-hidden">Platform Assistant invitations</caption>
              <thead><tr><th>Invitee</th><th>Role</th><th>Departments</th><th>Invited on</th><th>Validity</th><th>Status</th><th className="pa-r">Actions</th></tr></thead>
              <tbody>
                {rows.map((a) => {
                  const st = INVITE_STATUS(a);
                  const soon = st === 'Pending' && new Date(a.expiresAt).getTime() - Date.now() < DAY;
                  return (
                    <tr key={a.id}>
                      <td><div className="pa-who"><span className="pa-mail"><Icon name="document" size={16} /></span><div><span className="pa-strong">{a.name}</span><div className="pa-sub">{a.email}</div></div></div></td>
                      <td><RoleTag role={a.role} /></td>
                      <td className="pa-deps">{a.departments.join(', ') || '—'}</td>
                      <td className="pa-nowrap">{formatDate(a.invitedAt)}<div className="pa-sub">{a.resendCount ? `Resent ${a.resendCount}×` : 'By Super Admin'}</div></td>
                      <td>
                        {st === 'Pending' && (<><span className={soon ? 'pa-bad' : undefined}>Until {formatDate(a.expiresAt)}</span><div className="pa-sub">{left(a.expiresAt)}</div></>)}
                        {st === 'Expired' && (<>Expired {formatDate(a.expiresAt)}<div className="pa-sub">Not accepted in {INVITE_DAYS} days</div></>)}
                        {st === 'Accepted' && (<>{a.acceptedAt ? `Accepted ${formatDate(a.acceptedAt)}` : 'Accepted'}<div className="pa-sub">{a.id}{a.status !== 'Active' ? ` · now ${a.status}` : ''}</div></>)}
                      </td>
                      <td><span className={`pa-tag pa-tag--${st === 'Pending' ? 'info' : st === 'Expired' ? 'bad' : 'ok'}`}>{st}</span></td>
                      <td className="pa-r">
                        {availableActions(a).includes('resend') ? (
                          <button type="button" className="u-btn pa-mini" onClick={() => onAction(a, 'resend')}><Icon name="refresh" size={14} />Resend</button>
                        ) : (
                          <a className="u-btn pa-mini" href={profileOf(a)}>View assistant</a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
