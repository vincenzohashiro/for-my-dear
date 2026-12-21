import { useEffect, useRef } from 'react';

const COLORS = ['#ffd6e6', '#ff9edb', '#ff6b9d', '#e0457b'];

// A heart built from square particles. They scatter away from the pointer
// (or a touch) and spring back into shape.
export default function ParticleHeart({ width = 240, height = 200, dot = 5 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // Sample the classic heart curve on a grid: (x^2 + y^2 - 1)^3 - x^2 y^3 <= 0.
    const particles = [];
    const step = dot + 1;
    for (let gy = 0; gy < height; gy += step) {
      for (let gx = 0; gx < width; gx += step) {
        const x = (gx - width / 2) / (width * 0.36);
        const y = -(gy - height * 0.46) / (height * 0.4);
        if ((x * x + y * y - 1) ** 3 - x * x * y * y * y <= 0) {
          const band = Math.min(COLORS.length - 1, Math.floor((gy / height) * COLORS.length * 1.1));
          particles.push({
            hx: gx,
            hy: gy,
            x: Math.random() * width,
            y: Math.random() * height,
            vx: 0,
            vy: 0,
            color: COLORS[band],
          });
        }
      }
    }

    const pointer = { x: -999, y: -999 };
    const move = (e) => {
      const rect = canvas.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      pointer.x = ((t.clientX - rect.left) / rect.width) * width;
      pointer.y = ((t.clientY - rect.top) / rect.height) * height;
    };
    const leave = () => {
      pointer.x = -999;
      pointer.y = -999;
    };
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('touchmove', move, { passive: true });
    canvas.addEventListener('touchend', leave);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), dot, dot);
      }
    };

    if (reduce) {
      particles.forEach((p) => {
        p.x = p.hx;
        p.y = p.hy;
      });
      draw();
      return () => {
        canvas.removeEventListener('pointermove', move);
        canvas.removeEventListener('pointerleave', leave);
        canvas.removeEventListener('touchmove', move);
        canvas.removeEventListener('touchend', leave);
      };
    }

    let raf = 0;
    let visible = true;
    const tick = () => {
      for (const p of particles) {
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 2200) {
          const f = (2200 - d2) / 2200;
          const d = Math.sqrt(d2) || 1;
          p.vx += (dx / d) * f * 3;
          p.vy += (dy / d) * f * 3;
        }
        p.vx += (p.hx - p.x) * 0.06;
        p.vy += (p.hy - p.y) * 0.06;
        p.vx *= 0.82;
        p.vy *= 0.82;
        p.x += p.vx;
        p.y += p.vy;
      }
      draw();
      if (visible) raf = requestAnimationFrame(tick);
    };
    // Only animate while the heart is on screen.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(tick);
    });
    io.observe(canvas);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('touchmove', move);
      canvas.removeEventListener('touchend', leave);
    };
  }, [width, height, dot]);

  return <canvas ref={canvasRef} className="fx-particle-heart" style={{ width, height }} aria-hidden="true" />;
}
