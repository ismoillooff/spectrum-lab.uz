import { animate, m, useInView, useReducedMotion } from 'motion/react';
import { Clock, FlaskConical, House, MapPin, Send } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useContacts } from '../../store/settings';
import { useT } from '../../store/ui';
import { fill } from '../../utils/localize';
import { cn } from '../../utils/cn';
import { staggerChild, staggerParent } from '../ui/Reveal';

const ICONS = [FlaskConical, House, Clock, Send, MapPin];

/** Animates the leading number of e.g. "500+" once it scrolls into view (text written via ref, no re-renders). */
function CountUp({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const match = value.match(/^(\d+)(.*)$/);

  useEffect(() => {
    if (!match || !inView || reduce || !ref.current) return;
    const target = Number(match[1]);
    const suffix = match[2];
    const controls = animate(0, target, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = `${Math.round(v)}${suffix}`;
      },
    });
    return () => controls.stop();
  }, [inView, reduce, match?.[1], match?.[2]]); // eslint-disable-line react-hooks/exhaustive-deps

  return <span ref={ref}>{value}</span>;
}

export function TrustStrip() {
  const t = useT();
  const { hours } = useContacts();
  return (
    <section aria-label={t.stats.label} className="relative border-y border-line bg-white">
      <div className="container-x">
      <m.ul
        className="grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-5"
        variants={staggerParent}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.3 }}
      >
        {t.stats.items.map((item, i) => {
          const Icon = ICONS[i] ?? FlaskConical;
          return (
            <li key={i} className={cn('group bg-white px-3 py-6 xs:px-4 sm:px-5 sm:py-7', i === 4 && 'col-span-2 lg:col-span-1')}>
              <m.div variants={staggerChild} className="flex flex-col items-start gap-3 sm:flex-row">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600 transition-colors duration-300 group-hover:bg-brand-500 group-hover:text-white">
                <Icon className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-[1.05rem] font-extrabold leading-tight tracking-tight text-ink-950 sm:text-xl">
                  {i === 0 ? <CountUp value={item.title} /> : fill(item.title, { hours })}
                </span>
                <span className="mt-0.5 block text-[0.82rem] leading-snug text-ink-500">{item.caption}</span>
              </span>
              </m.div>
            </li>
          );
        })}
      </m.ul>
      </div>
    </section>
  );
}
