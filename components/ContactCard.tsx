'use client';

import { useState } from 'react';

/**
 * "Connect with us" card — RedNote (小红书) and WeChat 公众号.
 *
 * Each button opens a QR-code popup. The QR images are expected at:
 *   /public/qr-rednote.png   (RedNote)
 *   /public/qr-wechat.png    (WeChat 公众号)
 *
 * Until those files exist, a "QR coming soon" placeholder is shown — so
 * nothing looks broken before the real images are dropped in.
 */

interface Channel {
  key: string;
  label: string;
  handle: string;
  qr: string;          // path under /public
  accent: string;      // tailwind text colour
  ring: string;        // tailwind border colour on hover
  badge: string;       // short letter/mark
  badgeBg: string;
}

const CHANNELS: Channel[] = [
  {
    key: 'rednote',
    label: 'RedNote · 小红书',
    handle: '@ResearchPlatform',
    qr: '/qr-rednote.png',
    accent: 'text-rose-600',
    ring: 'hover:border-rose-300',
    badge: '小红书',
    badgeBg: 'bg-rose-50 text-rose-600',
  },
  {
    key: 'wechat',
    label: 'WeChat · 公众号',
    handle: 'ResearchPlatform',
    qr: '/qr-wechat.png',
    accent: 'text-green-600',
    ring: 'hover:border-green-300',
    badge: '微信',
    badgeBg: 'bg-green-50 text-green-600',
  },
];

export function ContactCard() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {CHANNELS.map(c => (
        <button
          key={c.key}
          onClick={() => setOpen(c.key)}
          className={`flex items-center gap-3 p-4 rounded-xl border border-gray-200 ${c.ring}
                      hover:shadow-sm transition-all text-left`}
        >
          <span className={`shrink-0 w-10 h-10 rounded-lg ${c.badgeBg}
                            flex items-center justify-center text-xs font-bold`}>
            {c.badge}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-gray-900">{c.label}</span>
            <span className={`block text-xs ${c.accent}`}>{c.handle}</span>
          </span>
          <span className="ml-auto text-gray-300 text-xs">QR →</span>
        </button>
      ))}

      {/* QR popup */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setOpen(null)}
        >
          <div
            className="bg-white rounded-2xl p-6 max-w-xs w-full text-center"
            onClick={e => e.stopPropagation()}
          >
            {(() => {
              const c = CHANNELS.find(x => x.key === open)!;
              return (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-semibold text-gray-900">{c.label}</span>
                    <button onClick={() => setOpen(null)}
                      className="text-gray-400 hover:text-gray-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  {/* QR image — with graceful fallback if the file is missing */}
                  <QrImage src={c.qr} alt={`${c.label} QR code`} />

                  <p className={`text-xs font-medium mt-3 ${c.accent}`}>{c.handle}</p>
                  <p className="text-2xs text-gray-400 mt-1">
                    Scan with {c.key === 'wechat' ? 'WeChat' : 'RedNote'} to follow us.
                  </p>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}

/** QR image that falls back to a placeholder if the file isn't there yet. */
function QrImage({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="aspect-square w-full rounded-xl border-2 border-dashed border-gray-200
                      flex flex-col items-center justify-center text-gray-400">
        <svg className="w-10 h-10 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
        </svg>
        <span className="text-xs">QR code coming soon</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className="aspect-square w-full rounded-xl object-contain border border-gray-100"
    />
  );
}
