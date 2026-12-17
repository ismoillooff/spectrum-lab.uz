import { m } from 'motion/react';
import { ArrowRight, Clock, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../routes/paths';
import { useContacts } from '../../store/settings';
import { usePages, useT } from '../../store/ui';
import { fill } from '../../utils/localize';
import { prettyPhone } from '../../utils/phone';
import { RichText } from '../ui/RichText';
import { SmartImage } from '../ui/SmartImage';

/** Closing call-to-action band (home, services): phones + link to /contacts. */
export function ContactCta() {
  const t = useT();
  const p = usePages();
  const contacts = useContacts();
  const cta = p.home.contactCta;

  return (
    <section aria-labelledby="contact-cta-title" className="bg-white pb-20 pt-4 sm:pb-24 lg:pb-28">
      <div className="container-x">
        <m.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative isolate grid overflow-hidden rounded-2xl bg-ink-950 text-white lg:grid-cols-12"
        >
          <div aria-hidden="true" className="absolute -left-24 -top-24 -z-10 h-72 w-72 rounded-full bg-brand-500/30 blur-[100px]" />
          <div className="p-7 sm:p-10 lg:col-span-7 lg:p-14">
            <p className="eyebrow !text-sun-400 before:!bg-sun-400">{cta.eyebrow}</p>
            <h2 id="contact-cta-title" className="mt-4 text-[1.8rem] font-extrabold leading-[1.1] !text-white sm:text-4xl [&_.hl]:bg-none [&_.hl]:text-sun-400">
              <RichText text={cta.title} />
            </h2>
            <p className="mt-4 max-w-lg text-white/65">{cta.text}</p>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3">
              {contacts.phones.map((phone) => (
                <a key={phone} href={`tel:${phone}`} className="inline-flex items-center gap-2 font-display text-lg font-bold tabular-nums transition-colors hover:text-sun-400">
                  <Phone className="h-4 w-4 text-brand-500" aria-hidden="true" />
                  {prettyPhone(phone)}
                </a>
              ))}
            </div>
            <p className="mt-3 inline-flex items-center gap-2 text-sm text-white/55">
              <Clock className="h-4 w-4" aria-hidden="true" />
              {fill(t.contact.hoursValue, { hours: contacts.hours })}
            </p>
            <div className="mt-8 flex flex-col gap-3 xs:flex-row">
              <Link to={ROUTES.contacts} className="group/btn inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 font-semibold shadow-cta transition-colors hover:bg-brand-600">
                {cta.primary}
                <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-0.5" aria-hidden="true" />
              </Link>
              <a href={`tel:${contacts.primaryPhone}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/20 px-6 font-semibold transition-colors hover:border-white/60 hover:bg-white/5">
                <Phone className="h-4 w-4" aria-hidden="true" />
                {cta.secondary}
              </a>
            </div>
          </div>
          <div className="relative min-h-[220px] lg:col-span-5">
            <SmartImage src="contact-location-lab" sizes="(min-width:1024px) 40vw, 100vw" className="absolute inset-0 block h-full w-full" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent lg:bg-gradient-to-r" />
          </div>
        </m.div>
      </div>
    </section>
  );
}
