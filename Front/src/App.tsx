import { LazyMotion, MotionConfig, domAnimation } from 'motion/react';
import { useEffect } from 'react';
import { Toaster } from './components/ui/Toaster';
import { AppRouter } from './routes/AppRouter';
import { CATALOG_KEY, useCatalog } from './store/catalog';
import { useCart } from './store/cart';
import { ORDERS_KEY, useOrders } from './store/orders';
import { SETTINGS_KEY, useContacts, useSettings } from './store/settings';
import { useLang } from './store/ui';
import { HTML_LANG } from './utils/localize';

/** Admin edits in another tab apply here immediately. */
function useCrossTabSync() {
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === CATALOG_KEY) void useCatalog.persist.rehydrate();
      if (e.key === ORDERS_KEY) void useOrders.persist.rehydrate();
      if (e.key === 'spectrum:cart') void useCart.persist.rehydrate();
      if (e.key === SETTINGS_KEY) void useSettings.persist.rehydrate();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
}

/** Keeps the JSON-LD block in index.html in line with the admin contact settings. */
function useStructuredData() {
  const contacts = useContacts();
  useEffect(() => {
    const node = document.querySelector('script[type="application/ld+json"]');
    if (!node?.textContent) return;
    try {
      const data = JSON.parse(node.textContent);
      data.telephone = contacts.phones;
      data.openingHours = /^\d{2}:\d{2}\s*[–-]\s*\d{2}:\d{2}$/.test(contacts.hours) ? `Mo-Su ${contacts.hours.replace(/\s*[–-]\s*/, '-')}` : data.openingHours;
      if (contacts.address) data.address = { ...data.address, streetAddress: contacts.address };
      else if (data.address) delete data.address.streetAddress;
      const sameAs = [contacts.telegram, contacts.instagram].filter(Boolean);
      if (sameAs.length) data.sameAs = sameAs;
      else delete data.sameAs;
      if (contacts.map) data.hasMap = contacts.map;
      else delete data.hasMap;
      node.textContent = JSON.stringify(data);
    } catch {
      /* keep the static block */
    }
  }, [contacts]);
}

export default function App() {
  const lang = useLang();
  useCrossTabSync();
  useStructuredData();

  // Contact settings (incl. the footer map) come from the server; the cached copy renders first.
  useEffect(() => {
    void useSettings.getState().load();
  }, []);

  useEffect(() => {
    // Every route change scrolls to the top (see SiteLayout); don't let the browser restore.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang];
  }, [lang]);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <AppRouter />
        <Toaster />
      </MotionConfig>
    </LazyMotion>
  );
}
