import { useEffect, useState } from 'react';
import { adminApi, ApiError } from '../../services/api';
import { isSessionValid, useAuth } from '../../store/auth';
import { AdminLogin } from './AdminLogin';
import { AdminPanel } from './AdminPanel';

/**
 * /admin entry: shows the login screen until a valid session exists, re-validates the
 * stored token with the server and logs out automatically when it expires.
 */
export default function AdminRoute() {
  const session = useAuth((s) => s.session);
  const logout = useAuth((s) => s.logout);
  const [expired, setExpired] = useState(false);
  const valid = isSessionValid(session);

  // Drop a stored session that has already expired.
  useEffect(() => {
    if (session && !valid) {
      logout();
      setExpired(true);
    }
  }, [session, valid, logout]);

  useEffect(() => {
    if (!valid) return;
    setExpired(false);
    let cancelled = false;

    // Server check: a rotated ADMIN_SECRET or tampered token → 401 → back to login.
    adminApi.me(session.token).catch((err: unknown) => {
      if (!cancelled && err instanceof ApiError && err.status === 401) {
        logout();
        setExpired(true);
      }
    });

    const msLeft = session.expiresAt * 1000 - Date.now();
    const timer = window.setTimeout(() => {
      logout();
      setExpired(true);
    }, Math.min(msLeft, 2_147_000_000));

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [valid, session, logout]);

  return valid ? <AdminPanel /> : <AdminLogin expired={expired} />;
}
