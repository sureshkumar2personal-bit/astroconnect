import { useEffect, useId, useRef, useState } from 'react';
import Icon from '../components/icons.jsx';
import { href } from '../router/useHashRoute.js';
import { searchRecords } from '../data/searchIndex.js';

export default function GlobalSearch({ superAdmin = false }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const listId = useId();
  // Platform Management records (Platform Assistants) are Super Admin only.
  const groups = searchRecords(query)
    .map((g) => (superAdmin ? g : { ...g, items: g.items.filter((i) => !i.path.startsWith('/access/')) }))
    .filter((g) => g.items.length);
  const flat = groups.flatMap((g) => g.items);

  useEffect(() => {
    setActive(-1);
  }, [query]);

  useEffect(() => {
    function onPointer(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, []);

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function onSelect(item) {
    window.location.hash = href(item.path, item.ref);
    setQuery('');
    close();
    inputRef.current?.blur();
  }

  function onKeyDown(event) {
    if (!flat.length) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % flat.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActive((i) => (i <= 0 ? flat.length - 1 : i - 1));
    } else if (event.key === 'Enter' && active >= 0) {
      event.preventDefault();
      onSelect(flat[active]);
    } else if (event.key === 'Escape') {
      close();
      inputRef.current?.blur();
    }
  }

  return (
    <div className="search" ref={rootRef}>
      <label className="search__label" htmlFor={`${listId}-input`}>
        <Icon name="search" size={16} />
        <span className="visually-hidden">Search Platform Admin</span>
      </label>
      <input
        id={`${listId}-input`}
        ref={inputRef}
        className="search__input"
        type="search"
        role="combobox"
        aria-expanded={open && query.trim().length >= 2}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-opt-${active}` : undefined}
        placeholder="Search users, IDs, disputes..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
      />
      {open && query.trim().length >= 2 && (
        <div id={listId} className="search__panel" role="listbox" aria-label="Search results">
          {flat.length ? (
            groups.map((group) => (
              <div className="search__group" key={group.type}>
                <p className="search__group-title">{group.type}</p>
                <ul>
                  {group.items.map((item) => {
                    const index = flat.indexOf(item);
                    return (
                      <li key={`${item.type}-${item.id}-${item.path}`}>
                        <button
                          id={`${listId}-opt-${index}`}
                          type="button"
                          role="option"
                          aria-selected={active === index}
                          className={`search__option${active === index ? ' is-active' : ''}`}
                          onMouseEnter={() => setActive(index)}
                          onClick={() => onSelect(item)}
                        >
                          <span className="search__option-main">
                            <span className="search__option-label">{item.label}</span>
                            <span className="search__option-detail">{item.id} · {item.detail}</span>
                          </span>
                          <Icon name="arrowRight" size={14} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          ) : (
            <p className="search__empty">No matching users, astrologers, assistants, service IDs, transaction IDs, or dispute IDs.</p>
          )}
        </div>
      )}
    </div>
  );
}
