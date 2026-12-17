import { AnimatePresence, m } from 'motion/react';
import { ArrowLeft, Eye, EyeOff, LoaderCircle, Lock, LogIn, ShieldCheck, TriangleAlert, User } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { adminApi, ApiError } from '../../services/api';
import { useAuth } from '../../store/auth';
import { useT } from '../../store/ui';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../routes/paths';
import { LanguageSwitcher } from '../layout/LanguageSwitcher';
import { Button } from '../ui/Button';
import { Logo } from '../ui/Logo';
import { SmartImage } from '../ui/SmartImage';

const EASE = [0.22, 1, 0.36, 1] as const;

export function AdminLogin({ expired = false }: { expired?: boolean }) {
  const t = useT();
  const setSession = useAuth((s) => s.setSession);
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(expired ? t.admin.login.expired : null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError(t.admin.login.invalid);
      return;
    }
    setPending(true);
    setError(null);
    try {
      const session = await adminApi.login(username.trim(), password);
      setSession({ token: session.token, username: session.username, expiresAt: session.expiresAt });
    } catch (err) {
      const code = err instanceof ApiError ? err.code : 'NETWORK';
      setError(
        code === 'INVALID_CREDENTIALS' || code === 'VALIDATION'
          ? t.admin.login.invalid
          : code === 'RATE_LIMITED'
            ? t.admin.login.locked
            : code === 'ADMIN_NOT_CONFIGURED'
              ? t.admin.login.notConfigured
              : t.admin.login.network,
      );
      setPassword('');
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="grid min-h-[100dvh] bg-white lg:grid-cols-2">
      {/* Form side */}
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-14">
        <div className="flex items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate(ROUTES.home);
            }}
            className="rounded-lg"
            aria-label={t.admin.back}
          >
            <Logo />
          </a>
          <LanguageSwitcher />
        </div>

        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12"
        >
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-ink-950 text-sun-400">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="mt-6 text-3xl font-extrabold">{t.admin.login.title}</h1>
          <p className="mt-2 text-ink-500">{t.admin.login.subtitle}</p>

          <form onSubmit={onSubmit} noValidate className="mt-8 space-y-4">
            <AnimatePresence initial={false}>
              {error && (
                <m.p
                  key={error}
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-2.5 rounded-lg border border-brand-100 bg-brand-50 px-3.5 py-3 text-sm font-medium text-brand-700"
                >
                  <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {error}
                </m.p>
              )}
            </AnimatePresence>

            <div>
              <label htmlFor="admin-username" className="label">
                {t.admin.login.username}
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
                <input
                  id="admin-username"
                  className="field h-12 pl-10"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={64}
                  autoFocus
                  required
                />
              </div>
            </div>
            <div>
              <label htmlFor="admin-password" className="label">
                {t.admin.login.password}
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
                <input
                  id="admin-password"
                  className="field h-12 pl-10 pr-11"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  maxLength={256}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t.admin.login.hide : t.admin.login.show}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-ink-400 hover:bg-mist hover:text-ink-800"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={pending}
              icon={pending ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogIn className="h-4 w-4" aria-hidden="true" />}
            >
              {pending ? t.admin.login.signingIn : t.admin.login.submit}
            </Button>
          </form>

          <button
            type="button"
            onClick={() => navigate(ROUTES.home)}
            className="mt-6 inline-flex items-center gap-2 self-start rounded-md text-sm font-semibold text-ink-500 transition-colors hover:text-ink-900"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t.admin.back}
          </button>
        </m.div>

        <p className="flex items-center gap-2 text-xs text-ink-400">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          {t.admin.login.secure}
        </p>
      </div>

      {/* Visual side — desktop only */}
      <div className="relative hidden overflow-hidden bg-ink-950 lg:block">
        <m.div className="absolute inset-0" initial={{ scale: 1.06, opacity: 0 }} animate={{ scale: 1, opacity: 0.55 }} transition={{ duration: 1.4, ease: EASE }}>
          <SmartImage src="admin-dashboard-preview" priority sizes="50vw" className="block h-full w-full" imgClassName="object-cover object-left-top" />
        </m.div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/60 to-ink-950/10" />
        <div aria-hidden="true" className="absolute -right-32 top-1/4 h-96 w-96 rounded-full bg-brand-500/25 blur-[120px]" />
        <m.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7, ease: EASE }}
          className="absolute inset-x-12 bottom-12 max-w-md text-white"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sun-400">{t.adminTeaser.eyebrow}</p>
          <p className="mt-3 font-display text-3xl font-extrabold leading-tight">{t.adminTeaser.title.replace(/\*/g, '')}</p>
          <p className="mt-3 text-sm leading-relaxed text-white/65">{t.adminTeaser.text}</p>
        </m.div>
      </div>
    </div>
  );
}
