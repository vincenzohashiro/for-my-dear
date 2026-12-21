import { useEffect, useRef } from 'react';

const PER_TURN = 7;
const STEP_Y = 30;

// Photos wound around a slowly turning 3D helix. Drag (or scroll) to spin it;
// the front photo is always centred, and clicking a photo opens it.
export default function SpiralGallery({ items, onOpen, title }) {
  const stageRef = useRef(null);
  const ringRef = useRef(null);
  const state = useRef({ rot: 0, vel: 0.12, dragging: false, lastX: 0, moved: 0, radius: 200 });

  useEffect(() => {
    const stage = stageRef.current;
    const ring = ringRef.current;
    const s = state.current;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const angle = 360 / PER_TURN;
    const maxRot = (items.length - 1) * angle;

    const layout = () => {
      s.radius = Math.max(120, Math.min(250, stage.clientWidth * 0.33));
      ring.querySelectorAll('.fx-spiral-item').forEach((el, i) => {
        el.style.transform = `rotateY(${i * angle}deg) translateZ(${s.radius}px) translateY(${i * STEP_Y}px)`;
      });
    };
    const paint = () => {
      // Turn the helix and slide it up so the front photo stays in the middle.
      ring.style.transform = `translateZ(${-s.radius}px) translateY(${(-s.rot / angle) * STEP_Y}px) rotateY(${-s.rot}deg)`;
    };

    let raf = 0;
    let dir = 1;
    const tick = () => {
      if (!s.dragging) {
        if (!reduce) s.rot += s.vel * dir;
        s.vel = s.vel * 0.95 + 0.12 * 0.05;
        // Ping-pong between the first and last photo instead of spiralling off.
        if (s.rot > maxRot) {
          s.rot = maxRot;
          dir = -1;
        } else if (s.rot < 0) {
          s.rot = 0;
          dir = 1;
        }
      }
      paint();
      raf = requestAnimationFrame(tick);
    };

    const down = (e) => {
      s.dragging = true;
      s.lastX = e.clientX;
      s.moved = 0;
    };
    const move = (e) => {
      if (!s.dragging) return;
      const dx = e.clientX - s.lastX;
      s.lastX = e.clientX;
      s.moved += Math.abs(dx);
      s.rot = Math.max(0, Math.min(maxRot, s.rot - dx * 0.35));
      s.vel = Math.min(4, Math.abs(dx) * 0.1);
      dir = dx < 0 ? 1 : -1;
    };
    const up = () => {
      s.dragging = false;
    };
    // Sideways scrolling (trackpads) spins it; normal vertical scrolling still scrolls the page.
    const wheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      s.rot = Math.max(0, Math.min(maxRot, s.rot + e.deltaX * 0.3));
    };

    layout();
    paint();
    const ro = new ResizeObserver(layout);
    ro.observe(stage);
    stage.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    stage.addEventListener('wheel', wheel, { passive: false });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      stage.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      stage.removeEventListener('wheel', wheel);
    };
  }, [items.length]);

  return (
    <div ref={stageRef} className="fx-spiral" aria-label={`${title} photos on a spinning spiral`}>
      <div ref={ringRef} className="fx-spiral-ring">
        {items.map((item, i) => (
          <button
            key={item.url}
            type="button"
            className="fx-spiral-item"
            onClick={() => state.current.moved < 6 && onOpen(i)}
            aria-label={`Open ${title} photo ${i + 1}`}
          >
            {item.kind === 'video' ? (
              <video src={item.url} muted preload="metadata" />
            ) : (
              <img src={item.url} alt="" loading="lazy" draggable="false" />
            )}
          </button>
        ))}
      </div>
      <p className="fx-spiral-hint">drag to spin</p>
    </div>
  );
}
