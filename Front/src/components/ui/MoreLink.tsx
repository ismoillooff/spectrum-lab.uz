import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn';

/** "Batafsil →" link used by home-page previews to open the full page. */
export function MoreLink({ to, label, className, tone = 'light', onClick }: { to: string; label: string; className?: string; tone?: 'light' | 'dark'; onClick?: () => void }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className={cn(
        'group inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-lg border px-4 text-sm font-semibold transition-[border-color,background-color,color] duration-200 lg:self-auto',
        tone === 'light' ? 'border-line-strong bg-white text-ink-900 hover:border-ink-900' : 'border-white/20 text-white hover:border-white/60 hover:bg-white/5',
        className,
      )}
    >
      {label}
      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  );
}
