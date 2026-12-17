import type { ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Reveal } from './Reveal';
import { RichText } from './RichText';

interface Props {
  id?: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  aside?: ReactNode;
  className?: string;
}

export function SectionHeading({ id, eyebrow, title, subtitle, align = 'left', aside, className }: Props) {
  return (
    <Reveal
      className={cn(
        'mb-10 flex flex-col gap-6 sm:mb-12 lg:flex-row lg:items-end lg:justify-between',
        align === 'center' && 'items-center text-center lg:flex-col lg:items-center',
        className,
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        <p className="eyebrow">{eyebrow}</p>
        <h2 id={id} className="mt-4 text-[1.85rem] font-extrabold leading-[1.1] sm:text-4xl lg:text-[2.75rem]">
          <RichText text={title} />
        </h2>
        {subtitle && <p className="mt-4 text-base leading-relaxed text-ink-500 sm:text-lg">{subtitle}</p>}
      </div>
      {aside}
    </Reveal>
  );
}
