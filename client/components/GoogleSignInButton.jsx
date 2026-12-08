'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import { useAuth } from '../context/AuthContext';

export default function GoogleSignInButton({
  theme = 'outline',
  text = 'continue_with',
  onError,
}) {
  const router = useRouter();
  const { loginWithGoogle } = useAuth();
  const btnContainerRef = useRef(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  const handleCredentialResponse = useCallback(async (response) => {
    if (!response?.credential) {
      onError?.('Google Sign-In did not return a credential token.');
      return;
    }

    setBusy(true);
    onError?.('');
    try {
      const res = await loginWithGoogle(response.credential);
      const role = res?.user?.role;
      if (role === 'admin') {
        router.push('/portal?tab=admissions');
      } else if (role === 'coach') {
        router.push('/portal');
      } else {
        router.push('/portal?tab=timetable');
      }
    } catch (err) {
      onError?.(err.message || 'Unable to sign in with Google.');
    } finally {
      setBusy(false);
    }
  }, [loginWithGoogle, onError, router]);

  const callbackRef = useRef(handleCredentialResponse);
  useEffect(() => {
    callbackRef.current = handleCredentialResponse;
  }, [handleCredentialResponse]);

  const renderGoogleButton = useCallback(() => {
    if (!clientId || !btnContainerRef.current) return;
    const googleAccounts = typeof window !== 'undefined' ? window.google?.accounts?.id : null;
    if (!googleAccounts) return;

    googleAccounts.initialize({
      client_id: clientId,
      callback: (res) => callbackRef.current(res),
    });

    btnContainerRef.current.innerHTML = '';
    googleAccounts.renderButton(btnContainerRef.current, {
      theme,
      size: 'large',
      text,
      width: '320',
      shape: 'pill',
    });
  }, [clientId, theme, text]);

  useEffect(() => {
    if (scriptLoaded || (typeof window !== 'undefined' && window.google?.accounts?.id)) {
      renderGoogleButton();
    }
  }, [scriptLoaded, renderGoogleButton]);

  if (!clientId) {
    return (
      <div className="w-full py-2.5 px-4 rounded-xl border border-dashed border-zinc-600/40 text-center text-[11px] text-zinc-400">
        Google Sign-In available once <code className="text-zinc-300">NEXT_PUBLIC_GOOGLE_CLIENT_ID</code> is set in <code className="text-zinc-300">client/.env.local</code>.
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center">
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
      />
      <div
        id="google-btn"
        ref={btnContainerRef}
        className={`flex justify-center min-h-[44px] w-full ${busy ? 'opacity-60 pointer-events-none' : ''}`}
      />
    </div>
  );
}
