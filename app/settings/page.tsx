'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getMe, updateMe, changePassword } from '@/lib/api';
import { PixelAvatar, PIXEL_AVATAR_COUNT } from '@/components/PixelAvatar';
import { Avatar } from '@/components/Avatar';

export default function SettingsPage() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  // Profile fields
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio]                 = useState('');
  const [affiliation, setAffiliation] = useState('');
  const [orcid, setOrcid]             = useState('');
  const [website, setWebsite]         = useState('');
  const [email, setEmail]             = useState('');
  const [avatarChoice, setAvatarChoice] = useState(0);
  const [username, setUsername]       = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  // Password fields
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw]         = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [savingPw, setSavingPw]   = useState(false);
  const [pwMsg, setPwMsg]         = useState<string | null>(null);
  const [pwErr, setPwErr]         = useState<string | null>(null);

  useEffect(() => {
    getMe()
      .then(u => {
        setAuthed(true);
        setDisplayName(u.display_name || '');
        setBio(u.bio || '');
        setAffiliation(u.affiliation || '');
        setOrcid(u.orcid || '');
        setWebsite(u.website || '');
        setEmail(u.email || '');
        setAvatarChoice(u.avatar_choice || 0);
        setUsername(u.username || '');
      })
      .catch(() => setAuthed(false));
  }, []);

  const saveProfile = async () => {
    setProfileMsg(null); setProfileErr(null);
    setSavingProfile(true);
    try {
      await updateMe({
        display_name: displayName, bio, affiliation, orcid, website, email,
        avatar_choice: avatarChoice,
      });
      setProfileMsg('Profile saved.');
    } catch (e: any) {
      setProfileErr(e.message || 'Could not save.');
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async () => {
    setPwMsg(null); setPwErr(null);
    if (newPw !== confirmPw) {
      setPwErr('New passwords do not match.');
      return;
    }
    if (newPw.length < 8) {
      setPwErr('New password must be at least 8 characters.');
      return;
    }
    setSavingPw(true);
    try {
      await changePassword(currentPw, newPw);
      setPwMsg('Password changed.');
      setCurrentPw(''); setNewPw(''); setConfirmPw('');
    } catch (e: any) {
      setPwErr(e.message?.replace(/^\d+:\s*/, '') || 'Could not change password.');
    } finally {
      setSavingPw(false);
    }
  };

  if (authed === false) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center">
        <h1 className="text-lg font-bold text-gray-900 mb-1">Settings</h1>
        <p className="text-sm text-gray-500 mb-5">Sign in to manage your account.</p>
        <Link href="/login" className="btn-primary">Sign in</Link>
      </div>
    );
  }
  if (authed === null) {
    return <div className="px-6 py-24 text-center text-sm text-gray-400">Loading…</div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="text-xl font-bold text-gray-900 mb-1">Settings</h1>
      <p className="text-sm text-gray-500 mb-8">Manage your profile and account.</p>

      {/* ---- Avatar picker ---- */}
      <section className="mb-10">
        <h2 className="text-sm font-bold text-gray-900 mb-1">Avatar</h2>
        <p className="text-xs text-gray-500 mb-4">
          Pick a pixel avatar, or keep the default initials circle.
        </p>

        <div className="flex items-center gap-4 mb-4">
          <span className="text-xs text-gray-400">Current:</span>
          <Avatar name={displayName || username} avatarChoice={avatarChoice} size={56} />
        </div>

        <div className="grid grid-cols-6 sm:grid-cols-6 gap-3">
          {/* Default = initials circle */}
          <button
            onClick={() => setAvatarChoice(0)}
            className={`rounded-xl p-1 transition-all ${
              avatarChoice === 0
                ? 'ring-2 ring-orange-500 ring-offset-2'
                : 'ring-1 ring-gray-200 hover:ring-gray-300'
            }`}
            title="Default initials"
          >
            <div className="w-full aspect-square rounded-lg bg-orange-500 text-white
                            font-bold flex items-center justify-center text-lg">
              {(displayName || username || '?')[0]?.toUpperCase()}
            </div>
          </button>

          {/* The 10 pixel avatars */}
          {Array.from({ length: PIXEL_AVATAR_COUNT }, (_, i) => i + 1).map(n => (
            <button
              key={n}
              onClick={() => setAvatarChoice(n)}
              className={`rounded-xl p-1 transition-all ${
                avatarChoice === n
                  ? 'ring-2 ring-orange-500 ring-offset-2'
                  : 'ring-1 ring-gray-200 hover:ring-gray-300'
              }`}
              title={`Pixel avatar ${n}`}
            >
              <PixelAvatar choice={n} size={56} className="w-full h-auto rounded-lg" />
            </button>
          ))}
        </div>
      </section>

      {/* ---- Profile fields ---- */}
      <section className="mb-10">
        <h2 className="text-sm font-bold text-gray-900 mb-4">Profile</h2>
        <div className="space-y-4">
          <Field label="Display name">
            <input value={displayName} onChange={e => setDisplayName(e.target.value)}
              className="rh-input" placeholder="Your name" />
          </Field>
          <Field label="Bio">
            <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3}
              className="rh-textarea" placeholder="A short bio…" />
          </Field>
          <Field label="Affiliation">
            <input value={affiliation} onChange={e => setAffiliation(e.target.value)}
              className="rh-input" placeholder="University / institution" />
          </Field>
          <Field label="ORCID">
            <input value={orcid} onChange={e => setOrcid(e.target.value)}
              className="rh-input" placeholder="0000-0000-0000-0000" />
          </Field>
          <Field label="Website">
            <input value={website} onChange={e => setWebsite(e.target.value)}
              className="rh-input" placeholder="https://…" />
          </Field>
          <Field label="Email">
            <input value={email} onChange={e => setEmail(e.target.value)} type="email"
              className="rh-input" placeholder="you@example.com" />
            <p className="text-2xs text-gray-400 mt-1">
              Changing your email updates it immediately — email verification
              isn't enabled yet.
            </p>
          </Field>
        </div>

        {profileMsg && <p className="text-xs text-green-600 mt-3">{profileMsg}</p>}
        {profileErr && <p className="text-xs text-red-600 mt-3">{profileErr}</p>}

        <button onClick={saveProfile} disabled={savingProfile}
          className="btn-primary text-sm mt-4">
          {savingProfile ? 'Saving…' : 'Save profile'}
        </button>
      </section>

      {/* ---- Account: password ---- */}
      <section className="border-t border-gray-100 pt-8">
        <h2 className="text-sm font-bold text-gray-900 mb-1">Change password</h2>
        <p className="text-xs text-gray-500 mb-4">
          You'll need your current password to set a new one.
        </p>
        <div className="space-y-4 max-w-sm">
          <Field label="Current password">
            <input value={currentPw} onChange={e => setCurrentPw(e.target.value)}
              type="password" className="rh-input" />
          </Field>
          <Field label="New password">
            <input value={newPw} onChange={e => setNewPw(e.target.value)}
              type="password" className="rh-input" />
          </Field>
          <Field label="Confirm new password">
            <input value={confirmPw} onChange={e => setConfirmPw(e.target.value)}
              type="password" className="rh-input" />
          </Field>
        </div>

        {pwMsg && <p className="text-xs text-green-600 mt-3">{pwMsg}</p>}
        {pwErr && <p className="text-xs text-red-600 mt-3">{pwErr}</p>}

        <button onClick={savePassword} disabled={savingPw}
          className="btn-secondary text-sm mt-4">
          {savingPw ? 'Changing…' : 'Change password'}
        </button>
      </section>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>
      {children}
    </div>
  );
}
