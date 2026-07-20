'use client';

import { useEffect, useState } from 'react';

/**
 * Full-screen splash shown EVERY time the Journal page opens.
 *
 * Plays for ~3 seconds, then fades out. A close (X) button lets the user
 * skip it immediately. This plays on every visit by product decision —
 * to change frequency, gate setVisible(true) on a sessionStorage flag.
 */

const DURATION = 3000;  // ms the splash stays up

export function JournalSplash() {
  const [visible, setVisible] = useState(true);   // every mount = every Journal open
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setLeaving(true), DURATION - 500);
    const doneTimer = setTimeout(() => setVisible(false), DURATION);
    return () => { clearTimeout(fadeTimer); clearTimeout(doneTimer); };
  }, []);

  const skip = () => {
    setLeaving(true);
    setTimeout(() => setVisible(false), 300);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center
                  bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600
                  transition-opacity duration-500 ${leaving ? 'opacity-0' : 'opacity-100'}`}
    >
      {/* Close / skip button */}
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

      <div className="text-center px-6">
        {/* Animated book icon */}
        <div className="splash-icon mx-auto mb-6 w-20 h-20 rounded-2xl bg-white/15 backdrop-blur
                        flex items-center justify-center">
          <svg className="w-11 h-11 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
          </svg>
        </div>

        <h1 className="splash-title text-4xl font-bold text-white mb-2">
          The Journal
        </h1>
        <p className="splash-sub text-orange-100 text-sm">
          Where fast publishing meets open science
        </p>

        {/* Progress bar */}
        <div className="splash-bar mx-auto mt-8 h-1 w-48 rounded-full bg-white/20 overflow-hidden">
          <div className="h-full bg-white rounded-full splash-bar-fill" />
        </div>

        {/* Skip hint */}
        <button onClick={skip}
          className="splash-sub mt-4 text-xs text-orange-100/70 hover:text-white transition-colors">
          Skip →
        </button>
      </div>

      <style jsx>{`
        @keyframes splashIconIn {
          0%   { opacity: 0; transform: scale(0.6) translateY(20px); }
          60%  { opacity: 1; transform: scale(1.05) translateY(0); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes splashTextIn {
          from { opacity: 0; transform: translateY(14px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes splashBarFill {
          from { width: 0%; }
          to   { width: 100%; }
        }
        .splash-icon {
          animation: splashIconIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .splash-title {
          animation: splashTextIn 0.7s ease 0.3s both;
        }
        .splash-sub {
          animation: splashTextIn 0.7s ease 0.5s both;
        }
        .splash-bar {
          animation: splashTextIn 0.6s ease 0.7s both;
        }
        .splash-bar-fill {
          animation: splashBarFill ${DURATION - 600}ms ease 0.7s both;
        }
      `}</style>
    </div>
  );
}
