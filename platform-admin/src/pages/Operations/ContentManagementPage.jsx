import { useCallback, useEffect, useMemo, useState } from 'react';
import { loadAstroFinanceIndex } from '../../data/astroFinanceIndex.js';
import { useHashRoute } from '../../router/useHashRoute.js';
import { dt } from '../UserProfile/components/ui.jsx';
import { ErrorState, ExportPair, LoadingState, useToast } from '../Services/components/ServiceBits.jsx';
import { iso, useLoaded } from '../Finance/components/FinanceBits.jsx';
import { buildPosts, isFlagged, loadSeedPosts } from './content/contentModel.js';
import { PostPanel, PreviewDialog } from './content/ContentParts.jsx';
import { AnalyticsTab, AstrologersTab, DirectoryTab, EMPTY_FILTERS, ModerationTab, OverviewTab, PredictionsTab, filterPosts } from './content/ContentTabs.jsx';
import '../Users/UsersPage.css';
import '../UserProfile/UserProfilePage.css';
import '../Services/ServicesPage.css';
import './ContentManagementPage.css';

// Operations → Content Management. Six in-page tabs over the existing
// astrologer post and Subscriber Prediction records (the same records as the
// Astrologer Profile → Content tab). Admin is view-only: Flag, Review and Hide
// with a reason, through the existing moderation workflow (ModerationPanel →
// moderate()). No edit, delete or unhide.

const PATH = '/operations/content';
const TABS = [
  ['overview', 'Overview'],
  ['directory', 'Content Directory'],
  ['astrologers', 'By Astrologer'],
  ['moderation', 'Moderation'],
  ['predictions', 'Subscriber Predictions'],
  ['analytics', 'Analytics'],
];
const FONTS_ID = 'cm-fonts';
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Inter:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;600&display=swap';

const EXPORT_COLUMNS = [
  { header: 'Post ID', value: (p) => p.id, width: 14 },
  { header: 'Title', value: (p) => p.title, width: 30 },
  { header: 'Astrologer', value: (p) => `${p.astroName} (${p.astroId})`, width: 26 },
  { header: 'Type', value: (p) => p.kind, width: 8 },
  { header: 'Audience', value: (p) => p.audience, width: 12 },
  { header: 'Status', value: (p) => p.status + (p.hidden ? ' (Hidden)' : ''), width: 18 },
  { header: 'Created', value: (p) => dt(iso(p.createdAt)), width: 20 },
  { header: 'Published / Scheduled', value: (p) => dt(iso(p.publishedAt ?? p.scheduledFor)) || '', width: 20 },
  { header: 'Likes', value: (p) => p.likes, width: 8 },
  { header: 'Comments', value: (p) => p.comments, width: 10 },
];

const go = (tab) => {
  window.location.hash = `#${PATH}?tab=${tab}`;
};

export default function ContentManagementPage({ session }) {
  const { params } = useHashRoute();
  const tab = TABS.some(([k]) => k === params.get('tab')) ? params.get('tab') : 'overview';
  const state = useLoaded(loadAstroFinanceIndex);
  const [tick, setTick] = useState(0);
  const [f, setF] = useState(EMPTY_FILTERS);
  const [page, setPage] = useState(1);
  const [sel, setSel] = useState(null);
  const [ptab, setPtab] = useState('details');
  const [big, setBig] = useState(null);
  const [astroId, setAstroId] = useState(null);
  const [group, setGroup] = useState('Flagged');
  const [hiddenReady, setHiddenReady] = useState(false);
  const [period, setPeriod] = useState(90);
  const [notify, toastNode] = useToast();

  // Page typography of the approved design (headings and body), loaded once.
  useEffect(() => {
    if (document.getElementById(FONTS_ID)) return;
    const link = document.createElement('link');
    link.id = FONTS_ID;
    link.rel = 'stylesheet';
    link.href = FONTS_HREF;
    document.head.appendChild(link);
  }, []);

  const seed = useMemo(() => (state.data ? loadSeedPosts(state.data) : null), [state.data]);
  const posts = useMemo(
    () => (state.data && seed ? buildPosts(state.data, seed) : []),
    // `tick` re-reads the stored Admin moderation after an action.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.data, seed, tick]
  );
  const byId = useMemo(() => new Map(posts.map((p) => [p.id, p])), [posts]);
  const astrologers = useMemo(() => {
    const m = new Map();
    for (const p of posts) if (!m.has(p.astroId)) m.set(p.astroId, { id: p.astroId, name: p.astroName });
    return [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [posts]);
  const rows = useMemo(() => filterPosts(posts, f), [posts, f]);
  const flagged = useMemo(() => posts.filter(isFlagged).length, [posts]);
  const selected = sel ? byId.get(sel) ?? null : null;

  // The details panel belongs to the Directory and Moderation tabs only.
  useEffect(() => {
    if (tab !== 'directory' && tab !== 'moderation') setSel(null);
  }, [tab]);

  const setFilters = useCallback((next) => {
    setF(next);
    setPage(1);
  }, []);
  const openPost = useCallback(
    (id) => {
      setSel(id);
      setPtab('details');
      if (tab !== 'directory' && tab !== 'moderation') go('directory');
    },
    [tab]
  );
  const openAstro = useCallback((id) => {
    setAstroId(id);
    setSel(null);
    go('astrologers');
  }, []);
  const filterDirectory = useCallback((patch) => {
    setF({ ...EMPTY_FILTERS, ...patch });
    setPage(1);
    setSel(null);
    go('directory');
  }, []);
  const pickGroup = (k) => {
    setGroup(k);
    setSel(null);
    if (k === 'Hidden' && !hiddenReady) setTimeout(() => setHiddenReady(true), 450);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (big) setBig(null);
      else if (sel) setSel(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [big, sel]);

  const panel = selected ? (
    <PostPanel
      key={selected.id}
      p={selected}
      tab={ptab}
      onTab={setPtab}
      onClose={() => setSel(null)}
      onBig={() => setBig(selected.id)}
      onAstro={openAstro}
      session={session}
      onModerated={(entry) => {
        setTick((t) => t + 1);
        notify('success', `${selected.id}: ${entry.action === 'Hidden' ? 'hidden from the User App' : entry.action === 'Flagged' ? 'flagged' : 'marked reviewed'}. Logged with reason.`);
      }}
    />
  ) : null;

  return (
    <div className="cm users services">
      <div className="cm-head">
        <h1>Content Management</h1>
        {state.status === 'ready' && <ExportPair title="Content Management — Posts" columns={EXPORT_COLUMNS} rows={rows} fileBase="astroconnect-content-posts" notify={notify} />}
      </div>
      <nav className="cm-tabs" aria-label="Content Management sections">
        {TABS.map(([k, l]) => (
          <a key={k} href={`#${PATH}?tab=${k}`} className={tab === k ? 'is-on' : ''} aria-current={tab === k ? 'page' : undefined}>
            {l}
            {k === 'moderation' && flagged > 0 && <span>{flagged}</span>}
          </a>
        ))}
      </nav>
      {state.status === 'loading' && <LoadingState label="Loading content" />}
      {state.status === 'error' && <ErrorState message={state.message} />}
      {state.status === 'ready' && (
        <>
          {tab === 'overview' && <OverviewTab posts={posts} onOpen={openPost} onGo={go} onFilter={filterDirectory} onAstro={openAstro} />}
          {tab === 'directory' && (
            <DirectoryTab posts={posts} rows={rows} f={f} setF={setFilters} astrologers={astrologers} selected={sel} onOpen={openPost} panel={panel} page={page} setPage={setPage} />
          )}
          {tab === 'astrologers' && (
            <AstrologersTab
              posts={posts}
              predictions={state.data.predictions}
              astroId={astroId}
              setAstroId={setAstroId}
              onOpen={openPost}
              onDirectory={(id) => filterDirectory({ fa: id })}
            />
          )}
          {tab === 'moderation' && <ModerationTab posts={posts} group={group} setGroup={pickGroup} hiddenReady={hiddenReady} selected={sel} onOpen={openPost} panel={panel} />}
          {tab === 'predictions' && <PredictionsTab predictions={state.data.predictions} onAstro={openAstro} />}
          {tab === 'analytics' && <AnalyticsTab posts={posts} period={period} setPeriod={setPeriod} onAstro={openAstro} />}
        </>
      )}
      {big && byId.get(big) && <PreviewDialog p={byId.get(big)} onClose={() => setBig(null)} />}
      {toastNode}
    </div>
  );
}
