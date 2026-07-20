'use client';

import { useState } from 'react';
import Link from 'next/link';
import { register } from '@/lib/api';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';

export default function SignupPage() {
  const [username, setUsername]   = useState('');
  const [email, setEmail]         = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword]   = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError]         = useState<string | null>(null);
  const [loading, setLoading]     = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== password2) { setError('Passwords do not match.'); return; }
    setLoading(true);
    try {
      await register({ username, email, display_name: displayName, password, password2 });
      window.location.href = '/';
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto px-6 py-12">
      <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center mb-6">
        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/>
        </svg>
      </div>

      <h1 className="text-xl font-bold text-gray-900 mb-1">Join ResearchPlatform</h1>
      <p className="text-sm text-gray-500 mb-8">Create an account to publish, review, and earn.</p>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Display name</label>
          <input type="text" value={displayName} onChange={e => setDisplayName(e.target.value)}
            className="rh-input" placeholder="Dr. Jane Smith" required />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Username</label>
          <input type="text" value={username} onChange={e => setUsername(e.target.value)}
            className="rh-input" placeholder="janesmith" autoComplete="username" required />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)}
            className="rh-input" placeholder="jane@university.edu" autoComplete="email" required />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)}
            className="rh-input" autoComplete="new-password" required />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Confirm password</label>
          <input type="password" value={password2} onChange={e => setPassword2(e.target.value)}
            className="rh-input" autoComplete="new-password" required />
        </div>

        {error && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-md px-3 py-2">
            {error}
          </div>
        )}

        <button type="submit" disabled={loading}
          className="w-full btn-primary justify-center py-2">
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      {/* Divider + Google sign-up */}
      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-2xs text-gray-400 uppercase tracking-wider">or</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>
      <GoogleSignInButton onError={setError} />

      <p className="mt-6 text-xs text-gray-400 text-center">
        Already have an account?{' '}
        <Link href="/login" className="text-orange-500 hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
