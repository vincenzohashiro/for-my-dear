import { useEffect, useId, useRef } from 'react';

// An image that ripples like water where the pointer moves or a finger taps,
// then settles back. The strength moves in whole steps so it stays pixel-crisp.
export default function LiquidImage({ src, alt, className }) {
  const id = useId().replace(/:/g, '');
  const wrapRef = useRef(null);
  const mapRef = useRef(null);
  const noiseRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let strength = 0;
    let phase = 0;
    let raf = 0;
    let lastX = null;

    const apply = () => {
      const stepped = Math.round(strength / 4) * 4;
      mapRef.current?.setAttribute('scale', String(stepped));
      noiseRef.current?.setAttribute('baseFrequency', `${0.012 + Math.sin(phase) * 0.003} 0.03`);
      // The filter costs nothing while it's switched off.
      if (imgRef.current) imgRef.current.style.filter = stepped > 0 ? `url(#liquid-${id})` : 'none';
    };
    const tick = () => {
      strength *= 0.93;
      phase += 0.08;
      apply();
      if (strength > 0.5) raf = requestAnimationFrame(tick);
      else {
        strength = 0;
        apply();
        raf = 0;
      }
    };
    const kick = (amount) => {
      strength = Math.min(40, strength + amount);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const move = (e) => {
      if (lastX !== null) kick(Math.min(10, Math.abs(e.clientX - lastX) * 0.5));
      lastX = e.clientX;
    };
    const tap = () => kick(30);
    wrap.addEventListener('pointermove', move);
    wrap.addEventListener('pointerdown', tap);
    return () => {
      cancelAnimationFrame(raf);
      wrap.removeEventListener('pointermove', move);
      wrap.removeEventListener('pointerdown', tap);
    };
  }, [id]);

  return (
    <div ref={wrapRef} className="fx-liquid">
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id={`liquid-${id}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence ref={noiseRef} type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="3" />
          <feDisplacementMap ref={mapRef} in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <img ref={imgRef} src={src} alt={alt} className={className} />
    </div>
  );
}
