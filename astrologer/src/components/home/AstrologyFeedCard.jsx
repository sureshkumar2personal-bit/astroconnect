import Card from '@/components/ui/Card.jsx';
import Icon from '@/components/ui/Icon.jsx';
import { feedDate, publicFeedPreview, publicFeedSource } from '@/data/mockPublicFeed.js';

export default function AstrologyFeedCard() {
  return (
    <Card id="h-feed" icon="book" title="Astrology Feed" className="ac-feed" headClass="ac-card__head--tile"
      extra={<a href="#/content" className="ac-viewall" title="Full posts list in Content Management">View all<Icon name="chevronRight" size={16} stroke={2.2} /></a>}
    >
      <p className="ac-feed__source">{publicFeedSource.name} · {publicFeedSource.audience} only · static sample</p>
      <div className="ac-feed__list">
        {publicFeedPreview.map((p) => (
          <a key={p.id} href={p.href} className="ac-feed__item">
            <img className="ac-feed__av" src={p.image} alt={`${p.author} profile`} />
            <span className="ac-feed__body">
              <span className="ac-feed__head"><b>{p.author}</b><time dateTime={p.publishedAt}>{feedDate(p.publishedAt)}</time></span>
              <b className="ac-feed__title">{p.title}</b>
              <span className="ac-feed__text">{p.preview}</span>
            </span>
          </a>
        ))}
      </div>
    </Card>
  );
}
