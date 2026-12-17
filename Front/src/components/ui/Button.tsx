import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cn } from '../../utils/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'dark' | 'light';
type Size = 'sm' | 'md' | 'lg';

const base =
  'group/btn relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold ' +
  'transition-[background-color,color,box-shadow,transform,border-color] duration-200 ease-out ' +
  'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50';

const variants: Record<Variant, string> = {
  primary: 'bg-brand-500 text-white shadow-cta hover:bg-brand-600 hover:shadow-[0_14px_28px_-12px_rgb(215_25_42/0.65)]',
  secondary: 'border border-line-strong bg-white text-ink-900 hover:border-ink-900 hover:bg-mist',
  ghost: 'text-ink-800 hover:bg-mist',
  dark: 'bg-ink-900 text-white hover:bg-ink-800',
  light: 'border border-white/30 bg-white/10 text-white backdrop-blur hover:bg-white/20',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-[0.95rem]',
  lg: 'h-12 px-6 text-[0.95rem] sm:h-[3.25rem] sm:px-7 sm:text-base',
};

interface Common {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  /** Icon after the label, nudged right on hover. */
  trailing?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, Common & ButtonHTMLAttributes<HTMLButtonElement>>(function Button(
  { variant = 'primary', size = 'md', icon, trailing, className, children, type = 'button', ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {icon}
      {children}
      {trailing && <span className="transition-transform duration-200 group-hover/btn:translate-x-0.5">{trailing}</span>}
    </button>
  );
});

export function LinkButton({
  variant = 'primary',
  size = 'md',
  icon,
  trailing,
  className,
  children,
  ...rest
}: Common & AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className={cn(base, variants[variant], sizes[size], className)} {...rest}>
      {icon}
      {children}
      {trailing && <span className="transition-transform duration-200 group-hover/btn:translate-x-0.5">{trailing}</span>}
    </a>
  );
}
