'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  getManuscript, withdrawManuscript, getMe,
  getEditorStatus, submitEditorReview, decideManuscript,
  type Manuscript,
} from '@/lib/api';

const STATUS_STEPS = [
  { key: 'submitted', label: 'Submitted' },
  { key: 'under_review', label: 'Under review' },
  { key: 'revisions_requested', label: 'Revisions' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'published', label: 'Published' },
];

export default function ManuscriptDetailPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const [m, setM] = useState<Manuscript | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [myUsername, setMyUsername] = useState<string | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [isEditor, setIsEditor] = useState(false);

  // Editor review form
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRec, setReviewRec] = useState('comment');
  const [postingReview, setPostingReview] = useState(false);
  const [deciding, setDeciding] = useState(false);

  useEffect(() => {
    getManuscript(slug).then(setM).catch(e => setError(e.message));
    getMe().then(u => setMyUsername(u.username)).catch(() => setMyUsername(null));
    getEditorStatus().then(setIsEditor);
  }, [slug]);

  const handleWithdraw = async () => {
    if (!m) return;
    if (!confirm('Withdraw this manuscript? It will be removed from the Journal. The record is kept for editorial history.')) return;
    setWithdrawing(true);
    try {
      const updated = await withdrawManuscript(m.slug);
      setM(updated);
    } catch (e: any) {
      alert(e.message || 'Could not withdraw the manuscript.');
    } finally {
      setWithdrawing(false);
    }
  };

  const postReview = async () => {
    if (!m || !reviewComment.trim()) return;
    setPostingReview(true);
    try {
      await submitEditorReview(m.slug, reviewComment.trim(), reviewRec);
      setReviewComment('');
      setReviewRec('comment');
      const fresh = await getManuscript(slug);
      setM(fresh);
    } catch (e: any) {
      alert(e.message?.replace(/^\d+:\s*/, '') || 'Could not post review.');
    } finally {
      setPostingReview(false);
    }
  };

  const decide = async (newStatus: string, label: string) => {
    if (!m) return;
    if (!confirm(`Set this manuscript to "${label}"?`)) return;
    setDeciding(true);
    try {
      const updated = await decideManuscript(m.slug, newStatus);
      setM(updated);
    } catch (e: any) {
      alert(e.message?.replace(/^\d+:\s*/, '') || 'Could not update status.');
    } finally {
      setDeciding(false);
    }
  };

  if (error) return (
    <div className="px-6 py-24 text-center text-sm text-gray-500">
      Manuscript not found, or you don't have access.{' '}
      <Link href="/journal" className="text-orange-500 hover:underline">← Journal</Link>
    </div>
  );
  if (!m) return <div className="px-6 py-24 text-center text-sm text-gray-400">Loading…</div>;

  const currentStepIdx = STATUS_STEPS.findIndex(s => s.key === m.status);
  const isRejected = m.status === 'rejected';
  const isWithdrawn = m.status === 'withdrawn';

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      <div className="flex items-center gap-4 mb-4">
        <Link href="/journal" className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
          </svg>
          Journal
        </Link>
        <Link href="/journal/submissions" className="text-xs text-orange-500 hover:underline">
          My Submissions
        </Link>
      </div>

      <h1 className="text-2xl font-bold text-gray-900 leading-tight">{m.title}</h1>
      <p className="text-sm text-gray-500 mt-1.5">{m.authors_text}</p>
      <div className="flex items-center gap-3 mt-1">
        <p className="text-xs text-gray-400">
          Submitted {new Date(m.submitted_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
        </p>
        {/* Withdraw — only the author, only if not published/withdrawn */}
        {myUsername === m.submitter?.username
          && m.status !== 'published'
          && m.status !== 'withdrawn'
          && m.status !== 'rejected' && (
          <button
            onClick={handleWithdraw}
            disabled={withdrawing}
            className="text-xs text-red-500 hover:text-red-600 hover:underline disabled:opacity-50"
          >
            {withdrawing ? 'Withdrawing…' : 'Withdraw manuscript'}
          </button>
        )}
      </div>

      {/* Status tracker */}
      {!isRejected && !isWithdrawn && (
        <div className="flex items-center gap-1 mt-5 mb-6">
          {STATUS_STEPS.map((step, i) => {
            const done = i <= currentStepIdx;
            return (
              <div key={step.key} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold ${
                    done ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-400'
                  }`}>
                    {done ? '✓' : i + 1}
                  </div>
                  <span className={`text-2xs mt-1 ${done ? 'text-gray-700 font-medium' : 'text-gray-400'}`}>
                    {step.label}
                  </span>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div className={`h-0.5 flex-1 mx-1 ${i < currentStepIdx ? 'bg-orange-500' : 'bg-gray-200'}`} />
                )}
              </div>
            );
          })}
        </div>
      )}
      {(isRejected || isWithdrawn) && (
        <div className={`mt-5 mb-6 rounded-lg px-4 py-2.5 text-sm ${
          isRejected ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-gray-100 text-gray-600'
        }`}>
          This manuscript was {m.status_display.toLowerCase()}.
        </div>
      )}

      {/* DOIs */}
      <div className="rounded-xl border border-gray-200 p-4 mb-6">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Identifiers</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <div className="text-xs text-gray-400">International DOI</div>
            {m.doi_international
              ? <a href={`https://doi.org/${m.doi_international}`} target="_blank" className="text-sm text-orange-500 hover:underline">{m.doi_international}</a>
              : <div className="text-sm text-gray-400 italic">Pending registration</div>}
          </div>
          <div>
            <div className="text-xs text-gray-400">China DOI (中国)</div>
            {m.doi_china
              ? <span className="text-sm text-orange-500">{m.doi_china}</span>
              : <div className="text-sm text-gray-400 italic">Pending registration</div>}
          </div>
        </div>
      </div>

      {/* Manuscript file */}
      <div className="mb-6">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Manuscript</h2>
        {m.manuscript_file ? (
          <a href={m.manuscript_file} target="_blank" rel="noopener"
            className="inline-flex items-center gap-2.5 rounded-xl border border-gray-200 hover:border-orange-300 hover:shadow-sm transition-all p-3">
            <svg className="w-8 h-8 text-red-500 shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
            </svg>
            <div>
              <div className="text-sm font-medium text-gray-700">Download manuscript PDF</div>
              <div className="text-2xs text-gray-400">Opens in a new tab</div>
            </div>
          </a>
        ) : (
          <p className="text-sm text-gray-400 italic">No manuscript file uploaded.</p>
        )}
      </div>

      {/* Abstract */}
      <div className="mb-6">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Abstract</h2>
        <p className="text-sm text-gray-700 leading-relaxed">{m.abstract}</p>
      </div>

      {m.funding_statement && (
        <div className="mb-6">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Funding</h2>
          <p className="text-sm text-gray-600">{m.funding_statement}</p>
        </div>
      )}

      {/* Editorial reviews — visible to everyone who can see the manuscript */}
      {m.editorial_reviews && m.editorial_reviews.length > 0 && (
        <div className="mb-6">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Editorial reviews ({m.editorial_reviews.length})
          </h2>
          <div className="space-y-3">
            {m.editorial_reviews.map(rv => (
              <div key={rv.id} className="rounded-xl border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-gray-900">
                    {rv.editor.display_name || rv.editor.username}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    rv.recommendation === 'accept' ? 'bg-green-50 text-green-600'
                    : rv.recommendation === 'reject' ? 'bg-red-50 text-red-600'
                    : rv.recommendation === 'comment' ? 'bg-gray-100 text-gray-500'
                    : 'bg-orange-50 text-orange-600'
                  }`}>
                    {rv.recommendation_display}
                  </span>
                </div>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">{rv.comment}</p>
                <p className="text-2xs text-gray-400 mt-2">
                  {new Date(rv.created_at).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Editor panel — only editors see this */}
      {isEditor && m.status !== 'published' && m.status !== 'withdrawn' && (
        <div className="mb-6 rounded-xl border-2 border-orange-200 bg-orange-50/40 p-5">
          <div className="flex items-center gap-2 mb-3">
            <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
            </svg>
            <h2 className="text-sm font-bold text-gray-900">Editor panel</h2>
          </div>

          {/* Review form */}
          <label className="block text-xs font-medium text-gray-700 mb-1">Leave a review</label>
          <textarea
            value={reviewComment}
            onChange={e => setReviewComment(e.target.value)}
            rows={3}
            className="rh-textarea mb-2"
            placeholder="Your editorial comments on this manuscript…"
          />
          <div className="flex items-center gap-2 mb-3">
            <select value={reviewRec} onChange={e => setReviewRec(e.target.value)}
              className="rh-input text-sm flex-1">
              <option value="comment">Comment only</option>
              <option value="accept">Accept</option>
              <option value="minor">Accept with minor revisions</option>
              <option value="major">Major revisions needed</option>
              <option value="reject">Reject</option>
            </select>
            <button onClick={postReview} disabled={postingReview || !reviewComment.trim()}
              className="btn-primary text-sm whitespace-nowrap">
              {postingReview ? 'Posting…' : 'Post review'}
            </button>
          </div>

          {/* Decision buttons */}
          <div className="border-t border-orange-200 pt-3">
            <p className="text-xs font-medium text-gray-700 mb-2">Change status</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => decide('under_review', 'Under review')} disabled={deciding}
                className="text-xs px-3 py-1.5 rounded-lg bg-white border border-gray-200 hover:border-gray-300 text-gray-700">
                Under review
              </button>
              <button onClick={() => decide('revisions_requested', 'Revisions requested')} disabled={deciding}
                className="text-xs px-3 py-1.5 rounded-lg bg-white border border-yellow-200 hover:border-yellow-300 text-yellow-700">
                Request revisions
              </button>
              <button onClick={() => decide('accepted', 'Accepted')} disabled={deciding}
                className="text-xs px-3 py-1.5 rounded-lg bg-white border border-blue-200 hover:border-blue-300 text-blue-700">
                Accept
              </button>
              <button onClick={() => decide('rejected', 'Rejected')} disabled={deciding}
                className="text-xs px-3 py-1.5 rounded-lg bg-white border border-red-200 hover:border-red-300 text-red-600">
                Reject
              </button>
              <button onClick={() => decide('published', 'Published')} disabled={deciding}
                className="text-xs px-3 py-1.5 rounded-lg bg-green-600 text-white hover:bg-green-700 font-medium">
                Publish to Journal
              </button>
            </div>
            <p className="text-2xs text-gray-400 mt-2">
              "Publish to Journal" makes the manuscript appear in the public Journal feed.
            </p>
          </div>
        </div>
      )}

      {/* Editorial history */}
      {m.events && m.events.length > 0 && (
        <div>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Editorial history</h2>
          <div className="space-y-2">
            {m.events.map(ev => (
              <div key={ev.id} className="flex items-start gap-3 text-xs">
                <div className="w-2 h-2 rounded-full bg-orange-400 mt-1 shrink-0" />
                <div>
                  <span className="text-gray-700">
                    {ev.from_status && `${ev.from_status} → `}<strong>{ev.to_status}</strong>
                  </span>
                  {ev.note && <p className="text-gray-500 mt-0.5">{ev.note}</p>}
                  <span className="text-gray-400">{new Date(ev.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
