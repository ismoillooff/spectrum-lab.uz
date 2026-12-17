import type { ReactNode } from 'react';
import { useT } from '../../store/ui';
import { cn } from '../../utils/cn';
import { safeHref } from '../../utils/links';

interface Props {
  /** Target URL / tel: link. Empty or unsafe → rendered as a disabled "coming soon" item. */
  href?: string;
  /** Accessible name, e.g. "Telegram". */
  label: string;
  className?: string;
  /** Classes for the disabled state; replaces `className` (default: className + faded). */
  disabledClassName?: string;
  children: ReactNode;
  /** Show a small "Tez orada" pill inside the element when disabled. */
  soonBadge?: boolean;
}

/**
 * A contact/social link that never sends visitors to a placeholder:
 * when the admin hasn't configured it yet, it renders as a non-interactive,
 * visibly disabled element announced as "… — coming soon".
 */
export function ContactLink({ href, label, className, disabledClassName, children, soonBadge = false }: Props) {
  const t = useT();
  const safe = safeHref(href);

  if (!safe) {
    return (
      <span
        role="link"
        aria-disabled="true"
        aria-label={`${label} — ${t.common.soon}`}
        title={t.common.soon}
        className={cn('cursor-not-allowed', disabledClassName ?? cn(className, 'opacity-45 saturate-0'))}
      >
        {children}
        {soonBadge && <span className="ml-auto rounded bg-ink-900/10 px-1.5 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide">{t.common.soon}</span>}
      </span>
    );
  }

  const external = safe.startsWith('http');
  return (
    <a href={safe} aria-label={label} className={className} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  );
}
