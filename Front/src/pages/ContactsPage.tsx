import { Phone } from 'lucide-react';
import { Contact } from '../components/sections/Contact';
import { WhatsAppIcon } from '../components/ui/BrandIcons';
import { ContactLink } from '../components/ui/ContactLink';
import { PageHeader } from '../components/ui/PageHeader';
import { usePageMeta } from '../hooks/usePageMeta';
import { useContacts } from '../store/settings';
import { usePages, useT } from '../store/ui';
import { prettyPhone } from '../utils/phone';

/** `/contacts` — phones, hours, socials, address/map and the callback form. */
export function ContactsPage() {
  usePageMeta('contacts');
  const t = useT();
  const p = usePages();
  const contacts = useContacts();

  return (
    <>
      <PageHeader eyebrow={p.contacts.eyebrow} title={p.contacts.title} subtitle={p.contacts.subtitle} crumb={t.nav.contact}>
        <div className="flex flex-col gap-3 xs:flex-row xs:flex-wrap">
          <a
            href={`tel:${contacts.primaryPhone}`}
            className="group/btn inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 font-semibold text-white shadow-cta transition-colors hover:bg-brand-600"
          >
            <Phone className="h-4 w-4 transition-transform group-hover/btn:rotate-12" aria-hidden="true" />
            {prettyPhone(contacts.primaryPhone)}
          </a>
          <ContactLink
            href={contacts.whatsapp}
            label="WhatsApp"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-line-strong bg-white px-6 font-semibold text-ink-900 transition-colors hover:border-[#25D366] hover:text-[#128C4B]"
            disabledClassName="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-mist px-6 font-semibold text-ink-400"
            soonBadge
          >
            <WhatsAppIcon className="h-[18px] w-[18px]" />
            WhatsApp
          </ContactLink>
        </div>
      </PageHeader>
      <Contact showHeading={false} />
    </>
  );
}
