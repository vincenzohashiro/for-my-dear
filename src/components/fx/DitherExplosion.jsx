import { useEffect, useRef, useState } from 'react';

// 4x4 Bayer matrix: the classic ordered-dither pattern of old consoles.
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
const PALETTE = ['#2b2140', '#3a2a5c', '#5b3a7a', '#ff6b9d', '#ffd93d'];
const DURATION = 1500;
const SESSION_KEY = 'ftd-menu-intro';

function alreadyPlayed() {
  try {
    return Boolean(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return false;
  }
}

// A screen of solid pixels that dissolves in Bayer-dither order, each block
// blasting outward from the centre, to reveal the page underneath. Plays once
// per visit; skipped entirely for people who ask for reduced motion.
export default function DitherExplosion() {
  const canvasRef = useRef(null);
  const [done, setDone] = useState(
    () =>
      (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) ||
      alreadyPlayed()
  );

  useEffect(() => {
    if (done) return undefined;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      /* storage blocked: it may play again next time */
    }
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w;
    canvas.height = h;
    const cell = w < 600 ? 12 : 16;
    const cols = Math.ceil(w / cell);
    const rows = Math.ceil(h / cell);
    const cx = cols / 2;
    const cy = rows / 2;
    const maxR = Math.hypot(cx, cy);

    const cells = [];
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.hypot(dx, dy) / maxR;
        // Blocks near the centre go first; the dither value staggers neighbours.
        const start = r * 0.45 + (BAYER[y % 4][x % 4] / 16) * 0.4;
        const band = Math.min(PALETTE.length - 1, Math.floor((1 - r) * PALETTE.length * 0.9));
        cells.push({ x, y, dx, dy, start, color: PALETTE[band] });
      }
    }

    let raf;
    const t0 = performance.now();
    const frame = (now) => {
      const p = (now - t0) / DURATION;
      ctx.clearRect(0, 0, w, h);
      for (const c of cells) {
        const local = (p - c.start) / 0.22;
        if (local >= 1) continue;
        let px = c.x * cell;
        let py = c.y * cell;
        let size = cell;
        if (local > 0) {
          const k = local * local;
          px += c.dx * k * cell * 2.2;
          py += c.dy * k * cell * 2.2;
          size = Math.max(2, Math.round(cell * (1 - local * 0.6)));
        }
        ctx.fillStyle = c.color;
        ctx.fillRect(Math.round(px), Math.round(py), size, size);
      }
      if (p < 1.1) raf = requestAnimationFrame(frame);
      else setDone(true);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [done]);

  if (done) return null;
  return <canvas ref={canvasRef} className="fx-dither-explosion" aria-hidden="true" />;
}
