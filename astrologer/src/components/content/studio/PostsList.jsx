import { useEffect, useState } from 'react';
import { AUDM, SAMPLES, STATUS } from '@/data/mockStudio.js';
import * as C from '@/hooks/useStudio.js';
import { navigate } from '@/lib/router.js';
import { Ic, Pill, artStyle } from './csShared.jsx';
import { audClass, picIcon, sortPosts, typeLine, viewsOf, whenOf } from './postMeta.js';

const FILTERS = [['all', 'All posts'], ['draft', 'Drafts'], ['scheduled', 'Scheduled'], ['published', 'Published']];

/** Your content: search + status filters and the aligned post table (Post · Audience · Status · Views · Actions).
 *  Every row has Preview, Edit and a ⋯ menu (Publish now · Duplicate · Unpublish · Delete). Opening a title shows the post's details. */
export default function PostsList({ s, ui }) {
  const [menu, setMenu] = useState(null);
  useEffect(() => {
    if (!menu) return undefined;
    const off = (e) => { if (!e.target.closest?.('.cs-more')) setMenu(null); };
    const key = (e) => { if (e.key === 'Escape') setMenu(null); };
    document.addEventListener('mousedown', off); document.addEventListener('keydown', key);
    return () => { document.removeEventListener('mousedown', off); document.removeEventListener('keydown', key); };
  }, [menu]);
  const askDelete = (p) => ui.dialog({
    title: 'Delete post',
    body: (close) => (
      <div className="stack">
        <p>Delete “{p.title || 'Untitled post'}”?</p>
        <div className="btn-row">
          <button type="button" className="btn btn-o" onClick={close}>Keep</button>
          <button type="button" className="btn btn-o danger" onClick={() => { C.deletePost(p); close(); }}>Delete</button>
        </div>
      </div>
    ),
  });
  const q = (s.postQuery || '').trim().toLowerCase();
  const counts = { all: s.posts.length, draft: 0, scheduled: 0, published: 0 };
  s.posts.forEach((p) => { if (counts[p.status] !== undefined) counts[p.status] += 1; });
  const visible = sortPosts(s.posts.filter((p) => (s.postFilter === 'all' || p.status === s.postFilter) && (!q || (p.title || '').toLowerCase().includes(q))));
  const act = (fn) => () => { setMenu(null); fn(); };
  return (
    <>
      <div className="cs-ptool">
        <label className="cs-search"><span className="cs-sr">Search posts</span><Ic n="search" size={16} /><input type="search" value={s.postQuery} onChange={(e) => C.set({ postQuery: e.target.value })} placeholder="Search your posts" /></label>
        <div className="cs-chips" role="group" aria-label="Filter posts by status">
          {FILTERS.map(([id, label]) => (
            <button type="button" key={id} className="cs-chip" aria-pressed={s.postFilter === id} onClick={() => C.set({ postFilter: id })}>{label} <span className="cs-chip__n">{counts[id]}</span></button>
          ))}
        </div>
      </div>
      <div className="cs-ptable" role="table" aria-label="Your posts">
        <div className="cs-prow cs-prow--head" role="row"><span role="columnheader">Post</span><span role="columnheader">Audience</span><span role="columnheader">Status</span><span role="columnheader" className="cs-prow__r">Views</span><span role="columnheader" className="cs-prow__r">Actions</span></div>
        {visible.map((p) => {
          const st = STATUS[p.status] || STATUS.draft; const a = AUDM[p.audience]; const img = p.image; const open = menu === p.id;
          return (
            <div className={`cs-prow${s.highlight === p.id ? ' is-new' : ''}`} role="row" key={p.id}>
              <div className="cs-prow__post" role="cell">
                <span className={`cs-pic t-${p.type}`}>
                  {img?.kind === 'sample' && SAMPLES[img.id] ? <i style={artStyle(SAMPLES[img.id].css)} /> : img?.kind === 'file' ? <img src={img.url} alt="" /> : <Ic n={picIcon(p)} size={20} />}
                </span>
                <div className="cs-prow__txt">
                  <button type="button" className="cs-prow__title" onClick={() => navigate(C.PATH.post(p.id))}>{p.title || 'Untitled post'}</button>
                  <span className="cs-prow__sub">{typeLine(p)}</span>
                </div>
              </div>
              <div role="cell" data-label="Audience">{a && <Pill cls={`a-${audClass(p.audience)}`}>{a.short}</Pill>}</div>
              <div className="cs-prow__st" role="cell" data-label="Status"><Pill cls={`s-${p.status}`}><i className="cs-dot" />{st.label}</Pill><span className="cs-row__when">{whenOf(p)}</span></div>
              <div className="cs-prow__r cs-prow__views" role="cell" data-label="Views">{viewsOf(p)}</div>
              <div className="cs-prow__act" role="cell">
                <button type="button" className="cs-btn cs-btn--ghost cs-btn--sm" onClick={() => C.openPreview(p, 'studio')}>Preview</button>
                <button type="button" className="cs-btn cs-btn--sm" onClick={() => C.editPost(p)}>Edit</button>
                <div className="cs-more">
                  <button type="button" className="cs-btn cs-btn--sm cs-more__btn" aria-label={`More actions for ${p.title || 'this post'}`} aria-haspopup="menu" aria-expanded={open} onClick={() => setMenu(open ? null : p.id)}>⋯</button>
                  {open && (
                    <div className="cs-menu" role="menu">
                      {p.status === 'scheduled' && <button type="button" role="menuitem" onClick={act(() => C.publishPostNow(p))}>Publish now</button>}
                      <button type="button" role="menuitem" onClick={act(() => C.duplicatePost(p))}>Duplicate</button>
                      {p.status !== 'draft' && <button type="button" role="menuitem" onClick={act(() => C.unpublishPost(p))}>Unpublish</button>}
                      <span className="cs-menu__sep" role="separator" />
                      <button type="button" role="menuitem" className="is-danger" onClick={act(() => askDelete(p))}>Delete…</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
        {visible.length === 0 && <div className="cs-empty">No posts here yet. <button type="button" className="cs-link" onClick={() => C.startNew('general')}>Create a post</button></div>}
      </div>
      <div className="cs-pfoot">Showing {visible.length} post{visible.length === 1 ? '' : 's'} · scheduled first (soonest), then published (newest), then drafts</div>
    </>
  );
}
