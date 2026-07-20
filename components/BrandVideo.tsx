'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Brand video — the scripted ResearchPlatform animation, embedded in-app
 * (16:9 box, not full-screen). Plays once on load; a replay button restarts
 * it. Used as the hero of the About page.
 */

// 11x11 pixel "beaker" logo
const GRID = [
  '...dddd....', '...d..d....', '...d..d....', '..dd..dd...',
  '..d....d...', '..d.ll.d...', '.dd.ll.dd..', '.d.llll.d..',
  '.d.loolldd.', '.dlooooold.', '.dddddddd..',
];
const COLOR: Record<string, string> = { d: '#1A1A1A', o: '#FF6D00', l: '#FFD9B0' };

const SCENES = 5;
const DURATIONS = [4200, 5200, 7000, 5200, 6000];  // ms per scene

export function BrandVideo() {
  const [scene, setScene]   = useState(0);
  const [done, setDone]     = useState(false);
  const [runId, setRunId]   = useState(0);          // bump to replay
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setDone(false);
    setScene(0);

    let t = 0;
    DURATIONS.forEach((dur, i) => {
      timers.current.push(setTimeout(() => setScene(i), t));
      t += dur;
    });
    timers.current.push(setTimeout(() => setDone(true), t));

    return () => timers.current.forEach(clearTimeout);
  }, [runId]);

  const cell = 100 / GRID.length;

  const Logo = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 100 100" shapeRendering="crispEdges">
      <rect width="100" height="100" rx="12" fill="rgba(255,255,255,0.12)" />
      {GRID.flatMap((row, y) =>
        row.split('').map((ch, x) => {
          const c = COLOR[ch];
          if (!c) return null;
          return (
            <rect key={`${x}-${y}`} x={x * cell} y={y * cell}
              width={cell + 0.6} height={cell + 0.6} fill={c}
              className="bv-px" style={{ animationDelay: `${(x + y) * 26}ms` }} />
          );
        })
      )}
    </svg>
  );

  return (
    <div className="relative w-full aspect-video rounded-2xl overflow-hidden select-none"
         style={{
           background: 'radial-gradient(ellipse at 50% 38%, #FF8124 0%, #FF6D00 48%, #E25A00 100%)',
         }}>
      {/* scanline texture */}
      <div className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.05) 0 2px, transparent 2px 4px)',
          mixBlendMode: 'multiply',
        }} />

      {/* Scene 0 — logo */}
      <Scene on={scene === 0}>
        <Logo size={120} />
        <h1 className="bv-rise mt-5 text-white font-extrabold tracking-tight"
            style={{ fontFamily: 'ui-monospace, monospace', fontSize: 'clamp(1.6rem,4vw,2.6rem)', animationDelay: '.7s' }}>
          ResearchPlatform
        </h1>
        <p className="bv-rise text-orange-50 text-sm mt-2" style={{ animationDelay: '1s' }}>
          Open science, in the open.
        </p>
      </Scene>

      {/* Scene 1 — problem */}
      <Scene on={scene === 1}>
        <Kicker>The problem</Kicker>
        <Display delay=".15s">Research is locked away.</Display>
        <Sub delay=".5s">Paywalls, slow peer review, scattered preprints. Science deserves better.</Sub>
      </Scene>

      {/* Scene 2 — features */}
      <Scene on={scene === 2}>
        <Kicker>One open platform</Kicker>
        <div className="flex flex-wrap justify-center gap-2.5 max-w-3xl px-4">
          {[
            { i: '📄', t: 'Papers', d: 'Discover, discuss, vote on research.' },
            { i: '📖', t: 'Journal', d: 'Submit, review, publish openly.' },
            { i: '✦', t: 'AI Reports', d: 'Instant analysis of any paper.' },
            { i: '◆', t: 'Terminal', d: 'Live science dashboards.' },
          ].map((c, n) => (
            <div key={c.t} className="bv-rise rounded-xl p-3.5 w-40"
              style={{
                background: 'rgba(255,255,255,0.1)',
                border: '2px solid rgba(255,255,255,0.22)',
                animationDelay: `${0.1 + n * 0.15}s`,
              }}>
              <div className="text-2xl mb-1.5">{c.i}</div>
              <div className="text-white font-bold text-sm">{c.t}</div>
              <div className="text-orange-50 text-xs mt-0.5 leading-snug">{c.d}</div>
            </div>
          ))}
        </div>
      </Scene>

      {/* Scene 3 — community */}
      <Scene on={scene === 3}>
        <Kicker>Contribute &amp; earn</Kicker>
        <Display delay=".15s">Reputation for real contribution.</Display>
        <Sub delay=".5s">Review, share, discuss — and build standing the community can see.</Sub>
      </Scene>

      {/* Scene 4 — CTA */}
      <Scene on={scene === 4}>
        <Logo size={72} />
        <h1 className="bv-rise mt-3 text-white font-extrabold"
            style={{ fontFamily: 'ui-monospace, monospace', fontSize: 'clamp(1.4rem,3.5vw,2.2rem)', animationDelay: '.4s' }}>
          Join the open lab.
        </h1>
        <p className="bv-rise text-orange-50 text-sm mt-2" style={{ animationDelay: '.7s' }}>
          researchplatform.org
        </p>
      </Scene>

      {/* progress dots */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
        {Array.from({ length: SCENES }, (_, i) => (
          <span key={i} className="w-2 h-2 rounded-sm transition-colors"
            style={{ background: i <= scene ? '#fff' : 'rgba(255,255,255,0.3)' }} />
        ))}
      </div>

      {/* replay */}
      {done && (
        <button onClick={() => setRunId(r => r + 1)}
          className="absolute bottom-3 right-3 text-xs text-white bg-black/25 hover:bg-black/40
                     rounded-md px-2.5 py-1 transition-colors"
          style={{ fontFamily: 'ui-monospace, monospace' }}>
          ↻ Replay
        </button>
      )}

      <style jsx>{`
        @keyframes bvPop {
          0%   { opacity: 0; transform: scale(0); }
          70%  { opacity: 1; transform: scale(1.2); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes bvRise {
          from { opacity: 0; transform: translateY(22px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        :global(.bv-px)   { animation: bvPop .35s steps(3) backwards; transform-origin: center; }
        :global(.bv-rise) { animation: bvRise .7s cubic-bezier(.16,1,.3,1) backwards; }
      `}</style>
    </div>
  );
}

function Scene({ on, children }: { on: boolean; children: React.ReactNode }) {
  return (
    <div className={`absolute inset-0 flex flex-col items-center justify-center text-center
                     transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-0'}`}>
      {on && children}
    </div>
  );
}
function Kicker({ children }: { children: React.ReactNode }) {
  return (
    <div className="bv-rise text-white/70 mb-3"
         style={{ fontFamily: 'ui-monospace, monospace', fontSize: '.7rem', letterSpacing: '.3em', textTransform: 'uppercase' }}>
      {children}
    </div>
  );
}
function Display({ children, delay }: { children: React.ReactNode; delay: string }) {
  return (
    <div className="bv-rise text-white font-extrabold px-6"
         style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(1.5rem,3.8vw,2.6rem)', maxWidth: '16ch', animationDelay: delay }}>
      {children}
    </div>
  );
}
function Sub({ children, delay }: { children: React.ReactNode; delay: string }) {
  return (
    <p className="bv-rise text-orange-50 text-sm mt-3 px-8" style={{ maxWidth: '38ch', animationDelay: delay }}>
      {children}
    </p>
  );
}
