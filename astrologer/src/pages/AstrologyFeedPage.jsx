import { useState } from 'react';
import { eligibleFeedPosts, feedDateTime } from '@/data/mockPublicFeed.js';

// Astrology Feed — opened from Home's Astrology Feed "View all". Route: #/feed (not in the sidebar).
// Read-only: public posts from other astrologers, published through the Platform Admin side.

export const meta = () => ({ title: 'Astrology Feed', subtitle: 'Public posts from other astrologers', parent: '/' });

const PAGE = 5;

export default function AstrologyFeedPage() {
  const posts = eligibleFeedPosts();
  const [shown, setShown] = useState(PAGE);
  if (!posts.length) {
    return <div className="empty"><b>No posts yet</b><span className="muted">Public posts from other astrologers will appear here.</span></div>;
  }
  return (
    <div className="af">
      {posts.slice(0, shown).map((p) => (
        <article key={p.id} className="af-post">
          <header className="af-post__head">
            <img className="af-post__av" src={p.image} alt={`${p.author} profile`} />
            <div><b>{p.author}</b><time dateTime={p.publishedAt}>{feedDateTime(p.publishedAt)}</time></div>
          </header>
          <div className={`af-post__content${p.media ? ' has-media' : ''}`}>
            <div className="af-post__text">
              <h3 className="af-post__title">{p.title}</h3>
              <p className="af-post__body">{p.body}</p>
            </div>
            {p.media && <img className="af-post__media" src={p.media} alt="" />}
          </div>
        </article>
      ))}
      {shown < posts.length && (
        <button type="button" className="btn btn-o sm af-more" onClick={() => setShown((n) => n + PAGE)}>Load more</button>
      )}
    </div>
  );
}
