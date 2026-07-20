'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getBalance, getPointsHistory } from '@/lib/api';
import { Icon } from '@/components/Icon';

const REASON_META: Record<string, { icon: any; label: string }> = {
  upvote_received: { icon: 'upvote',   label: 'Upvote received' },
  bounty_earned:   { icon: 'bounty',   label: 'Bounty earned' },
  bounty_funded:   { icon: 'send',     label: 'Bounty funded' },
  tip_received:    { icon: 'gift',     label: 'Tip received' },
  tip_sent:        { icon: 'send',     label: 'Tip sent' },
  claim:           { icon: 'bank',     label: 'Claimed to wallet' },
  adjustment:      { icon: 'tools',    label: 'Admin adjustment' },
  reversal:        { icon: 'reversal', label: 'Reversal' },
};

export default function PointsPage() {
  const [balance, setBalance] = useState<number | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getBalance(), getPointsHistory()])
      .then(([b, h]) => { setBalance(b.balance); setHistory(h.results); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/" className="text-gray-400 hover:text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
          </svg>
        </Link>
        <h1 className="text-xl font-bold text-gray-900">My Points</h1>
      </div>

      {/* Balance card */}
      <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 mb-8">
        <div className="text-sm font-medium text-orange-100 mb-1">Available balance</div>
        {loading ? (
          <div className="text-4xl font-bold animate-pulse">…</div>
        ) : (
          <div className="text-4xl font-bold">{balance?.toLocaleString() ?? '—'}</div>
        )}
        <div className="text-sm text-orange-100 mt-1">platform points</div>
        <div className="mt-4 pt-4 border-t border-orange-400">
          <p className="text-xs text-orange-100">
            Phase 2: claim your points as tokens on Base chain.
          </p>
          <button
            className="mt-2 px-4 py-1.5 rounded-lg bg-white text-orange-600 text-xs font-semibold hover:bg-orange-50 transition-colors"
            onClick={() => alert('Token claim coming in Phase 2 — Base chain integration.')}>
            Claim tokens (soon)
          </button>
        </div>
      </div>

      {/* How to earn */}
      <div className="rounded-xl border border-gray-200 p-5 mb-8">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">How to earn more</h2>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: 'review', title: 'Write a peer review', desc: 'Earn when your review is upvoted' },
            { icon: 'upvote', title: 'Get upvoted', desc: 'Earn 1 point per upvote on your content' },
            { icon: 'bounty', title: 'Complete bounties', desc: 'Earn bounty rewards when completed' },
            { icon: 'chat',   title: 'Start discussions', desc: 'Quality comments get upvoted' },
          ].map(item => (
            <div key={item.title} className="p-3 rounded-lg bg-gray-50 border border-gray-100">
              <div className="text-orange-500 mb-1.5">
                <Icon name={item.icon} className="w-5 h-5" />
              </div>
              <div className="text-xs font-medium text-gray-700">{item.title}</div>
              <div className="text-xs text-gray-400 mt-0.5">{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* History */}
      <div>
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Transaction history</h2>
        {loading && <div className="text-sm text-gray-400 py-4">Loading…</div>}
        {!loading && history.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <div className="flex justify-center mb-2">
              <Icon name="chart" className="w-8 h-8" />
            </div>
            <p className="text-sm">No transactions yet.</p>
            <p className="text-xs mt-1">Start contributing to earn your first points.</p>
          </div>
        )}
        <div className="space-y-1">
          {history.map((entry: any) => {
            const meta = REASON_META[entry.reason] || { icon: 'file', label: entry.reason };
            return (
              <div key={entry.id} className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${entry.delta > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                  <Icon name={meta.icon} className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-gray-700">{meta.label}</div>
                  <div className="text-xs text-gray-400">
                    {new Date(entry.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <span className={`text-sm font-bold tabular-nums ${entry.delta > 0 ? 'text-green-600' : 'text-red-500'}`}>
                  {entry.delta > 0 ? '+' : ''}{entry.delta}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
