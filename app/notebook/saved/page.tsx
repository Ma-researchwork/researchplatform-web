'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listBookmarks, getMe, type Bookmark } from '@/lib/api';
import { PaperCard } from '@/components/PaperCard';

export default function SavedPapersPage() {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMe().then(() => setAuthed(true)).catch(() => setAuthed(false));
  }, []);

  useEffect(() => {
    if (authed !== true) { setLoading(false); return; }
    listBookmarks()
      .then(d => setBookmarks(d.results))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [authed]);

  if (authed === false) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center">
        <h1 className="text-lg font-bold text-gray-900 mb-1">Saved Papers</h1>
        <p className="text-sm text-gray-500 mb-5">Sign in to save papers and find them here.</p>
        <Link href="/login" className="btn-primary">Sign in</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/notebook" className="text-gray-400 hover:text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
          </svg>
        </Link>
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Saved Papers</h1>
            <p className="text-xs text-gray-500">{bookmarks.length} saved</p>
          </div>
        </div>
      </div>

      {loading && <div className="text-sm text-gray-400 py-8 text-center">Loading…</div>}

      {!loading && bookmarks.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
          <div className="flex justify-center text-gray-300 mb-3">
            <svg className="w-9 h-9" fill="currentColor" viewBox="0 0 24 24">
              <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
            </svg>
          </div>
          <p className="text-sm font-medium text-gray-600">No saved papers yet</p>
          <p className="text-xs text-gray-400 mt-1">
            Tap the bookmark icon on any paper to save it here.
          </p>
          <Link href="/" className="btn-primary text-sm mt-4 inline-flex">Browse papers</Link>
        </div>
      )}

      <div className="-mx-4">
        {bookmarks.map(b => (
          <PaperCard key={b.id} paper={b.paper} initialSaved={true} />
        ))}
      </div>
    </div>
  );
}
