import { useState } from 'react';

// A row of narrow photo strips: the active one opens wide, the rest squeeze.
// Hover (or a first tap on phones) opens a strip; clicking an open strip
// calls onOpen with that photo's index.
export default function ImageAccordion({ items, onOpen, label }) {
  const [active, setActive] = useState(0);

  return (
    <div className="fx-accordion" role="list" aria-label={label}>
      {items.map((item, i) => (
        <button
          key={item.url}
          type="button"
          role="listitem"
          className={`fx-accordion-strip${i === active ? ' open' : ''}`}
          onMouseEnter={() => setActive(i)}
          onFocus={() => setActive(i)}
          onClick={() => (i === active ? onOpen(item.index) : setActive(i))}
          aria-label={`Photo ${i + 1}${i === active ? ', open it' : ''}`}
        >
          <img src={item.url} alt="" loading="lazy" draggable="false" />
          <span className="fx-accordion-num" aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
        </button>
      ))}
    </div>
  );
}
