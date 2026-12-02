import { useEffect, useState } from 'react';
import { AUD, AUDM, RASIS, SAMPLES, STATUS, TYPE } from '@/data/mockStudio.js';
import { engagementOf } from '@/data/mockPostEngagement.js';
import { ME } from '@/data/mockCalls.js';
import * as C from '@/hooks/useStudio.js';
import { navigate } from '@/lib/router.js';
import { Ic, Pill, artStyle } from './csShared.jsx';
import { audClass, formatOf, viewsOf, whenOf } from './postMeta.js';

const sentence = (t) => (t ? t.charAt(0) + t.slice(1).toLowerCase() : t);

/** Post details (reference "Post details"): the post as users see it, Comments, and Performance · Details · Delivery.
 *  Preview in User App and Edit post open the existing preview and editor for this post. */
export default function PostDetail({ s, ui, id }) {
  const p = s.posts.find((x) => x.id === id);
  const [menu, setMenu] = useState(false);
  const [perf, setPerf] = useState(true); // Performance starts open (as in the reference) and can be collapsed
  const [order, setOrder] = useState('newest');
  const [all, setAll] = useState(false);
  useEffect(() => { if (!p) navigate(C.PATH.studio); }, [p]);
  useEffect(() => {
    if (!menu) return undefined;
    const off = (e) => { if (!e.target.closest?.('.cs-more')) setMenu(false); };
    const key = (e) => { if (e.key === 'Escape') setMenu(false); };
    document.addEventListener('mousedown', off); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', key); };
  }, [menu]);
  if (!p) return null;

  const st = STATUS[p.status] || STATUS.draft; const a = AUDM[p.audience] || AUD[0];
  const live = p.status === 'published';
  const eng = engagementOf(p.id); const views = viewsOf(p);
  const comments = eng.comments.slice().sort((x, y) => (order === 'newest' ? y.at.localeCompare(x.at) : x.at.localeCompare(y.at)));
  const shown = all ? comments : comments.slice(0, 3);
  const hist = s.history.find((h) => h.title === p.title);
  const img = p.image && p.mode !== 'text' ? p.image : null;
  const written = RASIS.filter((r) => p.preds && (p.preds[r.id] || '').trim());
  const created = p.created || '';
  const shortDate = created.split(' ').slice(0, 2).join(' ');
  const year = created.split(' ')[2] || '';
  const withYear = (d) => (year ? d.replace(/^(\d+ \w+),/, `$1 ${year},`) : d);
  const dateOnly = withYear(whenOf(p).replace(/^(Published|Scheduled|Edited)\s+/, ''));
  const editedOn = /^Edited\s+(.*)$/.exec(whenOf(p));
  const delivery = hist
    ? { when: hist.when, status: STATUS[hist.status] || STATUS.pending, cls: hist.status, detail: hist.detail }
    : { when: whenOf(p) || 'Not delivered yet', status: STATUS[p.status] || STATUS.draft, cls: p.status, detail: p.status === 'draft' ? 'Not delivered yet — publish or schedule this post.' : '' };
  const details = [
    ['Type', sentence(TYPE[p.type]?.label || 'Post')], ['Format', formatOf(p)], ['Audience', a.short],
    [live ? 'Published' : p.status === 'scheduled' ? 'Scheduled for' : 'Status', dateOnly || st.label],
    ['Last edited', editedOn ? withYear(editedOn[1]) : created || '—'], ['Post ID', p.id],
  ];
  const askDelete = () => ui.dialog({
    title: 'Delete post',
    body: (close) => (
      <div className="stack">
        <p>Delete “{p.title || 'Untitled post'}”?</p>
        <div className="btn-row">
          <button type="button" className="btn btn-o" onClick={close}>Keep</button>
          <button type="button" className="btn btn-o danger" onClick={() => { close(); C.deletePost(p); navigate(C.PATH.studio); }}>Delete</button>
        </div>
      </div>
    ),
  });
  const act = (fn) => () => { setMenu(false); fn(); };

  return (
    <div className="cs-stack cs-stack--lg cs-pd">
      <header className="cs-pdhead">
        <div className="cs-pdhead__main">
          <h2 className="cs-pdhead__title">{p.title || 'Untitled post'}</h2>
          <div className="cs-pdhead__meta">
            <Pill cls={`s-${p.status}`}><i className="cs-dot" />{st.label}</Pill>
            <span className="cs-pdhead__when">{dateOnly}</span>
            <span className="cs-pdhead__sep" aria-hidden="true" />
            <span className="cs-pdtag">{sentence(TYPE[p.type]?.label)}</span><span className="cs-pdtag">{formatOf(p)}</span><span className="cs-pdtag">{a.short}</span>
          </div>
        </div>
        <div className="cs-pdhead__act">
          <button type="button" className="cs-btn" onClick={() => C.openPreview(p, 'detail')}><Ic n="phone" size={16} />Preview in User App</button>
          <button type="button" className="cs-btn cs-btn--p" onClick={() => C.editPost(p)}><Ic n="edit" size={16} />Edit post</button>
          <div className="cs-more">
            <button type="button" className="cs-btn cs-more__btn" aria-label="More actions" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>⋯</button>
            {menu && (
              <div className="cs-menu" role="menu">
                {p.status === 'scheduled' && <button type="button" role="menuitem" onClick={act(() => C.publishPostNow(p))}>Publish now</button>}
                <button type="button" role="menuitem" onClick={act(() => { C.duplicatePost(p); navigate(C.PATH.studio); })}>Duplicate</button>
                {p.status !== 'draft' && <button type="button" role="menuitem" onClick={act(() => C.unpublishPost(p))}>Unpublish</button>}
                <span className="cs-menu__sep" role="separator" />
                <button type="button" role="menuitem" className="is-danger" onClick={act(askDelete)}>Delete post…</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="cs-pdgrid">
        <div className="cs-stack cs-stack--lg">
          <section className="cs-card cs-pdcard" aria-labelledby="pd-post-h">
            <h3 id="pd-post-h" className="cs-pdlbl">Your post</h3>
            <article className="cs-pdpost">
              <div className="cs-pdpost__head">
                <span className="cs-post__av">{ME.name[0]}</span>
                <div className="cs-post__who"><b>{ME.name}</b><small>{shortDate}{shortDate ? ' · ' : ''}{a.short}</small></div>
              </div>
              {img && (img.kind === 'sample' && SAMPLES[img.id] ? <div className="cs-pdpost__img" role="img" aria-label={SAMPLES[img.id].label} style={artStyle(SAMPLES[img.id].css)} /> : img.url ? <img className="cs-pdpost__img" src={img.url} alt="Post" /> : null)}
              <div className="cs-pdpost__body">
                <h4>{p.title || 'Untitled post'}</h4>
                {p.body && p.body.trim() && <p>{p.body}</p>}
                {written.length > 0 && (
                  <ul className="cs-pdrasi">
                    {written.slice(0, 4).map((r) => <li key={r.id}><b lang="ta">{r.ta}</b> <span>{r.en}</span><small>{p.preds[r.id]}</small></li>)}
                    {written.length > 4 && <li className="cs-pdrasi__more">+{written.length - 4} more Rasi{written.length - 4 === 1 ? '' : 's'}</li>}
                  </ul>
                )}
                {live && <div className="cs-pdpost__stats"><span><Ic n="heart" size={16} />{eng.likes} likes</span><span><Ic n="chat" size={16} />{eng.comments.length} comments</span></div>}
              </div>
            </article>
          </section>

          <section className="cs-card cs-pdcard" aria-labelledby="pd-cm-h">
            <div className="cs-pdcm__head">
              <h3 id="pd-cm-h" className="cs-pdh">Comments <span className="cs-chip__n">{eng.comments.length}</span></h3>
              {eng.comments.length > 1 && <button type="button" className="cs-btn cs-btn--sm" onClick={() => setOrder(order === 'newest' ? 'oldest' : 'newest')} aria-label={`Showing ${order} first. Switch order`}>{order === 'newest' ? 'Newest first' : 'Oldest first'}</button>}
            </div>
            {shown.length === 0 && <p className="cs-note cs-pdempty">{live ? 'No comments yet.' : 'Comments appear here after the post is published.'}</p>}
            <ul className="cs-pdcm">
              {shown.map((c) => (
                <li key={c.id} className="cs-pdcm__item">
                  <span className="cs-pdcm__av">{c.initials}</span>
                  <div><div className="cs-pdcm__who"><b>{c.name}</b><small>{c.when}</small></div><p>{c.text}</p></div>
                </li>
              ))}
            </ul>
            {comments.length > 3 && <button type="button" className="cs-link cs-pdcm__all" onClick={() => setAll(!all)}>{all ? 'Show fewer comments' : `Show all ${comments.length} comments`}</button>}
          </section>
        </div>

        <aside className="cs-stack cs-stack--lg" aria-label="Post summary">
          <section className="cs-card cs-pdcard" aria-labelledby="pd-pf-h">
            <button type="button" className="cs-pdacc" aria-expanded={perf} aria-controls="pd-perf" onClick={() => setPerf(!perf)}>
              <span className="cs-pdh" id="pd-pf-h">Performance</span>
              {!perf && <span className="cs-pdacc__sum">{live ? `${views} views` : 'Not live yet'}</span>}
              <Ic n="chevronDown" size={18} className={perf ? 'is-open' : ''} />
            </button>
            {perf && (
              <div id="pd-perf" className="cs-pdperf">
                <div className="cs-pdtiles">
                  <div className="is-views"><b>{live ? views : '—'}</b><span>Views</span></div>
                  <div className="is-likes"><b>{live ? eng.likes : '—'}</b><span>Likes</span></div>
                  <div className="is-cm"><b>{live ? eng.comments.length : '—'}</b><span>Comments</span></div>
                </div>
                <a className="cs-link" href="#/analytics">Open in Analytics</a>
              </div>
            )}
          </section>

          <section className="cs-card cs-pdcard" aria-labelledby="pd-dt-h">
            <h3 id="pd-dt-h" className="cs-pdh">Details</h3>
            <dl className="cs-pddl">
              {details.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </section>

          <section className="cs-card cs-pdcard" aria-labelledby="pd-dl-h">
            <h3 id="pd-dl-h" className="cs-pdh">Delivery</h3>
            <div className="cs-pddel"><span>{delivery.when}</span><Pill cls={`s-${delivery.cls}`}>{delivery.status.label}</Pill></div>
            {delivery.detail && <p className="cs-note cs-note--sm">{delivery.detail}</p>}
            <button type="button" className="cs-link cs-pdlink" onClick={() => { C.set({ contentTab: 'history' }); navigate(C.PATH.studio); }}>View in Delivery history</button>
          </section>
        </aside>
      </div>
    </div>
  );
}
