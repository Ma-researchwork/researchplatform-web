'use client';

import Link from 'next/link';
import { useState } from 'react';
import { castVote, savePaper, unsavePaperByPaperId, type Paper } from '@/lib/api';

const KIND_BADGE: Record<string, string> = {
  preprint:    'badge badge-blue',
  published:   'badge badge-green',
  post:        'badge badge-gray',
  replication: 'badge badge-purple',
};

const SOURCE_LABEL: Record<string, string> = {
  arxiv: 'arXiv', biorxiv: 'bioRxiv', medrxiv: 'medRxiv',
};

export function PaperCard({ paper, initialSaved = false }: { paper: Paper; initialSaved?: boolean }) {
  const [score, setScore]       = useState(paper.score);
  const [myVote, setMyVote]     = useState<1 | -1 | 0>(0);
  const [voting, setVoting]     = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [saved, setSaved]       = useState(initialSaved);
  const [saving, setSaving]     = useState(false);

  const handleVote = async (dir: 1 | -1) => {
    if (voting) return;
    setVoting(true);
    const prev = myVote, prevScore = score;
    const next: 1 | -1 | 0 = myVote === dir ? 0 : dir;
    setMyVote(next);
    setScore(prevScore - prev + next);
    try { await castVote('paper', paper.id, dir); }
    catch { setMyVote(prev); setScore(prevScore); alert('Sign in to vote.'); }
    finally { setVoting(false); }
  };

  const toggleSave = async () => {
    if (saving) return;
    setSaving(true);
    const wasSaved = saved;
    setSaved(!wasSaved);  // optimistic
    try {
      if (wasSaved) {
        await unsavePaperByPaperId(paper.id);
      } else {
        await savePaper(paper.id);
      }
    } catch (e: any) {
      setSaved(wasSaved);  // revert
      alert(e.message?.includes('401') || e.message?.includes('403')
        ? 'Sign in to save papers.'
        : 'Could not update saved papers.');
    } finally {
      setSaving(false);
    }
  };

  const sourceKey = (paper as any).source as string;
  const sourceLabel = SOURCE_LABEL[sourceKey] || null;

  return (
    <div className="px-4 py-3">
      {/* Boxed card */}
      <article className="rounded-xl border border-gray-200 hover:border-gray-300 hover:shadow-sm transition-all p-5 group">
        {/* Top: badges + source */}
        <div className="flex items-center gap-1.5 mb-2.5 flex-wrap">
          <span className={KIND_BADGE[paper.kind] || KIND_BADGE.post}>{paper.kind}</span>
          {sourceLabel && (
            <span className="badge badge-gray">{sourceLabel}</span>
          )}
          <span className="ml-auto text-xs text-gray-400">
            {new Date(paper.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>

        {/* Title */}
        <Link href={`/papers/${paper.slug}`}>
          <h2 className="text-lg font-bold text-gray-900 leading-snug group-hover:text-orange-600 transition-colors">
            {paper.title}
          </h2>
        </Link>

        {/* Authors */}
        {paper.authors_text && (
          <p className="text-sm text-gray-500 mt-1.5">
            {paper.authors_text}
          </p>
        )}

        {/* Abstract */}
        {paper.abstract && (
          <div className="mt-3">
            <p className={`text-sm text-gray-600 leading-relaxed ${expanded ? '' : 'line-clamp-3'}`}>
              {paper.abstract}
            </p>
            <button onClick={() => setExpanded(p => !p)}
              className="flex items-center gap-1 text-sm text-orange-500 hover:text-orange-600 mt-1.5 font-medium">
              {expanded ? 'Show less' : 'Read abstract'}
              <svg className={`w-3.5 h-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
              </svg>
            </button>
          </div>
        )}

        {/* Hub hashtags */}
        {paper.hubs.length > 0 && (
          <div className="flex items-center gap-2 mt-3 flex-wrap">
            {paper.hubs.slice(0, 4).map(h => (
              <Link key={h.id} href={`/?hub=${h.slug}`}
                className="text-xs text-gray-400 hover:text-orange-500 transition-colors">
                #{h.slug.replace(/-/g, '')}
              </Link>
            ))}
          </div>
        )}

        {/* Bottom action row */}
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-gray-100">
          {/* Vote pill */}
          <div className="flex items-center gap-1 bg-gray-50 rounded-full px-1 py-0.5 border border-gray-200">
            <button onClick={() => handleVote(1)}
              className={`w-7 h-7 flex items-center justify-center rounded-full transition-colors ${myVote === 1 ? 'text-orange-500' : 'text-gray-400 hover:text-orange-500'}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7"/>
              </svg>
            </button>
            <span className={`text-sm font-bold tabular-nums min-w-[1.5rem] text-center ${myVote === 1 ? 'text-orange-500' : myVote === -1 ? 'text-gray-400' : 'text-gray-700'}`}>
              {score}
            </span>
            <button onClick={() => handleVote(-1)}
              className={`w-7 h-7 flex items-center justify-center rounded-full transition-colors ${myVote === -1 ? 'text-gray-500' : 'text-gray-400 hover:text-gray-600'}`}>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
              </svg>
            </button>
          </div>

          {/* Comment count */}
          <Link href={`/papers/${paper.slug}`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm text-gray-500 hover:bg-gray-100 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
            </svg>
            {paper.comment_count}
          </Link>

          {/* External link */}
          {paper.external_url && (
            <a href={paper.external_url} target="_blank" rel="noopener"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm text-gray-500 hover:bg-gray-100 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
              </svg>
              View
            </a>
          )}

          {/* Save / bookmark */}
          <button
            onClick={toggleSave}
            disabled={saving}
            aria-label={saved ? 'Remove from saved' : 'Save paper'}
            title={saved ? 'Saved — click to remove' : 'Save to your list'}
            className={`flex items-center justify-center w-8 h-8 rounded-full transition-colors ${
              saved ? 'text-orange-500 hover:bg-orange-50' : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
            }`}
          >
            <svg className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
            </svg>
          </button>

          {/* Read button — pushed right */}
          <Link href={`/papers/${paper.slug}`}
            className="ml-auto text-sm font-medium text-orange-500 hover:text-orange-600 transition-colors">
            Open →
          </Link>
        </div>
      </article>
    </div>
  );
}
