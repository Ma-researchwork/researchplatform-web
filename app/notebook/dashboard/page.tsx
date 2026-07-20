'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  getDashboardStats, getDashboardTrending,
  getTopGitHubRepos, getTopHFModels,
  type DashboardStats, type Paper, type GitHubRepo, type HFModel,
} from '@/lib/api';
import { ActivityMap } from '@/components/ActivityMap';

export default function DashboardPage() {
  const [stats, setStats]       = useState<DashboardStats | null>(null);
  const [trending, setTrending] = useState<Paper[]>([]);
  const [repos, setRepos]       = useState<GitHubRepo[]>([]);
  const [models, setModels]     = useState<HFModel[]>([]);
  const [clock, setClock]       = useState('');

  // Initial data load
  useEffect(() => {
    getDashboardStats().then(setStats).catch(() => {});
    getDashboardTrending().then(setTrending).catch(() => {});
    getTopGitHubRepos().then(setRepos).catch(() => {});
    getTopHFModels().then(setModels).catch(() => {});
  }, []);

  // Live clock
  useEffect(() => {
    const t = setInterval(() => setClock(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-[#0d1117] text-gray-200 -m-6 p-6"
         style={{ fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace' }}>
      {/* Terminal header */}
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <Link href="/notebook" className="text-gray-500 hover:text-gray-300">←</Link>
          <span className="text-green-400 font-bold tracking-tight">RESEARCH://TERMINAL</span>
          <span className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" /> LIVE
          </span>
        </div>
        <span className="text-xs text-gray-500 tabular-nums">{clock}</span>
      </div>

      {/* Stats board — "market cap" numbers */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
        {[
          { label: 'PAPERS',  value: stats?.papers,         color: 'text-cyan-400' },
          { label: 'RESEARCHERS', value: stats?.researchers, color: 'text-violet-400' },
          { label: 'REVIEWS', value: stats?.reviews,        color: 'text-amber-400' },
          { label: 'COMMENTS', value: stats?.comments,      color: 'text-pink-400' },
          { label: 'POINTS',  value: stats?.points_awarded, color: 'text-green-400' },
        ].map(s => (
          <div key={s.label} className="bg-[#161b22] border border-gray-800 rounded-lg px-3 py-3">
            <div className="text-2xs text-gray-500 tracking-widest">{s.label}</div>
            <div className={`text-2xl font-bold tabular-nums ${s.color}`}>
              {s.value != null ? s.value.toLocaleString() : '—'}
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        {/* GitHub tracker */}
        <Panel title="◆ GITHUB · TOP REPOS" accent="text-white">
          {repos.length === 0 && <Loading />}
          {repos.map((r, i) => (
            <Row key={r.full_name}
              rank={i + 1}
              name={r.full_name}
              tag={r.language || '—'}
              value={r.stargazers_count}
              href={r.html_url} />
          ))}
        </Panel>

        {/* HuggingFace tracker */}
        <Panel title="◆ HUGGINGFACE · TOP MODELS" accent="text-yellow-400">
          {models.length === 0 && <Loading />}
          {models.map((m, i) => (
            <Row key={m.id}
              rank={i + 1}
              name={m.id}
              tag={m.pipeline_tag || 'model'}
              value={m.likes}
              href={`https://huggingface.co/${m.id}`} />
          ))}
        </Panel>

        {/* Real activity map */}
        <ActivityMap />

        {/* Trending papers */}
        <Panel title="◆ PLATFORM · TRENDING PAPERS" accent="text-cyan-400">
          {trending.length === 0 && (
            <p className="text-xs text-gray-600 py-4">No papers yet — ingest or publish to populate.</p>
          )}
          {trending.map((p, i) => (
            <Row key={p.id}
              rank={i + 1}
              name={p.title}
              tag={p.hubs?.[0]?.name || 'paper'}
              value={p.score}
              href={`/papers/${p.slug}`} />
          ))}
        </Panel>
      </div>

      <style jsx global>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: translateX(0); } }
      `}</style>
    </div>
  );
}

function Panel({ title, accent, children }: {
  title: string; accent: string; children: React.ReactNode;
}) {
  return (
    <div className="bg-[#161b22] border border-gray-800 rounded-lg p-4">
      <div className={`text-xs font-bold tracking-widest mb-3 ${accent}`}>{title}</div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function Row({ rank, name, tag, value, href }: {
  rank: number; name: string; tag: string; value: number; href: string;
}) {
  const external = href.startsWith('http');
  const inner = (
    <div className="flex items-center gap-2 py-1.5 px-2 rounded hover:bg-[#1f2630] transition-colors group">
      <span className="text-gray-600 text-xs tabular-nums w-5">{rank}</span>
      <div className="min-w-0 flex-1">
        <div className="text-xs text-gray-200 truncate group-hover:text-white">{name}</div>
        <div className="text-2xs text-gray-600">{tag}</div>
      </div>
      <span className="text-xs font-bold text-green-400 tabular-nums">
        ▲ {value.toLocaleString()}
      </span>
    </div>
  );
  return external
    ? <a href={href} target="_blank" rel="noopener">{inner}</a>
    : <Link href={href}>{inner}</Link>;
}

function Loading() {
  return <p className="text-xs text-gray-600 py-4 animate-pulse">fetching data…</p>;
}
