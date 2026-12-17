import { m } from 'motion/react';
import { ArrowRight, Building2, CheckCircle2, Globe2, Users } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../routes/paths';
import { usePages, useT } from '../../store/ui';
import { Button } from '../ui/Button';
import { RichText } from '../ui/RichText';
import { SmartImage } from '../ui/SmartImage';

const POINT_ICONS = [Users, Building2, Globe2];
const COUNTRIES = ['UZ', 'KZ', 'KG', 'TJ', 'RU'];

/** Home-page SNG preview banner → /sng. */
export function SngBanner() {
  const t = useT();
  const p = usePages();
  const navigate = useNavigate();
  return (
    <section id="sng" aria-labelledby="sng-title" className="scroll-mt-16 bg-white pb-20 sm:pb-24 lg:pb-28">
      <div className="container-x">
        <m.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-2xl border border-line bg-white shadow-lift"
        >
          <div className="grid lg:grid-cols-12">
            {/* Content */}
            <div className="relative z-10 order-2 p-6 sm:p-10 lg:order-1 lg:col-span-6 lg:p-12 xl:col-span-5 xl:p-14">
              <p className="eyebrow">{t.sng.eyebrow}</p>
              <h2 id="sng-title" className="mt-4 text-[1.75rem] font-extrabold leading-[1.1] sm:text-4xl lg:text-[2.5rem]">
                <RichText text={t.sng.title} />
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink-500 sm:text-lg">{t.sng.subtitle}</p>
              <ul className="mt-7 space-y-3">
                {t.sng.points.map((point, i) => {
                  const Icon = POINT_ICONS[i] ?? CheckCircle2;
                  return (
                    <m.li
                      key={i}
                      initial={{ opacity: 0, x: -14 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.25 + i * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                      className="flex items-center gap-3 text-[0.95rem] font-medium text-ink-800"
                    >
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-brand-50 text-brand-600">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      {point}
                    </m.li>
                  );
                })}
              </ul>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Button size="lg" onClick={() => navigate(ROUTES.sng)} trailing={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                  {p.home.sngMore}
                </Button>
                <div className="flex -space-x-2" aria-hidden="true">
                  {COUNTRIES.map((c) => (
                    <span key={c} className="grid h-9 w-9 place-items-center rounded-full border-2 border-white bg-ink-900 text-[0.65rem] font-bold text-white first:bg-brand-500 last:bg-sun-400 last:text-ink-950">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Image */}
            <div className="relative order-1 min-h-[240px] sm:min-h-[340px] lg:order-2 lg:col-span-6 lg:min-h-[560px] xl:col-span-7">
              <m.div
                className="absolute inset-0"
                initial={{ scale: 1.08 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <SmartImage src="ad-sng-medical-campaign" sizes="(min-width:1024px) 60vw, 100vw" className="block h-full w-full" imgClassName="object-[70%_center]" />
              </m.div>
              <div aria-hidden="true" className="absolute inset-0 hidden bg-gradient-to-r from-white via-white/40 via-25% to-transparent lg:block" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-white via-transparent via-30% to-transparent lg:hidden" />
              <span aria-hidden="true" className="absolute right-5 top-5 rounded-md bg-ink-950/85 px-3 py-1.5 font-display text-xs font-bold tracking-[0.18em] text-sun-400 backdrop-blur">
                SNG · B2B
              </span>
            </div>
          </div>
        </m.div>
      </div>
    </section>
  );
}
