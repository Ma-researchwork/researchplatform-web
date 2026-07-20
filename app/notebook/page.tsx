'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { listDocuments, createDocument, getMe, type Document } from '@/lib/api';

const KIND_LABEL: Record<string, string> = {
  note: 'Lab note', draft: 'Draft', prereg: 'Preregistration', protocol: 'Protocol',
};
const VIS_BADGE: Record<string, string> = {
  private: 'badge badge-gray', unlisted: 'badge badge-blue', public: 'badge badge-green',
};

export default function NotebookPage() {
  const [docs, setDocs] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [creating, setCreating] = useState(false);
  const router = useRouter();

  useEffect(() => {
    getMe().then(() => setAuthed(true)).catch(() => setAuthed(false));
  }, []);

  useEffect(() => {
    if (authed !== true) { setLoading(false); return; }
    listDocuments()
      .then(d => setDocs(d.results))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [authed]);

  const newDoc = async () => {
    setCreating(true);
    try {
      const doc = await createDocument({ title: 'Untitled', body: '', kind: 'note' });
      router.push(`/notebook/${doc.slug}`);
    } catch (e: any) {
      alert(e.message);
      setCreating(false);
    }
  };

  if (authed === false) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center">
        <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-400 flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
          </svg>
        </div>
        <h1 className="text-lg font-bold text-gray-900 mb-1">Your Notebook</h1>
        <p className="text-sm text-gray-500 mb-5">Sign in to write lab notes, drafts, and preregistrations.</p>
        <Link href="/login" className="btn-primary">Sign in</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Notebook</h1>
            <p className="text-xs text-gray-500">{docs.length} document{docs.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <button onClick={newDoc} disabled={creating} className="btn-primary text-sm">
          {creating ? 'Creating…' : '+ New document'}
        </button>
      </div>

      {/* Saved papers shortcut */}
      <Link href="/notebook/saved"
        className="flex items-center gap-3 rounded-xl border border-gray-200 hover:border-orange-300 hover:shadow-sm transition-all p-4 mb-4">
        <div className="w-9 h-9 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-gray-900">Saved Papers</div>
          <div className="text-xs text-gray-400">Papers you've bookmarked from the feed</div>
        </div>
        <span className="text-orange-500 text-sm">View →</span>
      </Link>

      {/* Dashboard shortcut */}
      <Link href="/notebook/dashboard"
        className="flex items-center gap-3 rounded-xl border border-gray-200 hover:border-orange-300 hover:shadow-sm transition-all p-4 mb-4">
        <div className="w-9 h-9 rounded-lg bg-gray-900 text-green-400 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-gray-900">Research Terminal</div>
          <div className="text-xs text-gray-400">Live GitHub · HuggingFace · platform stats dashboard</div>
        </div>
        <span className="text-orange-500 text-sm">Open →</span>
      </Link>

      {/* List */}
      {loading && <div className="text-sm text-gray-400 py-8 text-center">Loading…</div>}
      {!loading && docs.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-gray-200 p-12 text-center">
          <p className="text-sm font-medium text-gray-600">No documents yet</p>
          <p className="text-xs text-gray-400 mt-1">Create your first lab note, draft, or preregistration.</p>
          <button onClick={newDoc} className="btn-primary text-sm mt-4">+ New document</button>
        </div>
      )}
      <div className="space-y-2">
        {docs.map(doc => (
          <Link key={doc.id} href={`/notebook/${doc.slug}`}
            className="block rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-sm font-semibold text-gray-900 truncate">{doc.title}</h2>
                {doc.excerpt && (
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{doc.excerpt}</p>
                )}
              </div>
              <span className={VIS_BADGE[doc.visibility]}>{doc.visibility}</span>
            </div>
            <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
              <span className="badge badge-gray">{KIND_LABEL[doc.kind]}</span>
              <span>{doc.word_count} words</span>
              <span className="ml-auto">
                Edited {new Date(doc.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
