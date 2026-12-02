// Shared pieces of the Appointment Schedule page (reference "AstroConnect – Appointment Schedule (Simplified)"):
// an inline-style helper that keeps the reference's exact layout values, icons, the hours editor, issue lines and
// the dialogs (period picker, delete period, schedule publication, review before publishing).

const cache = new Map();
/** 'display: flex; gap: 4px' → { display: 'flex', gap: '4px' } (the reference's inline styles, colours as theme tokens). */
export function sx(str) {
  if (cache.has(str)) return cache.get(str);
  const o = {};
  str.split(';').forEach((d) => {
    const i = d.indexOf(':'); if (i < 0) return;
    const k = d.slice(0, i).trim(); const v = d.slice(i + 1).trim(); if (!k) return;
    o[k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
  });
  cache.set(str, o);
  return o;
}

export const Svg = ({ w = 16, sw = '2', stroke = 'currentColor', d, children, style, fill = 'none' }) => (
  <svg width={w} height={w} viewBox="0 0 24 24" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}>{d ? <path d={d} /> : children}</svg>
);
export const ICON = {
  chev: 'M6 9l6 6 6-6', left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', check: 'M5 12l5 5 9-10',
  edit: 'M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4', del: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
};

/** Fix / Check / Info line (reference issue list). */
export const Issue = ({ is }) => (
  <span style={sx('display: flex; gap: 8px; font-size: 13px')}><span style={{ ...sx('font-size: 11px; font-weight: 700; padding: 1px 6px; border-radius: 5px; height: 18px; flex: none'), background: is.bg, color: is.fg }}>{is.tag}</span><span>{is.text}</span></span>
);

/** Working hours, breaks and buffer editor (weekly day and single date). ed = rangeEd(). */
export function HoursEditor({ ed, bufferLabel = 'Buffer after session', bufPad = '0 10px' }) {
  const row = (r, label, i) => (
    <div key={i} style={sx('display: flex; align-items: center; gap: 8px')}>
      <input type="time" step="300" className="tin" value={r.start} onChange={r.setStart} aria-label={`${label} start`} />
      <span style={sx('color: var(--c-mut); font-size: 13px')}>to</span>
      <input type="time" step="300" className="tin" value={r.end} onChange={r.setEnd} aria-label={`${label} end`} />
      <button type="button" onClick={r.remove} disabled={r.noRemove} aria-label={`Remove ${label.toLowerCase()}`} style={{ ...sx('width: 36px; height: 36px; flex: none; border: 0; background: none; border-radius: 8px'), opacity: r.op ?? 1 }}><Svg w={14} stroke="var(--c-mut)" d={ICON.x} /></button>
    </div>
  );
  return (
    <>
      <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
        <div style={sx('display: flex; justify-content: space-between; align-items: center')}><span className="lbl">Working hours</span><button type="button" onClick={ed.addWork} className="asc-link">+ Add range</button></div>
        {ed.work.map((r, i) => row(r, 'Working range', i))}
      </div>
      <div style={sx('display: flex; flex-direction: column; gap: 8px')}>
        <div style={sx('display: flex; justify-content: space-between; align-items: center')}><span className="lbl">Breaks</span><button type="button" onClick={ed.addBreak} className="asc-link">+ Add break</button></div>
        {ed.noBreaks && <span style={sx('font-size: 13px; color: var(--c-mut)')}>No breaks</span>}
        {ed.breaks.map((r, i) => row(r, 'Break', i))}
      </div>
      <div style={sx('display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px')}>
        <span className="lbl">{bufferLabel}</span>
        <div style={sx('display: flex; background: var(--c-seg); border-radius: 9px; padding: 3px; gap: 2px')}>
          {ed.buffers.map((b) => <button type="button" key={b.label} onClick={b.pick} aria-pressed={b.active} style={{ ...sx(`border: 0; border-radius: 7px; padding: ${bufPad}; height: 30px; font-size: 12.5px; font-weight: 500`), background: b.bg, color: b.fg, boxShadow: b.shadow }}>{b.label}</button>)}
        </div>
      </div>
    </>
  );
}

const Overlay = ({ z = 20, top, children }) => (
  <div className="asc-ov" style={sx(`position: fixed; inset: 0; z-index: ${z}; background: var(--c-scrim); display: flex; align-items: ${top ? 'flex-start' : 'center'}; justify-content: center; padding: ${top ? '24px 14px' : '20px'}; overflow-y: auto`)}>{children}</div>
);
const H3 = ({ children, size = 20 }) => <h3 style={sx(`margin: 0; font-family: var(--c-serif); font-weight: 500; font-size: ${size}px`)}>{children}</h3>;
const Dialog = ({ label, width, role = 'dialog', children, extra = '', compact = false }) => (
  <div role={role} aria-modal="true" aria-label={label} style={sx(`width: ${width}px; max-width: 100%; background: var(--c-solid); border-radius: 16px; padding: ${compact ? '16px 18px' : '22px'}; display: flex; flex-direction: column; gap: ${compact ? '10px' : '14px'}; box-shadow: var(--c-dlgsh); box-sizing: border-box${extra}`)}>{children}</div>
);
export const btnGhost = sx('border: 0; background: none; height: 42px; padding: 0 14px; font-weight: 500; color: var(--c-ink)');
export const btnPri = sx('border: 0; background: var(--c-pri); color: var(--c-onpri); border-radius: 10px; height: 42px; padding: 0 18px; font-weight: 600');

/** Schedule publication (date + time). */
export function ScheduleModal({ v }) {
  return (
    <Overlay>
      <Dialog label="Schedule publication" width={420}>
        <H3>Schedule publication</H3>
        <p style={sx('margin: 0; font-size: 13px; color: var(--c-soft)')}>{v.ctx.durText} · {v.ctx.range}. Users won’t see these changes until the time you choose.</p>
        <div style={sx('display: flex; gap: 10px')}>
          <label style={sx('flex: 1; display: flex; flex-direction: column; gap: 6px')}><span className="lbl">Date</span><input type="date" className="tin" value={v.schedDate} onChange={v.setSchedDate} style={sx('flex: none')} /></label>
          <label style={sx('flex: 1; display: flex; flex-direction: column; gap: 6px')}><span className="lbl">Time</span><input type="time" step="300" className="tin" value={v.schedTime} onChange={v.setSchedTime} style={sx('flex: none')} /></label>
        </div>
        {v.modalIssues.map((is, i) => <Issue key={i} is={is} />)}
        <div style={sx('display: flex; justify-content: flex-end; gap: 8px')}>
          <button type="button" onClick={v.closeModal} style={btnGhost}>Cancel</button>
          <button type="button" onClick={v.confirmSchedule} style={btnPri}>Schedule</button>
        </div>
      </Dialog>
    </Overlay>
  );
}

/** Review before publishing (warnings and notes). Only shown when there is something to confirm; kept compact. */
export function ConfirmModal({ v }) {
  return (
    <Overlay>
      <Dialog label="Review before publishing" width={440} compact>
        <H3 size={18}>Review before publishing</H3>
        <p style={sx('margin: 0; font-size: 13px; color: var(--c-soft)')}>{v.ctx.durText} · {v.ctx.range} will go live in the User App. {v.closeCount ? 'Only bookings on dates you closed are cancelled, with a reschedule or refund offered.' : 'Nothing below will be cancelled.'}</p>
        <div style={sx('display: flex; flex-direction: column; gap: 6px; max-height: 220px; overflow-y: auto')}>{v.modalIssues.map((is, i) => <Issue key={i} is={is} />)}</div>
        <div style={sx('display: flex; justify-content: flex-end; gap: 8px; padding-top: 2px')}>
          <button type="button" onClick={v.closeModal} style={btnGhost}>Go back</button>
          <button type="button" onClick={v.confirmPublish} style={btnPri}>Publish now</button>
        </div>
      </Dialog>
    </Overlay>
  );
}

/** Confirmation shown after an action succeeded. Same size and layout for every action; only icon, colour and wording change. */
const DONE = {
  draft: { title: 'Schedule Saved as Draft Successfully', icon: 'M7 3h8l4 4v14H7zM15 3v4h4M10 12h6M10 16h6', bg: 'var(--st-mod-bg)', fg: 'var(--st-mod-c)', btn: 'var(--st-leave-c)', btnFg: '#FFFFFF', ring: 'var(--st-mod-c)' },
  publish: { title: 'Schedule Published Successfully', icon: 'M12 16V4M7 9l5-5 5 5M5 20h14', bg: 'var(--c-pri)', fg: '#F2C35A', btn: 'var(--c-pri)', btnFg: 'var(--c-onpri)', ring: '#D9A93E' },
  cancel: { title: 'Schedule Cancelled Successfully', icon: 'M6 6l12 12M18 6L6 18', bg: 'var(--st-hol-bg)', fg: 'var(--st-hol-c)', btn: '#7A3E9D', btnFg: '#FFFFFF', ring: 'var(--st-hol-c)' },
};
export function ActionModal({ v }) {
  const d = DONE[v.kind] || DONE.draft;
  return (
    <Overlay z={30}>
      <Dialog label={v.title || d.title} width={360} role="alertdialog" compact extra="; align-items: center; justify-content: center; text-align: center; min-height: 270px">
        <span style={{ ...sx('width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; box-sizing: border-box'), background: d.bg, color: d.fg, boxShadow: `0 0 0 3px var(--c-solid), 0 0 0 5px ${d.ring}` }}><Svg w={26} sw="2.4" d={d.icon} /></span>
        <H3 size={19}>{v.title || d.title}</H3>
        <p style={sx('margin: 0; font-size: 13px; color: var(--c-soft)')}>{v.msg}</p>
        <button type="button" autoFocus onClick={v.close} style={{ ...btnPri, minWidth: 120, background: d.btn, color: d.btnFg }}>OK</button>
      </Dialog>
    </Overlay>
  );
}

/** Add new period / Change dates picker. */
export function PeriodPicker({ pk, wdShort }) {
  return (
    <Overlay z={30} top>
      <Dialog label={pk.title} width={440} extra="; border-radius: 18px; gap: 16px; margin: auto 0">
        <div style={sx('display: flex; align-items: flex-start; justify-content: space-between; gap: 12px')}>
          <div style={sx('display: flex; flex-direction: column; gap: 4px')}>
            <span style={sx('font-size: 12px; font-weight: 600; color: var(--c-gold)')}>{pk.durLabel}</span>
            <H3 size={22}>{pk.title}</H3>
          </div>
          <button type="button" onClick={pk.close} aria-label="Close" style={sx('width: 40px; height: 40px; flex: none; border: 0; background: none; border-radius: 8px')}><Svg stroke="var(--c-mut)" d={ICON.x} /></button>
        </div>
        <div style={sx('display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px')}>
          {pk.fields.map((f) => (
            <button type="button" key={f.label} onClick={f.pick} aria-pressed={f.active} style={{ ...sx('display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 10px 12px; min-height: 64px; border-radius: 12px; text-align: left'), border: `1.5px solid ${f.bd}`, background: f.bg }}>
              <span className="lbl">{f.label}</span>
              <span style={{ ...sx('display: flex; align-items: center; gap: 6px; font-size: 15px; font-weight: 600'), color: f.fg }}><Svg w={14} stroke="var(--c-mut)"><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></Svg>{f.value}</span>
              {f.locked && <span style={sx('font-size: 11.5px; color: var(--c-mut)')}>{f.lockNote}</span>}
            </button>
          ))}
        </div>
        <div style={sx('border: 1px solid var(--c-line2); border-radius: 14px; padding: 10px 12px 12px')}>
          <div style={sx('display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px')}>
            <button type="button" onClick={pk.prev} aria-label="Previous month" style={sx('width: 40px; height: 40px; border: 0; background: none; border-radius: 8px')}><Svg stroke="var(--c-ink)" d={ICON.left} /></button>
            <span style={sx('font-weight: 600; font-size: 15px')}>{pk.monthTitle}</span>
            <button type="button" onClick={pk.next} aria-label="Next month" style={sx('width: 40px; height: 40px; border: 0; background: none; border-radius: 8px')}><Svg stroke="var(--c-ink)" d={ICON.right} /></button>
          </div>
          <div style={sx('display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); row-gap: 3px; text-align: center')}>
            {wdShort.map((w) => <span key={w} style={sx('font-size: 11.5px; color: var(--c-mut); padding-bottom: 4px')}>{w}</span>)}
            {pk.cells.map((m, i) => <button type="button" key={i} onClick={m.pick} aria-label={m.aria} aria-disabled={m.dis} style={{ ...sx('height: 42px; border: 0; padding: 0; font-size: 14px'), background: m.bg, color: m.fg, borderRadius: m.radius, fontWeight: m.fw, textDecoration: m.td, visibility: m.vis, cursor: m.cur }}>{m.day}</button>)}
          </div>
          <div style={sx('display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 10px; font-size: 12px; color: var(--c-soft)')}>
            <span style={sx('display: flex; align-items: center; gap: 6px')}><span style={sx('width: 14px; height: 10px; border-radius: 3px; background: var(--c-pri)')} />Your dates</span>
            <span style={sx('display: flex; align-items: center; gap: 6px')}><span style={sx('width: 14px; height: 10px; border-radius: 3px; background: var(--st-none-bg); border: 1px solid var(--c-line4); box-sizing: border-box')} /><span style={sx('text-decoration: line-through; color: var(--c-mut2)')}>12</span> Not available</span>
          </div>
        </div>
        {pk.msg.show && <div role="status" style={{ ...sx('font-size: 13.5px; border-radius: 10px; padding: 10px 12px'), background: pk.msg.bg, color: pk.msg.fg }}>{pk.msg.text}</div>}
        {pk.hasSummary && (
          <div style={sx('display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px; background: var(--c-ptint)')}>
            <Svg stroke="var(--c-pri)" sw="2.2" d={ICON.check} />
            <span style={sx('font-size: 14px; color: var(--c-pritext); font-weight: 600')}>{pk.summary}</span>
          </div>
        )}
        {pk.hasNote && <p style={sx('margin: 0; font-size: 12.5px; color: var(--c-soft)')}>{pk.note}</p>}
        <div style={sx('display: flex; justify-content: flex-end; gap: 8px')}>
          <button type="button" onClick={pk.close} style={{ ...btnGhost, height: 44 }}>Cancel</button>
          <button type="button" onClick={pk.save} disabled={pk.saveDisabled} style={{ ...sx('border: 0; border-radius: 10px; height: 44px; padding: 0 20px; font-weight: 600'), background: pk.saveBg, color: pk.saveFg }}>{pk.saveLabel}</button>
        </div>
      </Dialog>
    </Overlay>
  );
}

/** Delete period (protected, only-period and confirm variants). */
export function DeleteModal({ dm }) {
  return (
    <Overlay z={30}>
      <Dialog label={dm.title} width={420} role="alertdialog">
        <H3 size={21}>{dm.title}</H3>
        <div style={sx('display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 12px 14px; border-radius: 12px; border: 1px solid var(--c-line); background: var(--c-sub)')}>
          <span style={sx('font-weight: 600; font-size: 15px')}>{dm.range}</span>
          <span style={{ ...sx('font-size: 11.5px; font-weight: 600; padding: 2px 8px; border-radius: 99px'), background: dm.stBg, color: dm.stFg }}>{dm.stText}</span>
        </div>
        <p style={sx('margin: 0; font-size: 13.5px; color: var(--c-soft)')}>{dm.body}</p>
        <div style={sx('display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px')}>
          <button type="button" onClick={dm.close} style={{ ...btnGhost, height: 44 }}>{dm.cancelLabel}</button>
          {dm.hasAlt && <button type="button" onClick={dm.alt} style={{ ...btnPri, height: 44 }}>{dm.altLabel}</button>}
          {dm.canDelete && <button type="button" onClick={dm.confirm} style={{ ...btnPri, height: 44, background: 'var(--c-danger)' }}>Delete period</button>}
        </div>
      </Dialog>
    </Overlay>
  );
}
