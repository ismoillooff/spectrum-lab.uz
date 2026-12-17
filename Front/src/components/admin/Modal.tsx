import { AnimatePresence, m } from 'motion/react';
import { X } from 'lucide-react';
import { useId, useRef, type ReactNode } from 'react';
import { useOverlay } from '../../hooks/useOverlay';
import { useT } from '../../store/ui';
import { cn } from '../../utils/cn';

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

/** Centered dialog on desktop, bottom sheet on mobile. */
export function Modal({ open, onClose, title, children, footer, size = 'md' }: Props) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useOverlay(open, ref, onClose);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[75] flex items-end justify-center sm:items-center sm:p-6">
          <m.div className="absolute inset-0 bg-ink-950/50 backdrop-blur-[3px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <m.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            data-lenis-prevent
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98, transition: { duration: 0.16 } }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              'relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-xl',
              size === 'sm' ? 'sm:max-w-md' : size === 'lg' ? 'sm:max-w-3xl' : 'sm:max-w-xl',
            )}
          >
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <h2 id={titleId} className="text-lg font-extrabold">
                {title}
              </h2>
              <button type="button" onClick={onClose} aria-label={t.common.close} className="-mr-2 grid h-9 w-9 place-items-center rounded-lg text-ink-500 hover:bg-mist hover:text-ink-900">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">{children}</div>
            {footer && <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-line bg-mist/60 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-6">{footer}</div>}
          </m.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmDialog({ open, message, onConfirm, onClose, confirmLabel }: { open: boolean; message: string; onConfirm: () => void; onClose: () => void; confirmLabel: string }) {
  const t = useT();
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={t.admin.confirmDelete}
      footer={
        <>
          <button type="button" onClick={onClose} className="h-11 rounded-lg border border-line-strong bg-white px-5 font-semibold text-ink-900 hover:border-ink-900">
            {t.admin.cancel}
          </button>
          <button
            type="button"
            data-autofocus
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="h-11 rounded-lg bg-brand-500 px-5 font-semibold text-white hover:bg-brand-600"
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-ink-600">{message}</p>
    </Modal>
  );
}
