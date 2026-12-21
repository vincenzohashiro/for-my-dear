import { useEffect, useRef } from 'react';

const RAMP = ' .:-=+*#%@';
const COLS = 34;
const ROWS = 15;

// A spinning 3D heart drawn entirely in ASCII characters, like an old terminal.
export default function AsciiHeart({ color = 'currentColor' }) {
  const preRef = useRef(null);

  useEffect(() => {
    const pre = preRef.current;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const t0 = performance.now();

    const render = (angle) => {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      let out = '';
      for (let r = 0; r < ROWS; r += 1) {
        for (let c = 0; c < COLS; c += 1) {
          // Characters are about twice as tall as wide, so squash x.
          const sx = ((c - COLS / 2) / (COLS / 2)) * 1.45;
          const y = -((r - ROWS * 0.45) / (ROWS / 2)) * 1.25;
          // Spinning around the vertical axis: undo the rotation to sample the flat heart.
          const x = Math.abs(cos) < 0.08 ? 99 : sx / cos;
          const inside = (x * x + y * y - 1) ** 3 - x * x * y * y * y <= 0;
          if (!inside) {
            out += ' ';
          } else {
            // Light from the front-left, plus a little shape shading.
            const light = 0.55 + 0.45 * (cos * 0.8 + sin * 0.3) - (y < -0.6 ? 0.15 : 0);
            out += RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(light * (RAMP.length - 1))))];
          }
        }
        out += '\n';
      }
      pre.textContent = out;
    };

    if (reduce) {
      render(0);
      return undefined;
    }
    const frame = (now) => {
      render(((now - t0) / 1000) * 2.4);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return <pre ref={preRef} className="fx-ascii-heart" style={{ color }} aria-hidden="true" />;
}
