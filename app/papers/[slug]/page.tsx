'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  getPaper, listComments, createComment, castVote,
  listReviews, createReview,
  getPaperReport, generatePaperReport,
  type Paper, type Comment, type PeerReview, type PaperReport,
} from '@/lib/api';
import { Icon } from '@/components/Icon';

type Tab = 'paper' | 'conversation' | 'bounties' | 'reviews';

export default function PaperDetailPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const [paper, setPaper]     = useState<Paper | null>(null);
  const [tab, setTab]         = useState<Tab>('paper');
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    getPaper(slug).then(setPaper).catch(e => setError(e.message));
  }, [slug]);

  if (error) return (
    <div className="p-8 text-sm text-gray-500">
      Paper not found. <Link href="/" className="text-orange-500 hover:underline">← Back</Link>
    </div>
  );
  if (!paper) return (
    <div className="flex items-center justify-center py-24 gap-2 text-sm text-gray-400">
      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
      </svg>
      Loading…
    </div>
  );

  const TABS: { key: Tab; label: string; count?: number }[] = [
    { key: 'paper', label: 'Paper' },
    { key: 'conversation', label: 'Conversation', count: paper.comment_count },
    { key: 'bounties', label: 'Bounties' },
    { key: 'reviews', label: 'Peer Reviews' },
  ];

  return (
    <div className="flex min-h-screen">
      {/* Main */}
      <div className="flex-1 min-w-0 border-r border-gray-100">
        {/* Back */}
        <div className="px-6 pt-4">
          <Link href="/" className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
            </svg>
            Back
          </Link>
        </div>

        {/* Paper header */}
        <div className="px-6 pt-3 pb-4 border-b border-gray-100">
          <div className="flex items-start gap-3">
            {/* Vote */}
            <div className="flex flex-col items-center gap-0.5 shrink-0 pt-1">
              <PaperVoteButtons paper={paper} onScoreChange={s => setPaper(p => p ? {...p, score: s} : p)} />
            </div>
            <div className="flex-1 min-w-0">
              {/* Badges */}
              <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                <span className="badge badge-blue">{paper.kind}</span>
                {paper.hubs.filter(h => h && h.slug).map(h => (
                  <Link key={h.id} href={`/?hub=${h.slug}`} className="hub-pill">{h.name}</Link>
                ))}
              </div>
              <h1 className="text-lg font-bold text-gray-900 leading-snug">{paper.title}</h1>
              {paper.authors_text && (
                <p className="text-sm text-gray-500 mt-1">{paper.authors_text}</p>
              )}
              <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                <span>{new Date(paper.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                {paper.doi && <span>DOI: <a href={`https://doi.org/${paper.doi}`} target="_blank" className="text-orange-500 hover:underline">{paper.doi}</a></span>}
                {paper.external_url && (
                  <a href={paper.external_url} target="_blank" rel="noopener" className="ml-auto btn-primary text-xs py-1">
                    Read paper ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-100 sticky top-14 bg-white z-10 flex px-6">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`tab-btn ${tab === t.key ? 'active' : 'inactive'}`}>
              {t.label}
              {t.count != null && t.count > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-2xs bg-gray-100 text-gray-500">{t.count}</span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="px-6 py-6">
          {tab === 'paper'        && <PaperTab paper={paper} />}
          {tab === 'conversation' && <ConversationTab paper={paper} />}
          {tab === 'bounties'     && <BountiesTab paper={paper} />}
          {tab === 'reviews'      && <ReviewsTab paper={paper} />}
        </div>
      </div>

      {/* Right sidebar */}
      <PaperSidebar paper={paper} onJumpToReviews={() => setTab('reviews')} />
    </div>
  );
}

/* ---- Paper tab ---------------------------------------------------------- */
function PaperTab({ paper }: { paper: Paper }) {
  return (
    <div>
      {paper.abstract ? (
        <div className="mb-8">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Abstract</h2>
          <p className="text-sm text-gray-700 leading-relaxed">{paper.abstract}</p>
        </div>
      ) : (
        <div className="text-sm text-gray-400 italic mb-8">
          No abstract available.{' '}
          {paper.external_url && (
            <a href={paper.external_url} target="_blank" className="text-orange-500 hover:underline">
              View original ↗
            </a>
          )}
        </div>
      )}

      {/* AI Report */}
      <AIReportSection paper={paper} />
    </div>
  );
}

/* ---- AI Report section -------------------------------------------------- */
function AIReportSection({ paper }: { paper: Paper }) {
  const [report, setReport] = useState<PaperReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getPaperReport(paper.id)
      .then(setReport)
      .finally(() => setLoading(false));
  }, [paper.id]);

  const generate = async (force = false) => {
    setGenerating(true);
    setError(null);
    try {
      const r = await generatePaperReport(paper.id, force);
      setReport(r);
    } catch (e: any) {
      // 402 = quota reached
      if (e.message?.includes('402') || e.message?.toLowerCase().includes('quota')) {
        setError('You have used all your AI reports for this month. Upgrade your plan for more.');
      } else if (e.message?.includes('401') || e.message?.includes('403')) {
        setError('Sign in to generate an AI report.');
      } else {
        setError(e.message || 'Could not generate the report.');
      }
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="border-t border-gray-100 pt-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="w-6 h-6 rounded bg-violet-100 text-violet-600 flex items-center justify-center">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 16 16">
              <path d="M8 0l1.6 4.8L14.4 6.4 9.6 8 8 12.8 6.4 8 1.6 6.4 6.4 4.8 8 0z" />
            </svg>
          </span>
          <h2 className="text-sm font-bold text-gray-900">AI Report</h2>
        </div>
        {report && (
          <button onClick={() => generate(true)} disabled={generating}
            className="text-xs text-violet-600 hover:underline disabled:opacity-50">
            {generating ? 'Regenerating…' : 'Regenerate'}
          </button>
        )}
      </div>

      {loading && <div className="text-xs text-gray-400">Checking for a report…</div>}

      {!loading && !report && (
        <div className="rounded-xl border border-violet-200 bg-violet-50/40 p-5 text-center">
          <p className="text-sm text-gray-600 mb-1">No AI report yet</p>
          <p className="text-xs text-gray-400 mb-4">
            Generate a structured analysis: summary, methods, strengths, and limitations.
          </p>
          <button onClick={() => generate(false)} disabled={generating}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-medium hover:bg-violet-700 transition-colors disabled:opacity-50">
            {generating ? 'Generating…' : 'Generate AI Report'}
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-700 mt-2">
          {error}
        </div>
      )}

      {report && report.status === 'complete' && (
        <div className="rounded-xl border border-gray-200 p-5 mt-2">
          <div className="text-2xs text-gray-400 mb-3 flex items-center gap-2">
            <span className="px-1.5 py-0.5 rounded bg-violet-100 text-violet-600 font-medium">
              {report.ai_model}
            </span>
            <span>Generated {new Date(report.created_at).toLocaleDateString()}</span>
          </div>
          <MarkdownReport content={report.content} />
        </div>
      )}
    </div>
  );
}

/* Minimal markdown renderer for the report (## headings, - bullets, **bold**). */
function MarkdownReport({ content }: { content: string }) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        const t = line.trim();
        if (t.startsWith('## ')) {
          return <h3 key={i} className="text-sm font-bold text-gray-900 mt-4 first:mt-0">{t.slice(3)}</h3>;
        }
        if (t.startsWith('- ')) {
          return (
            <div key={i} className="flex gap-2 text-sm text-gray-700">
              <span className="text-violet-400">•</span>
              <span>{renderBold(t.slice(2))}</span>
            </div>
          );
        }
        if (!t) return null;
        return <p key={i} className="text-sm text-gray-700 leading-relaxed">{renderBold(t)}</p>;
      })}
    </div>
  );
}

function renderBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) {
      return <strong key={i}>{p.slice(2, -2)}</strong>;
    }
    if (p.startsWith('*') && p.endsWith('*')) {
      return <em key={i}>{p.slice(1, -1)}</em>;
    }
    return p;
  });
}

/* ---- Conversation tab --------------------------------------------------- */
function ConversationTab({ paper }: { paper: Paper }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    listComments(paper.id).then(d => setComments(d.results));
  }, [paper.id]);

  const submit = async () => {
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      const c = await createComment({ content_type: 'paper', object_id: paper.id, body: body.trim() });
      setComments(prev => [c, ...prev]);
      setBody('');
    } catch (e: any) { alert(`Sign in to comment.\n${e.message}`); }
    finally { setSubmitting(false); }
  };

  return (
    <div>
      <div className="border border-gray-200 rounded-xl p-4 mb-6">
        <textarea value={body} onChange={e => setBody(e.target.value)} rows={3}
          placeholder="Share your thoughts, spotted errors, or related findings…"
          className="rh-textarea mb-3" />
        <div className="flex justify-end">
          <button onClick={submit} disabled={submitting || !body.trim()} className="btn-primary text-xs">
            {submitting ? 'Posting…' : 'Post comment'}
          </button>
        </div>
      </div>
      {comments.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">No comments yet — start the discussion.</p>
      )}
      <div>
        {comments.map(c => <CommentRow key={c.id} comment={c} />)}
      </div>
    </div>
  );
}

/* ---- Bounties tab ------------------------------------------------------- */
function BountiesTab({ paper }: { paper: Paper }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Bounties</h2>
          <p className="text-xs text-gray-400 mt-0.5">Incentivize peer review, questions, or replication</p>
        </div>
        <button className="btn-primary text-xs" onClick={() => alert('Bounty creation coming in Phase 2 — requires token integration.')}>
          + Add bounty
        </button>
      </div>
      <div className="rounded-xl border-2 border-dashed border-gray-200 p-10 text-center">
        <div className="flex justify-center text-gray-300 mb-3"><Icon name="bounty" className="w-9 h-9" /></div>
        <p className="text-sm font-medium text-gray-600">No bounties yet</p>
        <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
          Add a bounty to incentivize a peer review, request clarification, or fund a replication attempt.
          Bounties are paid in platform points when completed.
        </p>
        <button className="btn-primary text-xs mt-4" onClick={() => alert('Bounty creation coming in Phase 2 — requires token integration.')}>
          Create first bounty
        </button>
      </div>
    </div>
  );
}

/* ---- Reviews tab -------------------------------------------------------- */
function ReviewsTab({ paper }: { paper: Paper }) {
  const [reviews, setReviews]   = useState<PeerReview[]>([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    listReviews(paper.id).then(d => setReviews(d.results));
  }, [paper.id]);

  const onReviewSubmitted = (r: PeerReview) => {
    setReviews(prev => [r, ...prev]);
    setShowForm(false);
  };

  const REC_LABEL: Record<string, string> = {
    accept: 'Accept', minor_revision: 'Minor revision',
    major_revision: 'Major revision', reject: 'Reject',
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Peer Reviews</h2>
          <p className="text-xs text-gray-400 mt-0.5">{reviews.length} review{reviews.length !== 1 ? 's' : ''} · earn points for quality reviews</p>
        </div>
        {!showForm && (
          <button className="btn-primary text-xs" onClick={() => setShowForm(true)}>
            Write a review
          </button>
        )}
      </div>

      {showForm && (
        <ReviewForm paperId={paper.id} onSubmit={onReviewSubmitted} onCancel={() => setShowForm(false)} />
      )}

      {reviews.length === 0 && !showForm && (
        <div className="rounded-xl border-2 border-dashed border-gray-200 p-10 text-center">
          <div className="flex justify-center text-gray-300 mb-3"><Icon name="review" className="w-9 h-9" /></div>
          <p className="text-sm font-medium text-gray-600">No peer reviews yet</p>
          <p className="text-xs text-gray-400 mt-1">Be the first to review this paper and earn points.</p>
          <button className="btn-primary text-xs mt-4" onClick={() => setShowForm(true)}>
            Write first review
          </button>
        </div>
      )}

      <div className="space-y-4">
        {reviews.map(r => (
          <div key={r.id} className="border border-gray-200 rounded-xl p-5">
            {/* Reviewer + rec */}
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <span className="text-sm font-medium text-gray-900">
                  {r.reviewer?.display_name || r.reviewer?.username}
                </span>
                <span className="text-xs text-gray-400 ml-2">rep {r.reviewer?.reputation}</span>
              </div>
              {r.recommendation && (
                <span className={`badge border ${`rec-${r.recommendation}`}`}>
                  {REC_LABEL[r.recommendation]}
                </span>
              )}
            </div>

            {/* Star ratings */}
            <div className="flex flex-wrap gap-4 mb-4 py-3 border-y border-gray-100">
              <RatingDisplay label="Overall"    value={r.rating_overall} />
              <RatingDisplay label="Methods"    value={r.rating_methods} />
              <RatingDisplay label="Impact"     value={r.rating_impact} />
              <RatingDisplay label="Results"    value={r.rating_results} />
              <RatingDisplay label="Discussion" value={r.rating_discussion} />
            </div>

            <p className="text-sm text-gray-700 leading-relaxed mb-3">{r.summary}</p>
            {r.strengths && (
              <div className="mb-2">
                <span className="text-xs font-medium text-green-600">Strengths</span>
                <p className="text-xs text-gray-600 mt-0.5">{r.strengths}</p>
              </div>
            )}
            {r.weaknesses && (
              <div>
                <span className="text-xs font-medium text-red-500">Weaknesses</span>
                <p className="text-xs text-gray-600 mt-0.5">{r.weaknesses}</p>
              </div>
            )}
            <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100 text-xs text-gray-400">
              <span>{new Date(r.created_at).toLocaleDateString()}</span>
              <span className="ml-auto flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 16 16"><path d="M8 3L14 11H2L8 3Z"/></svg>
                {r.score}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---- Review form -------------------------------------------------------- */
function ReviewForm({ paperId, onSubmit, onCancel }: {
  paperId: number;
  onSubmit: (r: PeerReview) => void;
  onCancel: () => void;
}) {
  const [summary, setSummary]           = useState('');
  const [strengths, setStrengths]       = useState('');
  const [weaknesses, setWeaknesses]     = useState('');
  const [rec, setRec]                   = useState('');
  const [overall, setOverall]           = useState(0);
  const [methods, setMethods]           = useState(0);
  const [impact, setImpact]             = useState(0);
  const [results, setResults]           = useState(0);
  const [discussion, setDiscussion]     = useState(0);
  const [submitting, setSubmitting]     = useState(false);
  const [error, setError]               = useState('');

  const submit = async () => {
    if (!summary.trim() || overall === 0) { setError('Summary and overall rating are required.'); return; }
    setError('');
    setSubmitting(true);
    try {
      const r = await createReview({
        paper: paperId, summary, strengths, weaknesses,
        rating_overall: overall,
        rating_methods: methods || undefined,
        rating_impact: impact || undefined,
        rating_results: results || undefined,
        rating_discussion: discussion || undefined,
        recommendation: rec || undefined,
      });
      onSubmit(r);
    } catch (e: any) { setError(e.message); }
    finally { setSubmitting(false); }
  };

  const RECS = [
    { key: 'accept',         label: 'Accept',         cls: 'border-green-300 text-green-700 bg-green-50' },
    { key: 'minor_revision', label: 'Minor revision',  cls: 'border-yellow-300 text-yellow-700 bg-yellow-50' },
    { key: 'major_revision', label: 'Major revision',  cls: 'border-orange-300 text-orange-700 bg-orange-50' },
    { key: 'reject',         label: 'Reject',          cls: 'border-red-300 text-red-700 bg-red-50' },
  ];

  return (
    <div className="border border-orange-200 rounded-xl p-5 mb-6 bg-orange-50/30">
      <h3 className="font-semibold text-gray-900 mb-4">Write a Peer Review</h3>

      {/* Ratings */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-5 p-4 bg-white rounded-lg border border-gray-200">
        <StarRating label="Overall *" value={overall} onChange={setOverall} />
        <StarRating label="Methods"   value={methods}  onChange={setMethods} />
        <StarRating label="Impact"    value={impact}   onChange={setImpact} />
        <StarRating label="Results"   value={results}  onChange={setResults} />
        <StarRating label="Discussion" value={discussion} onChange={setDiscussion} />
      </div>

      {/* Recommendation */}
      <div className="mb-4">
        <label className="text-xs font-medium text-gray-600 mb-2 block">Recommendation</label>
        <div className="flex flex-wrap gap-2">
          {RECS.map(r => (
            <button key={r.key} type="button" onClick={() => setRec(rec === r.key ? '' : r.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border-2 transition-all ${
                rec === r.key ? r.cls + ' border-current' : 'border-gray-200 text-gray-500 hover:border-gray-300'
              }`}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Text fields */}
      <div className="space-y-3">
        <div>
          <label className="text-xs font-medium text-gray-600 mb-1 block">Summary *</label>
          <textarea value={summary} onChange={e => setSummary(e.target.value)} rows={4}
            placeholder="Summarize the paper and your overall assessment…"
            className="rh-textarea" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-green-600 mb-1 block">Strengths</label>
            <textarea value={strengths} onChange={e => setStrengths(e.target.value)} rows={3}
              placeholder="What does this paper do well?" className="rh-textarea text-xs" />
          </div>
          <div>
            <label className="text-xs font-medium text-red-500 mb-1 block">Weaknesses</label>
            <textarea value={weaknesses} onChange={e => setWeaknesses(e.target.value)} rows={3}
              placeholder="What needs improvement?" className="rh-textarea text-xs" />
          </div>
        </div>
      </div>

      {error && <p className="text-xs text-red-600 mt-2">{error}</p>}

      <div className="flex items-center gap-2 mt-4">
        <button onClick={submit} disabled={submitting} className="btn-primary text-xs">
          {submitting ? 'Submitting…' : 'Submit review'}
        </button>
        <button onClick={onCancel} className="btn-ghost text-xs">Cancel</button>
        <span className="text-xs text-gray-400 ml-auto">Earn points when your review is upvoted</span>
      </div>
    </div>
  );
}

/* ---- Sub-components ----------------------------------------------------- */
function PaperVoteButtons({ paper, onScoreChange }: { paper: Paper; onScoreChange: (s: number) => void }) {
  const [myVote, setMyVote] = useState<1 | -1 | 0>(0);
  const [score, setScore] = useState(paper.score);

  const vote = async (dir: 1 | -1) => {
    const prev = myVote;
    const next: 1 | -1 | 0 = myVote === dir ? 0 : dir;
    const newScore = score - prev + next;
    setMyVote(next); setScore(newScore); onScoreChange(newScore);
    try { await castVote('paper', paper.id, dir); }
    catch { setMyVote(prev); setScore(score); onScoreChange(score); alert('Sign in to vote.'); }
  };

  return (
    <>
      <button onClick={() => vote(1)} className={`vote-btn ${myVote === 1 ? 'voted' : ''}`}>
        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="M8 3L15 12H1L8 3Z"/></svg>
      </button>
      <span className={`text-sm font-bold tabular-nums ${myVote === 1 ? 'text-orange-500' : 'text-gray-700'}`}>{score}</span>
      <button onClick={() => vote(-1)} className={`vote-btn ${myVote === -1 ? 'voted' : ''}`}>
        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor"><path d="M8 13L1 4H15L8 13Z"/></svg>
      </button>
    </>
  );
}

function CommentRow({ comment }: { comment: Comment }) {
  const [score, setScore] = useState(comment.score);
  const [myVote, setMyVote] = useState<1 | -1 | 0>(0);

  const vote = async (dir: 1 | -1) => {
    const prev = myVote; const next: 1 | -1 | 0 = myVote === dir ? 0 : dir;
    setMyVote(next); setScore(score - prev + next);
    try { await castVote('comment', comment.id, dir); }
    catch { setMyVote(prev); setScore(score); alert('Sign in to vote.'); }
  };

  return (
    <div className="flex gap-3 py-3 border-b border-gray-100 last:border-0">
      <div className="flex flex-col items-center gap-0.5 shrink-0">
        <button onClick={() => vote(1)} className={`vote-btn ${myVote === 1 ? 'voted' : ''}`}>
          <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor"><path d="M8 3L15 12H1L8 3Z"/></svg>
        </button>
        <span className="text-xs font-semibold text-gray-600 tabular-nums">{score}</span>
        <button onClick={() => vote(-1)} className={`vote-btn ${myVote === -1 ? 'voted' : ''}`}>
          <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor"><path d="M8 13L1 4H15L8 13Z"/></svg>
        </button>
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs text-gray-400 mb-1">
          {comment.author?.username ? (
            <Link href={`/users/${comment.author.username}`}
              className="font-medium text-gray-700 hover:text-orange-600 hover:underline">
              {comment.author.display_name || comment.author.username}
            </Link>
          ) : (
            <span className="font-medium text-gray-700">Unknown</span>
          )}
          {' · '}rep {comment.author?.reputation}
          {' · '}{new Date(comment.created_at).toLocaleDateString()}
        </div>
        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
          {comment.is_deleted ? <em className="text-gray-400">[deleted]</em> : comment.body}
        </p>
      </div>
    </div>
  );
}

function StarRating({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-xs text-gray-500 font-medium text-center">{label}</span>
      <div className="flex gap-0.5">
        {[1,2,3,4,5].map(i => (
          <button key={i} type="button"
            onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(0)} onClick={() => onChange(i)}
            className={`text-lg leading-none transition-colors ${i <= (hover || value) ? 'text-orange-400' : 'text-gray-200'}`}>
            ★
          </button>
        ))}
      </div>
      {value > 0 && <span className="text-xs text-gray-400">{value}/5</span>}
    </div>
  );
}

function RatingDisplay({ label, value }: { label: string; value: number | null }) {
  if (!value) return null;
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-xs text-gray-400">{label}</span>
      <div className="flex gap-0.5">
        {[1,2,3,4,5].map(i => (
          <span key={i} className={`text-sm ${i <= value ? 'text-orange-400' : 'text-gray-200'}`}>★</span>
        ))}
      </div>
    </div>
  );
}

/* ---- Rich right sidebar (ResearchHub-style) ----------------------------- */
function PaperSidebar({ paper, onJumpToReviews }: { paper: Paper; onJumpToReviews: () => void }) {
  const [reviews, setReviews] = useState<PeerReview[]>([]);

  useEffect(() => {
    listReviews(paper.id).then(d => setReviews(d.results)).catch(() => {});
  }, [paper.id]);

  // Derive preprint server from available identifiers
  const server = paper.arxiv_id
    ? { name: 'arXiv', cls: 'bg-red-50 text-red-600 border-red-200' }
    : paper.doi?.startsWith('10.1101')
    ? { name: 'bioRxiv / medRxiv', cls: 'bg-blue-50 text-blue-600 border-blue-200' }
    : null;

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating_overall, 0) / reviews.length)
    : 0;

  return (
    <aside className="hidden lg:block w-72 shrink-0 p-4 space-y-5">
      {/* Preprint Server */}
      {server && (
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-2">Preprint Server</h3>
          <span className={`inline-flex items-center px-3 py-1.5 rounded-lg border text-sm font-semibold ${server.cls}`}>
            {server.name}
          </span>
        </div>
      )}

      {/* Peer Reviews */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold text-gray-900">Peer Reviews</h3>
          {reviews.length > 0 && (
            <span className="text-xs text-gray-400">{reviews.length}</span>
          )}
        </div>
        {reviews.length === 0 ? (
          <button onClick={onJumpToReviews}
            className="w-full text-left text-xs text-gray-400 hover:text-orange-500 py-2 transition-colors">
            No reviews yet — be the first →
          </button>
        ) : (
          <div className="space-y-3">
            {reviews.slice(0, 3).map(r => (
              <button key={r.id} onClick={onJumpToReviews}
                className="w-full flex items-center gap-2.5 group">
                <div className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 text-xs font-semibold flex items-center justify-center shrink-0">
                  {(r.reviewer?.display_name || r.reviewer?.username || '?')[0].toUpperCase()}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="text-xs font-medium text-gray-700 truncate group-hover:text-orange-500 transition-colors">
                    {r.reviewer?.display_name || r.reviewer?.username}
                  </div>
                  <div className="text-2xs text-gray-400">
                    {timeAgo(r.created_at)}
                  </div>
                </div>
                <div className="flex gap-0.5 shrink-0">
                  {[1,2,3,4,5].map(i => (
                    <span key={i} className={`text-xs ${i <= r.rating_overall ? 'text-orange-400' : 'text-gray-200'}`}>★</span>
                  ))}
                </div>
              </button>
            ))}
            {reviews.length > 3 && (
              <button onClick={onJumpToReviews} className="text-xs text-orange-500 hover:underline">
                View all {reviews.length} reviews →
              </button>
            )}
            <div className="pt-2 border-t border-gray-100 flex items-center gap-2">
              <span className="text-lg font-bold text-gray-900">{avgRating.toFixed(1)}</span>
              <span className="text-xs text-gray-400">avg rating</span>
            </div>
          </div>
        )}
      </div>

      {/* Topics */}
      {paper.hubs.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-2">Topics</h3>
          <div className="flex flex-wrap gap-x-3 gap-y-1">
            {paper.hubs.filter(h => h && h.slug).map(h => (
              <Link key={h.id} href={`/?hub=${h.slug}`}
                className="text-xs text-gray-400 hover:text-orange-500 transition-colors">
                #{h.slug.replace(/-/g, '')}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* DOI */}
      {paper.doi && (
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-2">DOI</h3>
          <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noopener"
            className="text-xs text-orange-500 hover:underline break-all">
            {paper.doi}
          </a>
        </div>
      )}

      {/* arXiv ID */}
      {paper.arxiv_id && (
        <div>
          <h3 className="text-sm font-bold text-gray-900 mb-2">arXiv ID</h3>
          <a href={`https://arxiv.org/abs/${paper.arxiv_id}`} target="_blank" rel="noopener"
            className="text-xs text-orange-500 hover:underline break-all">
            {paper.arxiv_id}
          </a>
        </div>
      )}

      {/* License */}
      {(() => {
        const lic = formatLicense(paper.license);
        return (
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-2">License</h3>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-gray-200 text-xs text-gray-600">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0zM5.5 7.5a2.5 2.5 0 0 1 4.9-.7l-1.4.5a1 1 0 1 0 0 .9l1.4.5A2.5 2.5 0 0 1 5.5 7.5z"/>
              </svg>
              {lic.label}
            </span>
            {lic.note && (
              <p className="text-2xs text-gray-400 mt-1">{lic.note}</p>
            )}
          </div>
        );
      })()}

      {/* Other Formats */}
      <div>
        <h3 className="text-sm font-bold text-gray-900 mb-2">Other Formats</h3>
        <div className="space-y-1.5">
          {paper.external_url && (
            <a href={paper.external_url} target="_blank" rel="noopener"
              className="flex items-center gap-2 text-xs text-gray-600 hover:text-orange-500 transition-colors">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
              </svg>
              Original source
            </a>
          )}
          {paper.doi && (
            <a href={`https://doi.org/${paper.doi}`} target="_blank" rel="noopener"
              className="flex items-center gap-2 text-xs text-gray-600 hover:text-orange-500 transition-colors">
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101"/>
              </svg>
              Publisher version
            </a>
          )}
        </div>
      </div>

      {/* Stats footer */}
      <div className="pt-3 border-t border-gray-100 flex items-center gap-4 text-xs text-gray-400">
        <span><strong className="text-gray-700">{paper.score}</strong> score</span>
        <span><strong className="text-gray-700">{paper.comment_count}</strong> comments</span>
      </div>
    </aside>
  );
}

/* "11 months ago" style relative time */
function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days < 1) return 'today';
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months > 1 ? 's' : ''} ago`;
  const years = Math.floor(months / 12);
  return `${years} year${years > 1 ? 's' : ''} ago`;
}

/* Map a raw license code (from bioRxiv/medRxiv) to a readable label. */
function formatLicense(code?: string): { label: string; note?: string } {
  const map: Record<string, string> = {
    cc_by:          'CC-BY 4.0',
    cc_by_nc:       'CC-BY-NC 4.0',
    cc_by_nd:       'CC-BY-ND 4.0',
    cc_by_nc_nd:    'CC-BY-NC-ND 4.0',
    cc_by_sa:       'CC-BY-SA 4.0',
    cc_by_nc_sa:    'CC-BY-NC-SA 4.0',
    cc0:            'CC0 (public domain)',
    cc_no:          'No reuse allowed',
  };
  const key = (code || '').toLowerCase().trim();
  if (!key) {
    return {
      label: 'Not specified',
      note: 'License not provided by the source — check the original.',
    };
  }
  if (map[key]) {
    return { label: map[key] };
  }
  // Unknown but non-empty — show it raw rather than guessing.
  return { label: code!.toUpperCase().replace(/_/g, '-') };
}
