import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './NameHover.css';

// Wraps a shortened name. On hover or keyboard focus it shows the full name in a
// small styled popup above the text. The popup is drawn outside the table (portal
// into the page root that holds the colour tokens) so the table never clips it.
export default function NameHover({ full, children }) {
  const ref = useRef(null);
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState(null);
  const [host, setHost] = useState(null);

  function show() {
    let el = ref.current;
    let found = null;
    while (el && el !== document.body) {
      if (getComputedStyle(el).getPropertyValue('--surface').trim()) found = el;
      el = el.parentElement;
    }
    setHost(found || document.body);
    setOpen(true);
  }
  const hide = () => setOpen(false);

  useLayoutEffect(() => {
    if (!open || !ref.current) return undefined;
    const place = () => {
      const r = ref.current.getBoundingClientRect();
      setBox({ left: r.left + r.width / 2, top: r.top });
    };
    place();
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    return () => {
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
    };
  }, [open]);

  return (
    <span
      ref={ref}
      className="nh"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {open && box && host
        ? createPortal(
            <span className="nh-tip" role="tooltip" style={{ left: box.left, top: box.top }}>
              {full}
            </span>,
            host
          )
        : null}
    </span>
  );
}
