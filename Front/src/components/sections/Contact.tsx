import { AnimatePresence, m } from 'motion/react';
import { CircleCheck, Clock, Database, LoaderCircle, MapPin, Navigation, Phone, Send, WifiOff } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { submitContact } from '../../services/api';
import { useOrders } from '../../store/orders';
import { useContacts } from '../../store/settings';
import { useLang, useT } from '../../store/ui';
import type { OrderStatus } from '../../types';
import { uid } from '../../utils/cn';
import { isValidPhone, maskPhone, prettyPhone } from '../../utils/phone';
import { fill } from '../../utils/localize';
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from '../ui/BrandIcons';
import { Button } from '../ui/Button';
import { ContactLink } from '../ui/ContactLink';
import { Reveal } from '../ui/Reveal';
import { SectionHeading } from '../ui/SectionHeading';
import { SmartImage } from '../ui/SmartImage';


function ContactForm() {
  const t = useT();
  const lang = useLang();
  const addRequest = useOrders((s) => s.add);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+998 ');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [errors, setErrors] = useState<{ name?: boolean; phone?: boolean }>({});
  const [state, setState] = useState<'idle' | 'sending' | OrderStatus>('idle');

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = { name: name.trim().length < 2, phone: !isValidPhone(phone) };
    setErrors(nextErrors);
    if (nextErrors.name || nextErrors.phone) {
      document.getElementById(nextErrors.name ? 'c-name' : 'c-phone')?.focus();
      return;
    }
    if (website) return;
    setState('sending');
    const result = await submitContact({ name: name.trim(), phone: phone.trim(), message: message.trim(), language: lang });
    addRequest({
      id: result.orderId ?? uid('C-').toUpperCase(),
      kind: 'contact',
      createdAt: new Date().toISOString(),
      customerName: name.trim(),
      phone: phone.trim(),
      comment: message.trim(),
      language: lang,
      items: [],
      total: 0,
      status: result.status,
    });
    setState(result.status);
  };

  const reset = () => {
    setName('');
    setPhone('+998 ');
    setMessage('');
    setState('idle');
  };

  const done = state === 'sent' || state === 'demo' || state === 'offline';
  const StatusIcon = state === 'sent' ? CircleCheck : state === 'demo' ? Database : WifiOff;

  return (
    <div className="relative overflow-hidden rounded-xl border border-line bg-white p-6 shadow-lift sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <m.div key="done" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex min-h-[420px] flex-col items-center justify-center text-center" role="status">
            <m.span
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 16 }}
              className={state === 'sent' ? 'grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-emerald-600' : 'grid h-16 w-16 place-items-center rounded-full bg-sun-200 text-ink-900'}
            >
              <StatusIcon className="h-8 w-8" aria-hidden="true" />
            </m.span>
            <p className="mt-5 max-w-xs font-display text-lg font-bold text-ink-950">{t.contact[state]}</p>
            <Button variant="secondary" className="mt-6" onClick={reset}>
              {t.contact.another}
            </Button>
          </m.div>
        ) : (
          <m.form key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onSubmit={onSubmit} noValidate>
            <h3 className="text-xl font-extrabold">{t.contact.formTitle}</h3>
            <p className="mt-2 text-sm text-ink-500">{t.contact.formText}</p>
            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="c-name" className="label">
                  {t.contact.name} <span className="text-brand-500">*</span>
                </label>
                <input id="c-name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} aria-invalid={errors.name || undefined} aria-describedby={errors.name ? 'c-name-err' : undefined} />
                {errors.name && (
                  <p id="c-name-err" className="mt-1.5 text-xs font-medium text-brand-600">
                    {t.order.errName}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="c-phone" className="label">
                  {t.contact.phone} <span className="text-brand-500">*</span>
                </label>
                <input id="c-phone" className="field tabular-nums" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))} autoComplete="tel" aria-invalid={errors.phone || undefined} aria-describedby={errors.phone ? 'c-phone-err' : undefined} />
                {errors.phone && (
                  <p id="c-phone-err" className="mt-1.5 text-xs font-medium text-brand-600">
                    {t.order.errPhone}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="c-message" className="label">
                  {t.contact.message} <span className="font-normal text-ink-400">({t.common.optional})</span>
                </label>
                <textarea id="c-message" className="field min-h-28 resize-y" value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t.contact.messagePh} maxLength={1000} rows={4} />
              </div>
              <input tabIndex={-1} aria-hidden="true" autoComplete="off" className="absolute -left-[9999px] h-px w-px opacity-0" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>
            <Button type="submit" size="lg" className="mt-6 w-full" disabled={state === 'sending'} icon={state === 'sending' ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}>
              {state === 'sending' ? t.contact.sending : t.contact.send}
            </Button>
            <p className="mt-3 text-center text-xs text-ink-400">{t.order.privacy}</p>
          </m.form>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Contact block (photo, contacts, callback form). `showHeading=false` under a page header. */
export function Contact({ showHeading = true }: { showHeading?: boolean }) {
  const t = useT();
  const contacts = useContacts();
  const socials = [
    { label: 'Telegram', href: contacts.telegram, Icon: TelegramIcon },
    { label: 'WhatsApp', href: contacts.whatsapp, Icon: WhatsAppIcon },
    { label: 'Instagram', href: contacts.instagram, Icon: InstagramIcon },
  ];
  const pendingSocials = socials.filter((s) => !s.href).map((s) => s.label);
  return (
    <section
      id="contact"
      aria-labelledby={showHeading ? 'contact-title' : undefined}
      aria-label={showHeading ? undefined : t.contact.eyebrow}
      className={showHeading ? 'scroll-mt-16 border-t border-line bg-mist py-20 sm:py-24 lg:py-28' : 'scroll-mt-16 border-t border-line bg-mist py-14 sm:py-16 lg:py-20'}
    >
      <div className="container-x">
        {showHeading && <SectionHeading id="contact-title" eyebrow={t.contact.eyebrow} title={t.contact.title} subtitle={t.contact.subtitle} />}

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-7">
            <div className="relative">
              <div className="overflow-hidden rounded-xl">
                <SmartImage src="contact-location-lab" sizes="(min-width:1024px) 55vw, 100vw" className="block aspect-[4/3] w-full sm:aspect-[16/10]" />
              </div>
              <div className="mt-3 flex flex-col gap-3 rounded-lg border border-line bg-white p-4 shadow-card xs:flex-row xs:items-center sm:absolute sm:inset-x-5 sm:bottom-5 sm:mt-0 sm:border-white/50 sm:bg-white/90 sm:shadow-lift sm:backdrop-blur-md">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-500 text-white">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">{t.contact.location}</p>
                  <p className="font-display font-bold text-ink-950">{contacts.address || t.contact.address}</p>
                </div>
                <ContactLink
                  href={contacts.map}
                  label={t.contact.openMap}
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-ink-900 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-500"
                  disabledClassName="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-mist px-4 text-sm font-semibold text-ink-400"
                  soonBadge
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  {t.contact.openMap}
                </ContactLink>
              </div>
            </div>

            <dl className="mt-6 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
              <div className="bg-white p-5">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">
                  <Phone className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                  {t.contact.phones}
                </dt>
                <dd className="mt-2 space-y-1">
                  {contacts.phones.map((p) => (
                    <a key={p} href={`tel:${p}`} className="block whitespace-nowrap font-semibold text-ink-900 tabular-nums transition-colors hover:text-brand-600">
                      {prettyPhone(p)}
                    </a>
                  ))}
                </dd>
              </div>
              <div className="bg-white p-5">
                <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">
                  <Clock className="h-3.5 w-3.5 text-brand-500" aria-hidden="true" />
                  {t.contact.hours}
                </dt>
                <dd className="mt-2 font-semibold text-ink-900">{fill(t.contact.hoursValue, { hours: contacts.hours })}</dd>
              </div>
              <div className="bg-white p-5">
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-400">{t.contact.socials}</dt>
                <dd className="mt-2 flex gap-2">
                  {socials.map(({ label, href, Icon }) => (
                    <ContactLink
                      key={label}
                      href={href}
                      label={label}
                      className="grid h-10 w-10 place-items-center rounded-lg border border-line text-ink-800 transition-colors hover:border-brand-500 hover:bg-brand-500 hover:text-white"
                      disabledClassName="grid h-10 w-10 place-items-center rounded-lg border border-dashed border-line-strong text-ink-400/60"
                    >
                      <Icon className="h-[18px] w-[18px]" />
                    </ContactLink>
                  ))}
                </dd>
                {pendingSocials.length > 0 && (
                  <dd className="mt-2 text-xs text-ink-400">
                    {pendingSocials.join(', ')} — {t.common.soon.toLowerCase()}
                  </dd>
                )}
              </div>
            </dl>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
