'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { listMyManuscripts, getMe, type Manuscript } from '@/lib/api';

const STATUS_STYLE: Record<string, string> = {
  submitted:           'bg-gray-100 text-gray-600',
  under_review:        'bg-orange-50 text-orange-600',
  revisions_requested: 'bg-yellow-50 text-yellow-700',
  accepted:            'bg-blue-50 text-blue-600',
  published:           'bg-green-50 text-green-600',
  rejected:            'bg-red-50 text-red-600',
  withdrawn:           'bg-gray-100 text-gray-500',
};

export default function MySubmissionsPage() {
  const [items, setItems] = useState<Manuscript[]>([]);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMe().then(() => setAuthed(true)).catch(() => setAuthed(false));
  }, []);

  useEffect(() => {
    if (authed !== true) { setLoading(false); return; }
    listMyManuscripts()
      .then(d => setItems(d.results))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [authed]);

  if (authed === false) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center">
        <h1 className="text-lg font-bold text-gray-900 mb-1">My Submissions</h1>
        <p className="text-sm text-gray-500 mb-5">Sign in to track your manuscript submissions.</p>
        <Link href="/login" className="btn-primary">Sign in</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/journal" className="text-gray-400 hover:text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
            </svg>
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">My Submissions</h1>
            <p className="text-xs text-gray-500">{items.length} manuscript{items.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <Link href="/journal/submit" className="btn-primary text-sm">+ New submission</Link>
      </div>

      {loading && <div className="text-sm text-gray-400 py-8 text-center">Loading…</div>}

      {!loading && items.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
          <p className="text-sm font-medium text-gray-600">No submissions yet</p>
          <p className="text-xs text-gray-400 mt-1">Submit a manuscript to the Journal to see it here.</p>
          <Link href="/journal/submit" className="btn-primary text-sm mt-4 inline-flex">
            Submit your first manuscript
          </Link>
        </div>
      )}

      <div className="space-y-2">
        {items.map(m => (
          <Link key={m.id} href={`/journal/${m.slug}`}
            className="block rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-gray-900 truncate">{m.title}</h2>
                <p className="text-xs text-gray-500 mt-0.5 truncate">{m.authors_text}</p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${STATUS_STYLE[m.status] || STATUS_STYLE.submitted}`}>
                {m.status_display}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
              <span>Submitted {new Date(m.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              {(m.doi_international || m.doi_china) ? (
                <span className="text-green-600">DOI assigned</span>
              ) : (
                <span>DOI pending</span>
              )}
              <span className="ml-auto text-orange-500">View →</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
