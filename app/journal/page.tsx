'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  listPublishedManuscripts, listEditorialBoard,
  manuscriptPaperPdfUrl, manuscriptCertificatePdfUrl,
  type Manuscript, type EditorialBoardMember,
} from '@/lib/api';
import { JournalSplash } from '@/components/JournalSplash';

const STATUS_BADGE: Record<string, string> = {
  published: 'badge badge-green',
  accepted: 'badge badge-blue',
  under_review: 'badge badge-orange',
  submitted: 'badge badge-gray',
};

export default function JournalPage() {
  const [manuscripts, setManuscripts] = useState<Manuscript[]>([]);
  const [board, setBoard] = useState<EditorialBoardMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      listPublishedManuscripts().then(d => setManuscripts(d.results)).catch(() => {}),
      listEditorialBoard().then(d => setBoard(d.results)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <JournalSplash />
      <div className="flex min-h-screen">
      {/* Main */}
      <div className="flex-1 min-w-0 border-r border-gray-100">
        <div className="border-b border-gray-100 px-6 py-5 animate-fade-in">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900">Journal</h1>
              <p className="text-xs text-gray-500">Peer-reviewed, open-access publications</p>
            </div>
            <Link href="/journal/submissions"
              className="ml-auto btn-secondary text-xs">
              My Submissions
            </Link>
          </div>
        </div>

        {loading && <div className="py-16 text-center text-sm text-gray-400">Loading…</div>}

        {!loading && manuscripts.length === 0 && (
          <div className="py-16 text-center px-6">
            <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-400 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-700">No published manuscripts yet</p>
            <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
              Submitted manuscripts appear here once they pass peer review and an
              editor publishes them.
            </p>
            <Link href="/journal/submit" className="btn-primary text-sm mt-4 inline-flex">
              Submit your manuscript
            </Link>
          </div>
        )}

        <div className="px-4 sm:px-6 py-4 space-y-4 stagger">
          {manuscripts.map((m, idx) => (
            <article
              key={m.id}
              className="group relative rounded-xl border border-gray-200 bg-white
                         hover:border-orange-300 hover:shadow-md transition-all overflow-hidden"
              style={{ '--i': idx } as React.CSSProperties}
            >
              {/* pixel accent strip */}
              <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-orange-500" />

              <div className="pl-5 pr-5 py-5">
                {/* journal masthead row */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-2xs font-bold tracking-[0.2em] text-orange-600 uppercase"
                        style={{ fontFamily: 'ui-monospace, monospace' }}>
                    RP Journal
                  </span>
                  <span className="text-gray-300">·</span>
                  <span className="text-2xs text-gray-400 tracking-wide"
                        style={{ fontFamily: 'ui-monospace, monospace' }}>
                    Article {String(idx + 1).padStart(3, '0')}
                  </span>
                  <span className="ml-auto">
                    <span className={STATUS_BADGE[m.status] || 'badge badge-gray'}>
                      {m.status_display}
                    </span>
                  </span>
                </div>

                {/* title — journal serif */}
                <Link href={`/journal/${m.slug}`}>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 leading-snug
                                 group-hover:text-orange-700 transition-colors"
                      style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
                    {m.title}
                  </h2>
                </Link>

                {/* authors + date */}
                <p className="text-sm text-gray-500 mt-1"
                   style={{ fontFamily: 'Georgia, serif' }}>
                  {m.authors_text}
                </p>
                <p className="text-2xs text-gray-400 mt-0.5 tracking-wide"
                   style={{ fontFamily: 'ui-monospace, monospace' }}>
                  Published {new Date(m.submitted_at).toLocaleDateString('en-US',
                    { month: 'long', day: 'numeric', year: 'numeric' })}
                </p>

                {/* abstract */}
                <p className="text-sm text-gray-600 mt-3 line-clamp-3 leading-relaxed">
                  {m.abstract}
                </p>

                {/* footer: DOI + hubs */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 pt-3
                                border-t border-dashed border-gray-200">
                  {m.doi_international && (
                    <span className="text-2xs text-gray-500" style={{ fontFamily: 'ui-monospace, monospace' }}>
                      DOI <a href={`https://doi.org/${m.doi_international}`} target="_blank"
                             className="text-orange-500 hover:underline">{m.doi_international}</a>
                    </span>
                  )}
                  {m.doi_china && (
                    <span className="text-2xs text-gray-500" style={{ fontFamily: 'ui-monospace, monospace' }}>
                      中国 DOI <span className="text-orange-500">{m.doi_china}</span>
                    </span>
                  )}
                  {!m.doi_international && !m.doi_china && (
                    <span className="text-2xs text-gray-400 italic">DOI registration pending</span>
                  )}
                  {m.hubs.length > 0 && (
                    <span className="flex gap-2 ml-auto">
                      {m.hubs.map(h => (
                        <span key={h.id} className="text-2xs text-gray-400"
                              style={{ fontFamily: 'ui-monospace, monospace' }}>
                          #{h.slug.replace(/-/g, '')}
                        </span>
                      ))}
                    </span>
                  )}
                </div>

                {/* PDF downloads */}
                <div className="flex flex-wrap gap-2 mt-3">
                  <a
                    href={manuscriptPaperPdfUrl(m.slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                               border border-gray-200 hover:border-orange-300 hover:bg-orange-50
                               text-xs text-gray-700 transition-colors"
                  >
                    <svg className="w-3.5 h-3.5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Download paper
                  </a>
                  <a
                    href={manuscriptCertificatePdfUrl(m.slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg
                               border border-gray-200 hover:border-orange-300 hover:bg-orange-50
                               text-xs text-gray-700 transition-colors"
                  >
                    <svg className="w-3.5 h-3.5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    Download certificate
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Right panel — Publish Faster + Editorial Board */}
      <aside className="hidden lg:block w-80 shrink-0 p-4 space-y-5">
        {/* Publish Faster */}
        <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-5 animate-fade-up">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-5 h-5 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"/>
            </svg>
            <h3 className="font-bold text-gray-900">Publish Faster</h3>
          </div>
          <p className="text-xs text-gray-600 mb-3">Where fast publishing meets open science.</p>
          <ul className="space-y-1.5 mb-4">
            {['14 days to peer review', 'Immediate preprints', 'Open access by default'].map(f => (
              <li key={f} className="flex items-center gap-2 text-xs text-gray-600">
                <svg className="w-3.5 h-3.5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"/>
                </svg>
                {f}
              </li>
            ))}
          </ul>
          <Link href="/journal/submit" className="btn-primary w-full justify-center text-sm">
            Submit Your Manuscript
          </Link>
        </div>

        {/* Editorial Board */}
        {board.length > 0 && (
          <div>
            <h3 className="font-bold text-gray-900 mb-3">Editorial Board</h3>
            <div className="space-y-3">
              {board.map(member => (
                <div key={member.id} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gray-200 text-gray-500 text-xs font-semibold flex items-center justify-center shrink-0">
                    {member.avatar_url
                      ? <img src={member.avatar_url} alt="" className="w-9 h-9 rounded-full object-cover" />
                      : member.name[0].toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{member.name}</div>
                    <div className="text-xs text-gray-400">
                      {member.role_display}{member.affiliation ? ` · ${member.affiliation}` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </aside>
      </div>
    </>
  );
}
