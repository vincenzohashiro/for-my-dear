import { useEffect, useRef, useState } from 'react';

// Drag the divider to compare an 8-bit version of a picture with the real one.
// The 8-bit side is the same image drawn tiny and scaled back up pixelated.
// A real range input sits on top, so touch, mouse and keyboard all work.
export default function BeforeAfter({ src, alt, pixels = 56, beforeLabel = '8-bit', afterLabel = 'painted' }) {
  const canvasRef = useRef(null);
  const [split, setSplit] = useState(50);

  useEffect(() => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = pixels;
      canvas.height = Math.max(1, Math.round((pixels * img.naturalHeight) / img.naturalWidth));
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    };
  }, [src, pixels]);

  return (
    <div className="fx-before-after" style={{ '--split': `${split}%` }}>
      <img src={src} alt={alt} className="fx-ba-after" loading="lazy" />
      <canvas ref={canvasRef} className="fx-ba-before" aria-hidden="true" />
      <span className="fx-ba-label before">{beforeLabel}</span>
      <span className="fx-ba-label after">{afterLabel}</span>
      <span className="fx-ba-handle" aria-hidden="true" />
      <input
        type="range"
        min="0"
        max="100"
        value={split}
        onChange={(e) => setSplit(Number(e.target.value))}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Compare ${beforeLabel} and ${afterLabel} versions`}
        className="fx-ba-range"
      />
    </div>
  );
}
