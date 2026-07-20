'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getUserProfile, type UserProfile } from '@/lib/api';
import { PaperCard } from '@/components/PaperCard';
import { Avatar } from '@/components/Avatar';

export default function UserProfilePage({ params }: { params: { username: string } }) {
  const { username } = params;
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getUserProfile(username)
      .then(setProfile)
      .catch(e => setError(e.message));
  }, [username]);

  if (error) return (
    <div className="px-6 py-24 text-center text-sm text-gray-500">
      User not found.{' '}
      <Link href="/" className="text-orange-500 hover:underline">← Home</Link>
    </div>
  );
  if (!profile) return (
    <div className="px-6 py-24 text-center text-sm text-gray-400">Loading…</div>
  );

  const { user, papers, stats } = profile;

  return (
    <div className="max-w-3xl mx-auto px-6 py-8">
      {/* Profile header */}
      <div className="flex items-start gap-5 mb-8">
        {/* Avatar */}
        <div className="shrink-0">
          <Avatar
            name={user.display_name || user.username}
            avatarChoice={user.avatar_choice}
            photoUrl={user.avatar}
            size={80}
          />
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-gray-900">
            {user.display_name || user.username}
          </h1>
          <p className="text-sm text-gray-400">@{user.username}</p>
          {user.affiliation && (
            <p className="text-sm text-gray-600 mt-1">{user.affiliation}</p>
          )}

          {/* Stat row */}
          <div className="flex flex-wrap gap-6 mt-4">
            <Stat label="Reputation" value={stats.reputation} highlight />
            <Stat label="Points" value={stats.points} />
            <Stat label="Papers" value={stats.paper_count} />
            <Stat label="Reviews" value={stats.review_count} />
          </div>
        </div>
      </div>

      {/* Reputation explainer */}
      <div className="rounded-xl bg-orange-50 border border-orange-100 p-3 mb-8 text-xs text-orange-700">
        <strong>Reputation</strong> grows when other researchers upvote this user's
        papers and comments. It reflects community-recognized contribution.
      </div>

      {/* Papers */}
      <div>
        <h2 className="text-sm font-bold text-gray-900 mb-1">
          Papers <span className="text-gray-400 font-normal">({stats.paper_count})</span>
        </h2>
        {papers.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-gray-200 p-10 text-center mt-3">
            <p className="text-sm text-gray-500">No papers published yet.</p>
          </div>
        ) : (
          <div className="-mx-4 mt-2">
            {papers.map(p => <PaperCard key={p.id} paper={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, highlight = false }: {
  label: string; value: number; highlight?: boolean;
}) {
  return (
    <div>
      <div className={`text-xl font-bold ${highlight ? 'text-orange-500' : 'text-gray-900'}`}>
        {value.toLocaleString()}
      </div>
      <div className="text-xs text-gray-400">{label}</div>
    </div>
  );
}
