import { AnimatePresence, m } from 'motion/react';
import { CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { useT, useUi } from '../../store/ui';

export function Toaster() {
  const toasts = useUi((s) => s.toasts);
  const dismiss = useUi((s) => s.dismissToast);
  const t = useT();

  return (
    <div
      aria-live="polite"
      role="status"
      className="pointer-events-none fixed inset-x-0 top-3 z-[80] flex flex-col items-center gap-2 px-4 sm:top-24 sm:items-end sm:px-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const Icon = toast.tone === 'error' ? TriangleAlert : toast.tone === 'info' ? Info : CircleCheck;
          return (
            <m.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.18 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-line bg-white/95 p-3.5 pr-2.5 shadow-lift backdrop-blur"
            >
              <span
                className={
                  toast.tone === 'error'
                    ? 'mt-0.5 text-brand-500'
                    : toast.tone === 'info'
                      ? 'mt-0.5 text-ink-600'
                      : 'mt-0.5 grid h-6 w-6 place-items-center rounded-full bg-emerald-50 text-emerald-600'
                }
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink-900">{toast.title}</p>
                {toast.description && <p className="text-[0.82rem] text-ink-500">{toast.description}</p>}
              </div>
              {toast.action && (
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onClick();
                    dismiss(toast.id);
                  }}
                  className="self-center rounded-md px-2.5 py-1.5 text-sm font-semibold text-brand-600 hover:bg-brand-50"
                >
                  {toast.action.label}
                </button>
              )}
              <button type="button" onClick={() => dismiss(toast.id)} aria-label={t.common.close} className="rounded-md p-1 text-ink-400 hover:bg-mist hover:text-ink-800">
                <X className="h-4 w-4" />
              </button>
            </m.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
