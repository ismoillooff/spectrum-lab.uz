import { m } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { ImageKey } from '../../data/images';
import { ROUTES } from '../../routes/paths';
import { usePages } from '../../store/ui';
import { cn } from '../../utils/cn';
import { RichText } from './RichText';
import { SmartImage } from './SmartImage';

const EASE = [0.22, 1, 0.36, 1] as const;
const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } };
const child = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } };

interface Props {
  eyebrow: string;
  /** `*word*` → yellow highlight */
  title: string;
  subtitle?: string;
  /** Breadcrumb label of the current page. */
  crumb: string;
  /** Optional middle breadcrumb (e.g. Xizmatlar on a service page). */
  parent?: { label: string; to: string };
  /** Split layout with a photo on the right. */
  image?: ImageKey;
  imageClassName?: string;
  /** Floating card over the photo (split layout only). */
  aside?: ReactNode;
  /** Chips / actions / stats under the subtitle. */
  children?: ReactNode;
  className?: string;
}

/** Page header shared by all inner pages: breadcrumbs, editorial title, optional split photo. */
export function PageHeader({ eyebrow, title, subtitle, crumb, parent, image, imageClassName, aside, children, className }: Props) {
  const p = usePages();
  return (
    <section className={cn('relative isolate overflow-hidden bg-white', className)}>
      <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_65%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-24 -z-10 h-[420px] w-[420px] rounded-full bg-brand-100/60 blur-[110px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-1/2 -z-10 h-72 w-72 rounded-full bg-sun-200/50 blur-[100px]" />

      <div className={cn('container-x grid gap-10 pb-14 pt-8 sm:pb-16 lg:pb-20 lg:pt-[148px]', image && 'lg:grid-cols-12 lg:items-center lg:gap-14')}>
        <m.div variants={stagger} initial="hidden" animate="show" className={cn(image ? 'lg:col-span-6' : 'max-w-3xl')}>
          <m.nav variants={child} aria-label={p.common.breadcrumb}>
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-400">
              <li>
                <Link to={ROUTES.home} className="rounded transition-colors hover:text-brand-600">
                  {p.common.home}
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-3.5 w-3.5" />
              </li>
              {parent && (
                <>
                  <li>
                    <Link to={parent.to} className="rounded transition-colors hover:text-brand-600">
                      {parent.label}
                    </Link>
                  </li>
                  <li aria-hidden="true">
                    <ChevronRight className="h-3.5 w-3.5" />
                  </li>
                </>
              )}
              <li aria-current="page" className="font-medium text-ink-700">
                {crumb}
              </li>
            </ol>
          </m.nav>
          <m.p variants={child} className="eyebrow mt-6">
            {eyebrow}
          </m.p>
          <m.h1 variants={child} className="mt-4 text-[2.1rem] font-extrabold leading-[1.06] xs:text-[2.4rem] sm:text-5xl lg:text-[3.4rem] xl:text-[3.75rem]">
            <RichText text={title} />
          </m.h1>
          {subtitle && (
            <m.p variants={child} className="mt-5 max-w-2xl text-base leading-relaxed text-ink-500 sm:text-lg">
              {subtitle}
            </m.p>
          )}
          {children && (
            <m.div variants={child} className="mt-8">
              {children}
            </m.div>
          )}
        </m.div>

        {image && (
          <m.div
            className="relative lg:col-span-6"
            initial={{ opacity: 0, scale: 0.97, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
          >
            <div className="overflow-hidden rounded-2xl shadow-lift">
              <SmartImage src={image} priority sizes="(min-width:1024px) 50vw, 100vw" className="block aspect-[4/3] w-full" imgClassName={cn('object-cover', imageClassName)} />
            </div>
            <div aria-hidden="true" className="absolute -bottom-3 -right-3 -z-10 h-2/3 w-2/3 rounded-2xl bg-brand-500/10" />
            {aside && (
              <m.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.55 }}
                className="absolute -bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-72 lg:-left-8 lg:right-auto"
              >
                {aside}
              </m.div>
            )}
          </m.div>
        )}
      </div>
    </section>
  );
}
