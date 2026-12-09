import { useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn';

/**
 * Animated hero illustration: brain with the two MOGAD hallmark sites
 * (optic neuritis, myelitis). The artwork is one image; the motion is layered
 * on top as SVG effects positioned in the image's own pixel space.
 */

const IMG = '/hero/mogad-anatomy.webp';
const SRC = { w: 1898, h: 777 };
// Region of the source image that holds the brain + both circles
const CROP = { x: 930, y: 80, w: 910, h: 570 };

// Positions below are in CROP pixel space (0..910, 0..570), measured from the image pixels
const EYE = { cx: 183.5, cy: 155.5, r: 101.5, hot: { x: 240, y: 159 } };
const SPINE = { cx: 728.5, cy: 411.5, r: 105.5, hot: { x: 718, y: 392 } };
const BRAIN = { cx: 465, cy: 265, rx: 205, ry: 175 };
const LINK_EYE = 'M224 226 C 230 250, 238 268, 260 271 L 321 272';
const LINK_SPINE = 'M492 368 C 508 395, 522 418, 550 423 L 623 424';

const PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  x: 290 + ((i * 53) % 360),
  y: 150 + ((i * 37) % 260),
  r: 1.2 + (i % 3) * 0.6,
  dur: 5 + (i % 5),
  delay: (i * 0.7) % 5,
}));

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export function HeroVisual({ className }: { className?: string }) {
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  // Gentle 3D tilt that follows the pointer. Set as CSS variables on the wrapper:
  // a transform on a shared parent would isolate the artwork and stop it blending
  // with the page background.
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || !rootRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    rootRef.current.style.setProperty('--hv-ry', `${px * 6}deg`);
    rootRef.current.style.setProperty('--hv-rx', `${-py * 6}deg`);
  };
  const onLeave = () => {
    rootRef.current?.style.setProperty('--hv-ry', '0deg');
    rootRef.current?.style.setProperty('--hv-rx', '0deg');
  };
  // The picture stays still; it only tilts while the pointer is over it
  const layer = 'hero-tilt';

  // The crop is done with a real <img> (not a CSS background) so that
  // "Save page as… / Webpage, Complete" in the browser also saves the picture.
  const imgStyle: React.CSSProperties = {
    position: 'absolute',
    maxWidth: 'none',
    width: `${(SRC.w / CROP.w) * 100}%`,
    left: `${(-CROP.x / CROP.w) * 100}%`,
    top: `${(-CROP.y / CROP.h) * 100}%`,
  };

  return (
    <div
      ref={rootRef}
      className={cn('relative w-full max-w-2xl mx-auto select-none', className)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      role="img"
      aria-label="Illustration of the brain with the optic nerve (optic neuritis) and spinal cord (myelitis), the sites most affected by MOGAD"
    >
          {/* Artwork: multiply makes its near-white background take the hero's colour */}
          <div
            className={cn('hero-art relative w-full overflow-hidden', layer)}
            style={{ mixBlendMode: 'multiply', aspectRatio: `${CROP.w} / ${CROP.h}` }}
          >
            <img src={IMG} alt="" width={SRC.w} height={SRC.h} draggable={false} style={imgStyle} />
          </div>

          {/* Motion layer */}
          <svg
            className={cn('absolute inset-0 w-full h-full pointer-events-none overflow-visible', layer)}
            viewBox={`0 0 ${CROP.w} ${CROP.h}`}
            aria-hidden="true"
          >
            <defs>
              <radialGradient id="hv-brain-glow">
                <stop offset="0%" stopColor="#a5b4fc" stopOpacity="0.55" />
                <stop offset="55%" stopColor="#60a5fa" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#60a5fa" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="hv-ring" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="1" />
                <stop offset="50%" stopColor="#818cf8" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="hv-hot">
                <stop offset="0%" stopColor="#ff6b6b" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#ff3b3b" stopOpacity="0" />
              </radialGradient>
              <filter id="hv-blur" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" />
              </filter>
            </defs>

            {/* Brain: slow breathing light */}
            <ellipse
              cx={BRAIN.cx}
              cy={BRAIN.cy}
              rx={BRAIN.rx}
              ry={BRAIN.ry}
              fill="url(#hv-brain-glow)"
              style={{ mixBlendMode: 'screen' }}
            >
              {!reduced && (
                <animate attributeName="opacity" values="0.25;0.8;0.25" dur="4.5s" repeatCount="indefinite" />
              )}
            </ellipse>

            {/* Rotating rings around both circles */}
            {[EYE, SPINE].map((c, i) => (
              <g key={i}>
                <circle cx={c.cx} cy={c.cy} r={c.r + 7} fill="none" stroke="#93c5fd" strokeOpacity="0.35" strokeWidth="1" />
                <circle
                  cx={c.cx}
                  cy={c.cy}
                  r={c.r + 7}
                  fill="none"
                  stroke="url(#hv-ring)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray={`${(c.r + 7) * 1.6} ${(c.r + 7) * 4.7}`}
                >
                  {!reduced && (
                    <animateTransform
                      attributeName="transform"
                      type="rotate"
                      from={`${i ? 360 : 0} ${c.cx} ${c.cy}`}
                      to={`${i ? 0 : 360} ${c.cx} ${c.cy}`}
                      dur="9s"
                      repeatCount="indefinite"
                    />
                  )}
                </circle>
              </g>
            ))}

            {/* Inflammation hotspots: pulse + expanding ping */}
            {[EYE.hot, SPINE.hot].map((h, i) => (
              <g key={i}>
                <circle cx={h.x} cy={h.y} r="14" fill="url(#hv-hot)" style={{ mixBlendMode: 'screen' }}>
                  {!reduced && (
                    <animate attributeName="r" values="10;18;10" dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite" />
                  )}
                </circle>
                {!reduced && (
                  <circle cx={h.x} cy={h.y} r="8" fill="none" stroke="#ff6b6b" strokeWidth="1.5">
                    <animate attributeName="r" values="8;30" dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.8;0" dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite" />
                  </circle>
                )}
              </g>
            ))}

            {/* Signals travelling along the connector lines */}
            {[LINK_EYE, LINK_SPINE].map((d, i) => (
              <g key={i}>
                <path
                  d={d}
                  fill="none"
                  stroke="#7dd3fc"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeDasharray="18 160"
                  filter="url(#hv-blur)"
                >
                  {!reduced && (
                    <animate attributeName="stroke-dashoffset" from="178" to="0" dur="2.8s" begin={`${i * 1.2}s`} repeatCount="indefinite" />
                  )}
                </path>
                {!reduced && (
                  <circle r="3.2" fill="#e0f2fe">
                    <animateMotion dur="2.8s" begin={`${i * 1.2}s`} repeatCount="indefinite" path={d} keyPoints={i ? '1;0' : '0;1'} keyTimes="0;1" calcMode="linear" />
                    <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.85;1" dur="2.8s" begin={`${i * 1.2}s`} repeatCount="indefinite" />
                  </circle>
                )}
              </g>
            ))}

            {/* Floating sparkles around the brain */}
            {!reduced &&
              PARTICLES.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#bfdbfe">
                  <animate attributeName="cy" values={`${p.y};${p.y - 26};${p.y}`} dur={`${p.dur}s`} begin={`${p.delay}s`} repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0;0.9;0" dur={`${p.dur}s`} begin={`${p.delay}s`} repeatCount="indefinite" />
                </circle>
              ))}
          </svg>
    </div>
  );
}
