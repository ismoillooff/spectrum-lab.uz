import { Clock3, FlaskConical, Layers } from 'lucide-react';
import { useMemo } from 'react';
import { Catalog } from '../components/sections/Catalog';
import { HowItWorks } from '../components/sections/HowItWorks';
import { PageHeader } from '../components/ui/PageHeader';
import { usePageMeta } from '../hooks/usePageMeta';
import { useCatalog } from '../store/catalog';
import { usePages, useT } from '../store/ui';
import { formatTurnaround } from '../utils/format';

/** `/analyses` — the full catalog is the focus; ordering steps + live cart summary below. */
export function AnalysesPage() {
  usePageMeta('analyses');
  const t = useT();
  const p = usePages();
  const products = useCatalog((s) => s.products);
  const categories = useCatalog((s) => s.categories);
  const fastest = useMemo(() => Math.min(...products.map((x) => x.turnaroundHours), 24), [products]);

  const stats = [
    { Icon: FlaskConical, value: String(products.length), label: p.analyses.statTests },
    { Icon: Layers, value: String(categories.length), label: p.analyses.statCategories },
    { Icon: Clock3, value: formatTurnaround(fastest, t.catalog.units), label: p.analyses.statFastest },
  ];

  return (
    <>
      <PageHeader eyebrow={p.analyses.eyebrow} title={p.analyses.title} subtitle={p.analyses.subtitle} crumb={t.nav.catalog}>
        <dl className="flex flex-wrap gap-3">
          {stats.map(({ Icon, value, label }) => (
            <div key={label} className="flex items-center gap-3 rounded-xl border border-line bg-white/80 px-4 py-3 shadow-card backdrop-blur">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-600">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div>
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-lg font-extrabold leading-none text-ink-950">{value}</dd>
                <dd className="mt-1 text-xs text-ink-500">{label}</dd>
              </div>
            </div>
          ))}
        </dl>
      </PageHeader>
      <Catalog showHeading={false} />
      <HowItWorks />
    </>
  );
}
