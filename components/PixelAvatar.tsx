'use client';

/**
 * Pixel-art avatars — 10 built-in characters.
 *
 * Each avatar is an 11x11 grid drawn as SVG <rect> squares. Pixel art is
 * deliberately abstract — the set is designed to read as a varied mix of
 * people (different skin tones, hair, features) so anyone on a research
 * platform feels represented, without being photorealistic.
 *
 * avatar_choice on the User model: 0 = none (initial circle), 1-10 = these.
 */

// Palette
const C = {
  _: 'transparent',
  // skin tones
  s1: '#F8D9B0', s2: '#E0AC69', s3: '#C68642', s4: '#8D5524', s5: '#FFE0BD',
  // hair / features
  h1: '#2B2B2B', h2: '#6B4226', h3: '#C9A227', h4: '#9B9B9B', h5: '#7B3F00',
  h6: '#1A1A2E',
  // accents (glasses, clothes)
  k:  '#222222', w: '#FFFFFF', r: '#E8623D', b: '#3D7BE8', g: '#3DA35D',
  p: '#9B5DE5',
};

// Each char in an avatar row maps to a palette key.
const LEGEND: Record<string, keyof typeof C> = {
  '.': '_',
  'A': 's1', 'B': 's2', 'C': 's3', 'D': 's4', 'E': 's5',
  '1': 'h1', '2': 'h2', '3': 'h3', '4': 'h4', '5': 'h5', '6': 'h6',
  'k': 'k', 'w': 'w', 'r': 'r', 'b': 'b', 'g': 'g', 'p': 'p',
};

// 10 avatars — 11x11 each. Hair on top, face below, a collar/shoulders row.
const PIXEL_DATA: string[][] = [
  // 1 — dark short hair, blue collar
  ['...........','...11111...','..1111111..','.11AAAAA11.','.1AAAAAAA1.','.1AkAAkAA1.','.1AAAAAAA1.','.1AArrrAA1.','..1AAAAA1..','...bbbbb...','..b.bbb.b..'],
  // 2 — long brown hair, green collar
  ['..2222222..','.222222222.','.22BBBBB22.','.2BBBBBBB2.','.2BkBBkBB2.','.2BBBBBBB2.','.2BBrrBBB2.','.22BBBBB22.','.2.BBBBB.2.','...ggggg...','..g.ggg.g..'],
  // 3 — blonde, glasses, white collar
  ['...........','...33333...','..3333333..','.33EEEEE33.','.3EkEEEkE3.','.3EEEEEEE3.','.3EEEEEEE3.','.3EErrEEEE.','..3EEEEE3..','...wwwww...','..w.www.w..'],
  // 4 — dark skin, black hair, purple collar
  ['...........','...11111...','..1111111..','.11DDDDD11.','.1DDDDDDD1.','.1DkDDkDD1.','.1DDDDDDD1.','.1DDrrrDD1.','..1DDDDD1..','...ppppp...','..p.ppp.p..'],
  // 5 — grey hair (senior), glasses, blue collar
  ['...........','...44444...','..4444444..','.44CCCCC44.','.4CkCCCkC4.','.4CCCCCCC4.','.4CCCCCCC4.','.4CCrrrCC4.','..4CCCCC4..','...bbbbb...','..b.bbb.b..'],
  // 6 — auburn long hair, white collar
  ['..5555555..','.555555555.','.55AAAAA55.','.5AAAAAAA5.','.5AkAAAkA5.','.5AAAAAAA5.','.5AArrAAA5.','.55AAAAA55.','.5.AAAAA.5.','...wwwww...','..w.www.w..'],
  // 7 — dark hair bun, green collar
  ['....111....','...11111...','..1111111..','.11BBBBB11.','.1BBBBBBB1.','.1BkBBkBB1.','.1BBBBBBB1.','.1BBBrBBB1.','..1BBBBB1..','...ggggg...','..g.ggg.g..'],
  // 8 — bald/short, dark skin, red collar
  ['...........','...........','..1111111..','.1DDDDDDD1.','.DDDDDDDDD.','.DDkDDDkDD.','.DDDDDDDDD.','.DDDrrrDDD.','..DDDDDDD..','...rrrrr...','..r.rrr.r..'],
  // 9 — blonde short, glasses, purple collar
  ['...........','...33333...','..3333333..','.33EEEEE33.','.3EEEEEEE3.','.3kEkEkEk3.','.3EEEEEEE3.','.3EErrrEE3.','..3EEEEE3..','...ppppp...','..p.ppp.p..'],
  // 10 — brown long hair, blue collar
  ['..2222222..','.222222222.','.22CCCCC22.','.2CCCCCCC2.','.2CkCCCkC2.','.2CCCCCCC2.','.2CCrrCCC2.','.22CCCCC22.','.2.CCCCC.2.','...bbbbb...','..b.bbb.b..'],
];

export const PIXEL_AVATAR_COUNT = PIXEL_DATA.length;

export function PixelAvatar({
  choice,
  size = 40,
  className = '',
}: {
  choice: number;          // 1-10; anything else renders nothing
  size?: number;
  className?: string;
}) {
  const grid = PIXEL_DATA[choice - 1];
  if (!grid) return null;

  const n = grid.length;          // 11
  const cell = 100 / n;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className={className}
      shapeRendering="crispEdges"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* rounded background */}
      <rect width="100" height="100" rx="14" fill="#F3F0FF" />
      {grid.map((rowStr, y) =>
        rowStr.split('').map((ch, x) => {
          const color = C[LEGEND[ch]];
          if (!color || color === 'transparent') return null;
          return (
            <rect
              key={`${x}-${y}`}
              x={x * cell}
              y={y * cell}
              width={cell + 0.5}
              height={cell + 0.5}
              fill={color}
            />
          );
        })
      )}
    </svg>
  );
}
