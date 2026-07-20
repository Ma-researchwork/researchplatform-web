'use client';

import { useState } from 'react';
import Link from 'next/link';
import { login } from '@/lib/api';
import { GoogleSignInButton } from '@/components/GoogleSignInButton';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(username, password);
      window.location.href = '/';
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-sm mx-auto px-6 py-16">
      <div className="w-10 h-10 bg-rh-orange rounded-lg flex items-center justify-center mb-6">
        <span className="text-white font-bold text-lg">R</span>
      </div>
      <h1 className="text-xl font-bold text-gray-900 mb-1">Sign in to ResearchPlatform</h1>
      <p className="text-sm text-gray-500 mb-8">Accelerating scientific progress, together.</p>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Username</label>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-rh-orange transition-colors"
            autoFocus
            required
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded text-sm focus:outline-none focus:border-rh-orange transition-colors"
            required
          />
        </div>
        {error && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
            {error}
          </div>
        )}
        <button type="submit" disabled={loading} className="w-full btn-primary justify-center py-2 disabled:opacity-50">
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      {/* Divider + Google sign-in */}
      <div className="flex items-center gap-3 my-5">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-2xs text-gray-400 uppercase tracking-wider">or</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>
      <GoogleSignInButton onError={setError} />

      <p className="mt-6 text-xs text-gray-400 text-center">
        No account?{' '}
        <Link href="/signup" className="text-rh-orange hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}
