import { useEffect, useRef, useState } from 'react';
import { photoOf, profileActions } from '@/hooks/useProfile.js';

// My Profile avatar = profile photo control: tap the avatar (or its camera badge) for a small menu with
// View Photo · Add Photo · Delete Photo. View and Delete are disabled when there is no photo.
// Prototype: the photo is resized in the browser and kept with the saved profile (no upload).

const Cam = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13.5" r="3.5" />
  </svg>
);

/** Read an image file and return a square JPEG data URL (max 320px), so it fits in browser storage. */
function toDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const side = Math.min(img.width, img.height); const out = Math.min(320, side);
        const c = document.createElement('canvas'); c.width = out; c.height = out;
        c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, out, out);
        resolve(c.toDataURL('image/jpeg', 0.85));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}

/** Avatar content: the photo when there is one, otherwise the initials. */
export function AvatarFace({ photo, text }) {
  return photo ? <img className="pf-av__img" src={photo} alt="" /> : text;
}

export default function ProfilePhoto({ s, ui, name, text }) {
  const photo = photoOf(s);
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const file = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const off = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); };
  }, [open]);

  const view = () => { setOpen(false); ui.dialog({ title: 'Profile photo', body: () => <img className="pf-photo-big" src={photo} alt={`Profile photo of ${name}`} /> }); };
  const add = () => { setOpen(false); file.current?.click(); };
  const del = () => {
    setOpen(false);
    ui.dialog({
      title: 'Delete profile photo?',
      body: (close) => (
        <>
          <p className="sm">Your initials will be shown instead of the photo.</p>
          <div className="actions">
            <button type="button" className="btn btn-o" onClick={close}>Cancel</button>
            <button type="button" className="btn btn-p" onClick={() => { profileActions.setPhoto(''); close(); ui.toast('Profile photo deleted'); }}>Delete</button>
          </div>
        </>
      ),
    });
  };
  const onFile = async (e) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    if (!f.type.startsWith('image/')) { ui.toast('Choose an image file'); return; }
    try { profileActions.setPhoto(await toDataUrl(f)); ui.toast(photo ? 'Profile photo updated' : 'Profile photo added'); }
    catch { ui.toast('This image could not be read'); }
  };

  return (
    <div className="pf-photo" ref={wrap}>
      <button type="button" className="pf-av pf2-av pf-photo__btn" aria-haspopup="menu" aria-expanded={open}
        aria-label={`Profile photo of ${name}: manage photo`} onClick={() => setOpen((o) => !o)}>
        <AvatarFace photo={photo} text={text} />
        <span className="pf-photo__cam" aria-hidden="true"><Cam /></span>
      </button>
      {open && (
        <div className="pf-photo__menu" role="menu" aria-label="Profile photo">
          <button type="button" role="menuitem" disabled={!photo} onClick={view}>View Photo</button>
          <button type="button" role="menuitem" onClick={add}>Add Photo</button>
          <button type="button" role="menuitem" disabled={!photo} onClick={del}>Delete Photo</button>
        </div>
      )}
      <input ref={file} type="file" accept="image/*" className="sr" tabIndex={-1} aria-hidden="true" onChange={onFile} />
    </div>
  );
}
