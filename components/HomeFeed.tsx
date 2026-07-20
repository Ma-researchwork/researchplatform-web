'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { listPapers, getBookmarkIds, type Paper } from '@/lib/api';
import { PaperCard } from '@/components/PaperCard';
import { Icon } from '@/components/Icon';
import { AIPlansPanel } from '@/components/AIPlansPanel';

const TABS = [
  { key: '-hot_score', label: 'Popular' },
  { key: '-created_at', label: 'New' },
  { key: '-score',     label: 'Top' },
];

export function HomeFeed() {
  const searchParams = useSearchParams();
  const activeHub = searchParams.get('hub') || '';

  const [papers, setPapers]         = useState<Paper[]>([]);
  const [savedIds, setSavedIds]     = useState<Set<number>>(new Set());
  const [ordering, setOrdering]     = useState('-hot_score');
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch]         = useState('');
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState<string | null>(null);
  const [total, setTotal]           = useState(0);

  useEffect(() => {
    setLoading(true);
    setError(null);
    listPapers({ ordering, hub: activeHub || undefined, search: search || undefined })
      .then(d => { setPapers(d.results); setTotal(d.count); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [ordering, activeHub, search]);

  // Saved-paper state — fetched once; quietly ignored if not signed in.
  useEffect(() => {
    getBookmarkIds().then(ids => setSavedIds(new Set(ids))).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  return (
    <div className="flex min-h-screen">
      {/* Center feed */}
      <div className="flex-1 min-w-0 border-r border-gray-100">
        {/* Tabs + inline search */}
        <div className="border-b border-gray-100 sticky top-14 bg-white z-10">
          <div className="flex items-center px-4">
            {TABS.map(t => (
              <button key={t.key} onClick={() => setOrdering(t.key)}
                className={`tab-btn ${ordering === t.key ? 'active' : 'inactive'}`}>
                {t.label}
              </button>
            ))}
            <div className="ml-auto py-2">
              <div className="relative">
                <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
                </svg>
                <input
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  placeholder="Search papers…"
                  className="pl-8 pr-3 py-1.5 text-xs bg-gray-100 rounded-full border border-transparent focus:outline-none focus:bg-white focus:border-gray-300 w-44 transition-all focus:w-56"
                />
              </div>
            </div>
          </div>
          {(activeHub || search) && (
            <div className="px-4 py-1.5 bg-orange-50 border-t border-orange-100 text-xs text-orange-700 flex items-center gap-2">
              {activeHub && <span>Hub: <strong className="capitalize">{activeHub.replace(/-/g, ' ')}</strong></span>}
              {search && <span>{activeHub ? '·' : ''} Search: <strong>"{search}"</strong></span>}
              <span className="text-orange-400">· {total} result{total !== 1 ? 's' : ''}</span>
              <Link href="/" className="ml-auto text-orange-500 hover:underline">Clear ×</Link>
            </div>
          )}
        </div>

        {/* Feed */}
        {loading && (
          <div className="flex items-center justify-center py-16 gap-2 text-sm text-gray-400">
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Loading…
          </div>
        )}
        {error && (
          <div className="m-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            Can't reach the Django API — is it running on port 8000?
            <div className="font-mono text-xs mt-1 opacity-70">{error}</div>
          </div>
        )}
        {!loading && !error && papers.length === 0 && (
          <div className="py-16 text-center">
            <div className="flex justify-center text-gray-300 mb-3">
              <Icon name="file" className="w-10 h-10" />
            </div>
            <p className="text-gray-500 text-sm">No papers found.</p>
            <p className="text-xs text-gray-400 mt-1">
              <Link href="/submit" className="text-orange-500 hover:underline">Submit one</Link>
              {' '}or run{' '}
              <code className="bg-gray-100 px-1 rounded">ingest_preprints</code>
              {' '}to pull from arXiv/bioRxiv.
            </p>
          </div>
        )}
        {papers.map(p => <PaperCard key={p.id} paper={p} initialSaved={savedIds.has(p.id)} />)}
      </div>

      {/* Right panel */}
      <aside className="hidden xl:block w-72 shrink-0 p-4 space-y-4">
        <div className="rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-4 text-white">
            <h3 className="font-semibold text-sm mb-1">Open Science Platform</h3>
            <p className="text-xs text-orange-100 leading-relaxed">
              Publish preprints, earn points through peer review, build your reputation.
            </p>
          </div>
          <div className="p-3 space-y-2">
            <Link href="/submit" className="btn-primary w-full justify-center text-xs py-2">
              + Publish a paper
            </Link>
            <Link href="/login" className="btn-secondary w-full justify-center text-xs py-2">
              Sign in
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 p-4">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Live Sources</h3>
          <div className="space-y-2.5">
            {[
              { name: 'arXiv',   color: 'bg-red-100 text-red-600',   desc: 'Math, Physics, CS, Q-Bio' },
              { name: 'bioRxiv', color: 'bg-blue-100 text-blue-600', desc: 'Life sciences preprints' },
              { name: 'medRxiv', color: 'bg-green-100 text-green-600',desc: 'Health sciences preprints' },
            ].map(s => (
              <div key={s.name} className="flex items-center gap-2.5">
                <span className={`px-1.5 py-0.5 rounded text-xs font-semibold ${s.color}`}>{s.name}</span>
                <span className="text-xs text-gray-400">{s.desc}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 p-4">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">How to earn points</h3>
          <div className="space-y-2.5 text-xs text-gray-500">
            {[
              { icon: 'review', text: 'Write a peer review' },
              { icon: 'upvote', text: 'Get your posts upvoted' },
              { icon: 'chat',   text: 'Join discussions' },
              { icon: 'bounty', text: 'Complete bounties' },
            ].map(item => (
              <div key={item.text} className="flex items-center gap-2">
                <span className="text-orange-500"><Icon name={item.icon} className="w-4 h-4" /></span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
          <Link href="/points" className="block mt-3 text-xs text-orange-500 hover:underline">
            View my points →
          </Link>
        </div>

        {/* AI models & pricing */}
        <AIPlansPanel />
      </aside>
    </div>
  );
}
