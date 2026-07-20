'use client';

import { useEffect, useState } from 'react';

/**
 * Full-screen pixel-art splash shown EVERY time the home feed opens.
 *
 * Plays ~2 seconds, then fades out. An X button skips it immediately.
 * Plays on every visit by product decision — to change frequency, gate
 * setVisible(true) on a sessionStorage flag.
 */

const DURATION = 2000;  // ms

// A pixel-art "beaker" logo mark — 11x11 grid drawn as squares.
// '.' = empty, 'o' = orange, 'd' = dark outline, 'l' = light liquid.
const LOGO_GRID = [
  '...dddd....',
  '...d..d....',
  '...d..d....',
  '..dd..dd...',
  '..d....d...',
  '..d.ll.d...',
  '.dd.ll.dd..',
  '.d.llll.d..',
  '.d.loolldd.',
  '.dlooooold.',
  '.dddddddd..',
];

const PIXEL_COLOR: Record<string, string> = {
  d: '#1A1A1A',
  o: '#FF6D00',
  l: '#FFD9B0',
};

export function HomeSplash() {
  const [visible, setVisible] = useState(true);   // every mount = every visit
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const fade = setTimeout(() => setLeaving(true), DURATION - 450);
    const done = setTimeout(() => setVisible(false), DURATION);
    return () => { clearTimeout(fade); clearTimeout(done); };
  }, []);

  const skip = () => {
    setLeaving(true);
    setTimeout(() => setVisible(false), 250);
  };

  if (!visible) return null;

  const cell = 100 / LOGO_GRID.length;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center
                  bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600
                  transition-opacity duration-[450ms] ${leaving ? 'opacity-0' : 'opacity-100'}`}
    >
      {/* Skip button */}
      <button
        onClick={skip}
        aria-label="Skip intro"
        className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center
                   text-white/70 hover:text-white hover:bg-white/15 transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Pixel-art logo — squares pop in with a staggered cascade */}
      <div className="splash-logo mb-7">
        <svg width="132" height="132" viewBox="0 0 100 100" shapeRendering="crispEdges">
          <rect width="100" height="100" rx="12" fill="rgba(255,255,255,0.12)" />
          {LOGO_GRID.flatMap((row, y) =>
            row.split('').map((ch, x) => {
              const color = PIXEL_COLOR[ch];
              if (!color) return null;
              // stagger by distance from top-left for a "build-in" feel
              const delay = (x + y) * 28;
              return (
                <rect
                  key={`${x}-${y}`}
                  x={x * cell}
                  y={y * cell}
                  width={cell + 0.6}
                  height={cell + 0.6}
                  fill={color}
                  className="pixel"
                  style={{ animationDelay: `${delay}ms` }}
                />
              );
            })
          )}
        </svg>
      </div>

      {/* Title — pixel-style mono font, letter cascade */}
      <h1 className="splash-title text-3xl sm:text-4xl font-bold text-white tracking-tight"
          style={{ fontFamily: '"Courier New", monospace' }}>
        ResearchPlatform
      </h1>
      <p className="splash-sub text-orange-100 text-sm mt-2">
        Open science, in the open.
      </p>

      {/* Pixel-style progress bar */}
      <div className="splash-bar mt-7 flex gap-1">
        {Array.from({ length: 12 }, (_, i) => (
          <span
            key={i}
            className="pixel-block w-2.5 h-2.5 bg-white/30 rounded-[2px]"
            style={{ animationDelay: `${700 + i * ((DURATION - 900) / 12)}ms` }}
          />
        ))}
      </div>

      <button onClick={skip}
        className="splash-sub mt-5 text-xs text-orange-100/70 hover:text-white transition-colors">
        Skip →
      </button>

      <style jsx>{`
        @keyframes pixelPop {
          0%   { opacity: 0; transform: scale(0); }
          70%  { opacity: 1; transform: scale(1.15); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes blockOn {
          to { background-color: rgba(255,255,255,0.95); }
        }
        .pixel {
          animation: pixelPop 0.4s steps(3) both;
          transform-origin: center;
        }
        .splash-logo {
          animation: fadeUp 0.5s ease both;
        }
        .splash-title {
          animation: fadeUp 0.6s ease 0.35s both;
        }
        .splash-sub {
          animation: fadeUp 0.6s ease 0.55s both;
        }
        .splash-bar {
          animation: fadeUp 0.5s ease 0.65s both;
        }
        .pixel-block {
          animation: blockOn 0.2s steps(1) both;
        }
      `}</style>
    </div>
  );
}
