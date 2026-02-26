'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      const data = await res.json();
      if (data.logoutUrl) {
        window.location.href = data.logoutUrl;
        return;
      }
      router.push('/');
      router.refresh();
    } catch {
      router.push('/');
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      className="rounded bg-stone-700 px-3 py-1.5 text-sm text-white hover:bg-stone-800 disabled:opacity-60"
    >
      {loading ? 'Logging out…' : 'Logout'}
    </button>
  );
}
