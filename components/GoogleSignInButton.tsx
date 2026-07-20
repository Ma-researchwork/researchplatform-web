'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { googleLogin } from '@/lib/api';

/**
 * "Continue with Google" button.
 *
 * Loads Google Identity Services, renders Google's official button, and on
 * sign-in exchanges the credential for an app token via the backend.
 *
 * Needs NEXT_PUBLIC_GOOGLE_CLIENT_ID set (same client ID as the backend's
 * GOOGLE_CLIENT_ID). If it's not set, the button hides itself — the rest of
 * the login form still works.
 */

declare global {
  interface Window { google?: any; }
}

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

export function GoogleSignInButton({ onError }: { onError?: (msg: string) => void }) {
  const router = useRouter();
  const divRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!CLIENT_ID) return;  // not configured — render nothing

    const init = () => {
      if (!window.google || !divRef.current) return;
      window.google.accounts.id.initialize({
        client_id: CLIENT_ID,
        callback: async (response: { credential: string }) => {
          try {
            await googleLogin(response.credential);
            router.push('/');
            router.refresh();
          } catch (e: any) {
            onError?.(e.message || 'Google sign-in failed.');
          }
        },
      });
      window.google.accounts.id.renderButton(divRef.current, {
        theme: 'outline',
        size: 'large',
        width: 320,
        text: 'continue_with',
      });
      setReady(true);
    };

    // Load the Google Identity Services script once.
    if (window.google?.accounts?.id) {
      init();
    } else {
      const existing = document.getElementById('google-gsi');
      if (existing) {
        existing.addEventListener('load', init);
      } else {
        const s = document.createElement('script');
        s.src = 'https://accounts.google.com/gsi/client';
        s.id = 'google-gsi';
        s.async = true;
        s.defer = true;
        s.onload = init;
        document.body.appendChild(s);
      }
    }
  }, [router, onError]);

  if (!CLIENT_ID) return null;

  return (
    <div className="flex flex-col items-center">
      <div ref={divRef} />
      {!ready && (
        <div className="h-10 w-full max-w-[320px] rounded-md border border-gray-200
                        flex items-center justify-center text-xs text-gray-400">
          Loading Google sign-in…
        </div>
      )}
    </div>
  );
}
