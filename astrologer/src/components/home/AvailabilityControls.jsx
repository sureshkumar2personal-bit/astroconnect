import Icon from '@/components/ui/Icon.jsx';
import { fmtDate } from '@/lib/format.js';
import { hasActiveSession } from '@/hooks/useCalls.js';
import { serviceMessage } from '@/hooks/useAvailability.js';
import PlannedUnavailability from './PlannedUnavailability.jsx';
import { DND_MESSAGE } from './DndBanner.jsx';

// Instant Call / Instant Chat / DND: icon + label above a small slider (ON = gold; DND ON = violet).
function PillSwitch({ label, text, short, icon, on, onClick, disabled, title, dnd }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} title={title || label}
      onClick={onClick} aria-disabled={disabled || undefined}
      className={`ac-tpill${on ? ' is-on' : ''}${dnd ? ' ac-tpill--dnd' : ''}${disabled ? ' is-disabled' : ''}`}>
      <Icon name={icon} size={14} stroke={1.8} className="ac-tpill__icon" />
      <span className="ac-tpill__label">
        <span className="ac-tpill__long">{text || label}</span>{short && <span className="ac-tpill__short">{short}</span>}
      </span>
      <span className="ac-tpill__track" aria-hidden="true"><span className="ac-tpill__knob" /></span>
    </button>
  );
}

// Availability controls in the Home sticky header (AD-04 – AD-09, AD-74):
// Instant Call, Instant Chat, DND and Planned Unavailability. Online/Offline is automatic (lib/presence.js) and shown
// as the dot on the header avatar, so it has no switch here.
// Same state (useAvailability) and the same rules as the former Availability card.
export default function AvailabilityControls({ a, ui }) {
  // Switch Instant Call or Chat and confirm the new state (each service on its own).
  const toggleService = (service) => () => {
    if (a.dnd) return ui.toast('Turn DND off first.');
    const next = !a[service];
    (service === 'call' ? a.toggleCall : a.toggleChat)();
    ui.toast(serviceMessage(service, next));
  };
  // Turning DND on asks for confirmation first (AD-165); turning it off is immediate and always allowed.
  const toggleDnd = () => {
    if (a.dnd) {
      a.toggleDnd();
      ui.toast('DND off — new requests can arrive again.');
      return;
    }
    if (hasActiveSession()) return ui.toast('Finish your ongoing Instant Call or Chat before turning on DND.');
    ui.dialog({
      title: 'Turn on DND Mode?',
      body: (close) => (
        <>
          <p className="sm">{DND_MESSAGE}</p>
          <div className="actions">
            <button type="button" className="btn btn-o" onClick={close}>Cancel</button>
            <button type="button" className="btn btn-p" onClick={() => { a.toggleDnd(); close(); }}>Turn on DND</button>
          </div>
        </>
      ),
    });
  };
  const openPlanned = () => ui.dialog({
    title: 'Planned Unavailability',
    body: (close) => (
      <PlannedUnavailability pu={a.pu} onClose={close}
        onSave={(pu) => { a.setPlanned(pu); close(); ui.toast('Planned Unavailability saved'); }}
        onCancelPeriod={() => { a.setPlanned(null); close(); ui.toast('Planned Unavailability cancelled'); }} />
    ),
  });
  const plannedTitle = a.pu
    ? `Planned Unavailability · ${fmtDate(new Date(`${a.pu.start}T00:00`))}${a.pu.startTime ? ` ${a.pu.startTime}` : ''} – ${fmtDate(new Date(`${a.pu.end}T00:00`))}${a.pu.endTime ? ` ${a.pu.endTime}` : ''}${a.pu.startTime ? '' : ' (all day)'}`
    : 'Planned Unavailability';
  const tip = (base, sub) => (sub ? `${base} — ${sub}` : base);

  return (
    <div className="ac-topbar__controls" role="group" aria-label="Availability" title={a.note}>
      <PillSwitch label="Instant Call" short="Call" icon="phone" on={a.call} onClick={toggleService('call')} disabled={a.dnd} title={tip('Instant Call', a.callSub)} />
      <PillSwitch label="Instant Chat" short="Chat" icon="chat" on={a.chat} onClick={toggleService('chat')} disabled={a.dnd} title={tip('Instant Chat', a.chatSub)} />
      <PillSwitch label="DND" text="DND Mode" short="DND" icon="moon" on={a.dnd} onClick={toggleDnd} dnd title="DND (Do Not Disturb)" />
      <span className="ac-topbar__rule" aria-hidden="true" />
      <button type="button" className={`ac-topbar__planned${a.pu ? ' is-set' : ''}`} onClick={openPlanned}
        aria-label={plannedTitle} title={plannedTitle}>
        <Icon name="calendarPlus" size={18} />
        <span className="ac-topbar__planned-label">Planned unavailability</span>
      </button>
    </div>
  );
}
