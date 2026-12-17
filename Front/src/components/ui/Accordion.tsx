import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { cn } from '../../utils/cn';

/** Single-open FAQ accordion; height animates via the grid-rows trick (no layout thrash). */
export function Accordion({ items, defaultOpen = 0 }: { items: Array<{ q: string; a: string }>; defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const base = useId();
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
      {items.map((item, i) => {
        const isOpen = open === i;
        const btn = `${base}-q${i}`;
        const panel = `${base}-a${i}`;
        return (
          <li key={i}>
            <h3 className="text-base">
              <button
                id={btn}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={() => setOpen(isOpen ? null : i)}
                className="group flex w-full items-center justify-between gap-4 px-5 py-5 text-left font-display text-[1.02rem] font-bold text-ink-950 transition-colors hover:bg-mist/60 sm:px-6"
              >
                {item.q}
                <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-[transform,background-color,border-color,color] duration-300', isOpen ? 'rotate-45 border-brand-500 bg-brand-500 text-white' : 'border-line-strong text-ink-600 group-hover:border-ink-900')}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            </h3>
            <div id={panel} role="region" aria-labelledby={btn} aria-hidden={!isOpen} className={cn('grid transition-[grid-template-rows] duration-300 ease-out', isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
              <div className="overflow-hidden">
                <p className="px-5 pb-5 text-[0.95rem] leading-relaxed text-ink-500 sm:px-6">{item.a}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
