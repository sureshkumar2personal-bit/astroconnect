import Icon from '@/components/ui/Icon.jsx';
import { upcomingQueue } from '@/hooks/useAppointments.js';
import { dt, fmtDate, fmtTime } from '@/lib/format.js';

const SHOWN = 3;

// Upcoming appointments ticker (Home): the first three of the same upcoming queue shown in Today's Work, numbered 1–3,
// in fixed positions with a gentle blink. When an appointment is completed or leaves the queue, the rest move up and
// the next one fills slot 3. Fewer than three → only those shown; none → hidden. The blink stops during DND
// (`paused`) and for reduced motion.
export default function ActivityTicker({ apt, paused = false }) {
  const items = upcomingQueue(apt.list).slice(0, SHOWN);
  if (!items.length) return null;
  return (
    <section className={`ac-ticker${paused ? ' is-paused' : ''}`} aria-label="Upcoming appointments">
      <ol className="ac-ticker__list">
        {items.map((x, i) => (
          <li key={x.id} className="ac-ticker__slot" style={{ '--blink-delay': `${i * 0.6}s` }}>
            <a href={`#/work/appointments/${x.id}`} className="ac-ticker__msg">
              <span className="ac-ticker__num" aria-hidden="true">{i + 1}</span>
              <Icon name="calendar" size={15} />
              <span className="ac-ticker__text"><b>{x.user}</b> · {fmtTime(x.at)}, {fmtDate(dt(x.at))}</span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
