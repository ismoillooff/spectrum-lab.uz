import { m } from 'motion/react';
import { ArrowLeft, FlaskConical } from 'lucide-react';
import { Link } from 'react-router-dom';
import { RichText } from '../components/ui/RichText';
import { usePageMeta } from '../hooks/usePageMeta';
import { ROUTES } from '../routes/paths';
import { usePages } from '../store/ui';

const EASE = [0.22, 1, 0.36, 1] as const;

/** Unknown routes and `/404`. */
export function NotFoundPage() {
  usePageMeta('notFound', { noindex: true });
  const p = usePages();

  return (
    <section className="relative isolate overflow-hidden bg-white">
      <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="container-x flex min-h-[calc(100svh-4rem)] flex-col items-center justify-center py-20 text-center lg:min-h-[100svh] lg:pt-[140px]">
        <m.p
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: EASE }}
          aria-hidden="true"
          className="select-none font-display text-[8rem] font-extrabold leading-none tracking-tighter text-transparent [-webkit-text-stroke:2px_var(--color-brand-500)] sm:text-[11rem]"
        >
          404
        </m.p>
        <m.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6, ease: EASE }}>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            <RichText text={p.notFound.title} />
          </h1>
          <p className="mx-auto mt-4 max-w-md text-ink-500">{p.notFound.text}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 xs:flex-row">
            <Link to={ROUTES.home} className="group/btn inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 font-semibold text-white shadow-cta transition-colors hover:bg-brand-600">
              <ArrowLeft className="h-4 w-4 transition-transform group-hover/btn:-translate-x-0.5" aria-hidden="true" />
              {p.notFound.home}
            </Link>
            <Link to={ROUTES.analyses} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-line-strong bg-white px-6 font-semibold text-ink-900 transition-colors hover:border-ink-900">
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              {p.notFound.analyses}
            </Link>
          </div>
        </m.div>
      </div>
    </section>
  );
}
