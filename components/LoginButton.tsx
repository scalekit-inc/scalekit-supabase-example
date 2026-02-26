'use client';

import { useState } from 'react';

export function LoginButton() {
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login');
      const data = await res.json();
      if (data.authUrl) {
        window.location.href = data.authUrl;
        return;
      }
      alert(data.error ?? 'Failed to get login URL');
    } catch (e) {
      console.error(e);
      alert('Failed to initiate login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogin}
      disabled={loading}
      className="rounded bg-stone-800 px-4 py-2 text-white hover:bg-stone-900 disabled:opacity-60"
    >
      {loading ? 'Redirecting…' : 'Sign in with Scalekit'}
    </button>
  );
}
