'use client';

import { useEffect, useState } from 'react';
import { getActivity, type ActivityData } from '@/lib/api';

/**
 * ActivityMap — a 2D world map showing REAL platform activity by country.
 *
 * Data comes from /api/dashboard/activity/ — events the backend logged
 * (signups, comments, votes...), each tagged with a country code derived
 * from IP at event time. The IP itself is never stored; only the country.
 *
 * The map is honest: it shows exactly what has really happened. With little
 * activity it will look sparse — that is correct, not a bug.
 */

// Approximate lat/lng centroids for plotting country dots.
const COUNTRY_POS: Record<string, [number, number]> = {
  US: [39, -98],  CN: [35, 104],  GB: [54, -2],   DE: [51, 10],
  JP: [36, 138],  CA: [56, -106], FR: [46, 2],    IN: [21, 78],
  BR: [-14, -51], AU: [-25, 133], KR: [36, 128],  NL: [52, 5],
  SE: [60, 18],   CH: [47, 8],    SG: [1, 103],   IT: [42, 12],
  ES: [40, -4],   RU: [61, 105],  MX: [23, -102], ZA: [-30, 24],
  PL: [52, 19],   IL: [31, 35],   AE: [24, 54],   ID: [-5, 120],
};

const COUNTRY_NAME: Record<string, string> = {
  US: 'United States', CN: 'China', GB: 'United Kingdom', DE: 'Germany',
  JP: 'Japan', CA: 'Canada', FR: 'France', IN: 'India', BR: 'Brazil',
  AU: 'Australia', KR: 'South Korea', NL: 'Netherlands', SE: 'Sweden',
  CH: 'Switzerland', SG: 'Singapore', IT: 'Italy', ES: 'Spain',
  RU: 'Russia', MX: 'Mexico', ZA: 'South Africa', PL: 'Poland',
  IL: 'Israel', AE: 'UAE', ID: 'Indonesia',
};

// Equirectangular projection into a 360x180 viewBox.
function project(lat: number, lng: number): [number, number] {
  return [(lng + 180) / 360 * 360, (90 - lat) / 180 * 180];
}

export function ActivityMap() {
  const [data, setData] = useState<ActivityData | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    getActivity().then(setData).catch(() => setData(null));
    const t = setInterval(() => {
      getActivity().then(setData).catch(() => {});
    }, 30000);
    return () => clearInterval(t);
  }, []);

  const maxCount = data
    ? Math.max(1, ...data.by_country.map(c => c.count))
    : 1;

  return (
    <div className="bg-[#161b22] border border-gray-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold tracking-widest text-green-400">
          ◆ GLOBAL ACTIVITY MAP
        </span>
        <span className="text-2xs text-gray-500">
          {data ? `${data.total} events logged` : 'loading…'}
        </span>
      </div>

      {/* Map */}
      <div className="relative rounded-lg overflow-hidden bg-[#0d1117]">
        <svg viewBox="0 0 360 180" className="w-full">
          {/* faint grid */}
          {[0, 45, 90, 135, 180].map(y => (
            <line key={y} x1="0" y1={y} x2="360" y2={y}
              stroke="#1f2630" strokeWidth="0.5" />
          ))}
          {[0, 90, 180, 270, 360].map(x => (
            <line key={x} x1={x} y1="0" x2={x} y2="180"
              stroke="#1f2630" strokeWidth="0.5" />
          ))}

          {/* country activity dots */}
          {data?.by_country.map(c => {
            const pos = COUNTRY_POS[c.country];
            if (!pos) return null;
            const [cx, cy] = project(pos[0], pos[1]);
            const r = 1.5 + (c.count / maxCount) * 6;
            return (
              <g key={c.country}
                 onMouseEnter={() => setHover(c.country)}
                 onMouseLeave={() => setHover(null)}>
                <circle cx={cx} cy={cy} r={r + 3}
                  fill="#FF6D00" opacity="0.15" />
                <circle cx={cx} cy={cy} r={r}
                  fill="#FF6D00" opacity="0.85" className="cursor-pointer">
                  <animate attributeName="opacity"
                    values="0.85;0.4;0.85" dur="2.5s" repeatCount="indefinite" />
                </circle>
              </g>
            );
          })}
        </svg>

        {/* hover tooltip */}
        {hover && data && (
          <div className="absolute top-2 left-2 bg-gray-900 border border-gray-700
                          rounded px-2 py-1 text-2xs text-white">
            {COUNTRY_NAME[hover] || hover}:{' '}
            {data.by_country.find(c => c.country === hover)?.count} events
          </div>
        )}
      </div>

      {/* Empty / sparse honest state */}
      {data && data.by_country.length === 0 && (
        <p className="text-2xs text-gray-500 text-center mt-3">
          No activity recorded yet. As researchers around the world use the
          platform, their countries light up here — country-level and
          anonymous.
        </p>
      )}

      {/* Recent feed */}
      {data && data.recent.length > 0 && (
        <div className="mt-3 space-y-1 max-h-40 overflow-y-auto">
          {data.recent.slice(0, 12).map((e, i) => (
            <div key={i} className="flex items-center gap-2 text-2xs">
              <span className="text-gray-600 tabular-nums">
                {new Date(e.created_at).toLocaleTimeString()}
              </span>
              <span className="text-gray-300">
                {COUNTRY_NAME[e.country] || e.country || 'Unknown'}
              </span>
              <span className="text-gray-500">{e.kind_display}</span>
            </div>
          ))}
        </div>
      )}

      <p className="text-2xs text-gray-600 mt-3">
        Real events, country-level only. No IP addresses are stored; no
        individual is identified.
      </p>
    </div>
  );
}
