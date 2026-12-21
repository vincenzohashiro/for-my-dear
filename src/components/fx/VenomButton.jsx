import { useId, useRef } from 'react';

// A gooey button: on hover a blob follows the pointer along its edge and
// drips ooze downward, all melted together by an SVG "goo" filter.
export default function VenomButton({ children, onClick, className = '' }) {
  const id = useId().replace(/:/g, '');
  const ref = useRef(null);

  const track = (e) => {
    const rect = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
  };

  return (
    <button ref={ref} type="button" className={`fx-venom ${className}`} onClick={onClick} onPointerMove={track}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id={`goo-${id}`}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" />
        </filter>
      </svg>
      <span className="fx-venom-goo" style={{ filter: `url(#goo-${id}) drop-shadow(4px 4px 0 #2b2140)` }} aria-hidden="true">
        <span className="fx-venom-body" />
        <span className="fx-venom-follow" />
        <span className="fx-venom-drip d1" />
        <span className="fx-venom-drip d2" />
        <span className="fx-venom-drip d3" />
        <span className="fx-venom-drip d4" />
      </span>
      <span className="fx-venom-label">{children}</span>
    </button>
  );
}
