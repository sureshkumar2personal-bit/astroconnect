import Card from '@/components/ui/Card.jsx';
import Icon from '@/components/ui/Icon.jsx';
import { instantToday } from '@/data/mockHome.js';

function InstantStats({ icon, title, d }) {
  const pct = d.received ? Math.round((d.completed / d.received) * 100) : 0;
  const stats = [
    { icon: 'inbox', label: 'Total received', value: d.received },
    { icon: 'checkCircle', label: 'Completed', value: d.completed, tone: 'ok' },
    { icon: 'phoneMissed', label: 'Missed / unanswered', value: d.missed, tone: 'bad' },
    { icon: 'timer', label: 'Total duration', value: d.duration },
  ];
  return (
    <div className="ac-ic__col">
      <h4 className="ac-ic__sub"><Icon name={icon} size={20} className="ac-ic__subicon" />{title}</h4>
      <div className="ac-ic__stats">
        {stats.map((s) => (
          <div key={s.label} className="ac-ic__stat">
            <div className="ac-ic__label"><Icon name={s.icon} size={14} />{s.label}</div>
            <div className={`ac-ic__value${s.tone ? ` is-${s.tone}` : ''}`}>{s.value}</div>
          </div>
        ))}
      </div>
      <div className="ac-ic__bar" role="img" aria-label={`${pct}% completed`}>
        <span className="ac-ic__done" style={{ width: `${pct}%` }} />
        <span className="ac-ic__lost" style={{ width: `${100 - pct}%` }} />
      </div>
      <div className="ac-ic__pct">{pct}% completed</div>
    </div>
  );
}

export default function InstantCallsCard() {
  return (
    <Card id="h-instant" icon="phone" title="Instant Calls & Chats" headClass="ac-card__head--tile" extra={<span className="ac-ic__pill">Today</span>}>
      <div className="ac-ic__cols">
        <InstantStats icon="phone" title="Instant Calls" d={instantToday.calls} />
        <InstantStats icon="chat" title="Instant Chats" d={instantToday.chats} />
      </div>
    </Card>
  );
}
