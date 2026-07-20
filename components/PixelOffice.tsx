'use client';

import { useEffect, useRef, useState } from 'react';
import { getRecentUsers, type RecentUser } from '@/lib/api';

/**
 * PixelOffice — an animated pixel-art office populated by the platform's
 * real signed-up users (the 12 most recent, capped by the backend).
 *
 * Each signed-up user becomes a pixel character that wanders the office,
 * sits at a desk, and "types". Click a character to see their username.
 *
 * The office fills as the platform grows. With few users it will look
 * sparse — that is the honest current state, not a bug.
 *
 * Inspired by the look of the Pixel Agents VS Code extension.
 */

const TILE = 24;
const COLS = 20;
const ROWS = 12;

const DESKS = [
  { c: 3,  r: 3 }, { c: 7,  r: 3 }, { c: 11, r: 3 }, { c: 15, r: 3 },
  { c: 3,  r: 8 }, { c: 7,  r: 8 }, { c: 11, r: 8 }, { c: 15, r: 8 },
  { c: 5,  r: 5 }, { c: 9,  r: 5 }, { c: 13, r: 5 }, { c: 9,  r: 10 },
];

// Per-character colour palettes, indexed by the user's avatar_choice.
const PALETTES = [
  { skin: '#F2C9A0', shirt: '#FF6D00', hair: '#3A2A1A' },
  { skin: '#E8B98A', shirt: '#2D7DD2', hair: '#1A1A1A' },
  { skin: '#D9A878', shirt: '#39A845', hair: '#5A3A1A' },
  { skin: '#F2C9A0', shirt: '#B14EE0', hair: '#2A2A2A' },
  { skin: '#C98F5E', shirt: '#E0354E', hair: '#1A1A1A' },
  { skin: '#EAC2A0', shirt: '#0EA5A5', hair: '#3A2A1A' },
  { skin: '#D9A878', shirt: '#F59E0B', hair: '#2A2A2A' },
  { skin: '#E8B98A', shirt: '#6366F1', hair: '#1A1A1A' },
  { skin: '#F2C9A0', shirt: '#EC4899', hair: '#5A3A1A' },
  { skin: '#C98F5E', shirt: '#14B8A6', hair: '#2A2A2A' },
];

type Mode = 'walk' | 'sit';

interface Agent {
  user: RecentUser;
  x: number; y: number;
  tc: number; tr: number;
  mode: Mode;
  facing: 1 | -1;
  timer: number;
  bob: number;
}

export function PixelOffice() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const agentsRef = useRef<Agent[]>([]);
  const [users, setUsers] = useState<RecentUser[] | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [tip, setTip] = useState<{ x: number; y: number; i: number } | null>(null);

  useEffect(() => {
    getRecentUsers()
      .then(setUsers)
      .catch(() => setUsers([]));
  }, []);

  useEffect(() => {
    if (users === null) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    const c2d: CanvasRenderingContext2D = ctx;

    const desks = [...DESKS].sort(() => Math.random() - 0.5);
    agentsRef.current = users.map((user, i) => {
      const d = desks[i % desks.length];
      return {
        user,
        x: d.c * TILE, y: d.r * TILE,
        tc: d.c, tr: d.r,
        mode: 'sit' as Mode,
        facing: 1 as 1 | -1,
        timer: 60 + Math.random() * 240,
        bob: Math.random() * 100,
      };
    });

    let raf = 0;
    let frame = 0;

    function step() {
      frame++;
      for (const a of agentsRef.current) {
        a.bob += 1;
        a.timer -= 1;
        if (a.timer <= 0 && a.mode === 'sit') {
          const d = DESKS[Math.floor(Math.random() * DESKS.length)];
          a.tc = d.c; a.tr = d.r;
          a.mode = 'walk';
          a.timer = 9999;
        }
        if (a.mode === 'walk') {
          const tx = a.tc * TILE, ty = a.tr * TILE;
          const dx = tx - a.x, dy = ty - a.y;
          if (Math.hypot(dx, dy) < 1.2) {
            a.x = tx; a.y = ty;
            a.mode = 'sit';
            a.timer = 240 + Math.random() * 360;
          } else if (Math.abs(dx) > 1) {
            a.x += Math.sign(dx) * 0.9;
            a.facing = dx < 0 ? -1 : 1;
          } else {
            a.y += Math.sign(dy) * 0.9;
          }
        }
      }
      draw(c2d, frame);
      raf = requestAnimationFrame(step);
    }
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [users, selected]);

  function paletteFor(u: RecentUser) {
    return PALETTES[u.avatar_choice % PALETTES.length];
  }

  function draw(ctx: CanvasRenderingContext2D, frame: number) {
    const W = COLS * TILE, H = ROWS * TILE;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#F6EEE6' : '#EFE4D8';
        ctx.fillRect(c * TILE, r * TILE, TILE, TILE);
      }
    }
    ctx.fillStyle = '#E25A00';
    ctx.fillRect(0, 0, W, TILE * 0.5);
    ctx.fillStyle = '#FF6D00';
    ctx.fillRect(0, TILE * 0.5, W, TILE * 0.35);

    for (const d of DESKS) {
      const x = d.c * TILE, y = d.r * TILE;
      ctx.fillStyle = '#8A5A33';
      ctx.fillRect(x - 4, y + 10, TILE + 8, 12);
      ctx.fillStyle = '#A06B3E';
      ctx.fillRect(x - 4, y + 10, TILE + 8, 4);
      ctx.fillStyle = '#222';
      ctx.fillRect(x + 4, y - 2, 16, 12);
      ctx.fillStyle = '#7FD6FF';
      ctx.fillRect(x + 6, y, 12, 8);
    }

    agentsRef.current.forEach((a, i) => drawChar(ctx, a, frame, i === selected));
  }

  function drawChar(ctx: CanvasRenderingContext2D, a: Agent, frame: number, sel: boolean) {
    const pal = paletteFor(a.user);
    const walking = a.mode === 'walk';
    const bobY = walking ? Math.sin(a.bob * 0.3) * 1.5 : 0;
    const typing = a.mode === 'sit';
    const px = Math.round(a.x);
    const py = Math.round(a.y + bobY);
    const f = a.facing;

    if (sel) {
      ctx.strokeStyle = '#FF6D00';
      ctx.lineWidth = 2;
      ctx.strokeRect(px - 3, py - 12, TILE + 6, TILE + 14);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(px + 3, py + TILE - 3, TILE - 6, 3);

    ctx.fillStyle = '#3A3A4A';
    const legShift = walking ? Math.sin(a.bob * 0.3) * 2 : 0;
    ctx.fillRect(px + 6 + legShift, py + 14, 4, 8);
    ctx.fillRect(px + 12 - legShift, py + 14, 4, 8);

    ctx.fillStyle = pal.shirt;
    ctx.fillRect(px + 4, py + 6, 14, 10);

    ctx.fillStyle = pal.skin;
    const armY = typing ? py + 10 + (Math.floor(frame / 8) % 2) : py + 9;
    ctx.fillRect(px + 1, armY, 4, 5);
    ctx.fillRect(px + 17, armY, 4, 5);

    ctx.fillStyle = pal.skin;
    ctx.fillRect(px + 5, py - 2, 12, 10);
    ctx.fillStyle = pal.hair;
    ctx.fillRect(px + 5, py - 3, 12, 4);
    ctx.fillRect(px + 5, py - 2, 3, 5);
    ctx.fillRect(px + 14, py - 2, 3, 5);
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(px + 8, py + 3, 2, 2);
    ctx.fillRect(px + 12, py + 3, 2, 2);

    if (typing && Math.floor(frame / 20) % 2 === 0) {
      ctx.fillStyle = '#FFD9B0';
      ctx.fillRect(px + 10, py - 9, 3, 3);
    }
  }

  function handleClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * sx;
    const my = (e.clientY - rect.top) * sy;

    let hit: number | null = null;
    agentsRef.current.forEach((a, i) => {
      if (mx >= a.x - 2 && mx <= a.x + TILE + 2 &&
          my >= a.y - 12 && my <= a.y + TILE + 2) hit = i;
    });

    if (hit === null) {
      setSelected(null);
      setTip(null);
    } else {
      setSelected(hit);
      const a = agentsRef.current[hit];
      setTip({
        x: (a.x + TILE / 2) / canvas.width * 100,
        y: a.y / canvas.height * 100,
        i: hit,
      });
    }
  }

  const empty = users !== null && users.length === 0;

  return (
    <div className="relative w-full">
      <div className="relative rounded-2xl overflow-hidden border border-gray-200 bg-[#EFE4D8]">
        <canvas
          ref={canvasRef}
          width={COLS * TILE}
          height={ROWS * TILE}
          onClick={handleClick}
          className="w-full block cursor-pointer"
          style={{ imageRendering: 'pixelated' }}
        />

        {users === null && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-gray-500 bg-[#EFE4D8]">
            Loading the office…
          </div>
        )}

        {empty && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 bg-[#EFE4D8]/95">
            <div className="text-sm font-semibold text-gray-700">The office is quiet for now</div>
            <p className="text-xs text-gray-500 mt-1 max-w-sm">
              Every researcher who signs up gets a desk here. As the community
              grows, the office fills up.
            </p>
          </div>
        )}

        {tip && agentsRef.current[tip.i] && (
          <div
            className="absolute -translate-x-1/2 -translate-y-full pointer-events-none"
            style={{ left: `${tip.x}%`, top: `${tip.y}%` }}
          >
            <div className="bg-gray-900 text-white rounded-lg px-2.5 py-1.5 text-center whitespace-nowrap mb-1"
                 style={{ fontFamily: 'ui-monospace, monospace' }}>
              <div className="text-xs font-bold">
                {agentsRef.current[tip.i].user.display_name}
              </div>
              <div className="text-2xs text-gray-400">
                @{agentsRef.current[tip.i].user.username}
              </div>
            </div>
          </div>
        )}
      </div>
      <p className="text-2xs text-gray-400 mt-2 text-center">
        The office is home to the platform’s most recent members — click a
        character to see who they are. Pixel-office concept inspired by the
        Pixel Agents extension.
      </p>
    </div>
  );
}
