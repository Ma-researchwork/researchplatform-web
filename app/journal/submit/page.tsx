'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { submitManuscript, listHubs, getMe, type Hub } from '@/lib/api';

export default function SubmitManuscriptPage() {
  const router = useRouter();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [hubs, setHubs] = useState<Hub[]>([]);

  const [title, setTitle]             = useState('');
  const [abstract, setAbstract]       = useState('');
  const [authorsText, setAuthorsText] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [funding, setFunding]         = useState('');
  const [hubId, setHubId]             = useState<number | ''>('');
  const [pdfFile, setPdfFile]         = useState<File | null>(null);
  const [original, setOriginal]       = useState(false);
  const [noConflict, setNoConflict]   = useState(false);

  const [error, setError]   = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getMe().then(() => setAuthed(true)).catch(() => setAuthed(false));
    listHubs().then(d => setHubs(d.results)).catch(() => {});
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!original || !noConflict) {
      setError('You must complete both declarations before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      const m = await submitManuscript({
        title, abstract, authors_text: authorsText,
        cover_letter: coverLetter, funding_statement: funding,
        manuscript_file: pdfFile,
        declared_original: original, declared_no_conflict: noConflict,
        hub_ids: hubId ? [hubId as number] : [],
      });
      router.push('/journal/submissions');
    } catch (e: any) {
      setError(e.message);
      setSubmitting(false);
    }
  };

  if (authed === false) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center">
        <h1 className="text-lg font-bold text-gray-900 mb-1">Submit a Manuscript</h1>
        <p className="text-sm text-gray-500 mb-5">Sign in to submit your work to the Journal.</p>
        <Link href="/login" className="btn-primary">Sign in</Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <div className="flex items-center gap-3 mb-2">
        <Link href="/journal" className="text-gray-400 hover:text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
          </svg>
        </Link>
        <h1 className="text-xl font-bold text-gray-900">Submit Your Manuscript</h1>
      </div>
      <p className="text-sm text-gray-500 mb-6">
        Your manuscript will enter editorial review. You can track its status from
        your submissions page.
      </p>

      <form onSubmit={submit} className="space-y-5">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Title *</label>
          <input value={title} onChange={e => setTitle(e.target.value)} required
            className="rh-input" placeholder="Full title of your manuscript" />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Authors *</label>
          <input value={authorsText} onChange={e => setAuthorsText(e.target.value)} required
            className="rh-input" placeholder="Jane Smith, John Doe, …" />
          <p className="text-2xs text-gray-400 mt-1">As they should appear, comma-separated.</p>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Abstract *</label>
          <textarea value={abstract} onChange={e => setAbstract(e.target.value)} required rows={6}
            className="rh-textarea" placeholder="Paste your abstract…" />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Subject area</label>
          <select value={hubId} onChange={e => setHubId(e.target.value ? Number(e.target.value) : '')}
            className="rh-input">
            <option value="">Select a hub…</option>
            {hubs.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Cover letter</label>
          <textarea value={coverLetter} onChange={e => setCoverLetter(e.target.value)} rows={4}
            className="rh-textarea" placeholder="A note to the editor (optional)…" />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Funding statement</label>
          <textarea value={funding} onChange={e => setFunding(e.target.value)} rows={2}
            className="rh-textarea" placeholder="Grants / funding sources (optional)…" />
        </div>

        {/* Manuscript PDF upload */}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Manuscript file (PDF)</label>
          {!pdfFile ? (
            <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 hover:border-orange-400 cursor-pointer py-8 transition-colors">
              <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
              </svg>
              <span className="text-sm text-gray-500">Click to upload your manuscript PDF</span>
              <span className="text-2xs text-gray-400">PDF only · up to 20 MB</span>
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={e => {
                  const f = e.target.files?.[0] || null;
                  if (f && f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) {
                    setError('Please upload a PDF file.');
                    return;
                  }
                  if (f && f.size > 20 * 1024 * 1024) {
                    setError('File is too large — please keep it under 20 MB.');
                    return;
                  }
                  setError(null);
                  setPdfFile(f);
                }}
              />
            </label>
          ) : (
            <div className="flex items-center gap-3 rounded-xl border border-gray-200 p-3">
              <svg className="w-8 h-8 text-red-500 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
              </svg>
              <div className="min-w-0 flex-1">
                <div className="text-sm font-medium text-gray-700 truncate">{pdfFile.name}</div>
                <div className="text-2xs text-gray-400">{(pdfFile.size / 1024 / 1024).toFixed(2)} MB</div>
              </div>
              <button type="button" onClick={() => setPdfFile(null)}
                className="text-xs text-gray-400 hover:text-red-500">Remove</button>
            </div>
          )}
          <p className="text-2xs text-gray-400 mt-1">
            Optional now, but required before an editor can begin review.
          </p>
        </div>

        {/* Declarations */}
        <div className="rounded-xl border border-gray-200 p-4 space-y-3 bg-gray-50">
          <p className="text-xs font-semibold text-gray-700">Required declarations</p>
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input type="checkbox" checked={original} onChange={e => setOriginal(e.target.checked)}
              className="mt-0.5 accent-orange-500" />
            <span className="text-xs text-gray-600">
              I confirm this work is <strong>original</strong> and not published or under
              review elsewhere.
            </span>
          </label>
          <label className="flex items-start gap-2.5 cursor-pointer">
            <input type="checkbox" checked={noConflict} onChange={e => setNoConflict(e.target.checked)}
              className="mt-0.5 accent-orange-500" />
            <span className="text-xs text-gray-600">
              I declare <strong>no undisclosed conflicts of interest</strong> related to
              this work.
            </span>
          </label>
        </div>

        <div className="text-2xs text-gray-400 bg-blue-50 border border-blue-100 rounded-lg p-3">
          A DOI is assigned by the editorial team after acceptance, once registered
          with Crossref (international) and ISTIC/CSTR (China). It will appear on your
          manuscript page when issued.
        </div>

        {error && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
            {error}
          </div>
        )}

        <div className="flex items-center gap-3">
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Submitting…' : 'Submit manuscript'}
          </button>
          <Link href="/journal" className="btn-ghost">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
