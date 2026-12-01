import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Icon from '@/components/ui/Icon.jsx';
import useMediaQuery from '@/hooks/useMediaQuery.js';
import { tickerItems } from '@/data/mockHome.js';
import { TODAY } from '@/lib/format.js';

const ORDER = { urgent: 0, pending: 1, activity: 2 };
const SHOWN = 6; // up to six messages at a time
const SPEED = 38; // px per second: a slow, calm drift

function current(items) {
  return items
    .filter((x) => !x.done && (!x.until || new Date(x.until) >= TODAY))
    .sort((a, b) => ORDER[a.tone] - ORDER[b.tone])
    .slice(0, SHOWN);
}

// Updates ticker: the messages drift slowly and continuously from right to left with a clear gap between them
// (the list is repeated once so the loop has no jump). Scrolling pauses while the pointer hovers, while the area is
// touched / held / dragged, and while a link inside has keyboard focus; it resumes from the same spot.
export default function ActivityTicker({ paused = false }) {
  const items = useMemo(() => current(tickerItems), []);
  const reduced = useMediaQuery('(prefers-reduced-motion: reduce)');
  const [hovered, setHovered] = useState(false);
  const [held, setHeld] = useState(false);
  const [focused, setFocused] = useState(false);
  const [secs, setSecs] = useState(60);
  const track = useRef(null);

  useLayoutEffect(() => {
    if (!track.current) return undefined;
    const fit = () => setSecs(Math.max(30, Math.round(track.current.scrollWidth / 2 / SPEED)));
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [items.length]);

  useEffect(() => {
    if (!held) return undefined;
    const release = () => setHeld(false);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => { window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', release); };
  }, [held]);

  if (!items.length) return null;
  const still = paused || reduced || hovered || held || focused;
  const loop = reduced ? items : [...items, ...items];
  return (
    <section className={`ac-ticker${still ? ' is-paused' : ''}${reduced ? ' is-static' : ''}`}
      aria-label="Reminders and activity"
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHovered(true); }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') setHovered(false); }}
      onPointerDown={() => setHeld(true)}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
    >
      <div className="ac-ticker__view">
        <div className="ac-ticker__track" ref={track} style={{ '--ticker-secs': `${secs}s` }}>
          {loop.map((item, i) => {
            const copy = i >= items.length;
            return (
              <a key={`${item.id}-${copy ? 'b' : 'a'}`} href={item.href} className={`ac-ticker__msg ac-ticker__msg--${item.tone}`}
                tabIndex={copy ? -1 : undefined} aria-hidden={copy ? 'true' : undefined}>
                <Icon name={item.icon} size={15} />
                <span>{item.text}</span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
