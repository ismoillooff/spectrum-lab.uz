import { m } from 'motion/react';
import { ArrowUpRight, Dna, FlaskConical, HeartPulse, House, ScanLine } from 'lucide-react';
import type { ImageKey } from '../../data/images';
import { Link } from 'react-router-dom';
import { ROUTES, servicePath } from '../../routes/paths';
import { usePages, useT } from '../../store/ui';
import { cn } from '../../utils/cn';
import { MoreLink } from '../ui/MoreLink';
import { staggerChild, staggerParent } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import { SmartImage } from '../ui/SmartImage';

type ServiceKey = 'lab' | 'home' | 'pcr' | 'uzd' | 'checkup';

export const SERVICES: Array<{ key: ServiceKey; image: ImageKey; Icon: typeof FlaskConical }> = [
  { key: 'lab', image: 'service-lab-tests', Icon: FlaskConical },
  { key: 'home', image: 'service-home-sampling', Icon: House },
  { key: 'pcr', image: 'service-pcr-diagnostics', Icon: Dna },
  { key: 'uzd', image: 'service-ultrasound', Icon: ScanLine },
  { key: 'checkup', image: 'hero-checkup-family', Icon: HeartPulse },
];

/** Home-page preview: five service cards, each opening that service's full page. */
export function Services() {
  const t = useT();
  const p = usePages();

  return (
    <section id="services" aria-labelledby="services-title" className="scroll-mt-16 bg-white py-20 sm:py-24 lg:py-28">
      <div className="container-x">
        <SectionHeading
          id="services-title"
          eyebrow={t.services.eyebrow}
          title={t.services.title}
          subtitle={t.services.subtitle}
          aside={<MoreLink to={ROUTES.services} label={p.common.allServices} />}
        />

        <m.ul
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-5"
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
        >
          {SERVICES.map(({ key, image, Icon }, i) => {
            const item = t.services.items[key];
            const featured = i < 2;
            return (
              <m.li key={key} variants={staggerChild} className={cn(featured ? 'lg:col-span-3' : 'lg:col-span-2', i === 4 && 'sm:col-span-2 lg:col-span-2')}>
                <Link
                  to={servicePath(key)}
                  className="group relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-white text-left shadow-card transition-[border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_0_0_4px_rgb(215_25_42/0.07),0_24px_48px_-20px_rgb(11_27_51/0.28)]"
                >
                  <div className={cn('relative w-full overflow-hidden bg-mist', featured ? 'aspect-[16/9]' : 'aspect-[4/3] sm:aspect-[16/10]')}>
                    <SmartImage
                      src={image}
                      alt=""
                      sizes={featured ? '(min-width:1024px) 640px, (min-width:640px) 50vw, 100vw' : '(min-width:1024px) 420px, (min-width:640px) 50vw, 100vw'}
                      className="block h-full w-full"
                      imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                    />
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-950/35 via-transparent to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-100" />
                    <span className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-lg bg-white/95 text-brand-500 shadow-sm backdrop-blur transition-colors duration-300 group-hover:bg-brand-500 group-hover:text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span aria-hidden="true" className="absolute bottom-3 left-4 font-display text-xs font-bold tracking-[0.2em] text-white/90">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="text-lg font-bold sm:text-xl">{item.title}</h3>
                    <p className="mt-2 flex-1 text-[0.93rem] leading-relaxed text-ink-500">{item.text}</p>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600">
                      {t.services.more}
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </m.li>
            );
          })}
        </m.ul>
      </div>
    </section>
  );
}
