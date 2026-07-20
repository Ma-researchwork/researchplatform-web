'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createPaper, listHubs, type Hub } from '@/lib/api';

export default function SubmitPage() {
  const [hubs, setHubs] = useState<Hub[]>([]);
  const [title, setTitle] = useState('');
  const [abstract, setAbstract] = useState('');
  const [authors, setAuthors] = useState('');
  const [doi, setDoi] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [kind, setKind] = useState<'preprint' | 'published' | 'post' | 'replication'>('post');
  const [selectedHubs, setSelectedHubs] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => { listHubs().then(d => setHubs(d.results)); }, []);

  const toggleHub = (id: number) =>
    setSelectedHubs(prev => prev.includes(id) ? prev.filter(h => h !== id) : [...prev, id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHubs.length) { setError('Select at least one hub.'); return; }
    setError(null);
    setSubmitting(true);
    try {
      const paper = await createPaper({ title, abstract, kind, hubs: selectedHubs, authors_text: authors, doi, external_url: externalUrl });
      router.push(`/papers/${paper.slug}`);
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  const KIND_OPTIONS = ['post', 'preprint', 'published', 'replication'] as const;

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="text-xl font-bold text-gray-900 mb-1">Publish to ResearchPlatform</h1>
      <p className="text-sm text-gray-500 mb-8">Share a paper, preprint, discussion, or replication attempt.</p>

      <form onSubmit={submit} className="space-y-6">
        {/* Type */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-2">Type</label>
          <div className="flex gap-2 flex-wrap">
            {KIND_OPTIONS.map(k => (
              <button
                key={k} type="button" onClick={() => setKind(k)}
                className={`px-3 py-1.5 rounded text-xs font-medium capitalize border transition-colors ${
                  kind === k
                    ? 'bg-rh-orange text-white border-rh-orange'
                    : 'border-gray-300 text-gray-600 hover:border-rh-orange hover:text-rh-orange'
                }`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Title *</label>
          <input
            type="text" value={title} onChange={e => setTitle(e.target.value)} required
            placeholder="Enter paper title…"
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-rh-orange"
          />
        </div>

        {/* Abstract */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Abstract</label>
          <textarea
            value={abstract} onChange={e => setAbstract(e.target.value)} rows={4}
            placeholder="Paste the abstract…"
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-rh-orange resize-none"
          />
        </div>

        {/* Authors + DOI */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Authors</label>
            <input
              type="text" value={authors} onChange={e => setAuthors(e.target.value)}
              placeholder="J. Smith, A. Lee…"
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-rh-orange"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">DOI</label>
            <input
              type="text" value={doi} onChange={e => setDoi(e.target.value)}
              placeholder="10.xxxx/xxxxx"
              className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-rh-orange"
            />
          </div>
        </div>

        {/* URL */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">External URL</label>
          <input
            type="url" value={externalUrl} onChange={e => setExternalUrl(e.target.value)}
            placeholder="https://arxiv.org/abs/…"
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-rh-orange"
          />
        </div>

        {/* Hubs */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-2">Hubs *</label>
          <div className="flex flex-wrap gap-1.5">
            {hubs.map(h => (
              <button
                key={h.id} type="button" onClick={() => toggleHub(h.id)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                  selectedHubs.includes(h.id)
                    ? 'bg-rh-orange text-white border-rh-orange'
                    : 'border-gray-300 text-gray-600 hover:border-rh-orange hover:text-rh-orange'
                }`}
              >
                {h.name}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">{error}</div>
        )}

        <button type="submit" disabled={submitting} className="btn-primary py-2 px-6 disabled:opacity-50">
          {submitting ? 'Publishing…' : 'Publish paper'}
        </button>
      </form>
    </div>
  );
}
