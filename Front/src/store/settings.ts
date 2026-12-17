import { useMemo } from 'react';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SITE } from '../config/site';
import { adminApi, ApiError, siteApi } from '../services/api';
import { persistStorage } from '../services/storage';
import { mapLinkFromEmbed, safeEmbed, safeHref } from '../utils/links';

export type SiteSettings = { -readonly [K in keyof typeof SITE.defaults]: string };

export const DEFAULT_SETTINGS: SiteSettings = { ...SITE.defaults };
export const SETTINGS_KEY = 'spectrum:site-settings';

/** Outcome of an admin save: on the server, only in this browser (server unreachable), or refused. */
export type SaveResult = { status: 'server' } | { status: 'local' } | { status: 'unauthorized' } | { status: 'error'; code: string };

interface SettingsState {
  settings: SiteSettings;
  /** ISO time of the last server save; null = never saved on the server. */
  updatedAt: string | null;
  /** Local-only save (fallback when the API is unreachable). */
  save: (settings: SiteSettings) => void;
  reset: () => void;
  /** GET /api/settings → replaces the cached copy when the server has settings. */
  load: () => Promise<void>;
  /** PUT /api/admin/settings; falls back to a local save when the server can't be reached. */
  saveRemote: (token: string, settings: SiteSettings) => Promise<SaveResult>;
}

/** Server payload → full, string-only settings (unknown keys dropped, missing ones defaulted). */
function fromServer(data: Partial<SiteSettings> | null | undefined): SiteSettings {
  const out = { ...DEFAULT_SETTINGS };
  if (!data) return out;
  (Object.keys(out) as (keyof SiteSettings)[]).forEach((k) => {
    if (typeof data[k] === 'string') out[k] = data[k];
  });
  return out;
}

const sameSettings = (a: SiteSettings, b: SiteSettings) => (Object.keys(a) as (keyof SiteSettings)[]).every((k) => a[k] === b[k]);

/**
 * Admin-editable contact settings. The server (GET /api/settings) is the source of truth;
 * localStorage keeps the last copy so the first paint is instant and the site still works offline.
 */
export const useSettings = create<SettingsState>()(
  persist(
    (set, get) => ({
      settings: DEFAULT_SETTINGS,
      updatedAt: null,
      save: (settings) => set({ settings: { ...settings } }),
      reset: () => set({ settings: DEFAULT_SETTINGS }),
      load: async () => {
        try {
          const record = await siteApi.settings();
          if (!record.settings) return; // nothing saved on the server yet → keep cache/defaults
          const settings = fromServer(record.settings);
          // Only replace when something changed, so an open admin form isn't reset needlessly.
          if (!sameSettings(settings, get().settings) || record.updatedAt !== get().updatedAt) set({ settings, updatedAt: record.updatedAt });
        } catch {
          /* offline / API down → cached copy stays */
        }
      },
      saveRemote: async (token, settings) => {
        try {
          const record = await adminApi.saveSettings(token, settings);
          set({ settings: fromServer(record.settings ?? settings), updatedAt: record.updatedAt });
          return { status: 'server' };
        } catch (err) {
          if (err instanceof ApiError && err.status === 401) return { status: 'unauthorized' };
          if (err instanceof ApiError && err.status !== 0 && err.status < 500) return { status: 'error', code: err.code };
          set({ settings: { ...settings } });
          return { status: 'local' };
        }
      },
    }),
    {
      name: SETTINGS_KEY,
      version: 1,
      storage: persistStorage(),
      partialize: ({ settings, updatedAt }) => ({ settings, updatedAt }),
      // Fields added in later versions fall back to defaults.
      merge: (persisted, current) => {
        const p = (persisted as Partial<SettingsState>) ?? {};
        return { ...current, settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) }, updatedAt: p.updatedAt ?? null };
      },
    },
  ),
);

export interface Contacts {
  /** Normalised +E.164 numbers, empty ones removed. */
  phones: string[];
  primaryPhone: string;
  /** Safe https links, or undefined when not configured ("Tez orada"). */
  telegram?: string;
  instagram?: string;
  whatsapp?: string;
  /** Admin's map link, or one derived from the embed's coordinates. */
  map?: string;
  /** Validated iframe src for the footer map. */
  mapEmbed?: string;
  /** '' → caller shows the translated default city. */
  address: string;
  hours: string;
}

/** Derived, render-safe contact data for the public site. */
export function useContacts(): Contacts {
  const s = useSettings((state) => state.settings);
  return useMemo(() => {
    const phones = [s.phone1, s.phone2].map((p) => p.trim()).filter((p) => /^\+\d{7,15}$/.test(p));
    if (!phones.length) phones.push(DEFAULT_SETTINGS.phone1);
    const mapEmbed = safeEmbed(s.mapEmbed);
    return {
      phones,
      primaryPhone: phones[0],
      telegram: safeHref(s.telegram),
      instagram: safeHref(s.instagram),
      whatsapp: safeHref(s.whatsapp),
      map: safeHref(s.map) ?? safeHref(mapLinkFromEmbed(mapEmbed)),
      mapEmbed,
      address: s.address.trim(),
      hours: s.hours.trim() || DEFAULT_SETTINGS.hours,
    };
  }, [s]);
}
